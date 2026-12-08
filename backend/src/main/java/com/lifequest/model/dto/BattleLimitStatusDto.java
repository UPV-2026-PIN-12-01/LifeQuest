package com.lifequest.model.dto;

public record BattleLimitStatusDto(
		boolean local,
		long monsterBattlesUsed,
		int monsterBattlesLimit,
		long bossBattlesUsed,
		int bossBattlesLimit,
		String message) {
}
