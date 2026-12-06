package com.lifequest.model.entity;

import java.time.Instant;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// A duel between two friends. FINISHED with a null winnerId is a draw.
@Entity
@Table(name = "duels")
public class Duel {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "created_at", insertable = false, updatable = false)
	private Instant createdAt;

	@Column(name = "challenger_id", nullable = false)
	private Long challengerId;

	@Column(name = "opponent_id", nullable = false)
	private Long opponentId;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private DuelStatus status = DuelStatus.PENDING;

	@Column(name = "accepted_at")
	private Instant acceptedAt;

	@Column(name = "finished_at")
	private Instant finishedAt;

	@Column(name = "winner_id")
	private Long winnerId;

	@Column(nullable = false)
	private int turn;

	// When the turn being chosen now started; it is played at the latest TURN_SECONDS later.
	@Column(name = "turn_started_at")
	private Instant turnStartedAt;

	@JdbcTypeCode(SqlTypes.JSON)
	@Column(columnDefinition = "jsonb")
	private DuelState state;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public Long getChallengerId() {
		return challengerId;
	}

	public void setChallengerId(Long challengerId) {
		this.challengerId = challengerId;
	}

	public Long getOpponentId() {
		return opponentId;
	}

	public void setOpponentId(Long opponentId) {
		this.opponentId = opponentId;
	}

	public DuelStatus getStatus() {
		return status;
	}

	public void setStatus(DuelStatus status) {
		this.status = status;
	}

	public Instant getAcceptedAt() {
		return acceptedAt;
	}

	public void setAcceptedAt(Instant acceptedAt) {
		this.acceptedAt = acceptedAt;
	}

	public Instant getFinishedAt() {
		return finishedAt;
	}

	public void setFinishedAt(Instant finishedAt) {
		this.finishedAt = finishedAt;
	}

	public Long getWinnerId() {
		return winnerId;
	}

	public void setWinnerId(Long winnerId) {
		this.winnerId = winnerId;
	}

	public int getTurn() {
		return turn;
	}

	public void setTurn(int turn) {
		this.turn = turn;
	}

	public Instant getTurnStartedAt() {
		return turnStartedAt;
	}

	public void setTurnStartedAt(Instant turnStartedAt) {
		this.turnStartedAt = turnStartedAt;
	}

	public DuelState getState() {
		return state;
	}

	public void setState(DuelState state) {
		this.state = state;
	}

	public boolean involves(Long userId) {
		return userId.equals(challengerId) || userId.equals(opponentId);
	}

	public Long otherUserId(Long userId) {
		return userId.equals(challengerId) ? opponentId : challengerId;
	}
}
