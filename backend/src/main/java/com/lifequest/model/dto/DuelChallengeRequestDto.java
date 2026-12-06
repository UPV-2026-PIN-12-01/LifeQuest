package com.lifequest.model.dto;

import jakarta.validation.constraints.NotNull;

public record DuelChallengeRequestDto(@NotNull Long opponentUserId) {
}
