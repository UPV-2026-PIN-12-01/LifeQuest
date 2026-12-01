package com.lifequest.model.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public record PomodoroXpRequest(
		@Min(1) @Max(1000) int completedRounds) {
}
