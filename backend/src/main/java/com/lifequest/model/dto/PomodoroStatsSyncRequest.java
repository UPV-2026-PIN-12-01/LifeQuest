package com.lifequest.model.dto;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PomodoroStatsSyncRequest(
		@NotNull UUID deviceId,
		@NotEmpty @Size(max = 366) List<@NotNull @Valid PomodoroStatsDay> entries) {
}
