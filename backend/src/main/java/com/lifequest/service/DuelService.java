package com.lifequest.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.IntStream;
import java.util.stream.Stream;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.exception.InvalidStateException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.dto.DuelDto;
import com.lifequest.model.dto.DuelFighterDto;
import com.lifequest.model.dto.DuelSummaryDto;
import com.lifequest.model.dto.DuelTurnDto;
import com.lifequest.model.dto.DuelsOverviewDto;
import com.lifequest.model.dto.FriendSummaryDto;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.Duel;
import com.lifequest.model.entity.DuelState;
import com.lifequest.model.entity.DuelState.DuelFighter;
import com.lifequest.model.entity.DuelStatus;
import com.lifequest.model.entity.FriendshipStatus;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.model.entity.battleSystem.PlayerPassives;
import com.lifequest.repository.DuelRepository;
import com.lifequest.repository.FriendshipRepository;
import com.lifequest.service.battleService.BattleManagerService;
import com.lifequest.service.battleService.DuelTurnResolver;
import com.lifequest.service.battleService.DuelTurnResolver.TurnResult;

// Duels between friends. A player challenges a friend, who accepts or declines. On acceptance both characters
// (equipment included) are frozen and the duel is played turn by turn with the monster battle rules. Each turn
// waits for both actions, at most TURN_SECONDS: whoever has not chosen by then attacks. Turns are played when
// someone acts or looks at the duel, so a duel nobody watches is caught up in one go the next time it is opened.
// Each player gets DUEL_POTIONS potions that only exist in the duel. Nothing is wagered or awarded.
@Service
public class DuelService {

	static final int TURN_SECONDS = 15;
	static final int MAX_TURNS = 30;
	static final int DUEL_POTIONS = 3;
	static final int RECENT_LIMIT = 10;
	static final Set<String> ACTIONS = Set.of("ATTACK", "DEFEND", "HEAL");

	private final DuelRepository duelRepository;
	private final FriendshipRepository friendshipRepository;
	private final FriendshipService friendshipService;
	private final CharacterStatsService characterStatsService;
	private final BattleInventoryService battleInventoryService;
	private final DuelTurnResolver turnResolver;
	private final Clock clock;

	public DuelService(DuelRepository duelRepository, FriendshipRepository friendshipRepository,
			FriendshipService friendshipService, CharacterStatsService characterStatsService,
			BattleInventoryService battleInventoryService, DuelTurnResolver turnResolver, Clock clock) {
		this.duelRepository = duelRepository;
		this.friendshipRepository = friendshipRepository;
		this.friendshipService = friendshipService;
		this.characterStatsService = characterStatsService;
		this.battleInventoryService = battleInventoryService;
		this.turnResolver = turnResolver;
		this.clock = clock;
	}

	@Transactional
	public DuelsOverviewDto overview(Long userId) {
		Instant now = clock.instant();
		List<Duel> open = duelRepository.findByUserAndStatusIn(userId, List.of(DuelStatus.PENDING, DuelStatus.ACTIVE))
				.stream()
				.map(duel -> duel.getStatus() == DuelStatus.ACTIVE ? advanceLocked(duel.getId(), now) : duel)
				.toList();
		List<Duel> recent = duelRepository.findFinishedByUser(userId, PageRequest.of(0, RECENT_LIMIT));
		Map<Long, FriendSummaryDto> players = friendshipService.summaries(Stream.concat(open.stream(), recent.stream())
				.map(duel -> duel.otherUserId(userId))
				.distinct()
				.toList());

		List<DuelSummaryDto> incoming = new ArrayList<>();
		List<DuelSummaryDto> outgoing = new ArrayList<>();
		List<DuelSummaryDto> active = new ArrayList<>();
		for (Duel duel : open) {
			DuelSummaryDto summary = summary(duel, userId, players.get(duel.otherUserId(userId)));
			switch (duel.getStatus()) {
				case PENDING -> (summary.incoming() ? incoming : outgoing).add(summary);
				case ACTIVE -> active.add(summary);
				// Caught up just now: it shows among the recent ones below.
				case FINISHED -> {
				}
			}
		}
		List<DuelSummaryDto> finished = Stream.concat(
				open.stream().filter(duel -> duel.getStatus() == DuelStatus.FINISHED),
				recent.stream())
				.distinct()
				.sorted((x, y) -> y.getFinishedAt().compareTo(x.getFinishedAt()))
				.limit(RECENT_LIMIT)
				.map(duel -> summary(duel, userId, players.get(duel.otherUserId(userId))))
				.toList();
		return new DuelsOverviewDto(incoming, outgoing, active, finished);
	}

