package com.lifequest.service.battleService;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import com.lifequest.model.dto.BattleStatusDto;
import com.lifequest.model.entity.DuelState;
import com.lifequest.model.entity.DuelState.DuelFighter;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.model.entity.battleSystem.Battle;
import com.lifequest.model.entity.battleSystem.Command;
import com.lifequest.model.entity.battleSystem.CommandType;
import com.lifequest.model.entity.battleSystem.Party;
import com.lifequest.model.entity.battleSystem.PartyMember;
import com.lifequest.model.entity.battleSystem.Player;
import com.lifequest.model.entity.battleSystem.PlayerPassives;

// Plays one turn of a friend duel with the same rules as monster battles (BattleManagerService.executeBattleTurn):
// rebuilds a two-player battle from the stored state, runs both chosen actions and writes the result back.
@Component
public class DuelTurnResolver {

	private final BattleManagerService battleManagerService;

	public DuelTurnResolver(BattleManagerService battleManagerService) {
		this.battleManagerService = battleManagerService;
	}

	// Both fighters must have a pendingAction. Returns the log lines and, if someone fell, the winner.
	public TurnResult playTurn(DuelState state, int turn) {
		DuelFighter a = state.getFighters().get(0);
		DuelFighter b = state.getFighters().get(1);
		PartyMember memberA = member(a);
		PartyMember memberB = member(b);

		Battle battle = new Battle(0, new Party(new ArrayList<>(List.of(memberA))),
				new Party(new ArrayList<>(List.of(memberB))), 0L, 0L, a.getUserId());
		battle.setTurn(turn - 1);
		Map<Long, Integer> potions = new HashMap<>();
		potions.put(a.getUserId(), a.getPotionsLeft());
		potions.put(b.getUserId(), b.getPotionsLeft());
		battle.setDuelPotions(potions);
		memberA.setCommand(command(a.getPendingAction(), memberA, memberB));
		memberB.setCommand(command(b.getPendingAction(), memberB, memberA));
		battle.setnOfCommandsToStart(0);

		BattleStatusDto status = battleManagerService.executeBattleTurn(battle);

		writeBack(a, memberA, potions);
		writeBack(b, memberB, potions);
		List<String> lines = status.trace().stream()
				.filter(line -> !line.contains("ha resultado victorioso"))
				.toList();
		Long winnerId = null;
		if (battle.isFinished() && battle.getWinner() != null) {
			winnerId = battle.getWinner() == battle.getPartyA() ? a.getUserId() : b.getUserId();
		}
		return new TurnResult(lines, battle.isFinished(), winnerId);
	}

	private static PartyMember member(DuelFighter fighter) {
		PlayerClass playerClass = PlayerClass.valueOf(fighter.getPlayerClass());
		Player player = new Player(fighter.getUserId(), fighter.getName(), fighter.getMaxHp(), fighter.getStrength(),
				fighter.getMaxStamina(), fighter.getSpeed(), fighter.getWisdom(),
				PlayerPassives.getPassiveByClass(playerClass));
		player.setPlayerClassString(playerClass.name());
		PartyMember member = new PartyMember(player);
		member.setFighterType("Player");
		member.setLevel(fighter.getLevel());
		member.setActualHp(fighter.getHp());
		member.setActualStamina(fighter.getStamina());
		return member;
	}

	private static Command command(String action, PartyMember self, PartyMember rival) {
		CommandType type = action == null ? CommandType.ATTACK : CommandType.valueOf(action);
		var target = type == CommandType.ATTACK ? rival.getFighter() : self.getFighter();
		return new Command(type, type.getPriority(), self.getFighter().getSpeed(), self.getFighter(), target);
	}

	private static void writeBack(DuelFighter fighter, PartyMember member, Map<Long, Integer> potions) {
		fighter.setHp(member.getActualHp());
		fighter.setStamina(member.getActualStamina());
		fighter.setPotionsLeft(potions.getOrDefault(fighter.getUserId(), 0));
		fighter.setPendingAction(null);
	}

	// finished with a null winnerId does not happen here (one side always falls first); draws come from the turn limit.
	public record TurnResult(List<String> lines, boolean finished, Long winnerId) {
	}
}
