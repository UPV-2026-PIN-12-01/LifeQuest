package com.lifequest.service.battleService;

import com.lifequest.exception.InvalidEnumException;
import com.lifequest.exception.InvalidRequestException;
import com.lifequest.exception.InvalidStateException;
import com.lifequest.model.dto.BattleRewardDto;
import com.lifequest.model.dto.BattleStatusDto;
import com.lifequest.model.dto.BattleStatusDto.MemberStatusDto;
import com.lifequest.model.dto.BattleInvitationDto;
import com.lifequest.model.dto.BattleJoinRequestDto;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.FriendshipStatus;
import com.lifequest.model.entity.RewardSource;
import com.lifequest.model.entity.battleSystem.*;
import com.lifequest.repository.FriendshipRepository;
import com.lifequest.service.BattleInventoryService;
import com.lifequest.service.CharacterStatsService;
import com.lifequest.service.RewardService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.Instant;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Comparator;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

//Hay que refactorizar algunos métodos que no funcionen muy bien
@Service
public class BattleManagerService {
    private final Map<Integer, Battle> activeBattles = new ConcurrentHashMap<>();
    private static final AtomicInteger idGenerator = new AtomicInteger(1);
    private static final AtomicLong invitationIdGenerator = new AtomicLong(1);
    private static final Duration BATTLE_IDLE_TIMEOUT = Duration.ofMinutes(10);
    private static final Duration FIRST_TURN_TIMEOUT = Duration.ofSeconds(60);
    public static final double DEFENSE_CONSTANT = 0.5;
    public static final double TURN_STAMINA_RESTORED = 0.15;
    public static final double ATTACK_STAMINA_COST = 0.2;
    public static final double POTION_EXTRA_HEAL = 0.1;
    public static final int DUEL_POTION_HEAL = 35;
    public static final double EXTRA_DEFEND_COST = 0.25;
    private static final double DEFENSE_HEAL = 0.025;
    private final RewardService rewardService;
    private final MonsterCatalog monsterCatalog;
    private final BossCatalog bossCatalog;

    private final CharacterStatsService characterStatsService;
    private final BattleInventoryService battleInventoryService;
    private final BattleLimitService battleLimitService;
    private final FriendshipRepository friendshipRepository;
    private final Map<Long, BattleInvitation> pendingInvitations = new ConcurrentHashMap<>();
    private final Map<Integer, Map<Long, BattleJoinRequestDto>> joinRequests = new ConcurrentHashMap<>();

    public BattleManagerService(CharacterStatsService characterStatsService,
            RewardService rewardService, MonsterCatalog monsterCatalog, BossCatalog bossCatalog,
            BattleInventoryService battleInventoryService, BattleLimitService battleLimitService,
            FriendshipRepository friendshipRepository) {
        this.characterStatsService = characterStatsService;
        this.rewardService = rewardService;
        this.monsterCatalog = monsterCatalog;
        this.bossCatalog = bossCatalog;
        this.battleInventoryService = battleInventoryService;
        this.battleLimitService = battleLimitService;
        this.friendshipRepository = friendshipRepository;
    }

    @Transactional
    public BattleStatusDto createNewBattle(Long creatorId, String type, Long typeId) {
        if (creatorId == null || type == null || type.isBlank() || typeId == null) {
            throw new InvalidRequestException("creatorId, type y typeId son obligatorios");
        }
        if ("player".equalsIgnoreCase(type) && creatorId.equals(typeId)) {
            throw new InvalidRequestException("No puedes iniciar una batalla contra ti mismo.");
        }

        Fighter me = resolveCreatorFighter(creatorId);

        int creatorLevel = characterStatsService.getByUserId(creatorId).getLevel();

        Fighter enemy = resolveEnemy(type, typeId, creatorLevel);

        List<PartyMember> allies = new ArrayList<>();
        PartyMember allyMember = new PartyMember(me);
        allyMember.setFighterType(me.getClass().getSimpleName());
        allyMember.setLevel(creatorLevel);
        allies.add(allyMember);

        List<PartyMember> enemies = new ArrayList<>();
        PartyMember enemyMember = new PartyMember(enemy);
        enemyMember.setFighterType(switch (type.toLowerCase()) {
            case "player" -> "Player";
            case "boss", "raid" -> "Boss"; 
            default -> "Monster";
        });

        enemyMember.setLevel(switch (type.toLowerCase()) {
            case "player" -> characterStatsService.getByUserId(typeId).getLevel();
            case "boss", "raid" -> bossCatalog.getBossLevelById(typeId, creatorLevel);
            default -> monsterCatalog.getMonsterLevelById(enemy.getId(), creatorLevel);
        });        

        if (!(enemy instanceof Player)) {
            enemyMember.setMemberId(-1L - typeId);
        }

        enemies.add(enemyMember); //Iterar para múltiples enemigos

        Long xpReward = getXpReward(type, typeId, creatorLevel);
        Long goldReward = getGoldReward(type, typeId, creatorLevel);

        for (PartyMember member : allies){
            member.setActualHp(member.getFighter().getHp());
            member.setActualStamina(member.getFighter().getStamina());    
        }
        for (PartyMember member : enemies){
            member.setActualHp(member.getFighter().getHp());
            member.setActualStamina(member.getFighter().getStamina());
        }

        Party partyA = new Party(allies);
        Party partyB = new Party(enemies);

        battleLimitService.registerBattleStart(creatorId, type);
        Battle battle = createBattle(idGenerator.getAndIncrement(), partyA, partyB, xpReward, goldReward, creatorId);
        return buildStatusDto(battle, List.of(), "CREATED");
    }

    private Fighter resolveCreatorFighter(Long creatorId) {
        CharacterStats playerStats = characterStatsService.getByUserId(creatorId);
        Player creatorPlayer = createPlayerAndSetStats(creatorId, playerStats);
        creatorPlayer.setPlayerClassString(playerStats.getPlayerClass().name());
        creatorPlayer.setPlayerPassive(
            PlayerPassives.getPassiveByClass(playerStats.getPlayerClass())
        );
        return creatorPlayer;
    }

    private Fighter resolveEnemy(String type, Long typeId, int level) { //Implementar bien para las raids
        return switch (type.toLowerCase()) {
            case "monster" -> monsterCatalog.getMonsterStatsById(typeId, level); 
            case "boss", "raid" -> bossCatalog.getBossStatsById(typeId, level);
            case "player" -> {
                CharacterStats opponentStats = characterStatsService.getByUserId(typeId);
                Player opponent = createPlayerAndSetStats(typeId, opponentStats);
                opponent.setPlayerClassString(opponentStats.getPlayerClass().name());
                opponent.setPlayerPassive(PlayerPassives.getPassiveByClass(opponentStats.getPlayerClass()));
                yield opponent;
            }
            default -> throw new InvalidRequestException("Tipo de combate no soportado: " + type);
        };
    }

