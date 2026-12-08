package com.lifequest.model.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(name = "battle_attempts", indexes = {
		@Index(name = "battle_attempts_user_type_started_at_idx", columnList = "user_id,battle_type,started_at")
})
public class BattleAttempt {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "user_id", nullable = false)
	private Long userId;

	@Column(name = "battle_type", nullable = false, length = 16)
	private String battleType;

	@Column(name = "started_at", nullable = false)
	private Instant startedAt;

	protected BattleAttempt() {
	}

	public BattleAttempt(Long userId, String battleType, Instant startedAt) {
		this.userId = userId;
		this.battleType = battleType;
		this.startedAt = startedAt;
	}

	public Long getUserId() {
		return userId;
	}

	public String getBattleType() {
		return battleType;
	}

	public Instant getStartedAt() {
		return startedAt;
	}
}
