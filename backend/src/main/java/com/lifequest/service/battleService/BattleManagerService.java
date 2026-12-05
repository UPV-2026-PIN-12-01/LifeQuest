package com.lifequest.service.battleService;

import com.lifequest.exception.InvalidEnumException;
import com.lifequest.exception.InvalidRequestException;
import com.lifequest.exception.InvalidStateException;
import com.lifequest.model.dto.BattleRewardDto;
import com.lifequest.model.dto.BattleStatusDto;
import com.lifequest.model.dto.BattleStatusDto.MemberStatusDto;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.Reward;
import com.lifequest.model.entity.RewardSource;
import com.lifequest.model.entity.battleSystem.*;
import com.lifequest.service.BattleInventoryService;
import com.lifequest.service.CharacterStatsService;
import com.lifequest.service.RewardService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Comparator;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

//Hay que refactorizar algunos métodos que no funcionen muy bien
@Service
public class BattleManagerService {
    private final Map<Integer, Battle> activeBattles = new ConcurrentHashMap<>();
    private static final AtomicInteger idGenerator = new AtomicInteger(1);
    public static final double DEFENSE_CONSTANT = 0.5;
    public static final double TURN_STAMINA_RESTORED = 0.15;
    public static final double ATTACK_STAMINA_COST = 0.2;
    public static final double POTION_EXTRA_HEAL = 0.1;
    public static final double RETURN_DMG = 0.25;
    private final RewardService rewardService;
    private final MonsterCatalog monsterCatalog;
    private final BossCatalog bossCatalog;

    private final CharacterStatsService characterStatsService;
    private final BattleInventoryService battleInventoryService;
    private final BattleLimitService battleLimitService;

