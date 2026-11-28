package com.lifequest.model.dto;

import java.util.List;

public record BattleStatusDto(
    int battleId,
    int turn,
    String status,          // "WAIT", "OK", "FINISHED", "SALA_NO_COMPLETA", "BAD"
    boolean finished,
    String winnerParty,     // "PARTY_A", "PARTY_B", "DRAW" o null si sigue en curso
    List<MemberStatusDto> partyA,
    List<MemberStatusDto> partyB,
    List<String> trace
) {
    public record MemberStatusDto(
        Long memberId,
        String name,
        String fighterType,
        long actualHp,
        long maxHp,
        int actualStamina,
        int maxStamina,
        boolean alive
    ) {}
}
