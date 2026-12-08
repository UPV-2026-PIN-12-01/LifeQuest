package com.lifequest.service.battleService;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.core.env.Environment;

import com.lifequest.exception.InvalidStateException;
import com.lifequest.model.entity.BattleAttempt;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.repository.BattleAttemptRepository;
import com.lifequest.repository.CharacterStatsRepository;

class BattleLimitServiceTest {

	private static final Instant NOW = Instant.parse("2026-12-05T00:30:00Z");
	private static final Clock CLOCK = Clock.fixed(NOW, ZoneId.of("Europe/Madrid"));

	private final BattleAttemptRepository attempts = mock(BattleAttemptRepository.class);
	private final CharacterStatsRepository characterStats = mock(CharacterStatsRepository.class);
	private final Environment environment = mock(Environment.class);

	@Test
	void registersMonsterAttemptsInTheConfiguredCalendarDay() {
		when(environment.getActiveProfiles()).thenReturn(new String[] { "dev" });
		when(characterStats.findByUserIdForUpdate(41L)).thenReturn(Optional.of(new CharacterStats()));
		BattleLimitService service = new BattleLimitService(attempts, characterStats, CLOCK, environment);

		service.registerBattleStart(41L, "monster");

		verify(attempts).countByUserIdAndBattleTypeAndStartedAtGreaterThanEqualAndStartedAtLessThan(
				eq(41L), eq("monster"), eq(Instant.parse("2026-12-04T23:00:00Z")),
				eq(Instant.parse("2026-12-05T23:00:00Z")));
		org.mockito.ArgumentCaptor<BattleAttempt> saved = org.mockito.ArgumentCaptor.forClass(BattleAttempt.class);
		verify(attempts).save(saved.capture());
		assertThat(saved.getValue().getBattleType()).isEqualTo("monster");
		assertThat(saved.getValue().getStartedAt()).isEqualTo(NOW);
	}

	@Test
	void rejectsMonsterAndBossStartsAtTheirDailyLimits() {
		when(environment.getActiveProfiles()).thenReturn(new String[] { "prod" });
		when(characterStats.findByUserIdForUpdate(41L)).thenReturn(Optional.of(new CharacterStats()));
		when(attempts.countByUserIdAndBattleTypeAndStartedAtGreaterThanEqualAndStartedAtLessThan(
				eq(41L), eq("monster"), any(), any())).thenReturn(7L);
		BattleLimitService service = new BattleLimitService(attempts, characterStats, CLOCK, environment);

		assertThatThrownBy(() -> service.registerBattleStart(41L, "monster"))
				.isInstanceOf(InvalidStateException.class)
				.hasMessageContaining("7");

		when(attempts.countByUserIdAndBattleTypeAndStartedAtGreaterThanEqualAndStartedAtLessThan(
				eq(41L), eq("boss"), any(), any())).thenReturn(1L);
		assertThatThrownBy(() -> service.registerBattleStart(41L, "raid"))
				.isInstanceOf(InvalidStateException.class)
				.hasMessageContaining("1");
		verify(attempts, never()).save(any(BattleAttempt.class));
	}

	@Test
	void localProfileBypassesBothQuotasAndProvidesTheRequiredLabel() {
		when(environment.getActiveProfiles()).thenReturn(new String[] { "local" });
		BattleLimitService service = new BattleLimitService(attempts, characterStats, CLOCK, environment);

		service.registerBattleStart(41L, "monster");
		service.registerBattleStart(41L, "boss");

		assertThat(service.getStatus(41L).local()).isTrue();
		assertThat(service.getStatus(41L).message()).isEqualTo(BattleLimitService.LOCAL_MESSAGE);
		verify(characterStats, never()).findByUserIdForUpdate(any());
		verify(attempts, never()).save(any(BattleAttempt.class));
	}
}