    public BattleManagerService(CharacterStatsService characterStatsService,
            RewardService rewardService, MonsterCatalog monsterCatalog, BossCatalog bossCatalog,
            BattleInventoryService battleInventoryService, BattleLimitService battleLimitService) {
        this.characterStatsService = characterStatsService;
        this.rewardService = rewardService;
        this.monsterCatalog = monsterCatalog;
        this.bossCatalog = bossCatalog;
        this.battleInventoryService = battleInventoryService;
        this.battleLimitService = battleLimitService;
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

        Long xpReward = getXpReward(type, typeId);
        Long goldReward = getGoldReward(type, typeId);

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
        Player creatorPlayer = createPlayer(creatorId, playerStats);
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
                Player opponent = createPlayer(typeId, opponentStats);
                opponent.setPlayerClassString(opponentStats.getPlayerClass().name());
                opponent.setPlayerPassive(PlayerPassives.getPassiveByClass(opponentStats.getPlayerClass()));
                yield opponent;
            }
            default -> throw new InvalidRequestException("Tipo de combate no soportado: " + type);
        };
    }

    private Long getXpReward(String type, Long typeId) {
        return switch (type.toLowerCase()) {
            case "monster" -> monsterCatalog.getXpReward(typeId);
            case "boss", "raid" -> bossCatalog.getXpReward(typeId);
            case "player" -> 1L;
            default -> throw new InvalidRequestException("Tipo de recompensa no soportado: " + type);
        };
    }

    private Long getGoldReward(String type, Long typeId) {
        return switch (type.toLowerCase()) {
            case "monster" -> monsterCatalog.getGoldReward(typeId);
            case "boss", "raid" -> bossCatalog.getGoldReward(typeId);
            case "player" -> 0L;
            default -> throw new InvalidRequestException("Tipo de recompensa no soportado: " + type);
        };
    }

    private Player createPlayer(Long userId, CharacterStats stats) {
        Player player = new Player(userId, stats.getPlayerName(), stats.getHp(), stats.getStrength(),
                stats.getStamina(), stats.getSpeed(), stats.getWisdom(), null);
        Map<String, Integer> bonuses = battleInventoryService.getEquippedBonuses(userId);
        player.setItemsHp(bonuses.getOrDefault("hp", 0).longValue());
        player.setItemsStrength(bonuses.getOrDefault("strength", 0));
        player.setItemsStamina(bonuses.getOrDefault("stamina", 0));
        player.setItemsSpeed(bonuses.getOrDefault("speed", 0));
        player.setItemsWisdom(bonuses.getOrDefault("wisdom", 0));
        return player;
    }

    public Battle createBattle(int id, Party partyA, Party partyB, Long xp, Long gold, Long creatorId) {
        Battle battle = new Battle(id, partyA, partyB, xp, gold, creatorId);
        setMonsterCommands(battle);
        activeBattles.put(id, battle);
        return battle;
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
            return emptyErrorDto(0, "UNAUTORIZED");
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
            Player newFighter = createPlayer(memberId, stats);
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
                            int increasedCost = ((int) Math.min(cost * (1+RETURN_DMG), attacker.getStamina()));
                            //Si se tenía suficiente estamina, no se puede cancelar el ataque porque el enemigo se defienda
                            if (cost <= attackerMember.getActualStamina())
                                cost = ((int) Math.min(increasedCost, attackerMember.getActualStamina()));
                        }

                        staminaLost = consumeStamina(cost, attackerMember);

                        if (staminaLost != -1) {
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
                                decreaseHp((int)(returnDamage*RETURN_DMG), attackerMember);
                                commandTrace.add("¡"+attacker.getName()+" sufre daño de contraataque!");
                            }
                        }
                    }

                    case DEFEND -> {
                        commandTrace.add(command.getCommandMessage(battle.getTurn(), chainId));
                        chainId++;
                        if (attackerMember.getPassive().equals("Tenacidad")) {
                            BattleCalculator.tenacityAbilityLogic(attackerMember);
                        }
                        if (attackerMember.getPassive().equals("Piel de piedra")) {
                            BattleCalculator.rockSkinAbilityLogic(attackerMember);
                        }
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
                        BattleInventoryService.PotionEffect potion =
                                battleInventoryService.consumePotion(attacker.getFighterId(), command.getPotionId());
                        increaseHp((int)(potion.heal() + POTION_EXTRA_HEAL*(victim.getHp()-victimMember.getActualHp())), victimMember);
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
                int regenerated = (int) ((entity.getFighter().getStamina() - entity.getActualStamina())
                        * TURN_STAMINA_RESTORED);
                if (entity.getFighterType().equals("Boss") && entity.getCommand().getType().equals(CommandType.PASS))
                    regenerated = (int)(regenerated*0.5);
                
                //Recuperación de vida
                if (entity.getPassive().equals(BossPassives.TROLL_HELP.getLabel())) {
                    BattleCalculator.trollHelpAbilityLogic(entity);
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

        String status = battle.isFinished() ? "FINISHED" : "OK";

        return buildStatusDto(battle, commandTrace, status);
    }

    static void applyAttackPassives(PartyMember attacker, PartyMember victim) {
        switch (attacker.getPassive()) {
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
                battle.getCreatorId()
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
                0L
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

                if(member!=null && "Boss".equals(member.getFighterType()) && "Piel de piedra".equals(member.getPassive()) && Math.random()>0.75)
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

    public static void increaseHp(int healing, PartyMember member) {
        long actualHp = getHp(member);
        long maxHp = (member.getFighter() != null && member.getFighter().getHp() != null)
                ? member.getFighter().getHp() : actualHp;
        member.setActualHp(Math.min(actualHp + Math.max(0, healing), maxHp));
    }

    public static int consumeStamina(int cost, PartyMember member) {
        int actualStamina = member.getActualStamina();
        if (cost > actualStamina) {
            return -1;
        }
        int reducedStamina = Math.max(actualStamina - Math.max(0, cost), 0);
        member.setActualStamina(reducedStamina);
        return reducedStamina;
    }

    public static void increaseStamina(int regenerated, PartyMember member) {
        int actualStamina = member.getActualStamina();
        int maxStamina = member.getFighter().getStamina();
        member.setActualStamina(Math.min(actualStamina + Math.max(0, regenerated), maxStamina));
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
        RewardSource source = getRewardSource(battle);
        long claimantXp = 0L;
        for (PartyMember winner : battle.getWinner().getMembers()) {
            if (winner == null || winner.getMemberId() == null || !(winner.getFighter() instanceof Player)) {
                continue;
            }
            characterStatsService.addGold(winner.getMemberId(), gold);
            long awardedXp = characterStatsService.addXp(winner.getMemberId(), xp);
            Reward reward = new Reward();
            reward.setUserId(winner.getMemberId());
            reward.setSource(source);
            rewardService.claim(reward, awardedXp, gold, Instant.now());
            if (Objects.equals(winner.getMemberId(), userId)) {
                claimantXp = awardedXp;
            }
        }

        removeBattle(battleId);
        return new BattleRewardDto(claimantXp, gold, "OK");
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