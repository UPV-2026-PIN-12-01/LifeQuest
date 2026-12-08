package com.lifequest.service;

import java.time.Clock;
import java.time.LocalDate;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.lifequest.exception.DuplicateUserException;
import com.lifequest.exception.InvalidRequestException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.repository.CharacterStatsRepository;
import com.lifequest.repository.TaskRepository;

@Service
public class CharacterStatsService {

	private final CharacterStatsRepository characterStatsRepository;
	private final UserStreakService userStreakService;
	private final TaskRepository taskRepository;
	private final Clock clock;

	public CharacterStatsService(
			CharacterStatsRepository characterStatsRepository,
			UserStreakService userStreakService,
			TaskRepository taskRepository,
			Clock clock) {
		this.characterStatsRepository = characterStatsRepository;
		this.userStreakService = userStreakService;
		this.taskRepository = taskRepository;
		this.clock = clock;
	}

	// XP needed to go from level to level + 1. Must match the stats_xp_rules_check CHECK in the DB,
	// where reaching level L takes L^2 + 10L total XP.
	public static long xpForNextLevel(int level) {
		return 2L * level + 11;
	}


	// Levels up while the XP covers the next level. xpTotal is derived so it always passes
	// stats_xp_rules_check: at level 1 it equals xpCurrent, above it is xpCurrent + L^2 + 10L.
	@Transactional
	public long addXp(Long userId, long xp) {
		if (xp < 0) {
			throw new InvalidRequestException("XP increment must be non-negative");
		}
		if (xp == 0) {
			return 0;
		}
		long awardedXp = Math.round(xp * userStreakService.recordXpActivity(userId, false));
		return addAwardedXp(userId, awardedXp);
	}

	@Transactional
	public long addPomodoroXp(Long userId, int completedRounds) {
		if (completedRounds < 1 || completedRounds > 30) {
			throw new InvalidRequestException("Completed Pomodoro rounds must be between 1 and 30");
		}
		return addAwardedXp(userId, completedRounds * 5L);
	}

	@Transactional
	long addAwardedXp(Long userId, long awardedXp) {
		if (awardedXp <= 0) {
			return 0;
		}
		CharacterStats stats = getByUserId(userId);
		int level = stats.getLevel() == null ? 1 : stats.getLevel();
		long current = (stats.getXpCurrent() == null ? 0 : stats.getXpCurrent()) + awardedXp;
		while (current >= xpForNextLevel(level)) {
			current -= xpForNextLevel(level);
			level++;
			increaseCharacterStatsForLvlUp(userId);
			stats = getByUserId(userId);
		}
		stats.setLevel(level);
		stats.setXpCurrent(current);
		stats.setXpTotal(level == 1 ? current : current + (long) level * level + 10L * level);
		characterStatsRepository.save(stats);
		return awardedXp;
	}

	public double recordXpActivityForTask(Long userId) {
		LocalDate today = LocalDate.now(clock);
		var startOfToday = today.atStartOfDay(clock.getZone()).toInstant();
		boolean hasFutureTasks = taskRepository.findFirstByUserIdOrderByStartTimeDesc(userId)
				.map(task -> !task.getEndTime().isBefore(startOfToday))
				.orElse(false);
		return userStreakService.recordXpActivity(userId, hasFutureTasks);
	}

	public double recordTaskCompletion(Long userId) {
		return userStreakService.recordTaskCompletion(userId);
	}

	public void recordTaskMiss(Long userId) {
		userStreakService.recordTaskMiss(userId);
	}

	@Transactional
	public CharacterStats addGold(Long userId, long gold) {
		if (gold < 0) {
			throw new InvalidRequestException("Gold increment must be non-negative");
		}
		CharacterStats stats = getByUserId(userId);
		long before = stats.getGold();
		try {
			stats.setGold(Math.addExact(before, gold));
		} catch (ArithmeticException ex) {
			throw new InvalidRequestException("Gold increment exceeds the supported range");
		}
		CharacterStats saved = characterStatsRepository.saveAndFlush(stats);
		System.out.println("ADD_GOLD userId=" + userId + " statsId=" + saved.getId() + " before=" + before + " after=" + saved.getGold());
		return saved;
	}


	public void increaseCharacterStatsForLvlUp(Long userId) {
		increaseCharacterStats(userId, 10, 5, 5, 5, 5);
	}

	@Transactional
	public CharacterStats increaseCharacterStats(long userId, long hp, int strength, int speed, int stamina, int wisdom) {
		if (hp < 0 || strength < 0 || speed < 0 || stamina < 0 || wisdom < 0) {
			throw new InvalidRequestException("Stat increments must be non-negative");
		}
		CharacterStats stats = getByUserId(userId);
		try {
			stats.setHp(Math.addExact(stats.getHp(), hp));
			stats.setStrength(Math.addExact(stats.getStrength(), strength));
			stats.setSpeed(Math.addExact(stats.getSpeed(), speed));
			stats.setStamina(Math.addExact(stats.getStamina(), stamina));
			stats.setWisdom(Math.addExact(stats.getWisdom(), wisdom));
		} catch (ArithmeticException ex) {
			throw new InvalidRequestException("Stat increment exceeds the supported range");
		}
		return characterStatsRepository.save(stats);
	}

	@Transactional(readOnly = true)
	public boolean existsByPlayerName(String playerName) {
		return characterStatsRepository.existsByPlayerName(playerName);
	}

	// Own name is free. Another character's name is 409.
	@Transactional(readOnly = true)
	public void ensurePlayerNameAvailable(Long userId, String playerName) {
		CharacterStats stats = getByUserId(userId);
		if (playerName.equals(stats.getPlayerName())) {
			return;
		}
		if (characterStatsRepository.existsByPlayerNameAndUserIdNot(playerName, userId)) {
			throw new DuplicateUserException("Player name already exists");
		}
	}

	// Flush the character row first so users.playerName can follow it.
	@Transactional
	public void renameForUser(Long userId, String playerName) {
		CharacterStats stats = characterStatsRepository.findByUserId(userId)
				.orElseThrow(() -> new ResourceNotFoundException("Character not found"));
		if (playerName.equals(stats.getPlayerName())) {
			return;
		}
		if (characterStatsRepository.existsByPlayerNameAndUserIdNot(playerName, userId)) {
			throw new DuplicateUserException("Player name already exists");
		}
		stats.setPlayerName(playerName);
		try {
			characterStatsRepository.saveAndFlush(stats);
		} catch (DataIntegrityViolationException ex) {
			throw new DuplicateUserException("Player name already exists");
		}
	}

	@Transactional
	public CharacterStats createForUser(Long userId, String playerName, PlayerClass playerClass) {
		CharacterStats characterStats = new CharacterStats();
		characterStats.setUserId(userId);
		characterStats.setPlayerName(playerName);
		characterStats.setPlayerClass(playerClass);
		return characterStatsRepository.save(characterStats);
	}

	public CharacterStats getByUserId(Long userId) {
		return characterStatsRepository.findByUserId(userId)
				.orElseThrow(() -> new ResponseStatusException(
						HttpStatus.NOT_FOUND, "Character stats not found for user ID: " + userId));
	}

	public CharacterStats save(CharacterStats stats) {
		return characterStatsRepository.save(stats);
	}
}
