package com.lifequest.model.dto;

// A duel in a list. incoming: the rival challenged you and it is waiting for your answer.
// outcome (WON, LOST or DRAW) is only set once the duel is FINISHED.
// awaitingMe: the duel is ACTIVE and you have not chosen this turn's action yet (used for "your turn" notifications).
public record DuelSummaryDto(
		Long id,
		String status,
		FriendSummaryDto rival,
		boolean incoming,
		String outcome,
		int turn,
		String createdAt,
		String finishedAt,
		boolean awaitingMe) {
}