	@Transactional
	public DuelSummaryDto challenge(Long userId, Long opponentUserId) {
		if (userId.equals(opponentUserId)) {
			throw new InvalidRequestException("No puedes retarte a ti mismo.");
		}
		friendshipRepository.findBetween(userId, opponentUserId)
				.filter(friendship -> friendship.getStatus() == FriendshipStatus.ACCEPTED)
				.orElseThrow(() -> new ResourceNotFoundException("Friend not found"));
		if (duelRepository.existsOpenBetween(userId, opponentUserId)) {
			throw new InvalidStateException("Ya tenéis un duelo pendiente o en curso.");
		}
		Duel duel = new Duel();
		duel.setChallengerId(userId);
		duel.setOpponentId(opponentUserId);
		duel.setStatus(DuelStatus.PENDING);
		Duel saved = duelRepository.save(duel);
		return summary(saved, userId, friendshipService.summaries(List.of(opponentUserId)).get(opponentUserId));
	}

	// Only the challenged player accepts. Both characters are frozen now, so later changes do not count.
	@Transactional
	public DuelDto accept(Long userId, Long duelId) {
		Duel duel = lockedFor(userId, duelId);
		if (duel.getStatus() != DuelStatus.PENDING || !userId.equals(duel.getOpponentId())) {
			throw new InvalidStateException("Este reto ya no se puede aceptar.");
		}
		Instant now = clock.instant();
		DuelState state = new DuelState();
		state.setFighters(new ArrayList<>(List.of(snapshot(duel.getChallengerId()), snapshot(duel.getOpponentId()))));
		duel.setState(state);
		duel.setStatus(DuelStatus.ACTIVE);
		duel.setAcceptedAt(now);
		duel.setTurn(0);
		duel.setTurnStartedAt(now);
		return view(duelRepository.save(duel), userId, now);
	}

	// Declines a challenge you received or cancels one you sent. Started duels cannot be dropped.
	@Transactional
	public void delete(Long userId, Long duelId) {
		Duel duel = lockedFor(userId, duelId);
		if (duel.getStatus() != DuelStatus.PENDING) {
			throw new InvalidStateException("El duelo ya ha empezado.");
		}
		duelRepository.delete(duel);
	}

	@Transactional
	public DuelDto get(Long userId, Long duelId) {
		Instant now = clock.instant();
		Duel duel = lockedFor(userId, duelId);
		advance(duel, now);
		return view(duel, userId, now);
	}

	// Sets the player's action for the current turn; the turn is played as soon as both have chosen.
	@Transactional
	public DuelDto act(Long userId, Long duelId, String rawAction) {
		String action = rawAction == null ? "" : rawAction.trim().toUpperCase(Locale.ROOT);
		if (!ACTIONS.contains(action)) {
			throw new InvalidRequestException("Acción no válida: usa ATTACK, DEFEND o HEAL.");
		}
		Instant now = clock.instant();
		Duel duel = lockedFor(userId, duelId);
		advance(duel, now);
		if (duel.getStatus() != DuelStatus.ACTIVE) {
			throw new InvalidStateException(duel.getStatus() == DuelStatus.PENDING
					? "El duelo aún no ha empezado."
					: "El duelo ya ha terminado.");
		}
		DuelState state = copy(duel.getState());
		DuelFighter me = state.fighter(userId);
		if (me.getPendingAction() != null) {
			throw new InvalidStateException("Ya has elegido tu acción para este turno.");
		}
		if ("HEAL".equals(action) && me.getPotionsLeft() < 1) {
			throw new InvalidRequestException("No te quedan pociones de duelo.");
		}
		me.setPendingAction(action);
		duel.setState(state);
		if (state.rivalOf(userId).getPendingAction() != null) {
			playTurn(duel, now);
		}
		return view(duelRepository.save(duel), userId, now);
	}

	private Duel lockedFor(Long userId, Long duelId) {
		return duelRepository.findByIdForUpdate(duelId)
				.filter(duel -> duel.involves(userId))
				.orElseThrow(() -> new ResourceNotFoundException("Duel not found"));
	}

