package com.lifequest.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lifequest.model.dto.FriendSummaryDto;
import com.lifequest.model.dto.RankingDto;
import com.lifequest.model.dto.RankingEntryDto;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.repository.CharacterStatsRepository;

// Rankings by total XP (xpTotal of character_stats): the global top and the user plus their friends.
@Service
public class RankingService {

	static final int GLOBAL_LIMIT = 20;
	static final String ME = "ME";
	static final String FRIEND = "FRIEND";
	static final String NONE = "NONE";

	private static final Comparator<CharacterStats> BY_XP_TOTAL = Comparator
			.comparingLong(RankingService::xpTotal).reversed()
			.thenComparing(CharacterStats::getPlayerName, String.CASE_INSENSITIVE_ORDER);

	private final CharacterStatsRepository characterStatsRepository;
	private final FriendshipService friendshipService;

	public RankingService(CharacterStatsRepository characterStatsRepository, FriendshipService friendshipService) {
		this.characterStatsRepository = characterStatsRepository;
		this.friendshipService = friendshipService;
	}

	// The GLOBAL_LIMIT players with the most total XP. `me` holds the user's real position even if they are not in it.
	@Transactional(readOnly = true)
	public RankingDto global(Long userId) {
		List<CharacterStats> top = characterStatsRepository.findTopByXpTotal(PageRequest.of(0, GLOBAL_LIMIT));
		List<Long> topIds = top.stream().map(CharacterStats::getUserId).distinct().toList();
		List<RankingEntryDto> entries = rank(top, userId, friendshipService.relations(userId, topIds));
		long totalPlayers = characterStatsRepository.countByUserIdIsNotNull();

		RankingEntryDto me = entries.stream().filter(RankingEntryDto::me).findFirst().orElse(null);
		if (me == null) {
			me = characterStatsRepository.findByUserId(userId)
					.map(stats -> {
						int position = (int) characterStatsRepository.countWithMoreXpTotal(xpTotal(stats)) + 1;
						FriendSummaryDto summary = friendshipService.summaries(List.of(userId)).get(userId);
						return summary == null ? null : new RankingEntryDto(position, summary, xpTotal(stats), true, ME);
					})
					.orElse(null);
		}
		if (me == null) {
			return new RankingDto(entries, null, totalPlayers, null, null);
		}
		Long nextXp = characterStatsRepository.findNextXpTotalAbove(me.xpTotal());
		if (nextXp == null) {
			return new RankingDto(entries, me, totalPlayers, null, null);
		}
		int nextPosition = (int) characterStatsRepository.countWithMoreXpTotal(nextXp) + 1;
		return new RankingDto(entries, me, totalPlayers, nextPosition, nextXp - me.xpTotal());
	}

	// The user and all their accepted friends, most total XP first.
	@Transactional(readOnly = true)
	public RankingDto friends(Long userId) {
		List<Long> friendIds = friendshipService.friendIds(userId);
		List<Long> ids = Stream.concat(Stream.of(userId), friendIds.stream()).distinct().toList();
		List<CharacterStats> stats = characterStatsRepository.findByUserIdIn(ids).stream()
				.sorted(BY_XP_TOTAL)
				.toList();
		Map<Long, String> relations = new HashMap<>();
		friendIds.forEach(id -> relations.put(id, FRIEND));
		List<RankingEntryDto> entries = rank(stats, userId, relations);

		RankingEntryDto me = entries.stream().filter(RankingEntryDto::me).findFirst().orElse(null);
		// Closest group above me: the last entry with more XP than mine.
		RankingEntryDto next = me == null ? null : entries.stream()
				.filter(entry -> entry.xpTotal() > me.xpTotal())
				.reduce((first, second) -> second)
				.orElse(null);
		return new RankingDto(entries, me, entries.size(),
				next == null ? null : next.position(),
				next == null ? null : next.xpTotal() - me.xpTotal());
	}

	// `sorted` must already be in ranking order. Players without a summary (no user row) are left out.
	private List<RankingEntryDto> rank(List<CharacterStats> sorted, Long userId, Map<Long, String> relations) {
		Map<Long, FriendSummaryDto> summaries = friendshipService
				.summaries(sorted.stream().map(CharacterStats::getUserId).distinct().toList());
		List<RankingEntryDto> entries = new ArrayList<>();
		int position = 0;
		long previousXp = -1;
		int index = 0;
		for (CharacterStats stats : sorted) {
			FriendSummaryDto summary = summaries.get(stats.getUserId());
			if (summary == null) {
				continue;
			}
			index++;
			long xp = xpTotal(stats);
			if (xp != previousXp) {
				position = index;
				previousXp = xp;
			}
			boolean me = stats.getUserId().equals(userId);
			String relation = me ? ME : relations.getOrDefault(stats.getUserId(), NONE);
			entries.add(new RankingEntryDto(position, summary, xp, me, relation));
		}
		return entries;
	}

	private static long xpTotal(CharacterStats stats) {
		return stats.getXpTotal() == null ? 0 : stats.getXpTotal();
	}
}
