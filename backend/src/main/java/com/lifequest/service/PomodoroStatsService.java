package com.lifequest.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.model.dto.PomodoroStatsDay;
import com.lifequest.model.dto.PomodoroStatsEntry;
import com.lifequest.model.dto.PomodoroStatsSyncRequest;
import com.lifequest.repository.PomodoroStatsRepository;

@Service
public class PomodoroStatsService {

	private static final long MAX_RANGE_DAYS = 366;
	private final PomodoroStatsRepository repository;

	public PomodoroStatsService(PomodoroStatsRepository repository) {
		this.repository = repository;
	}

	@Transactional(readOnly = true)
	public List<PomodoroStatsEntry> getOtherDeviceTotals(
			Long userId, LocalDate from, LocalDate to, UUID deviceId) {
		validateRange(from, to);
		return repository.findOtherDeviceTotals(userId, from, to, deviceId);
	}

	@Transactional
	public void syncDailySnapshots(Long userId, PomodoroStatsSyncRequest request) {
		Map<LocalDate, PomodoroStatsDay> dailySnapshots = new TreeMap<>();
		for (PomodoroStatsDay entry : request.entries()) {
			dailySnapshots.merge(entry.localDate(), entry, (existing, incoming) ->
					new PomodoroStatsDay(
							existing.localDate(),
							Math.max(existing.focusedMs(), incoming.focusedMs()),
							Math.max(existing.restingMs(), incoming.restingMs())));
		}

		dailySnapshots.values().forEach(entry -> repository.upsertDailySnapshot(
				userId,
				entry.localDate(),
				request.deviceId(),
				entry.focusedMs(),
				entry.restingMs()));
	}

	private static void validateRange(LocalDate from, LocalDate to) {
		if (from.isAfter(to) || ChronoUnit.DAYS.between(from, to) >= MAX_RANGE_DAYS) {
			throw new InvalidRequestException("Statistics date range is invalid or too long");
		}
	}
}
