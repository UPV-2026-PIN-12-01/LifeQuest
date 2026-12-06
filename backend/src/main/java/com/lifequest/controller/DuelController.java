package com.lifequest.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.lifequest.model.dto.DuelActionRequestDto;
import com.lifequest.model.dto.DuelChallengeRequestDto;
import com.lifequest.model.dto.DuelDto;
import com.lifequest.model.dto.DuelSummaryDto;
import com.lifequest.model.dto.DuelsOverviewDto;
import com.lifequest.service.DuelService;
import com.lifequest.service.UserService;

import jakarta.validation.Valid;

// Duels between friends. Duels you are not part of answer 404.
@RestController
@RequestMapping("/api/duels")
public class DuelController {

	private final DuelService duelService;
	private final UserService userService;

	public DuelController(DuelService duelService, UserService userService) {
		this.duelService = duelService;
		this.userService = userService;
	}

	@GetMapping
	public DuelsOverviewDto overview(@AuthenticationPrincipal Jwt jwt) {
		return duelService.overview(userId(jwt));
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public DuelSummaryDto challenge(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody DuelChallengeRequestDto request) {
		return duelService.challenge(userId(jwt), request.opponentUserId());
	}

	@GetMapping("/{duelId:\\d+}")
	public DuelDto get(@AuthenticationPrincipal Jwt jwt, @PathVariable Long duelId) {
		return duelService.get(userId(jwt), duelId);
	}

	@PostMapping("/{duelId:\\d+}/accept")
	public DuelDto accept(@AuthenticationPrincipal Jwt jwt, @PathVariable Long duelId) {
		return duelService.accept(userId(jwt), duelId);
	}

	// Declines a challenge you received or cancels one you sent.
	@DeleteMapping("/{duelId:\\d+}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long duelId) {
		duelService.delete(userId(jwt), duelId);
	}

	@PostMapping("/{duelId:\\d+}/action")
	public DuelDto act(@AuthenticationPrincipal Jwt jwt, @PathVariable Long duelId,
			@Valid @RequestBody DuelActionRequestDto request) {
		return duelService.act(userId(jwt), duelId, request.action());
	}

	private Long userId(Jwt jwt) {
		return userService.getIdByAuthSubject(jwt.getSubject());
	}
}
