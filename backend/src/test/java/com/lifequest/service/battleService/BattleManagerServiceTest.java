package com.lifequest.service.battleService;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.model.entity.battleSystem.Battle;
import com.lifequest.model.entity.battleSystem.CommandType;
import com.lifequest.model.entity.battleSystem.Fighter;
import com.lifequest.model.entity.battleSystem.Monster;
import com.lifequest.model.entity.battleSystem.Party;
import com.lifequest.model.entity.battleSystem.PartyMember;
import com.lifequest.model.entity.battleSystem.Player;
import com.lifequest.model.entity.Reward;
import com.lifequest.model.entity.RewardSource;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.service.BattleInventoryService;
import com.lifequest.service.CharacterStatsService;
import com.lifequest.service.RewardService;

class BattleManagerServiceTest {

	private final CharacterStatsService characterStatsService = mock(CharacterStatsService.class);
	private final RewardService rewardService = mock(RewardService.class);
	private final MonsterCatalog monsterCatalog = mock(MonsterCatalog.class);
	private final BossCatalog bossCatalog = mock(BossCatalog.class);
	private final BattleInventoryService inventoryService = mock(BattleInventoryService.class);
	private final BattleManagerService service = new BattleManagerService(
			characterStatsService, rewardService, monsterCatalog, bossCatalog, inventoryService);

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

		Battle battle = service.createBattle(712, partyA, partyB, 50L, 25L);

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

		Battle battle = service.createBattle(717, partyA, partyB, 80L, 40L);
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
				10L, 5L);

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
		assertThat(status.xpReward()).isZero();
		assertThat(status.goldReward()).isZero();
	}

	@Test
	void rejectsAttackTargetsOnTheSameParty() {
		Battle battle = service.createBattle(713,
				party(player(21L, "A", 100L, 20, 50, 20, 5), player(22L, "B", 100L, 20, 50, 20, 5)),
				party(monster(103L, "Enemigo", 200L, 1, 30, 1, 1)), 10L, 5L);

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
				new Party(new ArrayList<>(List.of(enemy))), 10L, 5L);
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
	void claimingMonsterVictoryRecordsPerPlayerRewardAndRemovesBattle() {
		Party players = party(player(51L, "Ganador", 100L, 20, 50, 20, 5));
		Party monsters = party(monster(105L, "Monstruo", 100L, 1, 20, 1, 1));
		Battle battle = service.createBattle(715, players, monsters, 30L, 12L);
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

	private static Player player(Long id, String name, Long hp, int strength, int stamina, int speed, int wisdom) {
		return new Player(id, name, hp, strength, stamina, speed, wisdom, null);
	}

	private static CharacterStats characterStats(String playerName) {
		CharacterStats stats = new CharacterStats();
		stats.setPlayerName(playerName);
		stats.setLevel(1);
		return stats;
	}

	private static Monster monster(Long id, String name, Long hp, int strength, int stamina, int speed, int wisdom) {
		return new Monster(id, name, hp, strength, stamina, speed, wisdom, 0);
	}
}
