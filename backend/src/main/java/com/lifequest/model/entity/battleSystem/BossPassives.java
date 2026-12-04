package com.lifequest.model.entity.battleSystem;

import com.lifequest.model.entity.ActivityType;

public enum BossPassives {
    DRAGON_FURY("Furia del dragón", "Esta unidad obtiene daño adicional en función de la vida faltante, hasta un 25%"), 
    ROCK_SKIN("Piel de piedra", "Esta unidad obtiene un 10% de reducción de daño adicional"), 
    TROLL_HELP("Súbditos sanadores", "Esta unidad recupera un 5% de su vida faltante al final de cada turno"),
    NULL("Sin habilidad", "Esta unidad no tiene ninguna habilidad conocida");

    private final String label;

    private final String description;

    BossPassives(String label, String description){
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

}

