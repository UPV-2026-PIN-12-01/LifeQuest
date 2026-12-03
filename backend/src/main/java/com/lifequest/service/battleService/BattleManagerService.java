package com.lifequest.service.battleService;

import com.lifequest.exception.InvalidEnumException;
import com.lifequest.model.dto.BattleRewardDto;
import com.lifequest.model.dto.BattleStatusDto;
import com.lifequest.model.dto.CharacterStatsDto;
import com.lifequest.model.dto.BattleStatusDto.MemberStatusDto;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.Reward;
import com.lifequest.model.entity.battleSystem.*;
import com.lifequest.service.CharacterStatsService;
import com.lifequest.service.RewardService;
import com.lifequest.service.UserService;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Comparator;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.*;

@Service
public class BattleManagerService {
    //Hay que refactorizar algunos métodos que no funcionen muy bien
    private final Map<Integer, Battle> activeBattles = new ConcurrentHashMap<>();
    private static final AtomicInteger idGenerator = new AtomicInteger(1);
    public static final double DEFENSE_CONSTANT = 0.5;
    public static final double TURN_STAMINA_RESTORED = 0.15;
    public static final double ATTACK_STAMINA_COST = 0.2;
    private final RewardService rewardService;
    private final MonsterCatalog monsterCatalog;
    private final BossCatalog bossCatalog;

    private final CharacterStatsService characterStatsService;
    private final UserService userService;

    public BattleManagerService(UserService userService, CharacterStatsService characterStatsService, RewardService rewardService, MonsterCatalog monsterCatalog, BossCatalog bossCatalog) {
        this.userService = userService;
        this.characterStatsService = characterStatsService;
        this.rewardService = rewardService;
        this.monsterCatalog = monsterCatalog;
        this.bossCatalog = bossCatalog;
    }

    public BattleStatusDto createNewBattle(Long creatorId, String type, Long typeId) { //Refactorizar junto a los resolves para hacer las raids
        if (creatorId == null || type == null || type.isBlank()) {
            throw new IllegalArgumentException("creatorId y type son obligatorios");
        }

        Fighter me = resolveCreatorFighter(creatorId);

        int level = characterStatsService.getByUserId(creatorId).getLevel();

        Fighter enemy = resolveEnemy(type, typeId, level);

        List<PartyMember> allies = new ArrayList<>();
        PartyMember allyMember = new PartyMember(me);
        allyMember.setFighterType(me.getClass().getSimpleName());
        allies.add(allyMember);

        List<PartyMember> enemies = new ArrayList<>();
        PartyMember enemyMember = new PartyMember(enemy);
        enemyMember.setFighterType(enemy.getClass().getSimpleName());
        enemies.add(enemyMember); //Iterar para las raids

        Long xpReward = monsterCatalog.getXpReward(typeId); //Para las raids, implementar una lista de enemigos monstruos/jefes que se sumen y den como resultado la xp y oro conjunta como reward
        Long goldReward = monsterCatalog.getGoldReward(typeId);;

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

        Battle battle = createBattle(idGenerator.get(), partyA, partyB, xpReward, goldReward);
        List<String> trace = new ArrayList<>();
        
        return buildStatusDto(battle, trace, "CREATED");
    }

    private Fighter resolveCreatorFighter(Long creatorId) {
        CharacterStats playerStats = characterStatsService.getByUserId(creatorId);
        Player creatorPlayer = new Player(creatorId, playerStats.getPlayerName(), playerStats.getHp(), playerStats.getStamina(), playerStats.getStrength(), playerStats.getSpeed(), playerStats.getWisdom(), null);
        return creatorPlayer;
    }

    private Fighter resolveEnemy(String type, Long typeId, int level) { //Implementar bien para las raids
        return switch (type.toLowerCase()) {
            case "monster" -> monsterCatalog.getMonsterStatsById(typeId, level);
            case "boss" -> throw new UnsupportedOperationException("Tipo 'boss' aún no implementado (typeId=" + typeId + ")"); //Implementar con BossCatalog
            case "player" -> throw new UnsupportedOperationException("Tipo 'player' aún no implementado (typeId=" + typeId + ")");
            case "raid" -> throw new UnsupportedOperationException("Tipo 'raid' aún no implementado (typeId=" + typeId + ")");
            default -> throw new IllegalArgumentException("Tipo de combate no soportado: " + type);
        };
    }

    public Battle createBattle(int id, Party partyA, Party partyB, Long xp, Long gold) {
        Battle battle = new Battle(id, partyA, partyB, xp, gold);
        setMonsterCommands(battle);
        activeBattles.put(idGenerator.getAndIncrement(), battle);
        return battle;
    }

