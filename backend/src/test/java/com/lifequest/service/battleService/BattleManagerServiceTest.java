package com.lifequest.service.battleService;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.model.entity.battleSystem.Battle;
import com.lifequest.model.entity.battleSystem.Boss;
import com.lifequest.model.entity.battleSystem.BossPassives;
import com.lifequest.model.entity.battleSystem.CommandType;
import com.lifequest.model.entity.battleSystem.Fighter;
import com.lifequest.model.entity.battleSystem.Monster;
import com.lifequest.model.entity.battleSystem.Party;
import com.lifequest.model.entity.battleSystem.PartyMember;
import com.lifequest.model.entity.battleSystem.Player;
import com.lifequest.model.entity.battleSystem.PlayerPassives;
import com.lifequest.model.entity.Reward;
import com.lifequest.model.entity.RewardSource;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.Friendship;
import com.lifequest.model.entity.FriendshipStatus;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.repository.FriendshipRepository;
import com.lifequest.service.BattleInventoryService;
import com.lifequest.service.CharacterStatsService;
import com.lifequest.service.RewardService;

class BattleManagerServiceTest {

	private final CharacterStatsService characterStatsService = mock(CharacterStatsService.class);
	private final RewardService rewardService = mock(RewardService.class);
	private final MonsterCatalog monsterCatalog = mock(MonsterCatalog.class);
	private final BossCatalog bossCatalog = mock(BossCatalog.class);
	private final BattleInventoryService inventoryService = mock(BattleInventoryService.class);
	private final BattleLimitService battleLimitService = mock(BattleLimitService.class);
	private final FriendshipRepository friendshipRepository = mock(FriendshipRepository.class);
	private final BattleManagerService service = new BattleManagerService(
			characterStatsService, rewardService, monsterCatalog, bossCatalog, inventoryService, battleLimitService,
			friendshipRepository);

	@BeforeEach
	void setup() {
		when(inventoryService.getEquippedBonuses(org.mockito.ArgumentMatchers.anyLong())).thenReturn(java.util.Map.of());
	}

	@Test
	void registersBattleByItsOwnIdAndHandlesSeveralMembersOnEachSide() {
		Party partyA = party(
				player(11L, "Jugador A", 150L, 30, 50, 100, 10),
				player(12L, "Jugador B", 150L, 30, 50, 90, 10));
		Party partyB = party(
				monster(101L, "Monstruo A", 1000L, 1, 50, 200, 1),
				monster(102L, "Monstruo B", 1000L, 1, 50, 200, 1));

		Battle battle = service.createBattle(712, partyA, partyB, 50L, 25L, 28L);

		assertThat(service.findBattleById(712)).isSameAs(battle);
		assertThat(battle.getnOfCommandsToStart()).isEqualTo(2);
		assertThat(service.createCommand(battle, CommandType.ATTACK, 11L, -103L).getTarget().getName())
				.isEqualTo("Monstruo B");

		var first = service.insertBattleCommand(
				battle, service.createCommand(battle, CommandType.DEFEND, 11L, 11L), 11L);
		assertThat(first.status()).isEqualTo("WAIT");

		var second = service.insertBattleCommand(
				battle, service.createCommand(battle, CommandType.PASS, 12L, 12L), 12L);

		assertThat(second.turn()).isEqualTo(1);
		assertThat(second.partyA()).hasSize(2);
		assertThat(second.partyB()).hasSize(2);
		assertThat(second.partyA().get(0).strength()).isEqualTo(30);
		assertThat(second.partyA().stream().mapToLong(member -> member.actualHp()).sum()).isLessThan(300L);
	}

