package com.lifequest.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.exception.InvalidStateException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.dto.DuelDto;
import com.lifequest.model.dto.DuelsOverviewDto;
import com.lifequest.model.dto.FriendSummaryDto;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.Duel;
import com.lifequest.model.entity.DuelStatus;
import com.lifequest.model.entity.Friendship;
import com.lifequest.model.entity.FriendshipStatus;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.repository.DuelRepository;
import com.lifequest.repository.FriendshipRepository;
import com.lifequest.service.battleService.BattleManagerService;
import com.lifequest.service.battleService.DuelTurnResolver;

// Uses the real battle rules (BattleManagerService.executeBattleTurn), so damage is random: tests check flow, not numbers.
class DuelServiceTest {

	private static final Long ANA = 1L;
	private static final Long BRUNO = 2L;

	private MutableClock clock;
	private DuelRepository duelRepository;
	private FriendshipRepository friendshipRepository;
	private FriendshipService friendshipService;
	private CharacterStatsService characterStatsService;
	private BattleInventoryService battleInventoryService;
	private DuelService service;

	@BeforeEach
	void setUp() {
		clock = new MutableClock(Instant.parse("2026-12-05T18:00:00Z"));
		duelRepository = mock(DuelRepository.class);
		friendshipRepository = mock(FriendshipRepository.class);
		friendshipService = mock(FriendshipService.class);
		characterStatsService = mock(CharacterStatsService.class);
		battleInventoryService = mock(BattleInventoryService.class);
		BattleManagerService battleManager = new BattleManagerService(characterStatsService, null, null, null,
				battleInventoryService, null, null);
		service = new DuelService(duelRepository, friendshipRepository, friendshipService, characterStatsService,
				battleInventoryService, new DuelTurnResolver(battleManager), clock);

		when(duelRepository.save(any(Duel.class))).thenAnswer(call -> call.getArgument(0));
		when(friendshipService.summaries(anyList())).thenReturn(Map.of(
				ANA, new FriendSummaryDto(ANA, "Ana", "Guerrero", null, null, 5),
				BRUNO, new FriendSummaryDto(BRUNO, "Bruno", "Arquero", null, null, 4)));
		when(characterStatsService.getByUserId(ANA)).thenReturn(stats(ANA, "Ana", PlayerClass.knight, 120L));
		when(characterStatsService.getByUserId(BRUNO)).thenReturn(stats(BRUNO, "Bruno", PlayerClass.archer, 100L));
		when(battleInventoryService.getEquippedBonuses(anyLong())).thenReturn(Map.of());
		when(battleInventoryService.getEquippedBonuses(ANA)).thenReturn(Map.of("hp", 20, "strength", 5));
	}

	@Test
	void challengeNeedsAnAcceptedFriendship() {
		when(friendshipRepository.findBetween(ANA, BRUNO))
				.thenReturn(Optional.of(friendship(FriendshipStatus.PENDING)));

		assertThatThrownBy(() -> service.challenge(ANA, BRUNO)).isInstanceOf(ResourceNotFoundException.class);
		verify(duelRepository, never()).save(any());
	}

	@Test
	void challengeIsRejectedWhileThePairHasAnOpenDuel() {
		when(friendshipRepository.findBetween(ANA, BRUNO))
				.thenReturn(Optional.of(friendship(FriendshipStatus.ACCEPTED)));
		when(duelRepository.existsOpenBetween(ANA, BRUNO)).thenReturn(true);

		assertThatThrownBy(() -> service.challenge(ANA, BRUNO)).isInstanceOf(InvalidStateException.class);
	}

	@Test
	void challengeCreatesAPendingDuel() {
		when(friendshipRepository.findBetween(ANA, BRUNO))
				.thenReturn(Optional.of(friendship(FriendshipStatus.ACCEPTED)));

		var summary = service.challenge(ANA, BRUNO);

		assertThat(summary.status()).isEqualTo("PENDING");
		assertThat(summary.incoming()).isFalse();
		assertThat(summary.rival().playerName()).isEqualTo("Bruno");
	}

	@Test
	void cannotChallengeYourself() {
		assertThatThrownBy(() -> service.challenge(ANA, ANA)).isInstanceOf(InvalidRequestException.class);
	}

	@Test
	void onlyTheChallengedPlayerAccepts() {
		pendingDuel();

		assertThatThrownBy(() -> service.accept(ANA, 10L)).isInstanceOf(InvalidStateException.class);
	}

