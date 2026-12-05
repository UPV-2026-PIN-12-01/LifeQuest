package com.lifequest.model.entity.battleSystem;

import java.util.Locale;

public enum BossPassives {
    DRAGON_FURY("Furia del dragón", "Esta unidad obtiene daño adicional en función de la vida faltante, hasta un 25%"), 
    ROCK_SKIN("Piel de piedra", "Esta unidad obtiene un 10% de reducción de daño adicional, que sube a un 20% al defender"),
    TROLL_HELP("Súbditos sanadores", "Esta unidad recupera un 2.5% de su vida faltante al final de cada turno"),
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
        return description;
    }

    public BossPassives convertToEnum(String value) {
		if (value == null) {
			return null;
		}
		return switch (value.toLowerCase(Locale.ROOT)) {
			case "furia del dragón" -> BossPassives.DRAGON_FURY;
			case "piel de piedra" -> BossPassives.ROCK_SKIN;
			case "súbditos sanadores" -> BossPassives.TROLL_HELP;
            default -> BossPassives.NULL;
        };
    }

}

