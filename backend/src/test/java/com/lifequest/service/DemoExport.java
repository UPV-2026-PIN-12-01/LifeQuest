package com.lifequest.service;

import com.lifequest.model.dto.CharacterStatsResponse;
import com.lifequest.repository.UserRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

// Explicit local export only. Never exposed as an HTTP endpoint.
@SpringBootTest(properties = "spring.datasource.hikari.read-only=true")
@EnabledIfEnvironmentVariable(named = "DEMO_TEMPLATE_EMAIL", matches = ".+")
class DemoExport {
    @Test
    @Transactional(readOnly = true)
    void export(@Autowired JdbcTemplate db, @Autowired UserRepository users,
            @Autowired CharacterStatsService characters, @Autowired PlayerService players,
            @Autowired TaskService tasks, @Autowired GoalService goals, @Autowired MarketService market,
            @Autowired AchievementService achievements, @Autowired ChallengeService challenges,
            @Autowired ObjectMapper json) throws Exception {
        var id = db.queryForObject("select id from users where email = ?", Long.class,
                System.getenv("DEMO_TEMPLATE_EMAIL"));
        var user = users.findById(id).orElseThrow();
        var stats = CharacterStatsResponse.from(characters.getByUserId(id));
        var today = LocalDate.now();
        var snapshot = new java.util.LinkedHashMap<String, Object>();
        snapshot.put("achievements", achievements.currentAchievements(id));
        snapshot.put("challenges", challenges.findForUser(id, false));
        snapshot.put("xpAccBoost", user.getXpAccBoost());
        snapshot.putAll(Map.of(
                "date", today, "stats", stats, "dayStreak", user.getStreakDays(),
                "taskStreak", user.getTaskStreak(), "quests", players.getDailyQuests(id),
                "market", market.getMarket(id), "goals", goals.findForUser(id, false),
                "history", goals.findForUser(id, true),
                "tasks", tasks.findForUser(id, today.minusDays(45), today.plusDays(14))));
        Files.writeString(Path.of("target/demo.json"), json.writeValueAsString(snapshot));
    }
}
