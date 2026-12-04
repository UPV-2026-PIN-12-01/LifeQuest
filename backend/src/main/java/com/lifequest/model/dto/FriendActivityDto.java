package com.lifequest.model.dto;

import java.time.Instant;
import java.util.List;

public record FriendActivityDto(String type, String id, Instant occurredAt, String date, FriendSummaryDto player,
		FriendTaskDto task, String title, Integer streakDays, List<FriendSummaryDto> participants) {
}
