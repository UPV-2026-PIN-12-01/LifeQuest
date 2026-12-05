package com.lifequest.model.dto;

// One row of an XP ranking. Players with the same total XP share the position (1, 1, 3...).
// relation: ME, FRIEND, OUTGOING (you sent a request), INCOMING (they sent you one) or NONE.
public record RankingEntryDto(
		int position,
		FriendSummaryDto player,
		long xpTotal,
		boolean me,
		String relation) {
}
