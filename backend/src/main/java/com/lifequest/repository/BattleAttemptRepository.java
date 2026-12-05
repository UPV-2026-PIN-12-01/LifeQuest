package com.lifequest.repository;

import java.time.Instant;

import org.springframework.data.jpa.repository.JpaRepository;

import com.lifequest.model.entity.BattleAttempt;

public interface BattleAttemptRepository extends JpaRepository<BattleAttempt, Long> {

	long countByUserIdAndBattleTypeAndStartedAtGreaterThanEqualAndStartedAtLessThan(
			Long userId, String battleType, Instant start, Instant end);
}
