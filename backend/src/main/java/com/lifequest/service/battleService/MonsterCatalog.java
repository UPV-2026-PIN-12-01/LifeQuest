package com.lifequest.service.battleService;

import com.lifequest.model.dto.CharacterStatsDto;
import com.lifequest.model.entity.battleSystem.*;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class MonsterCatalog {
    public static final String[] MONSTER_NAMES = {
        "Goblin", 
        "Orc", 
        "Troll", 
        "Dragon", 
        "Vampire", 
        "Werewolf", 
        "Zombie", 
        "Skeleton", 
        "Demon", 
        "Giant Spider" //10th as last
    };

    private final Map<Long, CharacterStatsDto> monsterStats = new ConcurrentHashMap<>();

    public CharacterStatsDto stats[] = new CharacterStatsDto[MONSTER_NAMES.length];

    public final void setUp(){
        //Monster table, hay que refactorizarlo
        stats[0] = new CharacterStatsDto(30, 10, 5, 5, 7);
        stats[1] = new CharacterStatsDto(40, 12, 8, 6, 7);
        stats[2] = new CharacterStatsDto(45, 10, 5, 5, 7);
        stats[3] = new CharacterStatsDto(60, 15, 5, 5, 7);
        stats[4] = new CharacterStatsDto(50, 17, 5, 6, 8);
        stats[5] = new CharacterStatsDto(35, 14, 9, 5, 7);
        stats[6] = new CharacterStatsDto(25, 10, 5, 5, 9);
        stats[7] = new CharacterStatsDto(25, 11, 5, 7, 7);
        stats[8] = new CharacterStatsDto(45, 10, 11, 5, 11);
        stats[9] = new CharacterStatsDto(50, 12, 5, 8, 7);

        for (Long i=0L; i<stats.length; i++){
            monsterStats.put(i, stats[(int)(long)i]);
        }
    }

    public Monster getMonsterStatsById(Long id){
        if (monsterStats.size()==0)
            setUp();
        CharacterStatsDto stats = monsterStats.get(id);
        Monster monster = new Monster(id, MONSTER_NAMES[(int)(long)id], stats.hp(), stats.strength(), stats.stamina(), stats.speed(), stats.wisdom(), 10);
        return monster;
    }

}