package com.lifequest.service.battleService;

import com.lifequest.model.dto.MonsterStatsDto;
import com.lifequest.model.entity.battleSystem.*;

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

    private final Map<Long, MonsterStatsDto> monsterStats = new ConcurrentHashMap<>();

    public MonsterStatsDto stats[] = new MonsterStatsDto[MONSTER_NAMES.length];

    public final void setUp(){
        //Monster table, hay que refactorizarlo
        stats[0] = new MonsterStatsDto(30, 10, 5, 5, 7, 100L, 100L);
        stats[1] = new MonsterStatsDto(40, 12, 8, 6, 7, 120L, 120L);
        stats[2] = new MonsterStatsDto(45, 10, 5, 5, 7, 150L, 120L);
        stats[3] = new MonsterStatsDto(60, 15, 5, 5, 7, 200L, 200L);
        stats[4] = new MonsterStatsDto(50, 17, 5, 6, 8, 120L, 100L);
        stats[5] = new MonsterStatsDto(35, 14, 9, 5, 7,110L, 130L);
        stats[6] = new MonsterStatsDto(25, 10, 5, 5, 9,200L, 200L);
        stats[7] = new MonsterStatsDto(25, 11, 5, 7, 7,180L, 140L);
        stats[8] = new MonsterStatsDto(45, 10, 11, 5, 11,120L, 110L);
        stats[9] = new MonsterStatsDto(50, 12, 5, 8, 7,300L, 80L);

        for (Long i=0L; i<stats.length; i++){
            monsterStats.put(i, stats[(int)(long)i]);
        }
    }

    public Monster getMonsterStatsById(Long id, int level){
        if (monsterStats.size()==0)
            setUp();

        double booster = 1 + (level*0.01);
        MonsterStatsDto stats = monsterStats.get(id);
        Monster monster = new Monster(id, MONSTER_NAMES[(int)(long)id], (long)(stats.hp()*booster), (int)(stats.strength()*booster), (int)(stats.stamina()*booster), (int)(stats.speed()*booster), (int)(stats.wisdom()*booster), 10);
        return monster;
    }

    public Long getXpReward(Long id){
        return monsterStats.get(id).getXpReward();
    }

    public Long getGoldReward(Long id){
        return monsterStats.get(id).getGoldReward();
    }

}