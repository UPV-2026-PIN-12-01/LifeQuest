package com.lifequest.model.entity.battleSystem;

public enum CommandType {
    ATTACK("atacado", 0),
    DEFEND("defendido", 1),
    HEAL("curado", 2),
    PASS("quedado en el suelo", -1);

    private final String label;
    private final int priority;

    CommandType(String label, int priority) {
        this.label = label;
        this.priority = priority;
    }

    public String getLabel() {
        return label;
    }

    public int getPriority() {
        return priority;
    }
}
