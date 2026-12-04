package com.lifequest.model.entity.battleSystem;

import com.lifequest.model.entity.ActivityType;
import com.lifequest.model.entity.PlayerClass;


public enum PlayerPassives {
    STEADY("Tenacidad", "Recupera un 15% de la vida faltante tras defenderse"), 
    QUICK_SHOT("Disparo veloz", "Obtienes un aumento de daño en función de la velocidad respecto a la rival"), 
    MAGIC_WISDOM("Ontología mágica", "Ganas daño crítico extra en función del conocimiento respecto a la rival"),
    NULL("Sin habilidad", "Este personaje no tiene ninguna habilidad conocida");

    private final String label;

    private final String description;

    PlayerPassives(String label, String description){
        this.label = label;
        this.description = description;
    }

    public String getLabel() {
        return label;
    }

    public String getDescription() {
        return label;
    }

    public PlayerPassives convertToEnum(String value) {
		if (value == null) {
			return null;
		}
		return switch (value.toLowerCase()) {
			case "Tenacidad" -> PlayerPassives.STEADY;
			case "Disparo veloz" -> PlayerPassives.QUICK_SHOT;
			case "Ontología mágica" -> PlayerPassives.MAGIC_WISDOM;
            default -> PlayerPassives.NULL;
        };
    }

    public static PlayerPassives getPassiveByClass(PlayerClass playerClass){
        if (playerClass == null)
            return null;
        return switch (playerClass){
            case PlayerClass.knight -> PlayerPassives.STEADY;
            case PlayerClass.archer -> PlayerPassives.QUICK_SHOT;
            case PlayerClass.magician -> PlayerPassives.MAGIC_WISDOM;
        };
    }
}