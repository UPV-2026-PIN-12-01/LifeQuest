package com.lifequest.model.dto;

import java.time.Instant;
import java.util.List;

import com.lifequest.model.entity.battleSystem.PlayerPassives;

public record BattleStatusDto(
    int battleId,
    int turn,
    String status,          // "WAIT", "OK", "FINISHED", "SALA_NO_COMPLETA", "BAD"
    boolean finished,
    String winnerParty,     // "PARTY_A", "PARTY_B", "DRAW" o null si sigue en curso
    List<MemberStatusDto> partyA,
    List<MemberStatusDto> partyB,
    List<String> trace,
    Long xpReward,
    Long goldReward,
    Long creatorId,
    Instant firstTurnDeadline
) {
    public record MemberStatusDto(
        Long memberId,
        String name,
        String fighterType,
        long actualHp,
        long maxHp,
        int actualStamina,
        int maxStamina,
        int strength,
        int speed,
        int wisdom,
        boolean alive,
        int level,
        String passive,
        String passiveDescription,
        String playerClass,
        boolean commandSubmitted,
        int attackStaminaCost
    ) {}
}