    private Long getXpReward(String type, Long typeId, int level) {
        return switch (type.toLowerCase()) {
            case "monster" -> monsterCatalog.getXpReward(typeId, level);
            case "boss", "raid" -> bossCatalog.getXpReward(typeId, level);
            case "player" -> 1L;
            default -> throw new InvalidRequestException("Tipo de recompensa no soportado: " + type);
        };
    }

    private Long getGoldReward(String type, Long typeId, int level) {
        return switch (type.toLowerCase()) {
            case "monster" -> monsterCatalog.getGoldReward(typeId, level);
            case "boss", "raid" -> bossCatalog.getGoldReward(typeId, level);
            case "player" -> 0L;
            default -> throw new InvalidRequestException("Tipo de recompensa no soportado: " + type);
        };
    }

    private Player createPlayerAndSetStats(Long userId, CharacterStats stats) {
        Player player = new Player(userId, stats.getPlayerName(), stats.getHp(), stats.getStrength(),
                stats.getStamina(), stats.getSpeed(), stats.getWisdom(), null);
        Map<String, Integer> bonuses = battleInventoryService.getEquippedBonuses(userId);
        List<String> passives = battleInventoryService.getEquippedPassives(userId);
        if (passives == null) {
            passives = List.of();
        }
        player.setItemPassives(passives);
        player.setItemsHp(bonuses.getOrDefault("hp", 0).longValue());

        int baseItemStrength = bonuses.getOrDefault("strength", 0);
        int totalItemStrength = passives.contains("Ira del orco")
                ? baseItemStrength + BattleCalculator.orcRageAbilityLogic(player.getHp())
                : baseItemStrength;
        player.setItemsStrength(totalItemStrength);

        player.setItemsStamina(bonuses.getOrDefault("stamina", 0));

        int baseItemSpeed = bonuses.getOrDefault("speed", 0);
        int totalItemSpeed = passives.contains("Celeridad divina")
                ? baseItemSpeed + BattleCalculator.divineCelerityAbilityLogic(player.getSpeed() + baseItemSpeed)
                : baseItemSpeed;
        player.setItemsSpeed(totalItemSpeed);

        int baseItemWisdom = bonuses.getOrDefault("wisdom", 0);
        int totalItemWisdom = passives.contains("Lapis Philosophorum")
                ? baseItemWisdom + BattleCalculator.lapisPhilosophorumAbilityLogic(baseItemWisdom)
                : baseItemWisdom;
        player.setItemsWisdom(totalItemWisdom);
        return player;
    }

    public Battle createBattle(int id, Party partyA, Party partyB, Long xp, Long gold, Long creatorId) {
        Battle battle = new Battle(id, partyA, partyB, xp, gold, creatorId);
        setMonsterCommands(battle);
        activeBattles.put(id, battle);
        return battle;
    }

    public BattleInvitationDto createBattleInvitation(Long challengerId, Long challengedId) {
        if (challengerId == null || challengedId == null || Objects.equals(challengerId, challengedId)) {
            throw new InvalidRequestException("Debes seleccionar a otro jugador para retarlo.");
        }
        friendshipRepository.findBetween(challengerId, challengedId)
                .filter(row -> row.getStatus() == FriendshipStatus.ACCEPTED)
                .orElseThrow(() -> new InvalidRequestException("Solo puedes retar a un amigo."));

        CharacterStats challenger = characterStatsService.getByUserId(challengerId);
        characterStatsService.getByUserId(challengedId);
        synchronized (pendingInvitations) {
            boolean alreadyPending = pendingInvitations.values().stream()
                    .anyMatch(invitation -> invitation.challengedId.equals(challengedId)
                            && invitation.challengerId.equals(challengerId));
            if (alreadyPending) {
                throw new InvalidStateException("Ya hay un reto pendiente para este jugador.");
            }
            long invitationId = invitationIdGenerator.getAndIncrement();
            BattleInvitation invitation = new BattleInvitation(invitationId, challengerId, challengedId,
                    challenger.getPlayerName(), challenger.getPlayerClass().displayName(),
                    challenger.getLevel() == null ? 1 : challenger.getLevel(), Instant.now());
            pendingInvitations.put(invitationId, invitation);
            return invitation.toDto();
        }
    }

    public List<BattleInvitationDto> getBattleInvitations(Long userId) {
        return pendingInvitations.values().stream()
                .filter(invitation -> Objects.equals(invitation.challengedId, userId))
                .sorted(Comparator.comparing(invitation -> invitation.createdAt))
                .map(BattleInvitation::toDto)
                .toList();
    }

    public BattleStatusDto acceptBattleInvitation(Long invitationId, Long userId) {
        BattleInvitation invitation = pendingInvitations.get(invitationId);
        if (invitation == null) {
            throw new InvalidRequestException("El reto ya no está disponible.");
        }
        synchronized (invitation) {
            if (!Objects.equals(invitation.challengedId, userId)) {
                throw new InvalidRequestException("Este reto no está dirigido a tu personaje.");
            }
            if (pendingInvitations.get(invitationId) != invitation) {
                throw new InvalidRequestException("El reto ya no está disponible.");
            }
            boolean stillFriends = friendshipRepository.findBetween(invitation.challengerId, userId)
                    .filter(row -> row.getStatus() == FriendshipStatus.ACCEPTED)
                    .isPresent();
            if (!stillFriends) {
                pendingInvitations.remove(invitationId, invitation);
                throw new InvalidStateException("Ya no sois amigos; el reto se ha cancelado.");
            }
            BattleStatusDto created = createNewBattle(userId, "player", invitation.challengerId);
            Battle battle = findBattleById(created.battleId());
            synchronized (battle) {
                battle.setFirstTurnDeadline(Instant.now().plus(FIRST_TURN_TIMEOUT));
                battle.setLastActivityAt(Instant.now());
                created = buildStatusDto(battle, List.of(), "CREATED");
            }
            pendingInvitations.remove(invitationId, invitation);
            return created;
        }
    }

    public boolean declineBattleInvitation(Long invitationId, Long userId) {
        BattleInvitation invitation = pendingInvitations.get(invitationId);
        if (invitation == null || !Objects.equals(invitation.challengedId, userId)) {
            return false;
        }
        synchronized (invitation) {
            return pendingInvitations.remove(invitationId, invitation);
        }
    }

