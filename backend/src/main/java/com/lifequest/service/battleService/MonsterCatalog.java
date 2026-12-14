package com.lifequest.service.battleService;

import com.lifequest.model.dto.MonsterStatsDto;
import com.lifequest.model.entity.battleSystem.*;
import com.lifequest.exception.InvalidRequestException;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class MonsterCatalog {
    public static final String[] MONSTER_NAMES = {
        "Duende salvaje", 
        "Lobo sombrío", 
        "Esqueleto guardián", 
        "Troll del pantano", 
        "Vampiro", 
        "Werewolf", 
        "Zombi", 
        "Esqueleto oscuro", 
        "Demonio", 
        "Araña gigante" //10th as last
    };

    public static final double BOOSTER_CONVERSOR= 0.65;

    public static final double MONSTER_LEVEL_CONVERSOR= 0.7;

    public static final double REWARD_CONVERSOR= 0.25;

    public static final int MONSTER_ROAR= 100;

    private final Map<Long, MonsterStatsDto> monsterStats = new ConcurrentHashMap<>();

    public MonsterStatsDto stats[] = new MonsterStatsDto[MONSTER_NAMES.length];

    public final void setUp(){
        stats[0] = new MonsterStatsDto(22, 5, 6, 5, 4, 40L, 20L, 3);
        stats[1] = new MonsterStatsDto(27, 6, 6, 4, 5, 50L, 25L, 7);
        stats[2] = new MonsterStatsDto(25, 5, 5, 8, 4, 70L, 30L, 12);
        stats[3] = new MonsterStatsDto(30, 10, 4, 4, 3, 100L, 40L, 18);
        stats[4] = new MonsterStatsDto(31, 7, 6, 8, 5, 90L, 35L, 25);
        stats[5] = new MonsterStatsDto(23, 7, 7, 11, 5,100L, 40L, 34);
        stats[6] = new MonsterStatsDto(22, 5, 5, 10, 4,100L, 45L, 46);
        stats[7] = new MonsterStatsDto(20, 7, 7, 5, 4,105L, 40L, 62);
        stats[8] = new MonsterStatsDto(28, 6, 6, 6, 6,120L, 50L, 80);
        stats[9] = new MonsterStatsDto(32, 7, 6, 8, 4,110L, 45L, 99);

        for (Long i=0L; i<stats.length; i++){
            monsterStats.put(i, stats[(int)(long)i]);
        }
    }

    public Monster getMonsterStatsById(Long id, int level){
        if (monsterStats.isEmpty())
            setUp();

        if (id == null || !monsterStats.containsKey(id)) {
            throw new InvalidRequestException("Monstruo no encontrado: " + id);
        }
        double booster = 1 + (getMonsterLevelById(id, level)*BOOSTER_CONVERSOR);
        booster = Math.pow(booster, 1.125)-0.25;
        MonsterStatsDto stats = monsterStats.get(id);
        return new Monster(id, MONSTER_NAMES[id.intValue()], (long)(stats.hp()*0.85*booster),
                (int)(stats.strength()*booster), (int)(stats.stamina()*booster),
                (int)(stats.speed()*booster), (int)(stats.wisdom()*booster), MONSTER_ROAR);
    }

    public int getMonsterLevelById(Long id, int level){
        ensureCatalog();
        if (id == null || !monsterStats.containsKey(id)) {
            throw new InvalidRequestException("Monstruo no encontrado: " + id);
        }
        int baseLevel = monsterStats.get(id).getLevel();

        return (int)((level*MONSTER_LEVEL_CONVERSOR + baseLevel));
    }

    public Long getXpReward(Long id, int level){
        ensureCatalog();
        int extraReward = getMonsterLevelById(id, level);
        return monsterStats.get(id).getXpReward() + (int)(extraReward*REWARD_CONVERSOR);
    }

    public Long getGoldReward(Long id, int level){
        ensureCatalog();
        int extraReward = getMonsterLevelById(id, level);
        return monsterStats.get(id).getGoldReward() + (int)(extraReward*REWARD_CONVERSOR*0.65);
    }

    private void ensureCatalog() {
        if (monsterStats.isEmpty()) {
            setUp();
        }
    }

}