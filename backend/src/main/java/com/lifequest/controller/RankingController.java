package com.lifequest.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lifequest.model.dto.RankingDto;
import com.lifequest.service.RankingService;
import com.lifequest.service.UserService;

@RestController
@RequestMapping("/api/rankings")
public class RankingController {

	private final RankingService rankingService;
	private final UserService userService;

	public RankingController(RankingService rankingService, UserService userService) {
		this.rankingService = rankingService;
		this.userService = userService;
	}

	// Top 20 players by total XP.
	@GetMapping("/global")
	public RankingDto global(@AuthenticationPrincipal Jwt jwt) {
		return rankingService.global(userId(jwt));
	}

	// The logged-in player and their friends by total XP.
	@GetMapping("/friends")
	public RankingDto friends(@AuthenticationPrincipal Jwt jwt) {
		return rankingService.friends(userId(jwt));
	}

	private Long userId(Jwt jwt) {
		return userService.getIdByAuthSubject(jwt.getSubject());
	}
}
