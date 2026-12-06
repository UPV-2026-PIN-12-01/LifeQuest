package com.lifequest.model.entity.battleSystem;
import java.util.List;
import java.time.Instant;

public class Battle {
    private Party partyA;
    private Party partyB;
    private int nOfCommandsToStart;
    private int turn;
    private int id;
    private boolean finished;
    private Party winner;
    private Long xpReward;
    private Long goldReward;
    // Only in friend duels: duel potions left per member id. Duels never use inventory potions.
    private java.util.Map<Long, Integer> duelPotions;
    private Long creatorId;
    private Instant lastActivityAt;
    private Instant firstTurnDeadline;

    public Battle(int id, Party partyA, Party partyB, Long xp, Long gold, Long creatorId){
        this.id = id;
        this.partyA=partyA;
        this.partyB=partyB;
        this.nOfCommandsToStart = partyA.getPlayerMembers().size() + partyB.getPlayerMembers().size();
        this.turn=0;
        this.finished = false;
        this.winner = null;
        this.xpReward = xp;
        this.goldReward = gold; 
        this.creatorId = creatorId;
        this.lastActivityAt = Instant.now();
    }

    public int insertCommand(Command command, PartyMember member){
        int commandsLeft = getnOfCommandsToStart()-1;
        if(commandsLeft<0) return -1;
        member.setCommand(command);
        this.setnOfCommandsToStart(commandsLeft);
        return commandsLeft;
    }

    public int getId(){
        return this.id;
    }

    public int getTurn(){
        return this.turn;
    }

    public void setTurn(int turn){
        this.turn = turn;
    }

    public int getnOfCommandsToStart() {
        return nOfCommandsToStart;
    }

    public void setnOfCommandsToStart(int nCommands){
        this.nOfCommandsToStart = nCommands;
    }

    public Party getPartyA(){
        return this.partyA;
    }

    public void setPartyA(Party partyA){
        this.partyA = partyA;
    }

    public Party getPartyB(){
        return this.partyB;
    }

    public void setPartyB(Party partyB){
        this.partyB = partyB;
    }

    public boolean isFinished(){
        return this.finished;
    }

    public void setFinished(boolean status){
        this.finished = status;
    }

    public Party getWinner(){
        return this.winner;
    }

    public void setWinner(Party winner){
        this.winner = winner;
    }

    public Long getXpReward(){
        return this.xpReward;
    }

    public Long getGoldReward(){
        return this.goldReward;
    }

    public java.util.Map<Long, Integer> getDuelPotions(){
        return this.duelPotions;
    }

    public void setDuelPotions(java.util.Map<Long, Integer> duelPotions){
        this.duelPotions = duelPotions;
    }
    
    public void setXpReward(Long xp){
        this.xpReward=xp;
    }

    public void setGoldReward(Long gold){
        this.goldReward=gold;
    }


    public Long getCreatorId(){
        return  this.creatorId;
    }

    public void setCreatorId(Long creatorId){
        this.creatorId = creatorId;
    }

    public Instant getLastActivityAt() {
        return lastActivityAt;
    }

    public void setLastActivityAt(Instant lastActivityAt) {
        this.lastActivityAt = lastActivityAt;
    }

    public Instant getFirstTurnDeadline() {
        return firstTurnDeadline;
    }

    public void setFirstTurnDeadline(Instant firstTurnDeadline) {
        this.firstTurnDeadline = firstTurnDeadline;
    }
}
