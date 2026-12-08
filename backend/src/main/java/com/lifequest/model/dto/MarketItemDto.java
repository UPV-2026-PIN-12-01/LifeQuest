package com.lifequest.model.dto;

import java.util.List;

public record MarketItemDto(
		String id,
		String catalogId,
		String name,
		String icon,
		String category,
		String rarity,
		int level,
		int maxLevel,
		int baseUpgradePrice,
		Long upgradeCost,
		List<String> stats,
		List<String> nextLevelStats,
		Integer heal,
		Integer staminaRestore,
		int buyPrice,
		boolean equipped,
		String passive,
		String passive_description,
		String itemClass,
		int quantity
	) {
}
