package com.lifequest.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.lifequest.model.entity.Duel;
import com.lifequest.model.entity.DuelStatus;

import jakarta.persistence.LockModeType;

public interface DuelRepository extends JpaRepository<Duel, Long> {

	// Locks the row so two players acting at once cannot both play the same turn.
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select d from Duel d where d.id = :id")
	Optional<Duel> findByIdForUpdate(@Param("id") Long id);

	@Query("""
			select d from Duel d
			where d.status in :statuses and (d.challengerId = :userId or d.opponentId = :userId)
			order by d.id desc
			""")
	List<Duel> findByUserAndStatusIn(@Param("userId") Long userId, @Param("statuses") Collection<DuelStatus> statuses);

	@Query("""
			select d from Duel d
			where d.status = com.lifequest.model.entity.DuelStatus.FINISHED
			and (d.challengerId = :userId or d.opponentId = :userId)
			order by d.finishedAt desc
			""")
	List<Duel> findFinishedByUser(@Param("userId") Long userId, Pageable page);

	// Whether the pair already has a pending or active duel, whoever challenged.
	@Query("""
			select count(d) > 0 from Duel d
			where d.status in (com.lifequest.model.entity.DuelStatus.PENDING, com.lifequest.model.entity.DuelStatus.ACTIVE)
			and ((d.challengerId = :a and d.opponentId = :b) or (d.challengerId = :b and d.opponentId = :a))
			""")
	boolean existsOpenBetween(@Param("a") Long a, @Param("b") Long b);
}
