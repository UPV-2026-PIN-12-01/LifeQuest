package com.lifequest.controller;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.lifequest.config.CorsConfig;
import com.lifequest.config.SecurityConfig;
import com.lifequest.exception.InvalidStateException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.dto.DuelSummaryDto;
import com.lifequest.model.dto.DuelsOverviewDto;
import com.lifequest.model.dto.FriendSummaryDto;
import com.lifequest.service.DuelService;
import com.lifequest.service.UserService;

@WebMvcTest(DuelController.class)
@Import({ SecurityConfig.class, CorsConfig.class })
class DuelControllerTest {

	private static final String AUTH_SUBJECT = "00000000-0000-0000-0000-000000000007";

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private DuelService duelService;

	@MockitoBean
	private UserService userService;

	@BeforeEach
	void loggedInUser() {
		when(userService.getIdByAuthSubject(AUTH_SUBJECT)).thenReturn(7L);
	}

	@Test
	void challengeReturnsCreated() throws Exception {
		when(duelService.challenge(7L, 8L)).thenReturn(new DuelSummaryDto(3L, "PENDING",
				new FriendSummaryDto(8L, "Bruno", "Arquero", null, null, 4), false, null, 0, null, null, false));

		mockMvc.perform(post("/api/duels").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON).content("{\"opponentUserId\":8}"))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.status").value("PENDING"))
				.andExpect(jsonPath("$.rival.playerName").value("Bruno"));
	}

	@Test
	void challengeWithoutOpponentIsBadRequest() throws Exception {
		mockMvc.perform(post("/api/duels").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON).content("{}"))
				.andExpect(status().isBadRequest());
	}

	@Test
	void openDuelBetweenThePairIsConflict() throws Exception {
		when(duelService.challenge(7L, 8L)).thenThrow(new InvalidStateException("Ya tenéis un duelo pendiente o en curso."));

		mockMvc.perform(post("/api/duels").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON).content("{\"opponentUserId\":8}"))
				.andExpect(status().isConflict());
	}

	@Test
	void listsDuels() throws Exception {
		when(duelService.overview(7L)).thenReturn(new DuelsOverviewDto(List.of(), List.of(), List.of(), List.of()));

		mockMvc.perform(get("/api/duels").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT))))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.incoming").isArray());
	}

	@Test
	void someoneElsesDuelIsNotFound() throws Exception {
		when(duelService.get(7L, 9L)).thenThrow(new ResourceNotFoundException("Duel not found"));

		mockMvc.perform(get("/api/duels/9").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT))))
				.andExpect(status().isNotFound());
	}

	@Test
	void actionIsPassedToTheService() throws Exception {
		mockMvc.perform(post("/api/duels/9/action").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT)))
				.contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"DEFEND\"}"))
				.andExpect(status().isOk());
		verify(duelService).act(7L, 9L, "DEFEND");
	}

	@Test
	void declineReturnsNoContent() throws Exception {
		mockMvc.perform(delete("/api/duels/9").with(jwt().jwt(token -> token.subject(AUTH_SUBJECT))))
				.andExpect(status().isNoContent());
		verify(duelService).delete(7L, 9L);
	}

	@Test
	void requiresLogin() throws Exception {
		mockMvc.perform(get("/api/duels")).andExpect(status().isUnauthorized());
	}
}