    public Command createCommand(Battle battle, CommandType type, Long userId, Long targetId) {
        Objects.requireNonNull(battle, "battle no puede ser null");
        Objects.requireNonNull(type, "type no puede ser null");
        Objects.requireNonNull(userId, "userId no puede ser null");

        List<PartyMember> members = new ArrayList<>();
        if (battle.getPartyA() != null && battle.getPartyA().getMembers() != null) {
            members.addAll(battle.getPartyA().getMembers());
        }
        if (battle.getPartyB() != null && battle.getPartyB().getMembers() != null) {
            members.addAll(battle.getPartyB().getMembers());
        }

        Fighter source = resolveFighterById(members, userId);
        if (source == null) {
            throw new IllegalArgumentException("No se encontró el combatiente origen con id=" + userId);
        }

        Fighter target = targetId != null ? resolveFighterById(members, targetId) : null;
        if (targetId != null && target == null) {
            throw new IllegalArgumentException("No se encontró el combatiente objetivo con id=" + targetId);
        }

        return new Command(type, 0, source.getSpeed(), source, target);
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

    public BattleStatusDto joinBattle(Battle battle, Long memberId, boolean isTeamA) {
        if (battle == null || memberId == null) {
            return emptyErrorDto(0, "BAD");
        }

        CharacterStats stats = characterStatsService.getByUserId(memberId);
        if (stats == null) {
            return buildStatusDto(battle, List.of(), "BAD");
        }

        Fighter newFighter = new Fighter(
                memberId,
                stats.getPlayerName(),
                stats.getHp(),
                stats.getStrength(),
                stats.getStamina(),
                stats.getSpeed(),
                stats.getWisdom()
        );
        PartyMember newMember = new PartyMember(newFighter);

        Party targetParty = isTeamA ? battle.getPartyA() : battle.getPartyB();
        if (targetParty == null) {
            return buildStatusDto(battle, List.of(), "BAD");
        }
        if (targetParty.addMember(newMember)){
            return buildStatusDto(battle, List.of(), "JOINED");
        } else {
            System.out.println("No se pudo unir a la sala, está llena");
            return buildStatusDto(battle, List.of(), "BAD");
        }
    }

    public BattleStatusDto instertBattleCommand(Battle battle, Command command, Long fighterId) {
        if (battle == null) {
            return emptyErrorDto(0, "BAD");
        }
        if (battle.isFinished()) {
            return buildStatusDto(battle, List.of(), "FINISHED");
        }
        if (command == null || fighterId == null) {
            System.out.print("Sin comando");
            return buildStatusDto(battle, List.of(), "NO_COMMAND");
            
        }

        try {
            List<PartyMember> entities = getAllMembers(battle);
            PartyMember actor = findPartyMemberById(entities, fighterId);
            if (actor == null) {
                return buildStatusDto(battle, List.of(), "NO_ACTOR");
            }

            int commandsLeft = battle.insertCommand(command, actor);
            if (commandsLeft < 0) {
                return buildStatusDto(battle, List.of(), "BAD_COMMAND_N:" + battle.getnOfCommandsToStart());
            }
                if (commandsLeft == 0) {
                    setMonsterCommands(battle);
                    BattleStatusDto result = executeBattleTurn(battle);

                    if (battle.isFinished() && battle.getWinner() != null) {
                        Party partyA = battle.getPartyA();
                        Party partyB = battle.getPartyB();
                        Party winner = battle.getWinner();

                        boolean partyAWonWithoutPlayers = partyA != null
                                && winner.equals(partyA)
                                && partyA.getPlayerMembers().isEmpty();

                        boolean partyBWonWithoutPlayers = partyB != null
                                && winner.equals(partyB)
                                && partyB.getPlayerMembers().isEmpty();

                        if (partyAWonWithoutPlayers || partyBWonWithoutPlayers) {
                            claimAsMonster(battle.getId());
                        }
                    }

                    return result;
                }
            return buildStatusDto(battle, List.of(), "WAIT");
        } catch (Exception e) {
            System.out.println("Error al insertar comando: " + e.getMessage());
            return buildStatusDto(battle, List.of(), "EXCEPTION:"+e.getMessage());
        }
    }

    public static BattleStatusDto executeBattleTurn(Battle battle) {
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

                PartyMember attackerMember = findPartyMemberById(entities, attacker.getFighterId());
                if (attackerMember == null || getHp(attackerMember) <= 0) {
                    continue;
                }

                Fighter victim = command.getTarget();
                if (victim == null) {
                    throw new IllegalStateException("Target nulo en comando: " + command);
                }

                PartyMember victimMember = (victim != null)
                        ? findPartyMemberById(entities, victim.getFighterId())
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
                        if (victim == null || victimMember == null || getHp(victimMember) <= 0) {
                            continue;
                        }
                        int cost = (int) (ATTACK_STAMINA_COST * attacker.getStrength());
                        staminaLost = consumeStamina(cost, attackerMember);

                        if (staminaLost != -1) {
                            int damage = BattleCalculator.finalDamageCalc(
                                    attacker.getStrength(),
                                    victim.getStamina(),
                                    attackerMember.getDmgBuff(),
                                    victimMember.getDmgReduction(),
                                    attacker.getSpeed(),
                                    victim.getSpeed(),
                                    attacker.getWisdom(),
                                    victim.getWisdom(),
                                    attackerMember.getCritExtraDamage()
                            );
                            decreaseHp(damage, victimMember);
                        }
                    }

                    case DEFEND -> defend(attackerMember, defenders);

                    case HEAL -> {
                        if (victimMember == null || getHp(victimMember) <= 0) {
                            continue;
                        }
                        increaseHp(100, victimMember); //Por implementar bien, a refactorizar para tener en Player.java un inventario propio
                    }

                    default -> throw new InvalidEnumException("No soportada: " + command.getType());
                }

