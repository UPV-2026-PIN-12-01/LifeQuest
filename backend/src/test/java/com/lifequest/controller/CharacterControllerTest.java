package com.lifequest.controller;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.lifequest.config.CorsConfig;
import com.lifequest.config.SecurityConfig;
import com.lifequest.model.dto.PomodoroStatsDay;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.dto.PomodoroStatsEntry;
import com.lifequest.model.dto.PomodoroStatsSyncRequest;
import com.lifequest.service.CharacterStatsService;
import com.lifequest.service.PomodoroStatsService;
import com.lifequest.service.UserService;

@WebMvcTest(CharacterController.class)
@Import({ SecurityConfig.class, CorsConfig.class })
class CharacterControllerTest {

	private static final String AUTH_SUBJECT = "00000000-0000-0000-0000-000000000007";

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private CharacterStatsService characterStatsService;

	@MockitoBean
	private PomodoroStatsService pomodoroStatsService;

	@MockitoBean
	private UserService userService;

	@Test
	void returnsAuthenticatedUserIdInCharacterStatsResponse() throws Exception {
		CharacterStats stats = new CharacterStats();
		stats.setUserId(7L);
		stats.setPlayerName("Aventurero");
		when(userService.getIdByAuthSubject(AUTH_SUBJECT)).thenReturn(7L);
		when(characterStatsService.getByUserId(7L)).thenReturn(stats);

		mockMvc.perform(get("/api/character/stats")
				.with(jwt().jwt(token -> token.subject(AUTH_SUBJECT))))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.userId").value(7))
				.andExpect(jsonPath("$.playerName").value("Aventurero"));
	}

	@Test
	void addsStatsToTheAuthenticatedCharacter() throws Exception {
		CharacterStats stats = new CharacterStats();
		stats.setHp(22L);
		stats.setStrength(8);
		when(userService.getIdByAuthSubject(AUTH_SUBJECT)).thenReturn(7L);
		when(characterStatsService.increaseCharacterStats(7L, 2, 3, 0, 1, 0)).thenReturn(stats);

		mockMvc.perform(post("/api/character/stats").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"hp":2,"strength":3,"speed":0,"stamina":1,"wisdom":0}
						"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.hp").value(22))
				.andExpect(jsonPath("$.strength").value(8));

		verify(characterStatsService).increaseCharacterStats(7L, 2, 3, 0, 1, 0);
	}

	@Test
	void rejectsNegativeStatIncrements() throws Exception {
		mockMvc.perform(post("/api/character/stats").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"hp":-1,"strength":0,"speed":0,"stamina":0,"wisdom":0}
						"""))
				.andExpect(status().isBadRequest());

		verify(characterStatsService, never()).increaseCharacterStats(7L, -1, 0, 0, 0, 0);
	}

	@Test
	void awardsFiveBaseXpPerCompletedPomodoroRound() throws Exception {
		when(userService.getIdByAuthSubject(AUTH_SUBJECT)).thenReturn(7L);
		when(characterStatsService.addPomodoroXp(7L, 2)).thenReturn(10L);

		mockMvc.perform(post("/api/character/pomodoro-xp").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"completedRounds":2}
						"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").value(10));

		verify(characterStatsService).addPomodoroXp(7L, 2);
	}

	@Test
	void rejectsInvalidPomodoroRoundCount() throws Exception {
		mockMvc.perform(post("/api/character/pomodoro-xp").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"completedRounds":0}
						"""))
				.andExpect(status().isBadRequest());

		verify(characterStatsService, never()).addPomodoroXp(7L, 0);
	}

	@Test
	void returnsOtherDevicePomodoroTotalsForAuthenticatedUser() throws Exception {
		UUID deviceId = UUID.fromString("33333333-3333-4333-8333-333333333333");
		when(userService.getIdByAuthSubject(AUTH_SUBJECT)).thenReturn(7L);
		when(pomodoroStatsService.getOtherDeviceTotals(
				7L, LocalDate.parse("2026-12-01"), LocalDate.parse("2026-12-14"), deviceId))
				.thenReturn(List.of(new PomodoroStatsEntry(LocalDate.parse("2026-12-14"), 60_000L, 30_000L)));

		mockMvc.perform(get("/api/character/pomodoro-stats")
				.with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.param("from", "2026-12-01")
				.param("to", "2026-12-14")
				.param("deviceId", deviceId.toString()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].localDate").value("2026-12-14"))
				.andExpect(jsonPath("$[0].focusedMs").value(60_000))
				.andExpect(jsonPath("$[0].restingMs").value(30_000));
	}

	@Test
	void syncsPomodoroDailySnapshotsForAuthenticatedUser() throws Exception {
		UUID deviceId = UUID.fromString("33333333-3333-4333-8333-333333333333");
		when(userService.getIdByAuthSubject(AUTH_SUBJECT)).thenReturn(7L);

		mockMvc.perform(put("/api/character/pomodoro-stats")
				.with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"deviceId":"33333333-3333-4333-8333-333333333333","entries":[
							{"localDate":"2026-12-14","focusedMs":60000,"restingMs":30000}
						]}
						"""))
				.andExpect(status().isNoContent());

		verify(pomodoroStatsService).syncDailySnapshots(
				7L,
				new PomodoroStatsSyncRequest(
						deviceId,
						List.of(new PomodoroStatsDay(
								LocalDate.parse("2026-12-14"), 60_000L, 30_000L))));
	}

	@Test
	void rejectsNegativePomodoroStatistics() throws Exception {
		mockMvc.perform(put("/api/character/pomodoro-stats")
				.with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"deviceId":"33333333-3333-4333-8333-333333333333","entries":[
							{"localDate":"2026-12-14","focusedMs":-1,"restingMs":0}
						]}
						"""))
				.andExpect(status().isBadRequest());

		verify(pomodoroStatsService, never()).syncDailySnapshots(
				org.mockito.ArgumentMatchers.anyLong(),
				org.mockito.ArgumentMatchers.any(PomodoroStatsSyncRequest.class));
	}
}
