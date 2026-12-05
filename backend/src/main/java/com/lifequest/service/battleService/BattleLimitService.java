package com.lifequest.service.battleService;

import java.time.Clock;
import java.time.LocalDate;
import java.util.Arrays;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lifequest.exception.InvalidStateException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.dto.BattleLimitStatusDto;
import com.lifequest.repository.BattleAttemptRepository;
import com.lifequest.repository.CharacterStatsRepository;
import com.lifequest.model.entity.BattleAttempt;

@Service
public class BattleLimitService {

	public static final int DAILY_MONSTER_LIMIT = 7;
	public static final int DAILY_BOSS_LIMIT = 1;
	public static final String LOCAL_MESSAGE = "En local no hay límite de monstruos";

	private final BattleAttemptRepository attemptRepository;
	private final CharacterStatsRepository characterStatsRepository;
	private final Clock clock;
	private final boolean localProfile;

	public BattleLimitService(
			BattleAttemptRepository attemptRepository,
			CharacterStatsRepository characterStatsRepository,
			Clock clock,
			Environment environment) {
		this.attemptRepository = attemptRepository;
		this.characterStatsRepository = characterStatsRepository;
		this.clock = clock;
		this.localProfile = Arrays.asList(environment.getActiveProfiles()).contains("local");
	}

	@Transactional
	public void registerBattleStart(Long userId, String battleType) {
		String quotaType = quotaType(battleType);
		if (quotaType == null || localProfile) {
			return;
		}

		characterStatsRepository.findByUserIdForUpdate(userId)
				.orElseThrow(() -> new ResourceNotFoundException("Character stats not found"));
		DailyWindow window = todayWindow();
		long used = count(userId, quotaType, window);
		int limit = limitFor(quotaType);
		if (used >= limit) {
			String label = "boss".equals(quotaType) ? "jefes" : "monstruos";
			throw new InvalidStateException("Has alcanzado el límite diario de " + limit
					+ " combates contra " + label + ".");
		}

		attemptRepository.save(new BattleAttempt(userId, quotaType, clock.instant()));
	}

	@Transactional(readOnly = true)
	public BattleLimitStatusDto getStatus(Long userId) {
		if (localProfile) {
			return new BattleLimitStatusDto(
					true, 0, DAILY_MONSTER_LIMIT, 0, DAILY_BOSS_LIMIT, LOCAL_MESSAGE);
		}
		DailyWindow window = todayWindow();
		long monstersUsed = count(userId, "monster", window);
		long bossesUsed = count(userId, "boss", window);
		return new BattleLimitStatusDto(
				false,
				monstersUsed,
				DAILY_MONSTER_LIMIT,
				bossesUsed,
				DAILY_BOSS_LIMIT,
				null);
	}

	private long count(Long userId, String battleType, DailyWindow window) {
		return attemptRepository.countByUserIdAndBattleTypeAndStartedAtGreaterThanEqualAndStartedAtLessThan(
				userId, battleType, window.start(), window.end());
	}

	private DailyWindow todayWindow() {
		LocalDate today = LocalDate.now(clock);
		return new DailyWindow(
				today.atStartOfDay(clock.getZone()).toInstant(),
				today.plusDays(1).atStartOfDay(clock.getZone()).toInstant());
	}

	private static int limitFor(String battleType) {
		return "boss".equals(battleType) ? DAILY_BOSS_LIMIT : DAILY_MONSTER_LIMIT;
	}

	private static String quotaType(String battleType) {
		if ("monster".equalsIgnoreCase(battleType)) {
			return "monster";
		}
		if ("boss".equalsIgnoreCase(battleType) || "raid".equalsIgnoreCase(battleType)) {
			return "boss";
		}
		return null;
	}

	private record DailyWindow(java.time.Instant start, java.time.Instant end) {
	}
}
