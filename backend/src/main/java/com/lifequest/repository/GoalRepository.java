package com.lifequest.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.lifequest.model.entity.Goal;

public interface GoalRepository extends JpaRepository<Goal, Long> {

	List<Goal> findByUserIdAndCompletedOrderByCreatedAtDesc(Long userId, boolean completed);

	@Query(value = """
			SELECT * FROM public.goals
			WHERE user_id IN (:userIds)
			  AND completed = true
			  AND rating IS NOT NULL
			  AND visibility = CAST(:visibility AS public.visibility_type)
			  AND completed_at >= :completedAt
			""", nativeQuery = true)
	List<Goal> findCompletedVisibleSince(@Param("userIds") Collection<Long> userIds,
			@Param("visibility") String visibility, @Param("completedAt") Instant completedAt);

	long countByUserIdAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
			Long userId, Instant from, Instant to);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select goal from Goal goal where goal.id = :goalId and goal.userId = :userId")
	Optional<Goal> findForUpdateByIdAndUserId(@Param("goalId") Long goalId, @Param("userId") Long userId);
}
