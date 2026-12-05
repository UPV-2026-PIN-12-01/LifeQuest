package com.lifequest.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;

import com.lifequest.model.dto.FriendSummaryDto;
import com.lifequest.model.dto.RankingDto;
import com.lifequest.model.dto.RankingEntryDto;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.repository.CharacterStatsRepository;

class RankingServiceTest {

	private CharacterStatsRepository statsRepository;
	private FriendshipService friendshipService;
	private RankingService service;

	@BeforeEach
	void setUp() {
		statsRepository = mock(CharacterStatsRepository.class);
		friendshipService = mock(FriendshipService.class);
		service = new RankingService(statsRepository, friendshipService);
		when(friendshipService.summaries(anyList())).thenAnswer(call -> {
			List<Long> ids = call.getArgument(0);
			return ids.stream().distinct().collect(Collectors.toMap(Function.identity(),
					id -> new FriendSummaryDto(id, "Player" + id + "-test-can-delete-later", "Caballero", "⚔️", null, 1)));
		});
	}

	@Test
	void globalSharesPositionOnTiesAndMarksMeAndRelations() {
		when(friendshipService.relations(7L, List.of(8L, 7L, 9L, 10L))).thenReturn(Map.of(9L, "FRIEND", 10L, "OUTGOING"));
		when(statsRepository.findTopByXpTotal(any(Pageable.class)))
				.thenReturn(List.of(stats(8L, "A", 300), stats(7L, "B", 200), stats(9L, "C", 200), stats(10L, "D", 50)));
		when(statsRepository.countByUserIdIsNotNull()).thenReturn(4L);
		when(statsRepository.findNextXpTotalAbove(200L)).thenReturn(300L);
		when(statsRepository.countWithMoreXpTotal(300L)).thenReturn(0L);

		RankingDto ranking = service.global(7L);

		assertThat(ranking.entries()).extracting(RankingEntryDto::position).containsExactly(1, 2, 2, 4);
		assertThat(ranking.entries()).extracting(RankingEntryDto::xpTotal).containsExactly(300L, 200L, 200L, 50L);
		assertThat(ranking.entries()).extracting(RankingEntryDto::relation).containsExactly("NONE", "ME", "FRIEND", "OUTGOING");
		assertThat(ranking.entries().get(1).me()).isTrue();
		assertThat(ranking.me().position()).isEqualTo(2);
		assertThat(ranking.totalPlayers()).isEqualTo(4L);
		assertThat(ranking.nextPosition()).isEqualTo(1);
		assertThat(ranking.xpToNextPosition()).isEqualTo(100L);
	}

	@Test
	void globalFirstPlayerHasNoNextPosition() {
		when(statsRepository.findTopByXpTotal(any(Pageable.class))).thenReturn(List.of(stats(7L, "Me", 300)));
		when(statsRepository.findNextXpTotalAbove(300L)).thenReturn(null);

		RankingDto ranking = service.global(7L);

		assertThat(ranking.me().position()).isEqualTo(1);
		assertThat(ranking.nextPosition()).isNull();
		assertThat(ranking.xpToNextPosition()).isNull();
	}

	@Test
	void globalGivesMyPositionWhenOutsideTheTop() {
		when(statsRepository.findTopByXpTotal(any(Pageable.class))).thenReturn(List.of(stats(8L, "A", 300)));
		when(statsRepository.findByUserId(7L)).thenReturn(Optional.of(stats(7L, "Me", 10)));
		when(statsRepository.countWithMoreXpTotal(10L)).thenReturn(41L);
		when(statsRepository.findNextXpTotalAbove(10L)).thenReturn(15L);
		when(statsRepository.countWithMoreXpTotal(15L)).thenReturn(38L);

		RankingDto ranking = service.global(7L);

		assertThat(ranking.entries()).hasSize(1);
		assertThat(ranking.me().position()).isEqualTo(42);
		assertThat(ranking.me().xpTotal()).isEqualTo(10L);
		assertThat(ranking.me().me()).isTrue();
		assertThat(ranking.nextPosition()).isEqualTo(39);
		assertThat(ranking.xpToNextPosition()).isEqualTo(5L);
	}

	@Test
	void friendsRankingHasMeAndMyFriendsOnly() {
		when(friendshipService.friendIds(7L)).thenReturn(List.of(8L, 9L));
		when(statsRepository.findByUserIdIn(List.of(7L, 8L, 9L)))
				.thenReturn(List.of(stats(7L, "Me", 100), stats(8L, "Ana", 150), stats(9L, "Bob", 20)));

		RankingDto ranking = service.friends(7L);

		assertThat(ranking.entries()).extracting(entry -> entry.player().userId()).containsExactly(8L, 7L, 9L);
		assertThat(ranking.entries()).extracting(RankingEntryDto::position).containsExactly(1, 2, 3);
		assertThat(ranking.me().position()).isEqualTo(2);
		assertThat(ranking.entries()).extracting(RankingEntryDto::relation).containsExactly("FRIEND", "ME", "FRIEND");
		assertThat(ranking.totalPlayers()).isEqualTo(3L);
		assertThat(ranking.nextPosition()).isEqualTo(1);
		assertThat(ranking.xpToNextPosition()).isEqualTo(50L);
	}

	@Test
	void friendsRankingWithoutFriendsIsJustMe() {
		when(friendshipService.friendIds(7L)).thenReturn(List.of());
		when(statsRepository.findByUserIdIn(List.of(7L))).thenReturn(List.of(stats(7L, "Me", 0)));

		RankingDto ranking = service.friends(7L);

		assertThat(ranking.entries()).hasSize(1);
		assertThat(ranking.me().position()).isEqualTo(1);
	}

	private static CharacterStats stats(Long userId, String name, long xpTotal) {
		CharacterStats stats = new CharacterStats();
		stats.setUserId(userId);
		stats.setPlayerName(name + "-test-can-delete-later");
		stats.setPlayerClass(PlayerClass.knight);
		stats.setXpTotal(xpTotal);
		return stats;
	}

}
