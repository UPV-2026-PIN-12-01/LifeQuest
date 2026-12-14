package com.lifequest.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.lifequest.model.dto.PomodoroStatsEntry;
import com.lifequest.model.entity.PomodoroDailyStats;

public interface PomodoroStatsRepository extends JpaRepository<PomodoroDailyStats, Long> {

	@Query("""
			select new com.lifequest.model.dto.PomodoroStatsEntry(
				stats.localDate, sum(stats.focusedMs), sum(stats.restingMs))
			from PomodoroDailyStats stats
			where stats.userId = :userId
				and stats.localDate between :from and :to
				and stats.deviceId <> :deviceId
			group by stats.localDate
			order by stats.localDate
			""")
	List<PomodoroStatsEntry> findOtherDeviceTotals(
			@Param("userId") Long userId,
			@Param("from") LocalDate from,
			@Param("to") LocalDate to,
			@Param("deviceId") UUID deviceId);

	@Modifying
	@Query(value = """
			INSERT INTO public.pomodoro_daily_stats
				(user_id, local_date, device_id, focused_ms, resting_ms)
			VALUES (:userId, :localDate, :deviceId, :focusedMs, :restingMs)
			ON CONFLICT (user_id, local_date, device_id)
			DO UPDATE SET
				focused_ms = GREATEST(pomodoro_daily_stats.focused_ms, EXCLUDED.focused_ms),
				resting_ms = GREATEST(pomodoro_daily_stats.resting_ms, EXCLUDED.resting_ms)
			""", nativeQuery = true)
	void upsertDailySnapshot(
			@Param("userId") Long userId,
			@Param("localDate") LocalDate localDate,
			@Param("deviceId") UUID deviceId,
			@Param("focusedMs") long focusedMs,
			@Param("restingMs") long restingMs);
}
