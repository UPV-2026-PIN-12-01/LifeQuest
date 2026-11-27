package com.lifequest.service.battleService;

import com.lifequest.exception.InvalidEnumException;
import com.lifequest.model.dto.BattleStatusDto;
import com.lifequest.model.entity.battleSystem.*;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
public class BattleManagerService {

    public final static double DEFENSE_CONSTANT=0.5;
    public final static double TURN_STAMINA_RESTORED=0.15;

    public BattleManagerService(){
    }   

    public static Battle createBattle(int id, Party partyA, Party partyB){
        return new Battle(id, partyA, partyB);
    }

    //HACER
    public static Command createCommand(CommandType type){
        return new Command(type, 0, 0, null, null);
    }

    //HACER
    public static Battle findBattleById(int battleId){
        return createBattle(battleId, new Party(null), new Party(null));
    }

    public static void joinBattle(Battle battle, int memberId, boolean isTeamA){
        Fighter newFighter = new Fighter(1L,"TestPaQueCompile",10L,5,5,5,5); //Rellenar con stats más adelante
        PartyMember newMember = new PartyMember(newFighter);
        if(isTeamA) battle.getPartyA().addMember(newMember);
        else battle.getPartyB().addMember(newMember);
    } 

    //MemberId == FighterId
    //Revisar
    public static BattleStatusDto instertBattleCommand(Battle battle, Command command, Long fighterId){
        try{
            List<PartyMember> entities = new ArrayList<>(battle.getPartyA().getMembers());
                          entities.addAll(battle.getPartyB().getMembers());
            int commandsLeft = battle.insertCommand(command, findPartyMemberById(entities,fighterId));
            if(commandsLeft < 0) throw new Exception("Sin ID válido");
            if(commandsLeft == 0) return executeBattleTurn(battle);
            else return new BattleStatusDto(battle.getTurn(),0, null, "WAIT");
            }catch(Exception e){
                System.out.print("No existe el luchador");
                return new BattleStatusDto(battle.getTurn(),0, null, "BAD");
            }
    }

    public static BattleStatusDto executeBattleTurn(Battle battle){
        if(battle.getnOfCommandsToStart()>0) return new BattleStatusDto(0, 0, null,"SalaNoCompleta");

        increaseTurn(battle);

        List<PartyMember> entities = new ArrayList<>(battle.getPartyA().getMembers());
                          entities.addAll(battle.getPartyB().getMembers());

        List<PartyMember> defenders = new ArrayList<PartyMember>();

        List<Command> commands = entities.stream().map(n -> n.getCommand()).sorted().toList();

        List<String> commandTrace = new ArrayList<String>();

        Fighter attacker;

        Fighter victim;

        PartyMember attackerMember;

        PartyMember victimMember;

        int chainId=0;

        //Ejecución del turno
        for (Command command : commands) {
          try{

            attacker = command.getSource();
            victim = command.getTarget();
            attackerMember = findPartyMemberById(entities,command.getSource().getFighterId()); //memberId == fighterId
            victimMember = findPartyMemberById(entities,command.getTarget().getFighterId());

            if(attackerMember==null ||victimMember==null) throw new Exception("Id nulo");
            if(attackerMember.getActualHp()==0 || victimMember.getActualHp()==0) continue;

            switch (command.getType()){

              case CommandType.PASS :
                continue;
            
              case CommandType.ATTACK :

                decreaseHp( BattleCalculator.finalDamageCalc(
                                                 attacker.getStrength(), 
                                                 victim.getStamina(),
                                                 attackerMember.getDmgBuff(),
                                                 victimMember.getDmgReduction(),
                                                 attacker.getSpeed(), 
                                                 victim.getSpeed(),
                                                 attacker.getWisdom(),
                                                 victim.getWisdom(),
                                                 attackerMember.getCritExtraDamage()
                                                ),
                            victimMember
                        ); break;

              case CommandType.DEFEND : 
                defend(victimMember, defenders); break;

              case CommandType.HEAL : 
                increaseHp( 100, victimMember); break; //Revisar

              default :
                throw new InvalidEnumException("No soportada");
                          
            }

            //Traza de las acciones
            commandTrace.add(command.getCommandMessage(battle.turn, chainId));
            chainId++;

          }catch(InvalidEnumException e){
            System.out.println("Enumeracion no soportada");
            
          }catch(Exception e){
            System.out.println("Ocurrió un error en el comando:" +command);
          }
        }

        //Efectos del final del turno
        for(PartyMember defender : defenders){
            unDefend(defender, defenders);
        }
        for(PartyMember entity : entities){
            increaseStamina((int)((entity.getFighter().getStamina() - entity.getActualStamina())*TURN_STAMINA_RESTORED),
                             entity);
        }

        return new BattleStatusDto(battle.getTurn(),0, commandTrace, "OK");
    }

    public static int increaseTurn(Battle battle){
        int turn = battle.getTurn();
        battle.setTurn(++turn);
        return turn;
    }

    public static void decreaseHp(int loss, PartyMember member){
       Long ActualHp = member.getActualHp(); 
       member.setActualHp(Math.max(ActualHp-loss, 0));
    }

    public static void increaseHp(int healing, PartyMember member){
        Long ActualHp = member.getActualHp();
        member.setActualHp(Math.min(ActualHp + healing, member.getFighter().getHp()));
    }

    public static void increaseStamina(int regenerated, PartyMember member){
        int ActualStamina = member.getActualStamina();
        member.setActualHp(Math.min(ActualStamina + regenerated, member.getFighter().getHp()));
    }

    public static void defend(PartyMember defender, List<PartyMember> defenders){
        double dmgReduction = defender.getDmgReduction();
        //restaura estamina y proteje
        increaseStamina((int)((defender.getFighter().getStamina() - defender.getActualStamina())*TURN_STAMINA_RESTORED),
                             defender);
        defender.setDmgReduction(DEFENSE_CONSTANT*dmgReduction);
        defenders.add(defender);
    }
    //Precond: DEFENSE_CONSTANT > 0
    public static void unDefend(PartyMember defender, List<PartyMember> defenders){
        double newDmgReduction = defender.getDmgReduction()*(1/DEFENSE_CONSTANT);
        defender.setDmgReduction(newDmgReduction);
    }
    
    public static PartyMember findPartyMemberById(List<PartyMember> entities, Long memberId){
      try{  
            for(PartyMember entity : entities) {
                if(entity.getMemberId()==memberId){
                    return entity;
                }
            }
            throw new Exception("No se encontró el memberId: "+memberId);
        }catch(Exception e){
            return null;
        }
    }

}
