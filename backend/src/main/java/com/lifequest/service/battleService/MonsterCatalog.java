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

    private final Map<Long, MonsterStatsDto> monsterStats = new ConcurrentHashMap<>();

    public MonsterStatsDto stats[] = new MonsterStatsDto[MONSTER_NAMES.length];

    public final void setUp(){
        //Monster table, hay que refactorizarlo
        stats[0] = new MonsterStatsDto(30, 10, 12, 9, 8, 100L, 100L);
        stats[1] = new MonsterStatsDto(40, 12, 8, 6, 9, 120L, 120L);
        stats[2] = new MonsterStatsDto(45, 10, 10, 15, 7, 150L, 120L);
        stats[3] = new MonsterStatsDto(60, 22, 5, 5, 7, 200L, 200L);
        stats[4] = new MonsterStatsDto(50, 17, 5, 8, 8, 120L, 100L);
        stats[5] = new MonsterStatsDto(35, 14, 9, 11, 7,110L, 130L);
        stats[6] = new MonsterStatsDto(25, 10, 20, 12, 9,200L, 200L);
        stats[7] = new MonsterStatsDto(25, 11, 14, 7, 11,180L, 140L);
        stats[8] = new MonsterStatsDto(45, 15, 11, 8, 11,120L, 110L);
        stats[9] = new MonsterStatsDto(50, 10, 13, 8, 7,300L, 80L);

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
        double booster = 1 + (level*0.35);
        MonsterStatsDto stats = monsterStats.get(id);
        return new Monster(id, MONSTER_NAMES[id.intValue()], (long)(stats.hp()*booster),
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