    public BattleJoinRequestDto requestBattleJoin(int battleId, Long userId, boolean isTeamA) {
        Battle battle = findBattleById(battleId);
        if (battle == null) {
            throw new InvalidRequestException("La batalla ya no está disponible.");
        }
        synchronized (battle) {
            if (battle.isFinished() || battle.getTurn() > 0) {
                throw new InvalidStateException("Solo se puede solicitar unirse antes de que empiece la batalla.");
            }
            if (Objects.equals(battle.getCreatorId(), userId)
                    || findPartyMemberById(getAllMembers(battle), userId) != null) {
                throw new InvalidStateException("Ya formas parte de esta batalla.");
            }
            CharacterStats stats = characterStatsService.getByUserId(userId);
            BattleJoinRequestDto request = new BattleJoinRequestDto(
                    userId,
                    stats.getPlayerName(),
                    stats.getPlayerClass().displayName(),
                    stats.getLevel() == null ? 1 : stats.getLevel(),
                    stats.getHp() == null ? 0L : stats.getHp(),
                    stats.getStrength() == null ? 0 : stats.getStrength(),
                    stats.getSpeed() == null ? 0 : stats.getSpeed(),
                    stats.getStamina() == null ? 0 : stats.getStamina(),
                    stats.getWisdom() == null ? 0 : stats.getWisdom(),
                    isTeamA ? "A" : "B");
            joinRequests.computeIfAbsent(battleId, ignored -> new ConcurrentHashMap<>())
                    .put(userId, request);
            return request;
        }
    }

    public List<BattleJoinRequestDto> getBattleJoinRequests(int battleId, Long userId) {
        Battle battle = findBattleById(battleId);
        if (battle == null) {
            return List.of();
        }
        synchronized (battle) {
            if (!Objects.equals(battle.getCreatorId(), userId)) {
                throw new InvalidRequestException("Solo el creador puede consultar las solicitudes.");
            }
            return joinRequests.getOrDefault(battleId, Map.of()).values().stream()
                    .sorted(Comparator.comparing(BattleJoinRequestDto::playerName,
                            String.CASE_INSENSITIVE_ORDER))
                    .toList();
        }
    }

    @Scheduled(fixedDelay = 1000)
    public void cleanupExpiredBattles() {
        cleanupExpiredBattles(Instant.now());
    }

    void cleanupExpiredBattles(Instant now) {
        activeBattles.forEach((battleId, battle) -> {
            synchronized (battle) {
                Instant lastActivity = battle.getLastActivityAt();
                boolean idleExpired = lastActivity != null
                        && !lastActivity.plus(BATTLE_IDLE_TIMEOUT).isAfter(now);
                Instant firstTurnDeadline = battle.getFirstTurnDeadline();
                boolean firstTurnExpired = battle.getTurn() == 0 && firstTurnDeadline != null
                        && !firstTurnDeadline.isAfter(now);
                if ((idleExpired || firstTurnExpired) && activeBattles.remove(battleId, battle)) {
                    joinRequests.remove(battleId);
                }
            }
        });
    }

    private static final class BattleInvitation {
        private final long id;
        private final Long challengerId;
        private final Long challengedId;
        private final String challengerName;
        private final String challengerClass;
        private final int challengerLevel;
        private final Instant createdAt;

        private BattleInvitation(long id, Long challengerId, Long challengedId, String challengerName,
                String challengerClass, int challengerLevel, Instant createdAt) {
            this.id = id;
            this.challengerId = challengerId;
            this.challengedId = challengedId;
            this.challengerName = challengerName;
            this.challengerClass = challengerClass;
            this.challengerLevel = challengerLevel;
            this.createdAt = createdAt;
        }

        private BattleInvitationDto toDto() {
            return new BattleInvitationDto(id, challengerId, challengerName, challengerClass,
                    challengerLevel, createdAt);
        }
    }

    public Command createCommand(Battle battle, CommandType type, Long userId, Long targetId) {
        return createCommand(battle, type, userId, targetId, null);
    }

    public Command createCommand(Battle battle, CommandType type, Long userId, Long targetId, Long potionId) {
        if (battle == null || type == null || userId == null) {
            throw new InvalidRequestException("La batalla, la acción y el usuario son obligatorios.");
        }

        List<PartyMember> members = new ArrayList<>();
        if (battle.getPartyA() != null && battle.getPartyA().getMembers() != null) {
            members.addAll(battle.getPartyA().getMembers());
        }
        if (battle.getPartyB() != null && battle.getPartyB().getMembers() != null) {
            members.addAll(battle.getPartyB().getMembers());
        }

        Fighter source = resolveFighterById(members, userId);
        if (source == null) {
            throw new InvalidRequestException("No se encontró el combatiente origen con id=" + userId);
        }

        Long resolvedTargetId = targetId == null && (type == CommandType.DEFEND || type == CommandType.PASS
                || type == CommandType.HEAL) ? userId : targetId;
        Fighter target = resolvedTargetId != null ? resolveFighterById(members, resolvedTargetId) : null;
        if (resolvedTargetId != null && target == null) {
            throw new InvalidRequestException("No se encontró el combatiente objetivo con id=" + targetId);
        }
        Party sourceParty = findPartyByMemberId(battle, userId);
        Party targetParty = resolvedTargetId == null ? null : findPartyByMemberId(battle, resolvedTargetId);
        if ((type == CommandType.ATTACK && (target == null || sourceParty == targetParty))
                || (type == CommandType.HEAL && (target == null || sourceParty != targetParty))
                || ((type == CommandType.DEFEND || type == CommandType.PASS)
                        && target != null && sourceParty != targetParty)) {
            throw new InvalidRequestException("El objetivo no es válido para esta acción.");
        }

        return new Command(type, type.getPriority(), source.getSpeed(), source, target, potionId);
    }

    private Party findPartyByMemberId(Battle battle, Long memberId) {
        if (safeMembers(battle.getPartyA()).stream()
                .filter(Objects::nonNull)
                .anyMatch(member -> Objects.equals(member.getMemberId(), memberId))) {
            return battle.getPartyA();
        }
        if (safeMembers(battle.getPartyB()).stream()
                .filter(Objects::nonNull)
                .anyMatch(member -> Objects.equals(member.getMemberId(), memberId))) {
            return battle.getPartyB();
        }
        return null;
    }

    private Fighter resolveFighterById(List<PartyMember> members, Long id) {
        if (members == null || id == null) {
            return null;
        }
        return members.stream()
                .filter(Objects::nonNull)
                .filter(member -> id.equals(member.getMemberId())) // adjust getter if named getId()
                .map(PartyMember::getFighter) // remove .map(...) if PartyMember already is or extends Fighter
                .findFirst()
                .orElse(null);
    }