	private Duel advanceLocked(Long duelId, Instant now) {
		Duel duel = duelRepository.findByIdForUpdate(duelId).orElseThrow();
		advance(duel, now);
		return duel;
	}

	// Plays every turn whose 15 seconds ran out, back to back, with ATTACK for whoever did not choose.
	void advance(Duel duel, Instant now) {
		boolean played = false;
		while (duel.getStatus() == DuelStatus.ACTIVE && !now.isBefore(deadline(duel))) {
			playTurn(duel, deadline(duel));
			played = true;
		}
		if (played) {
			duelRepository.save(duel);
		}
	}

	private void playTurn(Duel duel, Instant at) {
		DuelState state = copy(duel.getState());
		List<String> lines = new ArrayList<>();
		for (DuelFighter fighter : state.getFighters()) {
			if (fighter.getPendingAction() == null) {
				fighter.setPendingAction("ATTACK");
				lines.add(fighter.getName() + " no eligió a tiempo: ataca automáticamente.");
			}
		}
		int turn = duel.getTurn() + 1;
		TurnResult result = turnResolver.playTurn(state, turn);
		lines.addAll(result.lines());
		lines.add("Vida: " + String.join(" · ", state.getFighters().stream()
				.map(f -> f.getName() + " " + f.getHp() + "/" + f.getMaxHp())
				.toList()));

		if (result.finished()) {
			finish(duel, result.winnerId(), at);
			lines.add("¡" + state.fighter(result.winnerId()).getName() + " gana el duelo!");
		} else if (turn >= MAX_TURNS) {
			Long winnerId = leaderByHealth(state);
			finish(duel, winnerId, at);
			lines.add(winnerId == null
					? "Se acabaron los " + MAX_TURNS + " turnos con la misma vida: ¡empate!"
					: "Se acabaron los " + MAX_TURNS + " turnos: ¡" + state.fighter(winnerId).getName()
							+ " gana por tener más vida!");
		}
		state.getTurns().add(lines);
		duel.setState(state);
		duel.setTurn(turn);
		duel.setTurnStartedAt(at);
	}

	private static void finish(Duel duel, Long winnerId, Instant at) {
		duel.setStatus(DuelStatus.FINISHED);
		duel.setWinnerId(winnerId);
		duel.setFinishedAt(at);
	}

	// Who keeps the larger share of their max HP; null if equal.
	private static Long leaderByHealth(DuelState state) {
		DuelFighter a = state.getFighters().get(0);
		DuelFighter b = state.getFighters().get(1);
		int compare = Double.compare((double) a.getHp() / a.getMaxHp(), (double) b.getHp() / b.getMaxHp());
		return compare == 0 ? null : compare > 0 ? a.getUserId() : b.getUserId();
	}

	private static Instant deadline(Duel duel) {
		return duel.getTurnStartedAt().plus(Duration.ofSeconds(TURN_SECONDS));
	}

	private DuelFighter snapshot(Long userId) {
		CharacterStats stats = characterStatsService.getByUserId(userId);
		Map<String, Integer> bonuses = battleInventoryService.getEquippedBonuses(userId);
		DuelFighter fighter = new DuelFighter();
		fighter.setUserId(userId);
		fighter.setName(stats.getPlayerName());
		fighter.setPlayerClass(stats.getPlayerClass().name());
		fighter.setLevel(stats.getLevel() == null ? 1 : stats.getLevel());
		fighter.setMaxHp(orZero(stats.getHp()) + bonuses.getOrDefault("hp", 0));
		fighter.setMaxStamina(orZero(stats.getStamina()) + bonuses.getOrDefault("stamina", 0));
		fighter.setStrength(orZero(stats.getStrength()) + bonuses.getOrDefault("strength", 0));
		fighter.setSpeed(orZero(stats.getSpeed()) + bonuses.getOrDefault("speed", 0));
		fighter.setWisdom(orZero(stats.getWisdom()) + bonuses.getOrDefault("wisdom", 0));
		fighter.setMaxHp(Math.max(1, fighter.getMaxHp()));
		fighter.setHp(fighter.getMaxHp());
		fighter.setStamina(fighter.getMaxStamina());
		fighter.setPotionsLeft(DUEL_POTIONS);
		return fighter;
	}