	@Test
	void acceptFreezesBothCharactersWithEquipmentAndThreePotions() {
		pendingDuel();

		DuelDto duel = service.accept(BRUNO, 10L);

		assertThat(duel.status()).isEqualTo("ACTIVE");
		assertThat(duel.turnDeadline()).isEqualTo("2026-12-05T18:00:15Z");
		assertThat(duel.me().name()).isEqualTo("Bruno");
		assertThat(duel.rivalFighter().maxHp()).isEqualTo(140);
		assertThat(duel.rivalFighter().strength()).isEqualTo(25);
		assertThat(duel.me().potionsLeft()).isEqualTo(3);
		assertThat(duel.rivalFighter().potionsLeft()).isEqualTo(3);
	}

	@Test
	void aTurnWaitsUntilBothPlayersHaveChosen() {
		activeDuel();

		DuelDto afterAna = service.act(ANA, 10L, "attack");
		assertThat(afterAna.turn()).isZero();
		assertThat(afterAna.myAction()).isEqualTo("ATTACK");
		assertThat(afterAna.me().actionChosen()).isTrue();

		clock.advance(Duration.ofSeconds(5));
		DuelDto afterBruno = service.act(BRUNO, 10L, "DEFEND");
		assertThat(afterBruno.turn()).isEqualTo(1);
		assertThat(afterBruno.turns()).hasSize(1);
		assertThat(afterBruno.myAction()).isNull();
		assertThat(afterBruno.turnDeadline()).isEqualTo("2026-12-05T18:00:20Z");
		assertThat(afterBruno.turns().get(0).lines()).noneMatch(line -> line.contains("no eligió a tiempo"));
	}

	@Test
	void aPlayerChoosesOnlyOncePerTurn() {
		activeDuel();
		service.act(ANA, 10L, "ATTACK");

		assertThatThrownBy(() -> service.act(ANA, 10L, "DEFEND")).isInstanceOf(InvalidStateException.class);
	}

	@Test
	void whoeverDoesNotChooseIn15SecondsAttacks() {
		activeDuel();
		service.act(ANA, 10L, "DEFEND");

		clock.advance(Duration.ofSeconds(16));
		DuelDto duel = service.get(ANA, 10L);

		assertThat(duel.turn()).isEqualTo(1);
		List<String> lines = duel.turns().get(0).lines();
		assertThat(lines).contains("Bruno no eligió a tiempo: ataca automáticamente.");
		assertThat(lines).noneMatch(line -> line.startsWith("Ana no eligió"));
	}

	@Test
	void aDuelNobodyWatchesIsPlayedToTheEndWhenOpened() {
		activeDuel();

		clock.advance(Duration.ofHours(1));
		DuelDto duel = service.get(BRUNO, 10L);

		assertThat(duel.status()).isEqualTo("FINISHED");
		assertThat(duel.outcome()).isIn("WON", "LOST", "DRAW");
		assertThat(duel.turn()).isBetween(1, DuelService.MAX_TURNS);
		assertThat(duel.turns()).hasSize(duel.turn());
		assertThat(duel.turnDeadline()).isNull();
		// Nothing is wagered or won.
		verify(characterStatsService, never()).addGold(anyLong(), anyLong());
		verify(characterStatsService, never()).addXp(anyLong(), anyLong());
	}

	@Test
	void theTurnLimitEndsTheDuel() {
		when(characterStatsService.getByUserId(ANA)).thenReturn(stats(ANA, "Ana", PlayerClass.knight, 100_000L));
		when(characterStatsService.getByUserId(BRUNO)).thenReturn(stats(BRUNO, "Bruno", PlayerClass.knight, 100_000L));
		activeDuel();

		clock.advance(Duration.ofHours(1));
		DuelDto duel = service.get(ANA, 10L);

		assertThat(duel.status()).isEqualTo("FINISHED");
		assertThat(duel.turn()).isEqualTo(DuelService.MAX_TURNS);
		assertThat(duel.turns().get(DuelService.MAX_TURNS - 1).lines())
				.anyMatch(line -> line.startsWith("Se acabaron los 30 turnos"));
	}

