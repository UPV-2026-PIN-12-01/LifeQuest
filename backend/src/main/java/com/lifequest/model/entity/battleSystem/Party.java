package com.lifequest.model.entity.battleSystem;

import java.util.List;
import java.util.Objects;

public class Party {
    public List<PartyMember> members;
    public final int MAX_MEMBERS=5;

    public Party(List<PartyMember> members){
        this.members = members;
    }

    public List<PartyMember> getMembers(){
        return this.members;
    }

    public boolean addMember(PartyMember member){
        if (this.getMembers().size()<MAX_MEMBERS) {
            this.members.add(member);
            return true;
        }else{
            return false;
        }
    }

    public void removeMember(PartyMember id){
        this.members.remove(id);
    }

    public List<Player> getPlayerMembers() {
        if (this.getMembers() == null) {
            return List.of();
        }

        return this.getMembers().stream()
                .filter(Objects::nonNull)
                .map(PartyMember::getFighter)
                .filter(Player.class::isInstance)
                .map(Player.class::cast)
                .toList();
    }

}