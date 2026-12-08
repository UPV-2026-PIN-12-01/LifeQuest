package com.lifequest.model.entity.battleSystem;

public class Command implements Comparable<Command>{
    public CommandType type;
    public int priority;
    public int speed;
    public Fighter source;
    public Fighter target;
    private Long potionId;

    public Command(CommandType type, int priority, int speed, Fighter source, Fighter target){
        this(type, priority, speed, source, target, null);
    }

    public Command(CommandType type, int priority, int speed, Fighter source, Fighter target, Long potionId){
        super();
        this.type = type;
        this.priority = priority;
        this.speed = speed;
        this.source = source;
        this.target = target;
        this.potionId = potionId;
    }

    public CommandType getType() {
        return type;
    }

    public int getPriority() {
        return priority;
    }

    public int getSpeed() {
        return speed;
    }

    public Fighter getTarget() {
        return this.target;
    }

    public Fighter getSource() {
        return this.source;
    }

    public Long getPotionId() {
        return potionId;
    }

    public void setPotionId(Long potionId) {
        this.potionId = potionId;
    }

    public void setType(CommandType type) {
        this.type = type;
    }

    public void setPriority(int priority) {
        this.priority = priority;
    }

    public void setSpeed(int speed) {
        this.speed = speed;
    }

    public void setTarget(Fighter target) {
        this.target = target;
    }

    public void setSource(Fighter source) {
        this.source = source;
    }

    public String getCommandMessage(int turn, int chainId){
        String targetName = this.target == null ? this.source.toString() : this.target.toString();
        BattleMessage battleMessage = new BattleMessage(turn, this.source.toString(), targetName, this.type.getLabel(), chainId);
        return battleMessage.showBattleMsg();
    }

    //Sort de mayor a menor
    public int compareTo(Command commandB){
        int priorityOrder = Integer.compare(commandB.getPriority(), this.getPriority());
        return priorityOrder != 0 ? priorityOrder : Integer.compare(commandB.getSpeed(), this.getSpeed());
    }

    public String toString(){
        return this.source.getName() + ":" + this.type.getLabel() + " -> " + this.target;
    }

}