	@Test
	void healUsesDuelPotionsAndNeverTheInventory() {
		activeDuel();
		for (int i = 0; i < DuelService.DUEL_POTIONS; i++) {
			service.act(ANA, 10L, "HEAL");
			service.act(BRUNO, 10L, "DEFEND");
		}

		DuelDto duel = service.get(ANA, 10L);
		assertThat(duel.me().potionsLeft()).isZero();
		assertThat(duel.rivalFighter().potionsLeft()).isEqualTo(3);
		assertThat(duel.turns().get(0).lines()).anyMatch(line -> line.contains("Poción de duelo"));
		assertThatThrownBy(() -> service.act(ANA, 10L, "HEAL")).isInstanceOf(InvalidRequestException.class);
		verify(battleInventoryService, never()).consumePotion(any(), any());
	}

	@Test
	void unknownActionsAreRejected() {
		activeDuel();

		assertThatThrownBy(() -> service.act(ANA, 10L, "PASS")).isInstanceOf(InvalidRequestException.class);
	}

	@Test
	void strangersCannotSeeADuel() {
		activeDuel();

		assertThatThrownBy(() -> service.get(3L, 10L)).isInstanceOf(ResourceNotFoundException.class);
	}

	@Test
	void pendingChallengesCanBeDeclinedButStartedDuelsCannot() {
		Duel pending = pendingDuel();
		service.delete(BRUNO, 10L);
		verify(duelRepository).delete(pending);

		activeDuel();
		assertThatThrownBy(() -> service.delete(ANA, 10L)).isInstanceOf(InvalidStateException.class);
	}

	@Test
	void overviewSortsDuelsForTheViewer() {
		Duel pending = pendingDuel();
		when(duelRepository.findByUserAndStatusIn(any(), any())).thenReturn(List.of(pending));
		when(duelRepository.findFinishedByUser(any(), any())).thenReturn(List.of());

		DuelsOverviewDto forBruno = service.overview(BRUNO);
		DuelsOverviewDto forAna = service.overview(ANA);

		assertThat(forBruno.incoming()).hasSize(1);
		assertThat(forBruno.incoming().get(0).rival().playerName()).isEqualTo("Ana");
		assertThat(forAna.outgoing()).hasSize(1);
		assertThat(forAna.incoming()).isEmpty();
	}

	@Test
	void overviewSaysWhenTheActiveDuelIsWaitingForYou() {
		activeDuel();
		Duel duel = duelRepository.findByIdForUpdate(10L).orElseThrow();
		when(duelRepository.findByUserAndStatusIn(any(), any())).thenReturn(List.of(duel));
		when(duelRepository.findFinishedByUser(any(), any())).thenReturn(List.of());
		service.act(ANA, 10L, "DEFEND");

		assertThat(service.overview(ANA).active().get(0).awaitingMe()).isFalse();
		assertThat(service.overview(BRUNO).active().get(0).awaitingMe()).isTrue();
	}

	private Duel pendingDuel() {
		Duel duel = new Duel();
		duel.setId(10L);
		duel.setChallengerId(ANA);
		duel.setOpponentId(BRUNO);
		duel.setStatus(DuelStatus.PENDING);
		when(duelRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(duel));
		return duel;
	}

	private void activeDuel() {
		pendingDuel();
		service.accept(BRUNO, 10L);
	}

	private static CharacterStats stats(Long userId, String name, PlayerClass playerClass, long hp) {
		CharacterStats stats = new CharacterStats();
		stats.setUserId(userId);
		stats.setPlayerName(name);
		stats.setPlayerClass(playerClass);
		stats.setLevel(5);
		stats.setHp(hp);
		stats.setStrength(20);
		stats.setStamina(30);
		stats.setSpeed(10);
		stats.setWisdom(10);
		return stats;
	}

	private static Friendship friendship(FriendshipStatus status) {
		Friendship friendship = new Friendship();
		friendship.setRequesterId(ANA);
		friendship.setAddresseeId(BRUNO);
		friendship.setStatus(status);
		return friendship;
	}

	private static final class MutableClock extends Clock {
		private Instant now;

		MutableClock(Instant now) {
			this.now = now;
		}

		void advance(Duration duration) {
			now = now.plus(duration);
		}

		@Override
		public ZoneId getZone() {
			return ZoneId.of("Europe/Madrid");
		}

		@Override
		public Clock withZone(ZoneId zone) {
			return this;
		}

		@Override
		public Instant instant() {
			return now;
		}
	}
}