    public Battle findBattleById(int battleId) {
        return activeBattles.get(battleId);
    }

    public void removeBattle(int battleId) {
        activeBattles.remove(battleId);
        joinRequests.remove(battleId);
    }

    public boolean isBattleParticipant(int battleId, Long userId) {
        Battle battle = findBattleById(battleId);
        if (battle == null) {
            return false;
        }
        synchronized (battle) {
            return isMemberInBattle(battle, userId);
        }
    }

    public List<BattleStatusDto> findActiveBattlesForPlayer(Long userId) {
        return activeBattles.values().stream()
                .filter(battle -> {
                    synchronized (battle) {
                        return isMemberInBattle(battle, userId)
                                && (!battle.isFinished() || battle.getWinner() != null
                                        && findPartyMemberById(safeMembers(battle.getWinner()), userId) != null);
                    }
                })
                .sorted(Comparator.comparingInt(Battle::getId).reversed())
                .map(battle -> {
                    synchronized (battle) {
                        return buildStatusDto(battle, List.of(), battle.isFinished() ? "FINISHED" : "OK");
                    }
                })
                .toList();
    }

    public boolean removeBattleForUser(int battleId, Long userId) {
        Battle battle = findBattleById(battleId);
        if (battle == null) {
            return false;
        }
        synchronized (battle) {
            if (!isMemberInBattle(battle, userId)) {
                return false;
            }
            List<PartyMember> players = getAllMembers(battle).stream()
                    .filter(Objects::nonNull)
                    .filter(member -> member.getFighter() instanceof Player)
                    .toList();
            if (players.size() != 1) {
                throw new InvalidStateException("Solo se puede eliminar una batalla con un único jugador.");
            }
            if (!Objects.equals(players.get(0).getMemberId(), userId)) {
                return false;
            }
            return activeBattles.remove(battleId, battle);
        }
    }

    private static boolean isMemberInBattle(Battle battle, Long userId) {
        PartyMember member = findPartyMemberById(getAllMembers(battle), userId);
        return member != null && member.getFighter() instanceof Player;
    }

    //Por revisar
    public BattleStatusDto joinBattle(Long userId, Battle battle, Long memberId, boolean isTeamA) {
        if (battle == null || memberId == null || userId == null) {
            return emptyErrorDto(0, "BAD");
        }

        if (!Objects.equals(battle.getCreatorId(), userId)) {
            return emptyErrorDto(0, "UNAUTHORIZED");
        }       

        synchronized (battle) {
            PartyMember existingMember = findPartyMemberById(getAllMembers(battle), memberId);
            if (existingMember != null && existingMember.getFighter() instanceof Player) {
                return buildStatusDto(battle, List.of(), "ALREADY_JOINED");
            }
            if (battle.isFinished() || battle.getTurn() > 0) {
                return buildStatusDto(battle, List.of("La batalla ya ha comenzado."), "BAD");
            }

            CharacterStats stats = characterStatsService.getByUserId(memberId);
            Player newFighter = createPlayerAndSetStats(memberId, stats);
            newFighter.setPlayerClassString(stats.getPlayerClass().name());
            newFighter.setPlayerPassive(PlayerPassives.getPassiveByClass(stats.getPlayerClass()));
            PartyMember newMember = new PartyMember(newFighter);
            newMember.setFighterType("Player");
            newMember.setLevel(stats.getLevel());
            newMember.setActualHp(newFighter.getHp());
            newMember.setActualStamina(newFighter.getStamina());

            Party targetParty = isTeamA ? battle.getPartyA() : battle.getPartyB();
            if (targetParty == null || !targetParty.addMember(newMember)) {
                return buildStatusDto(battle, List.of("No se pudo unir al equipo seleccionado."), "BAD");
            }
            battle.setnOfCommandsToStart(countPendingPlayerCommands(battle));
            battle.setLastActivityAt(Instant.now());
            Map<Long, BattleJoinRequestDto> requests = joinRequests.get(battle.getId());
            if (requests != null) {
                requests.remove(memberId);
            }
            return buildStatusDto(battle, List.of(), "JOINED");
        }
    }

    public BattleStatusDto insertBattleCommand(Battle battle, Command command, Long fighterId) {
        if (battle == null) {
            return emptyErrorDto(0, "BAD");
        }
        synchronized (battle) {
            return insertBattleCommandLocked(battle, command, fighterId);
        }
    }

    private BattleStatusDto insertBattleCommandLocked(Battle battle, Command command, Long fighterId) {
        if (battle.isFinished()) {
            return buildStatusDto(battle, List.of(), "FINISHED");
        }
        if (command == null || fighterId == null) {
            return buildStatusDto(battle, List.of("Falta el comando o el actor."), "NO_COMMAND");
        }

        List<PartyMember> entities = getAllMembers(battle);
        PartyMember actor = findPartyMemberById(entities, fighterId);
        if (actor == null) {
            return buildStatusDto(battle, List.of(), "NO_ACTOR");
        }

        if (command.getSource() == null || actor.getActualHp() == null || actor.getActualHp() <= 0
                || actor.getCommand() != null
                || !Objects.equals(command.getSource().getFighterId(), fighterId)) {
            return buildStatusDto(battle, List.of("Ya has enviado una acción o el actor no coincide."), "BAD_COMMAND");
        }
        battle.setLastActivityAt(Instant.now());
        int commandsLeft = battle.insertCommand(command, actor);
        if (commandsLeft < 0) {
            return buildStatusDto(battle, List.of(), "BAD_COMMAND_N:" + battle.getnOfCommandsToStart());
        }
        if (commandsLeft > 0) {
            return buildStatusDto(battle, List.of(), "WAIT");
        }

        setMonsterCommands(battle);
        BattleStatusDto result = executeBattleTurn(battle);
        Party defeated;
        if  (battle.isFinished() && battle.getWinner() != null){

            if (battle.getWinner().equals(battle.getPartyA()))
                defeated = battle.getPartyB();
            else defeated = battle.getPartyA();

            //Recompensa anulada si no hay monstruos enemigos
            if (defeated.getPlayerMembers().size() == defeated.getMembers().size()){
                battle.setXpReward(1L);
                battle.setGoldReward(0L);
            }

            //La recompensa sólo aplica si hay jugadores en el vencedor
            if (battle.getWinner().getPlayerMembers().isEmpty()) {
                claimAsMonster(battle.getId());
            }
        }

        return result;
    }

