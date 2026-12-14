package com.lifequest.model.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record PomodoroStatsDay(
		@NotNull LocalDate localDate,
		@Min(0) @Max(172_800_000L) long focusedMs,
		@Min(0) @Max(172_800_000L) long restingMs) {
}
