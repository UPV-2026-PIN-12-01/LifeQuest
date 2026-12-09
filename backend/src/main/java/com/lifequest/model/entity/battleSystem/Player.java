package com.lifequest.model.entity.battleSystem;

import com.lifequest.model.entity.PlayerClass;

import java.util.List;
import java.util.Map;

public class Player extends Fighter {

    protected PlayerPassives playerPassive;

    protected String playerClassString;

    private Long itemsHp;

    private int itemsStrength;

    private int itemsStamina;

    private int itemsSpeed;

    private int itemsWisdom;

    private List<String> itemPassives = List.of();

    public Player(Long id, String name, Long hp, int strength, int stamina, int speed, int wisdom, PlayerPassives passive) {
        super(id, name, hp, strength, stamina, speed, wisdom);
        this.playerPassive = passive != null ? passive : PlayerPassives.NULL;
    }

    public String getPlayerClassString(){
        return this.playerClassString;
    }

    public void setPlayerClassString(String playerClassString){
        this.playerClassString = playerClassString;
    }

    public Long getItemsHp() {
        return itemsHp;
    }

    public void setItemsHp(Long itemsHp) {
        this.itemsHp = itemsHp;
    }

    public int getItemsStrength() {
        return itemsStrength;
    }

    public void setItemsStrength(int itemsStrength) {
        this.itemsStrength = itemsStrength;
    }

    public int getItemsStamina() {
        return itemsStamina;
    }

    public void setItemsStamina(int itemsStamina) {
        this.itemsStamina = itemsStamina;
    }

    public int getItemsSpeed() {
        return itemsSpeed;
    }

    public void setItemsSpeed(int itemsSpeed) {
        this.itemsSpeed = itemsSpeed;
    }

    public int getItemsWisdom() {
        return itemsWisdom;
    }

    public void setItemsWisdom(int itemsWisdom) {
        this.itemsWisdom = itemsWisdom;
    }

    public PlayerPassives getPlayerPassive() {
        return this.playerPassive;
    }

    public void setPlayerPassive(PlayerPassives playerPassive) {
        this.playerPassive = playerPassive != null ? playerPassive : PlayerPassives.NULL;
    }


    @Override
    public Long getHp() {
        return this.hp + (this.itemsHp != null ? this.itemsHp : 0L);
    }

    @Override
    public void setHp(Long hp) {
        this.hp = hp;
    }

    @Override
    public int getStrength() {
        return this.strength + this.itemsStrength;
    }

    @Override
    public void setStrength(int strength) {
        this.strength = strength;
    }

    @Override
    public int getStamina() {
        return this.stamina + this.itemsStamina;
    }

    @Override
    public void setStamina(int stamina) {
        this.stamina = stamina;
    }

    @Override
    public int getSpeed() {
        return this.speed + this.itemsSpeed;
    }

    @Override
    public void setSpeed(int speed) {
        this.speed = speed;
    }

    @Override
    public int getWisdom() {
        return this.wisdom + itemsWisdom;
    }

    @Override
    public void setWisdom(int wisdom) {
        this.wisdom = wisdom;
    }

    public List<String> getItemPassives(){
        return this.itemPassives;
    }

    public void setItemPassives(List<String> bonuses){
        this.itemPassives = bonuses == null ? List.of() : List.copyOf(bonuses);
    }
}