    public BattleStatusDto executeBattleTurn(Battle battle) {
        if (battle == null) {
            return emptyErrorDto(0, "BAD");
        }
        if (battle.isFinished()) {
            return buildStatusDto(battle, List.of(), "FINISHED");
        }
        if (battle.getnOfCommandsToStart() > 0) {
            return buildStatusDto(battle, List.of(), "SALA_NO_COMPLETA");
        }
        
        increaseTurn(battle);

        List<PartyMember> partyAMembers = safeMembers(battle.getPartyA());
        List<PartyMember> partyBMembers = safeMembers(battle.getPartyB());
        List<PartyMember> entities = new ArrayList<>();
        entities.addAll(partyAMembers);
        entities.addAll(partyBMembers);

        List<PartyMember> defenders = new ArrayList<>();
        List<Command> commands = entities.stream()
                .filter(Objects::nonNull)
                .map(member -> member.getCommand())
                .filter(Objects::nonNull)
                .sorted()
                .toList();

        List<String> commandTrace = new ArrayList<>();
        int chainId = 0;

        //Reestablecer valores
        for (PartyMember entity : entities) {
            entity.setDmgBuff(0);
            entity.setDmgReduction(0);
            entity.setCritExtraDamage(0);
        }

        //Ejecutar todos los comandos del turno
        for (Command command : commands) {
            try {
                if (command.getType() == null) {
                    throw new InvalidEnumException("Tipo de comando nulo");
                }

                Fighter attacker = command.getSource();
                if (attacker == null) {
                    throw new IllegalStateException("Source nulo en comando: " + command);
                }

                PartyMember attackerMember = findMemberByFighter(entities, attacker);
                if (attackerMember == null || getHp(attackerMember) <= 0) {
                    continue;
                }

                Fighter victim = command.getTarget();
                if (victim == null && command.getType() != CommandType.DEFEND && command.getType() != CommandType.PASS) {
                    throw new IllegalStateException("Target nulo en comando: " + command);
                }

                PartyMember victimMember = (victim != null)
                        ? findMemberByFighter(entities, victim)
                        : attackerMember;

                int staminaLost = 0;

                //Casos según el comando
                switch (command.getType()) {
                    case PASS -> {
                        commandTrace.add(command.getCommandMessage(battle.getTurn(), chainId));
                        chainId++;
                        continue;
                    }

                    case ATTACK -> {
                        commandTrace.add(command.getCommandMessage(battle.getTurn(), chainId));
                        chainId++;
                        if (victim == null || victimMember == null || getHp(victimMember) <= 0) {
                            continue;
                        }

                        applyAttackPassives(attackerMember, victimMember);

                        int cost = (int) (ATTACK_STAMINA_COST * attacker.getStrength());

                        if (defenders.contains(victimMember)){
                            //No puede ser nunca mayor que la estamina máxima
                            int increasedCost = ((int) Math.min(cost * (1 + EXTRA_DEFEND_COST), attacker.getStamina()));
                            //Si se tenía suficiente estamina, no se puede cancelar el ataque porque el enemigo se defienda
                            if (cost <= attackerMember.getActualStamina())
                                cost = ((int) Math.min(increasedCost, attackerMember.getActualStamina()));
                        }

                        staminaLost = consumeStamina(cost, attackerMember);

                        Long hpPreDamage = 0L;

                        if (staminaLost != -1) {
                            hpPreDamage = victimMember.getActualHp();

                            int damage = BattleCalculator.finalDamageCalc(
                                    attacker.getStrength(),
                                    victimMember.getActualStamina(),
                                    attackerMember.getDmgBuff(),
                                    victimMember.getDmgReduction(),
                                    attacker.getSpeed(),
                                    victim.getSpeed(),
                                    attacker.getWisdom(),
                                    victim.getWisdom(),
                                    attackerMember.getCritExtraDamage(),
                                    attackerMember.getPassive(),
                                    commandTrace
                            );
                            decreaseHp(damage, victimMember);


                            if(defenders.contains(victimMember)){
                                int returnDamage = BattleCalculator.basicDamageCalc(damage, attackerMember.getActualStamina(), attackerMember.getDmgBuff(), attackerMember.getDmgReduction());
                                int decreasedHp = (int)(returnDamage*(0.5*(attacker.getStamina()-attackerMember.getActualStamina())*1.0/(attacker.getStamina()*1.0)
                                                                        + 0.5*(victimMember.getActualStamina()*1.0)/(victim.getStamina()*1.0)));
                                decreaseHp((int)Math.min(decreasedHp, hpPreDamage), attackerMember);
                                commandTrace.add("¡"+attacker.getName()+" sufre "+decreasedHp+" de daño de contraataque!");
                            }

                            //Daño absoluto inlingido y recuperación de items
                            int extraTrueDmg=0;
                            int hpRecovery=0;

                            if(damage>0){
                                extraTrueDmg=applyAttackItemPassives(attackerMember, victimMember);
                                decreaseHp(extraTrueDmg, victimMember);
                                hpRecovery=applyLifeStealPassives(attackerMember, damage);
                                increaseHp(hpRecovery, attackerMember, victim.getWisdom());
                            }
                            if(victimMember.getActualHp()>=0 && extraTrueDmg>0)
                                commandTrace.add("¡Auch, "+victim.getName()+" sufre "+extraTrueDmg+" de daño extra!");

                            if(victimMember.getActualHp()>=0 && hpRecovery>0 && attacker.getHp()>attackerMember.getActualHp()+hpRecovery)
                                commandTrace.add("¡"+attacker.getName()+" robó "+hpRecovery+" de vida!");
                        }
                    }

                    case DEFEND -> {
                        commandTrace.add(command.getCommandMessage(battle.getTurn(), chainId));
                        chainId++;

                        applyDefensivePassives(attackerMember);

                        defend(attackerMember, defenders);
                    }

                    case HEAL -> {
                        commandTrace.add(command.getCommandMessage(battle.getTurn(), chainId));
                        chainId++;
                        if (victimMember == null || getHp(victimMember) <= 0) {
                            continue;
                        }
                        long hpBefore = getHp(victimMember);
                        int staminaBefore = victimMember.getActualStamina();
                        BattleInventoryService.PotionEffect potion = battle.getDuelPotions() != null
                                ? consumeDuelPotion(battle, attackerMember)
                                : battleInventoryService.consumePotion(attacker.getFighterId(), command.getPotionId());

                        int healWisdom = battle.getPartyA().getMembers().contains(victimMember) ? getAverageWisdom(battle.getPartyB()) : getAverageWisdom(battle.getPartyA());

                        increaseHp((int) (potion.heal()
                                + POTION_EXTRA_HEAL * (victimMember.getFighter().getHp() - victimMember.getActualHp())),
                                victimMember, healWisdom);
                        increaseStamina(potion.staminaRestore(), victimMember);
                        commandTrace.add(attacker.getName() + " usa " + potion.name() + " y recupera "
                                + (getHp(victimMember) - hpBefore) + " de vida y "
                                + (victimMember.getActualStamina() - staminaBefore) + " de estamina.");
                    }

                    default -> throw new InvalidEnumException("No soportada: " + command.getType());
                }

                if (staminaLost == -1) {
                    commandTrace.add("¡No se pudo realizar el ataque por falta de estamina!");
                }

            } catch (InvalidEnumException e) {
                commandTrace.add("Acción no válida: " + e.getMessage());
            } catch (InvalidRequestException e) {
                commandTrace.add("No se pudo ejecutar la acción: " + e.getMessage());
            }
        }

        //Efectos del fin del turno

        for (PartyMember defender : defenders) {
            unDefend(defender);

        }

        List<PartyMember> fainted = new ArrayList<>();
        for (PartyMember entity : entities) {
            if (entity == null) {
                continue;
            }
            if (getHp(entity) <= 0) {
                fainted.add(entity);
                commandTrace.add("¡"+entity.getFighter().getName()+" cayó derrotado!");
            } else {
                //Recuperación de estamina
                int regenerated = (int) ((entity.getFighter().getStamina() - entity.getActualStamina())
                        * TURN_STAMINA_RESTORED);
                if (entity.getFighterType().equals("Boss") && entity.getCommand().getType().equals(CommandType.PASS))
                    regenerated = (int) (regenerated * 0.5);

                //Recuperación de vida
                if (BossPassives.TROLL_HELP.getLabel().equals(entity.getPassive())) {
                    BattleCalculator.trollHelpAbilityLogic(entity);
                }

                Player playerEntity;
                if ("Player".equals(entity.getFighter().getClass().getSimpleName())) {
                    playerEntity = (Player)entity.getFighter();

                    if (playerEntity.getItemPassives().contains("Providencia mágica")) {
                        increaseHp(BattleCalculator.magicProvidenceAbilityLogic(entity), entity);
                    }
                }

                increaseStamina(regenerated, entity);
            }

            entity.setCommand(null);
        }

        boolean allPartyAFainted = !partyAMembers.isEmpty() && fainted.containsAll(partyAMembers);
        boolean allPartyBFainted = !partyBMembers.isEmpty() && fainted.containsAll(partyBMembers);
        
        if (allPartyAFainted) {
            battle.setFinished(true);
            battle.setWinner(battle.getPartyB());
            commandTrace.add("¡El equipo rojo ha resultado victorioso!");
        } else if (allPartyBFainted) {
            battle.setFinished(true);
            battle.setWinner(battle.getPartyA());
            commandTrace.add("¡El equipo azul ha resultado victorioso!");
        }

        battle.setnOfCommandsToStart(countPendingPlayerCommands(battle));
        if (battle.getTurn() > 0) {
            battle.setFirstTurnDeadline(null);
            joinRequests.remove(battle.getId());
        }

        String status = battle.isFinished() ? "FINISHED" : "OK";

        return buildStatusDto(battle, commandTrace, status);
    }

