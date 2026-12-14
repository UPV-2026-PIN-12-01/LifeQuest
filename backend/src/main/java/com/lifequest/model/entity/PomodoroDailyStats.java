package com.lifequest.model.entity;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "pomodoro_daily_stats")
public class PomodoroDailyStats {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "user_id", nullable = false)
	private Long userId;

	@Column(name = "local_date", nullable = false)
	private LocalDate localDate;

	@Column(name = "device_id", nullable = false)
	private UUID deviceId;

	@Column(name = "focused_ms", nullable = false)
	private long focusedMs;

	@Column(name = "resting_ms", nullable = false)
	private long restingMs;

	public Long getId() {
		return id;
	}

	public Long getUserId() {
		return userId;
	}

	public void setUserId(Long userId) {
		this.userId = userId;
	}

	public LocalDate getLocalDate() {
		return localDate;
	}

	public void setLocalDate(LocalDate localDate) {
		this.localDate = localDate;
	}

	public UUID getDeviceId() {
		return deviceId;
	}

	public void setDeviceId(UUID deviceId) {
		this.deviceId = deviceId;
	}

	public long getFocusedMs() {
		return focusedMs;
	}

	public void setFocusedMs(long focusedMs) {
		this.focusedMs = focusedMs;
	}

	public long getRestingMs() {
		return restingMs;
	}

	public void setRestingMs(long restingMs) {
		this.restingMs = restingMs;
	}
}
