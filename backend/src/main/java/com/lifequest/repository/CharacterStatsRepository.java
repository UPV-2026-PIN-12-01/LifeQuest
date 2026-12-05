package com.lifequest.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

import com.lifequest.model.entity.CharacterStats;

public interface CharacterStatsRepository extends JpaRepository<CharacterStats, Long> {

	Optional<CharacterStats> findByUserId(Long userId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select stats from CharacterStats stats where stats.userId = :userId")
	Optional<CharacterStats> findByUserIdForUpdate(@Param("userId") Long userId);

	Optional<CharacterStats> findByPlayerNameIgnoreCase(String playerName);

	// Players whose name contains the (already LIKE-escaped) text, those starting with it first, then shortest. <- Usado para buscar usuarios como amigos
	@Query("""
			select stats from CharacterStats stats
			where stats.userId is not null and stats.userId <> :excludedUserId
			and lower(stats.playerName) like concat('%', :text, '%') escape '\\'
			order by case when lower(stats.playerName) like concat(:text, '%') escape '\\' then 0 else 1 end,
			length(stats.playerName), lower(stats.playerName)
			""")
	List<CharacterStats> searchByPlayerName(@Param("text") String lowerCaseEscapedText,
			@Param("excludedUserId") Long excludedUserId, Pageable page);

	List<CharacterStats> findByUserIdIn(Collection<Long> userIds);

	// Players with the most total XP first; ties by name so the order is stable. <- Usado para el ranking global
	@Query("""
			select stats from CharacterStats stats
			where stats.userId is not null
			order by stats.xpTotal desc, lower(stats.playerName)
			""")
	List<CharacterStats> findTopByXpTotal(Pageable page);

	// How many players have strictly more total XP; the ranking position is this + 1.
	@Query("select count(stats) from CharacterStats stats where stats.userId is not null and stats.xpTotal > :xpTotal")
	long countWithMoreXpTotal(@Param("xpTotal") long xpTotal);

	// Lowest total XP above the given one: what the player just ahead has. Null if nobody is ahead.
	@Query("select min(stats.xpTotal) from CharacterStats stats where stats.userId is not null and stats.xpTotal > :xpTotal")
	Long findNextXpTotalAbove(@Param("xpTotal") long xpTotal);

	long countByUserIdIsNotNull();

	boolean existsByPlayerName(String playerName);

	boolean existsByPlayerNameAndUserIdNot(String playerName, Long userId);
}