    private void applyDefensivePassives(PartyMember attackerMember) {
        String passive = attackerMember.getPassive();
        if ("Tenacidad".equals(passive)) {
            BattleCalculator.tenacityAbilityLogic(attackerMember);
        }
        if ("Piel de piedra".equals(passive)) {
            //Se aplica 2 veces al defender
            BattleCalculator.rockSkinAbilityLogic(attackerMember);
        }

        if (attackerMember.getFighter() instanceof Player player) {
            if (player.getItemPassives().contains("Cuerpo inamovible")) {
                BattleCalculator.inamovibeBodyAbilityLogic(attackerMember);
            }
        }
    }

    private static int applyRecoveryItemPassives(PartyMember attackerMember, int enemyWisdom, int baseMaxHpRecovery) {
        int itemsHeal = 0;
        if (attackerMember.getFighter() instanceof Player player) {
            if (player.getItemPassives().contains("Curación crítica")) {
                itemsHeal += BattleCalculator.critHealingAbilityLogic(attackerMember, enemyWisdom, baseMaxHpRecovery);
            }
        }
        return Math.max(0, itemsHeal);
    }

    private int getAverageWisdom(Party enemyParty){
        if (enemyParty == null || enemyParty.getMembers() == null || enemyParty.getMembers().isEmpty()) {
            return 0;
        }
        int average = 0;
        List<PartyMember> enemies = enemyParty.getMembers();

        for (PartyMember enemy : enemies){
            average += enemy.getFighter().getWisdom();
        }
        average/=enemies.size();

        return average;
    }

    private static int applyLifeStealPassives(PartyMember attackerMember, int baseMaxHpRecovery) {
        int itemsHeal = 0;
        if (attackerMember.getFighter() instanceof Player player) {
            if (player.getItemPassives().contains("Robo de vida")) {
                itemsHeal += BattleCalculator.lifeStealAbilityLogic(baseMaxHpRecovery, 0.15);
            }
        }
        return Math.max(0, itemsHeal);
    }

    private int applyAttackItemPassives(PartyMember attackerMember, PartyMember victimMember) {
        int trueDamage = 0;
        if (attackerMember.getFighter() instanceof Player player) {
            List<String> passives = player.getItemPassives();
            if (passives.contains("Flecha relámpago")) {
                trueDamage += BattleCalculator.thunderShotAbilityLogic(victimMember, 0.05);
            }
            if (passives.contains("Perdición del coloso")) {
                trueDamage += BattleCalculator.titanBaneAbilityLogic(victimMember, 0.025);
            }
        }
        return trueDamage;
    }

    // A friend duel gives each player 3 potions of their own; heals like a basic health potion.
    static BattleInventoryService.PotionEffect consumeDuelPotion(Battle battle, PartyMember member) {
        int left = battle.getDuelPotions().getOrDefault(member.getMemberId(), 0);
        if (left < 1) {
            throw new InvalidRequestException("No te quedan pociones de duelo.");
        }
        battle.getDuelPotions().put(member.getMemberId(), left - 1);
        return new BattleInventoryService.PotionEffect(
                (int) (DUEL_POTION_HEAL * (1 + member.getLevel() / 10.0)), 0, "Poción de duelo");
    }

