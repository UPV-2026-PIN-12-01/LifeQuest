package com.lifequest.model.entity.battleSystem;

public class PartyMember {
    private Long memberId;
    private Fighter fighter;
    private Command command;
    private Long actualHp;
    private String fighterType;
    private int actualStamina;
    private double critExtraDamage;
    private double dmgBuff;
    private double dmgReduction;
    private int level;

    public PartyMember(Fighter fighter){
        this.memberId = fighter.id;
        this.fighter = fighter;
    }

    public String getFighterType(){
        return this.fighterType;
    }

    public void setFighterType(String type){
        this.fighterType = type;
    }

    public Fighter getFighter() {
        return fighter;
    }

    public Command getCommand(){
        return this.command;
    }

    public void setCommand(Command command){
        this.command = command;
    }

    public void setCommand(CommandType type, Fighter target){
        this.command = new Command(type, type.getPriority(), this.fighter.getSpeed(), this.fighter, target);
    }

    public int getLevel(){
        return this.level;
    }

    public void setLevel(int lvl){
        this.level=lvl;
    }

    public Long getActualHp(){
        return this.actualHp;
    }

    public void setActualHp(Long actualHp){
        this.actualHp = actualHp;
    }

    public int getActualStamina(){
        return this.actualStamina;
    }

    public void setActualStamina(int actualStamina){
        this.actualStamina = actualStamina;
    }

    public double getCritExtraDamage(){
        return this.critExtraDamage;
    }

    public void setCritExtraDamage(double critExtraDamage){
        this.critExtraDamage = critExtraDamage;
    }

    public Long getMemberId(){
        return this.memberId;
    }

    public void setMemberId(Long id){
        this.memberId = id;
    }

    public double getDmgBuff(){
        return this.dmgBuff;
    }

    public void setDmgBuff(double dmgBuff){
        this.dmgBuff=dmgBuff;
    }

    public double getDmgReduction(){
        return this.dmgReduction;
    }
    
    public void setDmgReduction(double dmgReduction){
        this.dmgReduction=dmgReduction;
    }

    public String getPassive(){
        if ("Player".equals(fighterType) && fighter instanceof Player player) {
            PlayerPassives passive = player.getPlayerPassive();
            return (passive == null ? PlayerPassives.NULL : passive).getLabel();
        }
        if ("Boss".equals(fighterType) && fighter instanceof Boss boss) {
            BossPassives passive = boss.getBossPassive();
            return (passive == null ? BossPassives.NULL : passive).getLabel();
        }
        return "Sin habilidad";
    }

    public String getPassiveDescription() {
        if ("Player".equals(fighterType) && fighter instanceof Player player) {
            PlayerPassives passive = player.getPlayerPassive();
            return (passive == null ? PlayerPassives.NULL : passive).getDescription();
        }
        if ("Boss".equals(fighterType) && fighter instanceof Boss boss) {
            BossPassives passive = boss.getBossPassive();
            return (passive == null ? BossPassives.NULL : passive).getDescription();
        }
        return "Este combatiente no tiene una habilidad pasiva.";
    }
}
