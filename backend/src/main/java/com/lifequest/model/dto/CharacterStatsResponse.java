package com.lifequest.model.dto;

import com.lifequest.model.entity.battleSystem.PlayerPassives;
import com.lifequest.model.entity.*;

public record CharacterStatsResponse (
        Long userId,
        String playerName,
        Long hp,
        Integer strength,
        Integer speed,
        Integer stamina,
        Integer wisdom,
        Integer level,
        Long xpTotal,
        Long xpCurrent,
        Long gold,
        PlayerClass playerClass,
        String playerClassLabel,
        String passive,
        String passiveDescription    
){
public static CharacterStatsResponse from(CharacterStats stats) {
        PlayerClass resolvedClass = stats.getPlayerClass() != null
                ? stats.getPlayerClass()
                : PlayerClass.knight;

        return new CharacterStatsResponse(
                stats.getUserId(),
                stats.getPlayerName(),
                stats.getHp(),
                stats.getStrength(),
                stats.getSpeed(),
                stats.getStamina(),
                stats.getWisdom(),
                stats.getLevel(),
                stats.getXpTotal(),
                stats.getXpCurrent(),
                stats.getGold(),
                resolvedClass,
                resolvedClass.displayName(),
                PlayerPassives.getPassiveByClass(stats.getPlayerClass()).getLabel(),
                PlayerPassives.getPassiveByClass(stats.getPlayerClass()).getDescription()
                
        );
    }
}
