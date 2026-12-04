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
        "Rey Ogro",  //3th as last
    };

    private final Map<Long, MonsterStatsDto> monsterStats = new ConcurrentHashMap<>();

    public MonsterStatsDto stats[] = new MonsterStatsDto[BOSS_NAMES.length];

    public final void setUp(){
        //Monster table, hay que refactorizarlo
        stats[0] = new MonsterStatsDto(300, 50, 50, 50, 70, 500L, 500L);
        stats[1] = new MonsterStatsDto(400, 60, 80, 60, 70, 620L, 620L);
        stats[2] = new MonsterStatsDto(450, 50, 50, 50, 70, 750L, 750L);

        for (Long i=0L; i<stats.length; i++){
            monsterStats.put(i, stats[(int)(long)i]);
        }
    }

    public Monster getMonsterStatsById(Long id, int level){
        if (monsterStats.isEmpty())
            setUp();
        if (id == null || !monsterStats.containsKey(id)) {
            throw new InvalidRequestException("Jefe no encontrado: " + id);
        }
        double booster = 1 + (level*0.1);
        MonsterStatsDto stats = monsterStats.get(id);
        return new Monster(id, BOSS_NAMES[id.intValue()], (long)(stats.hp()*booster),
                (int)(stats.strength()*booster), (int)(stats.stamina()*booster),
                (int)(stats.speed()*booster), (int)(stats.wisdom()*booster), 10);
    }

    public Long getXpReward(Long id){
        ensureCatalog();
        return monsterStats.get(id).getXpReward();
    }

    public Long getGoldReward(Long id){
        ensureCatalog();
        return monsterStats.get(id).getGoldReward();
    }

    private void ensureCatalog() {
        if (monsterStats.isEmpty()) {
            setUp();
        }
    }

}