	@Test
	void playerMonsterAndBossMembersCanFightInMixedParties() {
		Party partyA = partyMembers(
				member(player(61L, "Jugador A", 1000L, 20, 100, 50, 10)),
				member(monster(106L, "Monstruo aliado", 1000L, 1, 100, 50, 1)),
				boss(107L, "Jefe aliado"));
		Party partyB = partyMembers(
				member(player(62L, "Jugador B", 1000L, 20, 100, 50, 10)),
				member(monster(108L, "Monstruo rival", 1000L, 1, 100, 50, 1)),
				boss(109L, "Jefe rival"));

		Battle battle = service.createBattle(717, partyA, partyB, 80L, 40L, 111L);
		service.insertBattleCommand(battle, service.createCommand(battle, CommandType.PASS, 61L, 61L), 61L);
		var result = service.insertBattleCommand(
				battle, service.createCommand(battle, CommandType.PASS, 62L, 62L), 62L);

		assertThat(result.turn()).isEqualTo(1);
		assertThat(result.partyA()).hasSize(3);
		assertThat(result.partyB()).hasSize(3);
		assertThat(result.partyA()).extracting(member -> member.fighterType())
				.contains("Player", "Monster", "Boss");
		assertThat(result.partyB()).extracting(member -> member.fighterType())
				.contains("Player", "Monster", "Boss");
	}

	@Test
	void aPlayerVersusPlayerBattleAcceptsOneCommandFromEachParty() {
		Battle battle = service.createBattle(718,
				party(player(71L, "Jugador A", 1000L, 20, 100, 50, 10)),
				party(player(72L, "Jugador B", 1000L, 20, 100, 50, 10)),
				10L, 5L, 15L);

		service.insertBattleCommand(battle,
				service.createCommand(battle, CommandType.ATTACK, 71L, 72L), 71L);
		var status = service.insertBattleCommand(battle,
				service.createCommand(battle, CommandType.ATTACK, 72L, 71L), 72L);

		assertThat(status.turn()).isEqualTo(1);
		assertThat(status.partyA().get(0).actualHp()).isLessThan(1000L);
		assertThat(status.partyB().get(0).actualHp()).isLessThan(1000L);
	}

	@Test
	void playerChallengeUsesTheTargetPlayerIdAndKeepsBothPlayersCommandable() {
		CharacterStats creatorStats = characterStats("Jugador A");
		CharacterStats targetStats = characterStats("Jugador B");
		when(characterStatsService.getByUserId(81L)).thenReturn(creatorStats);
		when(characterStatsService.getByUserId(82L)).thenReturn(targetStats);

		var status = service.createNewBattle(81L, "player", 82L);

		assertThat(status.status()).isEqualTo("CREATED");
		assertThat(status.partyA()).extracting(member -> member.memberId()).containsExactly(81L);
		assertThat(status.partyB()).extracting(member -> member.memberId()).containsExactly(82L);
		assertThat(status.xpReward()).isEqualTo(1L);
		assertThat(status.goldReward()).isZero();
	}

	@Test
	void joiningAfterACommandKeepsOnlyUnsubmittedPlayersInTheTurnCounter() {
		when(characterStatsService.getByUserId(23L)).thenReturn(characterStats("Jugador C"));
		Battle battle = service.createBattle(719,
				party(player(21L, "A", 100L, 20, 50, 20, 5), player(22L, "B", 100L, 20, 50, 20, 5)),
				party(monster(103L, "Enemigo", 200L, 1, 30, 200, 1)), 10L, 5L, 25L);

		var first = service.insertBattleCommand(
				battle, service.createCommand(battle, CommandType.PASS, 21L, 21L), 21L);
		assertThat(first.status()).isEqualTo("WAIT");
		assertThat(first.partyA().get(0).commandSubmitted()).isTrue();

		var joined = service.joinBattle(battle.getCreatorId(), battle, 23L, true);
		assertThat(joined.status()).isEqualTo("JOINED");
		assertThat(battle.getnOfCommandsToStart()).isEqualTo(2);
		assertThat(joined.partyA()).extracting(member -> member.commandSubmitted())
				.containsExactly(true, false, false);

		var second = service.insertBattleCommand(
				battle, service.createCommand(battle, CommandType.PASS, 22L, 22L), 22L);
		assertThat(second.status()).isEqualTo("WAIT");
		var third = service.insertBattleCommand(
				battle, service.createCommand(battle, CommandType.PASS, 23L, 23L), 23L);

		assertThat(third.turn()).isEqualTo(1);
		assertThat(third.status()).isEqualTo("OK");
		assertThat(battle.getnOfCommandsToStart()).isEqualTo(3);
	}

