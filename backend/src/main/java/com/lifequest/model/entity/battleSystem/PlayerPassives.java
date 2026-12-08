package com.lifequest.model.entity.battleSystem;

import com.lifequest.model.entity.PlayerClass;
import java.util.Locale;


public enum PlayerPassives {
    STEADY("Tenacidad", "Recupera un 10% de su vida faltante tras defenderse"),
    QUICK_SHOT("Disparo veloz", "Obtienes un aumento de daño en función de la velocidad respecto a la rival"), 
    MAGIC_WISDOM("Ontología mágica", "Ganas daño crítico extra en función del conocimiento respecto a la rival. Probabilidad de crítico aumentada"),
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
        return description;
    }

    public PlayerPassives convertToEnum(String value) {
		if (value == null) {
			return null;
		}
		return switch (value.toLowerCase(Locale.ROOT)) {
			case "tenacidad" -> PlayerPassives.STEADY;
			case "disparo veloz" -> PlayerPassives.QUICK_SHOT;
			case "ontología mágica" -> PlayerPassives.MAGIC_WISDOM;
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
            case PlayerClass.none -> PlayerPassives.NULL;
        };
    }
}