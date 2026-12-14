package com.lifequest.model.dto;

import java.time.LocalDate;

public record PomodoroStatsEntry(LocalDate localDate, Long focusedMs, Long restingMs) {
}