	@Test
	void activeBattlesAndDeletionAreScopedToTheRequestingPlayer() {
		service.createBattle(720,
				party(player(91L, "Dueño", 100L, 20, 50, 20, 5)),
				party(monster(110L, "Monstruo", 200L, 1, 30, 1, 1)), 10L, 5L, 10L);
		service.createBattle(721,
				party(player(92L, "Otro jugador", 100L, 20, 50, 20, 5)),
				party(monster(111L, "Otro monstruo", 200L, 1, 30, 1, 1)), 10L, 5L, 10L);

		assertThat(service.findActiveBattlesForPlayer(91L))
				.extracting(status -> status.battleId())
				.containsExactly(720);
		assertThat(service.isBattleParticipant(721, 91L)).isFalse();
		assertThat(service.removeBattleForUser(720, 91L)).isTrue();
		assertThat(service.findBattleById(720)).isNull();
	}

	@Test
	void acceptingFriendChallengeMakesAcceptorCreatorAndStartsSixtySecondWindow() {
		Friendship friendship = new Friendship();
		friendship.setStatus(FriendshipStatus.ACCEPTED);
		when(friendshipRepository.findBetween(81L, 82L)).thenReturn(java.util.Optional.of(friendship));
		when(characterStatsService.getByUserId(81L)).thenReturn(characterStats("Retador"));
		when(characterStatsService.getByUserId(82L)).thenReturn(characterStats("Oponente"));

		var invitation = service.createBattleInvitation(81L, 82L);
		var battle = service.acceptBattleInvitation(invitation.invitationId(), 82L);

		assertThat(battle.creatorId()).isEqualTo(82L);
		assertThat(battle.partyA()).extracting(member -> member.memberId()).containsExactly(82L);
		assertThat(battle.partyB()).extracting(member -> member.memberId()).containsExactly(81L);
		assertThat(battle.firstTurnDeadline()).isAfter(Instant.now());
		assertThat(service.getBattleInvitations(82L)).isEmpty();
	}

	@Test
	void creatorCanJoinRequestedPlayerOnChosenSideAndRequestIsConsumed() {
		when(characterStatsService.getByUserId(103L)).thenReturn(characterStats("Solicitante"));
		Battle battle = service.createBattle(725,
				party(player(101L, "Creador", 100L, 20, 50, 20, 5)),
				party(monster(113L, "Monstruo", 200L, 1, 30, 1, 1)), 10L, 5L, 101L);

		var request = service.requestBattleJoin(725, 103L, false);
		assertThat(request.proposedSide()).isEqualTo("B");
		assertThat(service.getBattleJoinRequests(725, 101L)).containsExactly(request);
		battle.setLastActivityAt(Instant.now().minus(Duration.ofMinutes(1)));

		var joined = service.joinBattle(101L, battle, 103L, true);

		assertThat(joined.status()).isEqualTo("JOINED");
		assertThat(joined.partyA()).extracting(member -> member.memberId()).contains(103L);
		assertThat(service.getBattleJoinRequests(725, 101L)).isEmpty();
		assertThat(battle.getLastActivityAt()).isAfter(Instant.now().minusSeconds(1));
	}

