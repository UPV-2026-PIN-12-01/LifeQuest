package com.lifequest.model.dto;

import java.time.Instant;

public record BattleInvitationDto(
        long invitationId,
        Long challengerId,
        String challengerName,
        String challengerClass,
        int challengerLevel,
        Instant createdAt) {
}
