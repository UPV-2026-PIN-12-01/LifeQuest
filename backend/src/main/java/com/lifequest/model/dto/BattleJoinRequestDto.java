package com.lifequest.model.dto;

public record BattleJoinRequestDto(
        Long memberId,
        String playerName,
        String playerClass,
        int level,
        long hp,
        int strength,
        int speed,
        int stamina,
        int wisdom,
        String proposedSide) {
}