	@Test
	void onlyCreatorCanJoinMembersAndExternalRequestsCloseAfterBattleStarts() {
		Battle battle = service.createBattle(729,
				party(player(107L, "Creador", 100L, 20, 50, 20, 5)),
				party(player(108L, "Oponente", 100L, 20, 50, 20, 5)), 10L, 5L, 107L);

		assertThat(service.joinBattle(108L, battle, 109L, true).status()).isEqualTo("UNAUTHORIZED");
		service.insertBattleCommand(battle, service.createCommand(battle, CommandType.PASS, 107L, 107L), 107L);
		service.insertBattleCommand(battle, service.createCommand(battle, CommandType.PASS, 108L, 108L), 108L);

		assertThatThrownBy(() -> service.requestBattleJoin(729, 109L, true))
				.isInstanceOf(com.lifequest.exception.InvalidStateException.class);
	}

	@Test
	void cleanupRemovesIdleBattlesAndUnstartedFriendBattlesAfterDeadline() {
		Battle idleBattle = service.createBattle(726,
				party(player(104L, "Inactivo", 100L, 20, 50, 20, 5)),
				party(monster(114L, "Monstruo", 200L, 1, 30, 1, 1)), 10L, 5L, 104L);
		Battle timedBattle = service.createBattle(727,
				party(player(105L, "Retador", 100L, 20, 50, 20, 5)),
				party(player(106L, "Oponente", 100L, 20, 50, 20, 5)), 1L, 0L, 105L);
		Instant now = Instant.now();
		idleBattle.setLastActivityAt(now.minus(Duration.ofMinutes(11)));
		timedBattle.setFirstTurnDeadline(now.minusSeconds(1));

		service.cleanupExpiredBattles(now);

		assertThat(service.findBattleById(726)).isNull();
		assertThat(service.findBattleById(727)).isNull();
	}

	@Test
	void deletingBattleIsRejectedWhenMoreThanOnePlayerParticipates() {
		Battle battle = service.createBattle(722,
				party(player(93L, "Jugador A", 100L, 20, 50, 20, 5),
						player(94L, "Jugador B", 100L, 20, 50, 20, 5)),
				party(monster(112L, "Monstruo", 200L, 1, 30, 1, 1)), 10L, 5L, 93L);

		assertThatThrownBy(() -> service.removeBattleForUser(722, 93L))
				.isInstanceOf(com.lifequest.exception.InvalidStateException.class);
		assertThat(service.findBattleById(722)).isSameAs(battle);
	}

	@Test
	void rejectsAttackTargetsOnTheSameParty() {
		Battle battle = service.createBattle(713,
				party(player(21L, "A", 100L, 20, 50, 20, 5), player(22L, "B", 100L, 20, 50, 20, 5)),
				party(monster(103L, "Enemigo", 200L, 1, 30, 1, 1)), 10L, 5L, 93L);

		assertThatThrownBy(() -> service.createCommand(battle, CommandType.ATTACK, 21L, 22L))
				.isInstanceOf(InvalidRequestException.class)
				.hasMessageContaining("objetivo");
	}

	@Test
	void healingUsesTheSelectedPotionAndReturnsBackendStatus() {
		Player player = player(31L, "Sanador", 100L, 20, 50, 20, 5);
		PartyMember playerMember = new PartyMember(player);
		playerMember.setFighterType("Player");
		playerMember.setActualHp(40L);
		playerMember.setActualStamina(20);
		PartyMember enemy = member(monster(104L, "Enemigo", 500L, 1, 50, 1, 1));
		Battle battle = service.createBattle(714, new Party(new ArrayList<>(List.of(playerMember))),
				new Party(new ArrayList<>(List.of(enemy))), 10L, 5L, 10L);
		when(inventoryService.consumePotion(31L, 501L))
				.thenReturn(new BattleInventoryService.PotionEffect(25, 4, "Poción de prueba"));

		var status = service.insertBattleCommand(
				battle, service.createCommand(battle, CommandType.HEAL, 31L, 31L, 501L), 31L);

		verify(inventoryService).consumePotion(31L, 501L);
		assertThat(status.turn()).isEqualTo(1);
		assertThat(status.trace()).anyMatch(line -> line.contains("Poción de prueba"));
		assertThat(status.partyA().get(0).actualHp()).isGreaterThan(40L);
		assertThat(status.partyA().get(0).actualStamina()).isGreaterThan(20);
	}

