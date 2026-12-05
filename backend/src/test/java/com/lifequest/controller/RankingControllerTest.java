package com.lifequest.controller;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.lifequest.config.CorsConfig;
import com.lifequest.config.SecurityConfig;
import com.lifequest.model.dto.FriendSummaryDto;
import com.lifequest.model.dto.RankingDto;
import com.lifequest.model.dto.RankingEntryDto;
import com.lifequest.service.RankingService;
import com.lifequest.service.UserService;

@WebMvcTest(RankingController.class)
@Import({ SecurityConfig.class, CorsConfig.class })
class RankingControllerTest {

	private static final String AUTH_SUBJECT = "00000000-0000-0000-0000-000000000007";

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private RankingService rankingService;

	@MockitoBean
	private UserService userService;

	@BeforeEach
	void loggedInUser() {
		when(userService.getIdByAuthSubject(AUTH_SUBJECT)).thenReturn(7L);
	}

	@Test
	void globalRanking() throws Exception {
		RankingEntryDto me = new RankingEntryDto(1,
				new FriendSummaryDto(7L, "Hero-test-can-delete-later", "Caballero", "⚔️", null, 3), 120, true, "ME");
		when(rankingService.global(7L)).thenReturn(new RankingDto(List.of(me), me, 1, null, null));

		mockMvc.perform(get("/api/rankings/global").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT))))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.entries[0].player.playerName").value("Hero-test-can-delete-later"))
				.andExpect(jsonPath("$.entries[0].xpTotal").value(120))
				.andExpect(jsonPath("$.me.position").value(1));
	}

	@Test
	void friendsRanking() throws Exception {
		when(rankingService.friends(7L)).thenReturn(new RankingDto(List.of(), null, 0, null, null));

		mockMvc.perform(get("/api/rankings/friends").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT))))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.entries").isEmpty());
	}

	@Test
	void requiresLogin() throws Exception {
		mockMvc.perform(get("/api/rankings/global")).andExpect(status().isUnauthorized());
	}
}
