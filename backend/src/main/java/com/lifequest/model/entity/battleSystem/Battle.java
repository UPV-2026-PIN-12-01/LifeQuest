package com.lifequest.model.entity.battleSystem;


public class Battle {
    public Party partyA;
    public Party partyB;
    public int nOfCommandsToStart;
    public int turn;
    public int id;

    public Battle(int id, Party partyA, Party partyB){
        this.id = id;
        this.partyA=partyA;
        this.partyB=partyB;
        this.nOfCommandsToStart = partyA.getPlayerMembers().size() + partyB.getPlayerMembers().size();
        this.turn=0;
    }

    public int insertCommand(Command command, PartyMember member){
        int commandsLeft = getnOfCommandsToStart()-1;
        if(commandsLeft<0) return -1;
        member.setCommand(command);
        this.setnOfCommandsToStart(commandsLeft);
        return commandsLeft;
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


}
