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

    public static final double BOOSTER_CONVERSOR= 0.75;

    public static final double MONSTER_LEVEL_CONVERSOR= 0.4;

    public static final double REWARD_CONVERSOR= 0.35;

    public static final int MONSTER_ROAR= 100;

    private final Map<Long, MonsterStatsDto> monsterStats = new ConcurrentHashMap<>();

    public MonsterStatsDto stats[] = new MonsterStatsDto[MONSTER_NAMES.length];

    public final void setUp(){
        stats[0] = new MonsterStatsDto(30, 10, 12, 9, 8, 100L, 50L, 1);
        stats[1] = new MonsterStatsDto(40, 12, 11, 8, 9, 120L, 60L, 3);
        stats[2] = new MonsterStatsDto(45, 10, 10, 15, 7, 150L, 70L, 5);
        stats[3] = new MonsterStatsDto(60, 22, 9, 8, 7, 200L, 90L, 7);
        stats[4] = new MonsterStatsDto(50, 18, 7, 8, 9, 120L, 100L, 9);
        stats[5] = new MonsterStatsDto(35, 14, 9, 11, 8,110L, 85L, 11);
        stats[6] = new MonsterStatsDto(35, 10, 20, 12, 7,200L, 100L, 14);
        stats[7] = new MonsterStatsDto(30, 13, 14, 7, 8,180L, 80L, 17);
        stats[8] = new MonsterStatsDto(45, 15, 15, 12, 12,225L, 120L, 20);
        stats[9] = new MonsterStatsDto(50, 14, 12, 16, 7,250L, 80L, 22);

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
        MonsterStatsDto stats = monsterStats.get(id);
        return new Monster(id, MONSTER_NAMES[id.intValue()], (long)(stats.hp()*booster),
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

    public Long getXpReward(Long id){
        ensureCatalog();
        return monsterStats.get(id).getXpReward() + (int)(monsterStats.get(id).getLevel()*REWARD_CONVERSOR);
    }

    public Long getGoldReward(Long id){
        ensureCatalog();
        return monsterStats.get(id).getGoldReward() + (int)(monsterStats.get(id).getLevel()*REWARD_CONVERSOR);
    }

    private void ensureCatalog() {
        if (monsterStats.isEmpty()) {
            setUp();
        }
    }

}