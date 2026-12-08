package com.lifequest.model.dto;

// One side of a duel. actionChosen says whether the player has picked this turn's action, never which one.
public record DuelFighterDto(
		Long userId,
		String name,
		String playerClass,
		int level,
		long hp,
		long maxHp,
		int stamina,
		int maxStamina,
		int strength,
		int speed,
		int wisdom,
		int potionsLeft,
		String passive,
		String passiveDescription,
		int attackStaminaCost,
		boolean actionChosen) {
}
