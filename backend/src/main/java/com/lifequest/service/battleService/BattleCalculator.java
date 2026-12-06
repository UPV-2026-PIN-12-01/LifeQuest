package com.lifequest.service.battleService;
import java.lang.Math;
import java.util.List;

import com.lifequest.model.entity.battleSystem.PartyMember;

public class BattleCalculator {
    public static final int DAMAGE_MIN = 1;
    public static final double BASE_CRITICAL_CHANCE = 0.1;
    public static final double BASE_CRITICAL_DAMAGE = 2.0;
    public static final double BASE_HIT_CHANCE = 1.0;
    public static final double MIN_HIT_CHANCE = 0.5;
    public static final double STAMINA_DEFENSE_CONSTANT = 0.15;
    public static final double STRENGTH_OFENSE_CONSTANT = 0.5;

    public static int basicDamageCalc(int attack, int stamina, double dmgBuff, double dmgReduction){
        return (int)Math.max((STRENGTH_OFENSE_CONSTANT*attack*(1+dmgBuff) - STAMINA_DEFENSE_CONSTANT*stamina)
                            *(1 - Math.min(1, dmgReduction)), (double)DAMAGE_MIN);
    }

    public static double hitChanceCalc(int speedAtt, int speedDef){
        return Math.max(Math.min((speedAtt*1.0/speedDef), 1), MIN_HIT_CHANCE);
    }

    public static double critChanceCalc(int wisdomAtt, int wisdomDef){
        return Math.min((wisdomAtt*1.0/wisdomDef) * Math.sqrt(wisdomAtt*1.0/wisdomDef) * BASE_CRITICAL_CHANCE, 1);
    }

    public static double critDamageCalc(double critChance, double critExtraDamage){
        double crit = Math.random();
        return crit >= 1-critChance ? (BASE_CRITICAL_DAMAGE+critExtraDamage) : 1.0; 
    }

     /**
     * Calcula el daño final del combate combinando acierto, crítico y mitigaciones.
     * 
     * @return El daño total infligido (mínimo {@link #DAMAGE_MIN}), o {@code 0} si el ataque falla.
     */
    public static int finalDamageCalc(int attack, int stamina, double dmgBuff, double dmgReduction, int speedAtt, int speedDef, int wisdomAtt, int wisdomDef, 
                                        double critExtraDamage, String attackerPassive, List<String> trace){
        speedDef = Math.max(speedDef,1); //Nunca debería ocurrir
        wisdomDef = Math.max(wisdomDef,1);
        if (trace==null)
            return 0;

        double critChance = critChanceCalc(wisdomAtt, wisdomDef);
        if ("Ontología mágica".equals(attackerPassive))
            critChance=Math.min(critChance+BASE_CRITICAL_CHANCE, 1);

        double critcalc = critDamageCalc(critChance, critExtraDamage);
        int result;

        if(critcalc>1.0){
            trace.add("¡Un golpe crítico!");
            System.out.println("CRIT: "+critChance);
            result = (int)(basicDamageCalc(attack, stamina, dmgBuff, dmgReduction*0.65) * critcalc); //Se ignora un 50% de la defensa rival
        }else{
            result = basicDamageCalc(attack, stamina, dmgBuff, dmgReduction);
                    System.out.println("NON-CRIT "+critChance);
        }

        result = hitChanceCalc(speedAtt, speedDef) >= 1-Math.random() ? Math.max(result, DAMAGE_MIN) : 0;

        if(result==0 )
            if(critcalc>1.0)
                trace.add("...¡pero falló!");
            else
                trace.add("¡El ataque falló!");
        else
            trace.add("¡Recibió " +result+ " puntos de daño!");

        return result;
    }

    public static int finalDamageCalc(int attack, int stamina, List<String> trace){
        return finalDamageCalc(attack, stamina, 0, 0, 5, 5, 5, 5, 0, "Sin habilidad", trace); //El base son 5 en las stats
    }

    public static void tenacityAbilityLogic(PartyMember attackerMember) {
        double heal = Math.max(0.0, (attackerMember.getFighter().getHp()-attackerMember.getActualHp())*0.1);
        BattleManagerService.increaseHp((int)heal, attackerMember);
    }

    public static void quickShotAbilityLogic(PartyMember attackerMember, PartyMember victimMember) {
        double quickShotBuff = 0.0;
        if (attackerMember.getFighter().getSpeed()>0 && victimMember.getFighter().getSpeed()>0)
            quickShotBuff =0.25+0.85*Math.min(2.0,
                                        Math.max((attackerMember.getFighter().getSpeed()*1.0/
                                        victimMember.getFighter().getSpeed())-1,
                                0));

        attackerMember.setDmgBuff(attackerMember.getDmgBuff() + quickShotBuff);
    }

    public static void magicWisdomAbilityLogic(PartyMember attackerMember, PartyMember victimMember) {
        double magicCrit = 0.0;
        if (attackerMember.getFighter().getWisdom()>0 && victimMember.getFighter().getWisdom()>0)
            magicCrit =  1.25* Math.min(BASE_CRITICAL_DAMAGE*2,
                                        Math.max((attackerMember.getFighter().getWisdom()*1.0/
                                        victimMember.getFighter().getWisdom())-1,
                                0));

        attackerMember.setCritExtraDamage(attackerMember.getCritExtraDamage() + magicCrit);
    }

    public static void dragonFuryAbilityLogic(PartyMember attackerMember) {
        double furyBoost = 0.0;
        double actualHp = attackerMember.getActualHp();
        double maxHp = attackerMember.getFighter().getHp();
        double missingHp = maxHp - actualHp;
        if (actualHp>0 && maxHp>0)
            furyBoost = Math.max(0.25*(missingHp/maxHp), -0.25); //El dragón se apacigua con vida por encima de lo normal
        attackerMember.setDmgBuff(attackerMember.getDmgBuff() + furyBoost);
    }

    public static void rockSkinAbilityLogic(PartyMember victimMember) {
        double reduction = Math.min(0.99, victimMember.getDmgReduction() + 0.1);
        victimMember.setDmgReduction(reduction);
    }

    public static void trollHelpAbilityLogic(PartyMember entity) {
        double helpersHeal = Math.max(0.0, (entity.getFighter().getHp()-entity.getActualHp())*0.0175);
        BattleManagerService.increaseHp((int)helpersHeal, entity);
    }

    public static void lifeStealAbilityLogic(PartyMember attackerMember, double steal){
        double lifeStolen = Math.max(0.0, (attackerMember.getFighter().getStrength()*steal));
        BattleManagerService.increaseHp((int)lifeStolen, attackerMember);
    }
}