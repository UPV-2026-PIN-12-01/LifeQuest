package com.lifequest.model.dto;

import java.util.List;

// An XP ranking plus the logged-in player's own row, so they see their position even outside the list.
// totalPlayers counts everyone in that ranking; nextPosition and xpToNextPosition say how much total XP
// the user needs to reach the next position up (both null when they are already first).
public record RankingDto(
		List<RankingEntryDto> entries,
		RankingEntryDto me,
		long totalPlayers,
		Integer nextPosition,
		Long xpToNextPosition) {
}
