package com.lifequest.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.lifequest.model.entity.Achievement;

public interface AchievementRepository extends JpaRepository<Achievement, Long> {
	List<Achievement> findByUserId(Long userId);
	List<Achievement> findByUserIdInAndAcquiredAtGreaterThanEqual(Collection<Long> userIds, Instant acquiredAt);
	Optional<Achievement> findByUserIdAndIndexId(Long userId, Long indexId);
}
