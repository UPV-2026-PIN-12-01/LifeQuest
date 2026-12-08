
package com.lifequest.model.dto;

import jakarta.validation.constraints.Min;

public record MonsterStatsDto (
		@Min(0) long hp,
		@Min(0) int strength,
		@Min(0) int speed,
		@Min(0) int stamina,
		@Min(0) int wisdom,
        @Min(0) Long xpReward,
        @Min(0) Long goldReward,
        @Min(0) int baseLevel
    ){
        public Long getXpReward(){
            return this.xpReward;
        }
        public Long getGoldReward(){
            return this.goldReward;
        }
        public int getLevel(){
            return this.baseLevel;
        }
}