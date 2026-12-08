package com.lifequest.model.entity;

import java.util.ArrayList;
import java.util.List;

// What a duel needs to keep between requests, stored as jsonb in duels.state: both fighters as they were
// when the duel was accepted (fighters[0] is the challenger) and the log, one list of lines per turn.
public class DuelState {

	private List<DuelFighter> fighters = new ArrayList<>();
	private List<List<String>> turns = new ArrayList<>();

	public List<DuelFighter> getFighters() {
		return fighters;
	}

	public void setFighters(List<DuelFighter> fighters) {
		this.fighters = fighters;
	}

	public List<List<String>> getTurns() {
		return turns;
	}

	public void setTurns(List<List<String>> turns) {
		this.turns = turns;
	}

	public DuelFighter fighter(Long userId) {
		return fighters.stream().filter(f -> userId.equals(f.getUserId())).findFirst().orElse(null);
	}

	public DuelFighter rivalOf(Long userId) {
		return fighters.stream().filter(f -> !userId.equals(f.getUserId())).findFirst().orElse(null);
	}

	// One fighter: stats (equipment included) frozen at acceptance, plus what changes during the duel.
	public static class DuelFighter {
		private Long userId;
		private String name;
		private String playerClass;
		private int level;
		private long maxHp;
		private int maxStamina;
		private int strength;
		private int speed;
		private int wisdom;
		private long hp;
		private int stamina;
		private int potionsLeft;
		// ATTACK, DEFEND or HEAL chosen for the current turn; null until the player picks.
		private String pendingAction;

		public Long getUserId() {
			return userId;
		}

		public void setUserId(Long userId) {
			this.userId = userId;
		}

		public String getName() {
			return name;
		}

		public void setName(String name) {
			this.name = name;
		}

		public String getPlayerClass() {
			return playerClass;
		}

		public void setPlayerClass(String playerClass) {
			this.playerClass = playerClass;
		}

		public int getLevel() {
			return level;
		}

		public void setLevel(int level) {
			this.level = level;
		}

		public long getMaxHp() {
			return maxHp;
		}

		public void setMaxHp(long maxHp) {
			this.maxHp = maxHp;
		}

		public int getMaxStamina() {
			return maxStamina;
		}

		public void setMaxStamina(int maxStamina) {
			this.maxStamina = maxStamina;
		}

		public int getStrength() {
			return strength;
		}

		public void setStrength(int strength) {
			this.strength = strength;
		}

		public int getSpeed() {
			return speed;
		}

		public void setSpeed(int speed) {
			this.speed = speed;
		}

		public int getWisdom() {
			return wisdom;
		}

		public void setWisdom(int wisdom) {
			this.wisdom = wisdom;
		}

		public long getHp() {
			return hp;
		}

		public void setHp(long hp) {
			this.hp = hp;
		}

		public int getStamina() {
			return stamina;
		}

		public void setStamina(int stamina) {
			this.stamina = stamina;
		}

		public int getPotionsLeft() {
			return potionsLeft;
		}

		public void setPotionsLeft(int potionsLeft) {
			this.potionsLeft = potionsLeft;
		}

		public String getPendingAction() {
			return pendingAction;
		}

		public void setPendingAction(String pendingAction) {
			this.pendingAction = pendingAction;
		}
	}
}
