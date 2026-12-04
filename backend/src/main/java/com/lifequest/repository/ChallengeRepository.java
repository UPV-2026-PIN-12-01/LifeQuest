package com.lifequest.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.lifequest.model.entity.Challenge;

public interface ChallengeRepository extends JpaRepository<Challenge, Long> {

	List<Challenge> findByUserIdOrderByCreatedAtDesc(Long userId);

	@Query(value = """
			SELECT * FROM public.challenges
			WHERE user_id IN (:userIds)
			  AND completed = true
			  AND rating IS NOT NULL
			  AND visibility = CAST(:visibility AS public.visibility_type)
			  AND completed_at >= :completedAt
			""", nativeQuery = true)
	List<Challenge> findCompletedVisibleSince(@Param("userIds") Collection<Long> userIds,
			@Param("visibility") String visibility, @Param("completedAt") Instant completedAt);

	Optional<Challenge> findByIdAndUserId(Long id, Long userId);

	boolean existsByTaskId(Long taskId);

	List<Challenge> findByUserIdAndCompletedTrueAndRatingIsNotNull(Long userId);
}
