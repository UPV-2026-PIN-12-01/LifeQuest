package com.lifequest.model.dto;

import jakarta.validation.constraints.NotBlank;

// action: ATTACK, DEFEND or HEAL (uses one of the 3 duel potions).
public record DuelActionRequestDto(@NotBlank String action) {
}