	private DuelDto view(Duel duel, Long userId, Instant now) {
		FriendSummaryDto rival = friendshipService.summaries(List.of(duel.otherUserId(userId)))
				.get(duel.otherUserId(userId));
		DuelState state = duel.getState();
		DuelFighter me = state == null ? null : state.fighter(userId);
		DuelFighter other = state == null ? null : state.rivalOf(userId);
		List<DuelTurnDto> turns = state == null ? List.of()
				: IntStream.range(0, state.getTurns().size())
						.mapToObj(i -> new DuelTurnDto(i + 1, state.getTurns().get(i)))
						.toList();
		return new DuelDto(
				duel.getId(),
				duel.getStatus().name(),
				rival,
				isIncoming(duel, userId),
				outcome(duel, userId),
				duel.getTurn(),
				MAX_TURNS,
				TURN_SECONDS,
				duel.getStatus() == DuelStatus.ACTIVE ? deadline(duel).toString() : null,
				now.toString(),
				fighterDto(me),
				fighterDto(other),
				me == null || duel.getStatus() != DuelStatus.ACTIVE ? null : me.getPendingAction(),
				turns,
				text(duel.getCreatedAt()),
				text(duel.getFinishedAt()));
	}

	private static DuelFighterDto fighterDto(DuelFighter fighter) {
		if (fighter == null) {
			return null;
		}
		PlayerPassives passive = PlayerPassives.getPassiveByClass(PlayerClass.valueOf(fighter.getPlayerClass()));
		return new DuelFighterDto(fighter.getUserId(), fighter.getName(), fighter.getPlayerClass(), fighter.getLevel(),
				fighter.getHp(), fighter.getMaxHp(), fighter.getStamina(), fighter.getMaxStamina(),
				fighter.getStrength(), fighter.getSpeed(), fighter.getWisdom(), fighter.getPotionsLeft(),
				passive.getLabel(), passive.getDescription(),
				(int) (BattleManagerService.ATTACK_STAMINA_COST * fighter.getStrength()),
				fighter.getPendingAction() != null);
	}

	private static DuelSummaryDto summary(Duel duel, Long userId, FriendSummaryDto rival) {
		return new DuelSummaryDto(duel.getId(), duel.getStatus().name(), rival, isIncoming(duel, userId),
				outcome(duel, userId), duel.getTurn(), text(duel.getCreatedAt()), text(duel.getFinishedAt()),
				isAwaiting(duel, userId));
	}

	private static boolean isAwaiting(Duel duel, Long userId) {
		if (duel.getStatus() != DuelStatus.ACTIVE || duel.getState() == null) {
			return false;
		}
		DuelFighter me = duel.getState().fighter(userId);
		return me != null && me.getPendingAction() == null;
	}

	private static boolean isIncoming(Duel duel, Long userId) {
		return duel.getStatus() == DuelStatus.PENDING && userId.equals(duel.getOpponentId());
	}

	private static String outcome(Duel duel, Long userId) {
		if (duel.getStatus() != DuelStatus.FINISHED) {
			return null;
		}
		if (duel.getWinnerId() == null) {
			return "DRAW";
		}
		return userId.equals(duel.getWinnerId()) ? "WON" : "LOST";
	}

	// A fresh object each time the state changes, so JPA always sees the jsonb column as modified.
	static DuelState copy(DuelState source) {
		DuelState copy = new DuelState();
		List<DuelFighter> fighters = new ArrayList<>();
		for (DuelFighter f : source.getFighters()) {
			DuelFighter c = new DuelFighter();
			c.setUserId(f.getUserId());
			c.setName(f.getName());
			c.setPlayerClass(f.getPlayerClass());
			c.setLevel(f.getLevel());
			c.setMaxHp(f.getMaxHp());
			c.setMaxStamina(f.getMaxStamina());
			c.setStrength(f.getStrength());
			c.setSpeed(f.getSpeed());
			c.setWisdom(f.getWisdom());
			c.setHp(f.getHp());
			c.setStamina(f.getStamina());
			c.setPotionsLeft(f.getPotionsLeft());
			c.setPendingAction(f.getPendingAction());
			fighters.add(c);
		}
		copy.setFighters(fighters);
		List<List<String>> turns = new ArrayList<>();
		source.getTurns().forEach(lines -> turns.add(new ArrayList<>(lines)));
		copy.setTurns(turns);
		return copy;
	}

	private static String text(Instant instant) {
		return instant == null ? null : instant.toString();
	}

	private static long orZero(Number value) {
		return value == null ? 0 : value.longValue();
	}

	private static int orZero(Integer value) {
		return value == null ? 0 : value;
	}
}
