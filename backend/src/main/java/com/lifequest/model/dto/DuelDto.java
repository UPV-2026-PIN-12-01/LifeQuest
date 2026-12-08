package com.lifequest.model.dto;

import java.util.List;

// A duel as one of its two players sees it. me/rivalFighter are null while it is PENDING.
// turnDeadline: when the current turn is played even if someone has not chosen (they get ATTACK);
// serverTime lets the client show the countdown without trusting its own clock.
public record DuelDto(
		Long id,
		String status,
		FriendSummaryDto rival,
		boolean incoming,
		String outcome,
		int turn,
		int maxTurns,
		int turnSeconds,
		String turnDeadline,
		String serverTime,
		DuelFighterDto me,
		DuelFighterDto rivalFighter,
		String myAction,
		List<DuelTurnDto> turns,
		String createdAt,
		String finishedAt) {
}