                if (staminaLost == -1) {
                    commandTrace.add("¡No se pudo realizar el ataque por falta de estamina!");
                } else {
                    commandTrace.add(command.getCommandMessage(battle.getTurn(), chainId));
                }
                chainId++;

            } catch (InvalidEnumException e) {
                System.out.println("Enumeracion no soportada: " + e.getMessage());
            } catch (Exception e) {
                System.out.println("Ocurrió un error en el comando: " + command + " -> " + e.getMessage());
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

        battle.setnOfCommandsToStart(battle.getPartyA().getPlayerMembers().size() + battle.getPartyB().getPlayerMembers().size());

        String status = battle.isFinished() ? "FINISHED" : "OK";

        return buildStatusDto(battle, commandTrace, status+" : "+commands.get(0).getType()+" : "+commands.size());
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
                trace != null ? trace : List.of()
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
                List.of()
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
                actualHp > 0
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
        List<PartyMember> membersA = battle.getPartyA().getMembers();
        List<PartyMember> membersB = battle.getPartyB().getMembers();

        assignMonsterCommands(membersA, membersB);
        assignMonsterCommands(membersB, membersA);
    }

    private void assignMonsterCommands(List<PartyMember> actors, List<PartyMember> enemies) {
        for (PartyMember member : actors) {
            if (member.getFighterType().equals("Monster") ||
                member.getFighterType().equals("Boss") 
            ) {
                double staminaNeeded = member.getFighter().getStrength() * ATTACK_STAMINA_COST;
                CommandType commandType = member.getActualStamina() >= staminaNeeded
                        ? CommandType.ATTACK
                        : CommandType.DEFEND;

                Fighter target = selectTargetLogic(enemies);
                if (target != null) {
                    member.setCommand(commandType, target);
                    System.out.println("Monster command: "+member.getCommand().toString());
                }
                
            }else{
                System.out.println(member.getFighter().getName()+" no es un monstruo");
            }
        }
    }    

    private Fighter selectTargetLogic(List<PartyMember> possibleVictims) {
        return possibleVictims.stream()
                .filter(member -> member.getFighterType().equals("Player"))
                .filter(member -> member.getActualHp() != null && member.getActualHp() > 0)
                .min(Comparator.comparingLong(PartyMember::getActualHp))
                .map(PartyMember::getFighter)
                .orElse(possibleVictims.getFirst().getFighter());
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
        double dmgReduction = defender.getDmgReduction();
        int regenerated = (int) ((defender.getFighter().getStamina() - defender.getActualStamina())
                * TURN_STAMINA_RESTORED);
        increaseStamina(regenerated, defender);
        defender.setDmgReduction(DEFENSE_CONSTANT * dmgReduction);
        defenders.add(defender);
    }

    // Precondición: DEFENSE_CONSTANT > 0
    public static void unDefend(PartyMember defender) {
        double newDmgReduction = defender.getDmgReduction() * (1.0 / DEFENSE_CONSTANT);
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

    public BattleRewardDto claimReward(int battleId, Long userId) {
        Battle battle = findBattleById(battleId);
        if (battle == null || !battle.isFinished()) {
            return new BattleRewardDto(0L, 0L, "BAD");
        }

        if (battle.getWinner() == null || battle.getWinner().getMembers() == null) {
            return new BattleRewardDto(0L, 0L, "BAD");
        }

        PartyMember member = findPartyMemberById(battle.getWinner().getMembers(), userId);
        if (member == null) {
            return new BattleRewardDto(0L, 0L, "NOT_ALLOWED");
        }

        long xp = battle.getXpReward();
        long gold = battle.getGoldReward();

        Reward reward = new Reward();
        reward.setXpReward(xp);
        reward.setGoldReward(gold);
        rewardService.claim(reward, xp, gold, Instant.now());

        for (PartyMember winner : battle.getWinner().getMembers()) {
            if (winner == null || winner.getMemberId() == null) {
                continue;
            }
            characterStatsService.addGold(winner.getMemberId(), gold);
            characterStatsService.addXp(winner.getMemberId(), xp);
        }

        removeBattle(battleId);
        return new BattleRewardDto(xp, gold, "OK");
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