	@Test
	void defendAppliesTemporaryDamageReductionAndRestoresItAfterTheTurn() {
		PartyMember member = member(player(41L, "Defensor", 100L, 20, 50, 20, 5));

		BattleManagerService.defend(member, new ArrayList<>());

		assertThat(member.getDmgReduction()).isEqualTo(0.5);
		BattleManagerService.unDefend(member);
		assertThat(member.getDmgReduction()).isZero();
	}

	@Test
	void appliesOnlyTheSelectedPlayerPassive() {
		PartyMember archer = member(new Player(45L, "Arquero", 100L, 20, 50, 30, 10,
				PlayerPassives.QUICK_SHOT));
		PartyMember target = member(player(46L, "Objetivo", 100L, 20, 50, 10, 10));

		BattleManagerService.applyAttackPassives(archer, target);

		assertThat(archer.getDmgBuff()).isPositive();
		assertThat(archer.getCritExtraDamage()).isZero();
		assertThat(target.getDmgReduction()).isZero();

		PartyMember magician = member(new Player(47L, "Mago", 100L, 20, 50, 10, 50,
				PlayerPassives.MAGIC_WISDOM));
		BattleManagerService.applyAttackPassives(magician, target);

		assertThat(magician.getCritExtraDamage()).isPositive();
		assertThat(magician.getDmgBuff()).isZero();
	}

	@Test
	void claimingMonsterVictoryRecordsPerPlayerRewardAndRemovesBattle() {
		Party players = party(player(51L, "Ganador", 100L, 20, 50, 20, 5));
		Party monsters = party(monster(105L, "Monstruo", 100L, 1, 20, 1, 1));
		Battle battle = service.createBattle(715, players, monsters, 30L, 12L, 24L);
		battle.setFinished(true);
		battle.setWinner(players);
		when(characterStatsService.addXp(51L, 30L)).thenReturn(27L);

		var reward = service.claimReward(715, 51L);

		ArgumentCaptor<Reward> savedReward = ArgumentCaptor.forClass(Reward.class);
		verify(rewardService).claim(savedReward.capture(), org.mockito.ArgumentMatchers.eq(27L),
				org.mockito.ArgumentMatchers.eq(12L), org.mockito.ArgumentMatchers.any(Instant.class));
		verify(characterStatsService).addGold(51L, 12L);
		assertThat(savedReward.getValue().getUserId()).isEqualTo(51L);
		assertThat(savedReward.getValue().getSource()).isEqualTo(RewardSource.MONSTER_BATTLE);
		assertThat(reward.xp()).isEqualTo(27L);
		assertThat(service.findBattleById(715)).isNull();
	}

	@Test
	void dividesTeamRewardAcrossWinningPlayersAndReturnsClaimantsShare() {
		Party players = party(player(52L, "Ganador B", 100L, 20, 50, 20, 5),
				player(51L, "Ganador A", 100L, 20, 50, 20, 5));
		Party monsters = party(monster(115L, "Monstruo", 100L, 1, 20, 1, 1));
		Battle battle = service.createBattle(728, players, monsters, 5L, 7L, 51L);
		battle.setFinished(true);
		battle.setWinner(players);
		when(characterStatsService.addXp(51L, 3L)).thenReturn(3L);
		when(characterStatsService.addXp(52L, 2L)).thenReturn(2L);

		var reward = service.claimReward(728, 52L);

		verify(characterStatsService).addGold(51L, 4L);
		verify(characterStatsService).addGold(52L, 3L);
		assertThat(reward.xp()).isEqualTo(2L);
		assertThat(reward.gold()).isEqualTo(3L);
		ArgumentCaptor<Reward> savedRewards = ArgumentCaptor.forClass(Reward.class);
		verify(rewardService, org.mockito.Mockito.times(2)).claim(
				savedRewards.capture(),
				org.mockito.ArgumentMatchers.anyLong(),
				org.mockito.ArgumentMatchers.anyLong(),
				org.mockito.ArgumentMatchers.any(Instant.class));
		assertThat(savedRewards.getAllValues()).extracting(Reward::getUserId).containsExactly(51L, 52L);
	}