    static void applyAttackPassives(PartyMember attacker, PartyMember victim) {
        String passive = attacker.getPassive();
        if (passive == null) {
            return;
        }
        switch (passive) {
            case "Disparo veloz" -> BattleCalculator.quickShotAbilityLogic(attacker, victim);
            case "Ontología mágica" -> BattleCalculator.magicWisdomAbilityLogic(attacker, victim);
            case "Furia del dragón" -> BattleCalculator.dragonFuryAbilityLogic(attacker);
            default -> {
            }
        }
        if ("Piel de piedra".equals(victim.getPassive())) {
            BattleCalculator.rockSkinAbilityLogic(victim);
        }
    }

    private static BattleStatusDto buildStatusDto(Battle battle, List<String> trace, String status) {
        List<MemberStatusDto> partyADto = safeMembers(battle.getPartyA()).stream()
                .filter(Objects::nonNull)
                .map(BattleManagerService::toMemberDto)
                .toList();

        List<MemberStatusDto> partyBDto = safeMembers(battle.getPartyB()).stream()
                .filter(Objects::nonNull)
                .map(BattleManagerService::toMemberDto)
                .toList();

        String winnerParty = null;
        if (battle.isFinished() && battle.getWinner() != null) {
            if (battle.getWinner().equals(battle.getPartyA())) {
                winnerParty = "PARTY_A";
            } else if (battle.getWinner().equals(battle.getPartyB())) {
                winnerParty = "PARTY_B";
            }
        }

        return new BattleStatusDto(
                battle.getId(),
                battle.getTurn(),
                status,
                battle.isFinished(),
                winnerParty,
                partyADto,
                partyBDto,
                trace != null ? trace : List.of(),
                battle.getXpReward(),
                battle.getGoldReward(),
                battle.getCreatorId(),
                battle.getFirstTurnDeadline()
        );
    }

    private static BattleStatusDto emptyErrorDto(int battleId, String status) {
        return new BattleStatusDto(
                battleId,
                0,
                status,
                false,
                null,
                List.of(),
                List.of(),
                List.of(),
                0L,
                0L,
                0L,
                null
        );
    }

    private static MemberStatusDto toMemberDto(PartyMember member) {
        Fighter fighter = member.getFighter();
        long actualHp = getHp(member);
        long maxHp = (fighter != null && fighter.getHp() != null) ? fighter.getHp() : actualHp;
        int actualStamina = member.getActualStamina();
        int maxStamina = (fighter != null) ? fighter.getStamina() : actualStamina;
        String name = (fighter != null && fighter.getName() != null) ? fighter.getName() : "Combatiente";

        return new MemberStatusDto(
                member.getMemberId(),
                name,
                member.getFighterType(),
                actualHp,
                maxHp,
                actualStamina,
                maxStamina,
                fighter == null ? 0 : fighter.getStrength(),
                fighter == null ? 0 : fighter.getSpeed(),
                fighter == null ? 0 : fighter.getWisdom(),
                actualHp > 0,
                member.getLevel(),
                member.getPassive(),
                member.getPassiveDescription(),
                fighter instanceof Player player ? player.getPlayerClassString() : null,
                member.getCommand() != null,
                (int) (ATTACK_STAMINA_COST * (fighter == null ? 0 : fighter.getStrength()))
        );
    }

    private static List<PartyMember> safeMembers(Party party) {
        return (party != null && party.getMembers() != null) ? party.getMembers() : List.of();
    }

    private static List<PartyMember> getAllMembers(Battle battle) {
        List<PartyMember> all = new ArrayList<>();
        all.addAll(safeMembers(battle.getPartyA()));
        all.addAll(safeMembers(battle.getPartyB()));
        return all;
    }

    public void setMonsterCommands(Battle battle) {
        List<PartyMember> membersA = safeMembers(battle.getPartyA());
        List<PartyMember> membersB = safeMembers(battle.getPartyB());

        assignMonsterCommands(membersA, membersB, battle.getTurn());
        assignMonsterCommands(membersB, membersA, battle.getTurn());
    }

    private void assignMonsterCommands(List<PartyMember> actors, List<PartyMember> enemies, int turn) {
        for (PartyMember member : actors) {
                if (member != null && member.getFighter() != null && ("Monster".equals(member.getFighterType())
                        || ("Boss".equals(member.getFighterType()) && (turn % 2) == 0))
                ) {
                    double staminaNeeded = member.getFighter().getStrength() * ATTACK_STAMINA_COST;
                    CommandType commandType = member.getActualStamina() >= staminaNeeded
                            ? CommandType.ATTACK
                            : CommandType.DEFEND;

                    Fighter target = commandType.equals(CommandType.ATTACK) ? selectTargetLogic(enemies) : member.getFighter();
                    if (target != null && getHp(member) > 0) {
                        member.setCommand(commandType, target);
                    }
                }else{
                    if(member!=null && "Boss".equals(member.getFighterType()) && (turn%2)==1)
                        member.setCommand(CommandType.PASS, member.getFighter());
                }

                if(member!=null && "Boss".equals(member.getFighterType()) && "Piel de piedra".equals(member.getPassive()) && Math.random()>0.75 && (turn%2)==0)
                    member.setCommand(CommandType.DEFEND, member.getFighter());

        }
    }    

    private Fighter selectTargetLogic(List<PartyMember> possibleVictims) {
        return possibleVictims.stream()
                .filter(Objects::nonNull)
                .filter(member -> getHp(member) > 0)
                .min(Comparator
                        .comparing((PartyMember member) -> !"Player".equals(member.getFighterType()))
                        .thenComparingLong(PartyMember::getActualHp))
                .map(PartyMember::getFighter)
                .orElse(null);
    }

    private static int countPendingPlayerCommands(Battle battle) {
        return (int) getAllMembers(battle).stream()
                .filter(Objects::nonNull)
                .filter(member -> member.getFighter() instanceof Player)
                .filter(member -> getHp(member) > 0)
                .filter(member -> member.getCommand() == null)
                .count();
    }

    private static long getHp(PartyMember member) {
        return (member != null && member.getActualHp() != null) ? member.getActualHp() : 0L;
    }

    public static int increaseTurn(Battle battle) {
        int nextTurn = battle.getTurn() + 1;
        battle.setTurn(nextTurn);
        return nextTurn;
    }

    public static void decreaseHp(int loss, PartyMember member) {
        long actualHp = getHp(member);
        member.setActualHp(Math.max(actualHp - Math.max(0, loss), 0L));
    }

    public static void increaseHp(int healing, PartyMember member){
        increaseHp(healing, member, member.getFighter().getWisdom());
    }

