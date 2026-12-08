package com.lifequest.model.dto;

import java.util.List;

// incoming/outgoing: pending challenges; active: duels being played; recent: the last finished ones.
public record DuelsOverviewDto(
		List<DuelSummaryDto> incoming,
		List<DuelSummaryDto> outgoing,
		List<DuelSummaryDto> active,
		List<DuelSummaryDto> recent) {
}