	@Test
	void claimsBossAndPlayerVictoriesWithTheirRewardSources() {
		Party playerWinner = party(player(61L, "Ganador", 100L, 20, 50, 20, 5));
		Party bossParty = partyMembers(bossMember(106L, "Rey Troll"));
		Battle bossBattle = service.createBattle(723, playerWinner, bossParty, 10L, 5L, 43L);
		bossBattle.setFinished(true);
		bossBattle.setWinner(playerWinner);
		service.claimReward(723, 61L);

		Party otherPlayerParty = party(player(62L, "Rival", 100L, 20, 50, 20, 5));
		Party pvpWinner = party(player(63L, "Campeón", 100L, 20, 50, 20, 5));
		Battle pvpBattle = service.createBattle(724, pvpWinner, otherPlayerParty, 0L, 0L, 33L);
		pvpBattle.setFinished(true);
		pvpBattle.setWinner(pvpWinner);
		service.claimReward(724, 63L);

		ArgumentCaptor<Reward> savedRewards = ArgumentCaptor.forClass(Reward.class);
		verify(rewardService, org.mockito.Mockito.times(2)).claim(
				savedRewards.capture(),
				org.mockito.ArgumentMatchers.anyLong(),
				org.mockito.ArgumentMatchers.anyLong(),
				org.mockito.ArgumentMatchers.any(Instant.class));
		assertThat(savedRewards.getAllValues()).extracting(Reward::getSource)
				.containsExactly(RewardSource.BOSS_BATTLE, RewardSource.PLAYER_BATTLE);
	}

	private static Party party(Fighter... fighters) {
		List<PartyMember> members = new ArrayList<>();
		for (Fighter fighter : fighters) members.add(member(fighter));
		return new Party(members);
	}

	private static Party partyMembers(PartyMember... members) {
		return new Party(new ArrayList<>(List.of(members)));
	}

	private static PartyMember member(Fighter fighter) {
		PartyMember member = new PartyMember(fighter);
		member.setFighterType(fighter instanceof Player ? "Player" : "Monster");
		member.setActualHp(fighter.getHp());
		member.setActualStamina(fighter.getStamina());
		if (fighter instanceof Monster) {
			member.setMemberId(-1L - fighter.getId());
		}
		return member;
	}

	private static PartyMember boss(Long id, String name) {
		PartyMember member = member(monster(id, name, 1000L, 1, 100, 50, 1));
		member.setFighterType("Boss");
		return member;
	}

	private static PartyMember bossMember(Long id, String name) {
		PartyMember member = new PartyMember(new Boss(id, name, 500L, 50, 100, 50, 50, 100,
				BossPassives.TROLL_HELP));
		member.setFighterType("Boss");
		member.setActualHp(500L);
		member.setActualStamina(100);
		member.setLevel(35);
		return member;
	}

	private static Player player(Long id, String name, Long hp, int strength, int stamina, int speed, int wisdom) {
		return new Player(id, name, hp, strength, stamina, speed, wisdom, null);
	}

	private static CharacterStats characterStats(String playerName) {
		CharacterStats stats = new CharacterStats();
		stats.setPlayerName(playerName);
		stats.setLevel(1);
		stats.setPlayerClass(PlayerClass.knight);
		return stats;
	}

	private static Monster monster(Long id, String name, Long hp, int strength, int stamina, int speed, int wisdom) {
		return new Monster(id, name, hp, strength, stamina, speed, wisdom, 0);
	}
}
