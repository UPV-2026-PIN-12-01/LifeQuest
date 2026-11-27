package com.lifequest.model.dto;
import java.util.List;

public record BattleStatusDto
    (
        int turn,
        int battleId,
        List<String> trace,
        String DTOstatus
    )
{}
