package com.lifequest.service.battleService;

import com.lifequest.model.dto.MonsterStatsDto;
import com.lifequest.model.entity.battleSystem.*;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class BossCatalog {
    public static final String[] MONSTER_NAMES = {
        "Dragón infernal", 
        "Señor de la montaña", 
        "Rey Ogro",  //3th as last
    };

    private final Map<Long, MonsterStatsDto> monsterStats = new ConcurrentHashMap<>();

    public MonsterStatsDto stats[] = new MonsterStatsDto[MONSTER_NAMES.length];

    public final void setUp(){
        //Monster table, hay que refactorizarlo
        stats[0] = new MonsterStatsDto(300, 100, 50, 50, 70, 500L, 500L);
        stats[1] = new MonsterStatsDto(400, 120, 80, 60, 70, 620L, 620L);
        stats[2] = new MonsterStatsDto(450, 100, 50, 50, 70, 750L, 750L);

        for (Long i=0L; i<stats.length; i++){
            monsterStats.put(i, stats[(int)(long)i]);
        }
    }

    public Monster getMonsterStatsById(Long id, int level){
        if (monsterStats.size()==0)
            setUp();
        double booster = 1 + (level*0.1);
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