    public static void increaseHp(int healing, PartyMember member, int enemyWisdom) {
        long actualHp = getHp(member);
        long maxHp = (member.getFighter() != null && member.getFighter().getHp() != null)
                ? member.getFighter().getHp() : actualHp;
        int extraHeal = applyRecoveryItemPassives(member, enemyWisdom, healing);
        member.setActualHp(Math.min(actualHp + Math.max(0, healing + extraHeal), maxHp));
    }

    public static int consumeStamina(int cost, PartyMember member) {
        int actualStamina = member.getActualStamina();
        if (cost > actualStamina) {
            return -1;
        }
        int reducedStamina = Math.max(actualStamina - Math.max(0, cost), 0);
        member.setActualStamina(reducedStamina);

        if (member.getFighter() instanceof Player player) {
            if (player.getItemPassives().contains("Caldero de bruja")) {
                int caldronHeal = BattleCalculator.whichCaldronAbilityLogic(member, cost);
                increaseHp(caldronHeal, member);
            }
        }
        return reducedStamina;
    }

    public static void increaseStamina(int regenerated, PartyMember member) {
        int actualStamina = member.getActualStamina();
        int maxStamina = member.getFighter().getStamina();
        member.setActualStamina(Math.min(actualStamina + Math.max(1, regenerated), maxStamina));
    }

    public static void defend(PartyMember defender, List<PartyMember> defenders) {
        if (defenders.contains(defender)) {
            return;
        }
        int regenerated = (int) ((defender.getFighter().getStamina() - defender.getActualStamina())
                * TURN_STAMINA_RESTORED);
        increaseStamina(regenerated, defender);
        defender.setDmgReduction(Math.min(0.99, defender.getDmgReduction() + DEFENSE_CONSTANT));
        defenders.add(defender);

        int healed = (int) (defender.getActualStamina()*DEFENSE_HEAL);
        increaseHp(healed, defender);
    }

    // Precondición: DEFENSE_CONSTANT > 0
    public static void unDefend(PartyMember defender) {
        double newDmgReduction = Math.max(0.0, defender.getDmgReduction() - DEFENSE_CONSTANT);
        defender.setDmgReduction(newDmgReduction);
    }

    public static PartyMember findPartyMemberById(List<PartyMember> entities, Long memberId) {
        if (entities == null || memberId == null) {
            return null;
        }
        for (PartyMember entity : entities) {
            if (entity != null && Objects.equals(entity.getMemberId(), memberId)) {
                return entity;
            }
        }
        return null;
    }

    private static PartyMember findMemberByFighter(List<PartyMember> entities, Fighter fighter) {
        return entities.stream()
                .filter(Objects::nonNull)
                .filter(member -> member.getFighter() == fighter)
                .findFirst()
                .orElse(null);
    }

    @Transactional
    public synchronized BattleRewardDto claimReward(int battleId, Long userId) {
        Battle battle = findBattleById(battleId);
        if (battle == null || !battle.isFinished()) {
            return new BattleRewardDto(0L, 0L, "BAD");
        }

        if (battle.getWinner() == null || battle.getWinner().getMembers() == null) {
            return new BattleRewardDto(0L, 0L, "BAD");
        }

        PartyMember claimant = findPartyMemberById(battle.getWinner().getMembers(), userId);
        if (claimant == null || !(claimant.getFighter() instanceof Player)) {
            return new BattleRewardDto(0L, 0L, "NOT_ALLOWED");
        }

        long xp = battle.getXpReward() == null ? 0L : battle.getXpReward();
        long gold = battle.getGoldReward() == null ? 0L : battle.getGoldReward();
        if (xp < 0L || gold < 0L) {
            throw new InvalidStateException("La recompensa de la batalla no puede ser negativa.");
        }
        RewardSource source = getRewardSource(battle);
        long claimantXp = 0L;
        long claimantGold = 0L;
        List<PartyMember> winners = battle.getWinner().getMembers().stream()
                .filter(Objects::nonNull)
                .filter(winner -> winner.getMemberId() != null && winner.getFighter() instanceof Player)
                .sorted(Comparator.comparing(PartyMember::getMemberId))
                .toList();
        for (int index = 0; index < winners.size(); index++) {
            PartyMember winner = winners.get(index);
            long playerXp = rewardShare(xp, winners.size(), index);
            long playerGold = rewardShare(gold, winners.size(), index);
            long awardedXp = playerXp == 0L
                    ? 0L
                    : characterStatsService.addXp(winner.getMemberId(), playerXp);
            if (playerGold > 0L) {
                characterStatsService.addGold(winner.getMemberId(), playerGold);
            }
            if (awardedXp > 0L || playerGold > 0L) {
                Long rewardId = rewardService.create(winner.getMemberId(), awardedXp, playerGold, source);
                rewardService.claim(rewardId, awardedXp, playerGold, Instant.now());
            }
            if (Objects.equals(winner.getMemberId(), userId)) {
                claimantXp = awardedXp;
                claimantGold = playerGold;
            }
        }

        removeBattle(battleId);
        String status = claimantXp == 0L && claimantGold == 0L ? "NO_REWARD" : "OK";
        return new BattleRewardDto(claimantXp, claimantGold, status);
    }

    private static long rewardShare(long total, int participants, int index) {
        if (participants <= 0) {
            return 0L;
        }
        long remainder = total % participants;
        return total / participants + (index < remainder ? 1L : 0L);
    }

    private RewardSource getRewardSource(Battle battle) {
        Party defeatedParty = battle.getWinner().equals(battle.getPartyA())
                ? battle.getPartyB()
                : battle.getPartyA();
        if (safeMembers(defeatedParty).stream()
                .anyMatch(member -> member != null && "Boss".equals(member.getFighterType()))) {
            return RewardSource.BOSS_BATTLE;
        }
        if (safeMembers(defeatedParty).stream()
                .anyMatch(member -> member != null && "Monster".equals(member.getFighterType()))) {
            return RewardSource.MONSTER_BATTLE;
        }
        return RewardSource.PLAYER_BATTLE;
    }

    public void claimAsMonster(int battleId) {
        Battle battle = findBattleById(battleId);
        if (battle == null || !battle.isFinished()) return;

        removeBattle(battleId);
    }

    public BattleStatusDto getBattleStatus(int battleId) {
        Battle battle = findBattleById(battleId);
        if (battle == null) {
            return emptyErrorDto(battleId, "NOT_FOUND");
        }
        synchronized (battle) {
        String status;
        if (battle.isFinished()) {
            status = "FINISHED";
        } else if (battle.getnOfCommandsToStart() > 0) {
            status = "SALA_NO_COMPLETA";
        } else {
            status = "OK";
        }

        return buildStatusDto(battle, List.of(), status);
        }
    }
}
