package com.lifequest.service.battleService;

import com.lifequest.model.dto.MonsterStatsDto;
import com.lifequest.model.entity.battleSystem.*;
import com.lifequest.exception.InvalidRequestException;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class BossCatalog {
    public static final String[] BOSS_NAMES = {
        "Dragón infernal", 
        "Señor de la montaña", 
        "Rey Troll",
    };

    public static final BossPassives[] BOSS_PASSIVES = {
        BossPassives.DRAGON_FURY, 
        BossPassives.ROCK_SKIN, 
        BossPassives.TROLL_HELP,  //3th as last
    };

    private final Map<Long, MonsterStatsDto> bossStats = new ConcurrentHashMap<>();

    public MonsterStatsDto stats[] = new MonsterStatsDto[BOSS_NAMES.length];

    public static final double BOOSTER_CONVERSOR= 0.125;

    public static final double BOSS_LEVEL_CONVERSOR= 1.5;
    
    public static final int BOSS_ROAR= 100;

    public static final double REWARD_CONVERSOR = 0.5;

    public final void setUp(){
        stats[0] = new MonsterStatsDto(300, 50, 50, 50, 70, 300L, 200L, 25);
        stats[1] = new MonsterStatsDto(400, 60, 40, 70, 60, 325L, 215L, 30);
        stats[2] = new MonsterStatsDto(450, 60, 60, 50, 50, 375L, 250L, 35);

        for (Long i=0L; i<stats.length; i++){
            bossStats.put(i, stats[(int)(long)i]);
        }
    }

    public Boss getBossStatsById(Long id, int level){
        if (bossStats.isEmpty())
            setUp();
        if (id == null || !bossStats.containsKey(id)) {
            throw new InvalidRequestException("Jefe no encontrado: " + id);
        }
        double booster = 1 + (level*BOOSTER_CONVERSOR);
        booster = Math.pow(booster, 1.05);
        MonsterStatsDto stats = bossStats.get(id);
        return new Boss(id, BOSS_NAMES[id.intValue()], (long)(stats.hp()*booster),
                (int)(stats.strength()*booster), (int)(stats.stamina()*booster),
                (int)(stats.speed()*booster), (int)(stats.wisdom()*booster), BOSS_ROAR, BOSS_PASSIVES[id.intValue()]);
    }

    public int getBossLevelById(Long id, int level){
        ensureCatalog();
        if (id == null || !bossStats.containsKey(id)) {
            throw new InvalidRequestException("Jefe no encontrado: " + id);
        }
        int baseLevel = bossStats.get(id).getLevel();

        return (int)((level*BOSS_LEVEL_CONVERSOR + baseLevel));
    }

    public Long getXpReward(Long id, int level){
        ensureCatalog();
        int extraReward = getBossLevelById(id, level);
        return bossStats.get(id).getXpReward() + + (int)(extraReward*REWARD_CONVERSOR);
    }

    public Long getGoldReward(Long id, int level){
        ensureCatalog();
        int extraReward = getBossLevelById(id, level);
        return bossStats.get(id).getGoldReward() + + (int)(extraReward*REWARD_CONVERSOR*0.75);
    }

    private void ensureCatalog() {
        if (bossStats.isEmpty()) {
            setUp();
        }
    }

}