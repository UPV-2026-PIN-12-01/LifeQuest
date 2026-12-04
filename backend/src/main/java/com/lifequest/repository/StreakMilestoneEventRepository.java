package com.lifequest.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.lifequest.model.entity.StreakMilestoneEvent;

public interface StreakMilestoneEventRepository extends JpaRepository<StreakMilestoneEvent, Long> {
	List<StreakMilestoneEvent> findByUserIdInAndOccurredAtGreaterThanEqual(
			Collection<Long> userIds, Instant occurredAt);
}
