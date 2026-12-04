package com.lifequest.model.entity.battleSystem;

public class Boss extends Monster {

    protected BossPassives bossPassive;

    public Boss(Long id, String name, Long hp, int strength, int stamina, int speed, int wisdom, int roar, BossPassives passive) {
        super(id, name, hp, strength, stamina, speed, wisdom, roar);
        this.bossPassive = passive != null ? passive : BossPassives.NULL;
    }

    public BossPassives getBossPassive() {
        return this.bossPassive;
    }

    public void setBossPassive(BossPassives bossPassive) {
        this.bossPassive = bossPassive != null ? bossPassive : BossPassives.NULL;
    }
}