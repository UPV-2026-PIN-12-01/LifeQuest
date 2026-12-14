package com.lifequest.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.model.dto.PomodoroStatsDay;
import com.lifequest.model.dto.PomodoroStatsSyncRequest;
import com.lifequest.repository.PomodoroStatsRepository;

class PomodoroStatsServiceTest {

	private PomodoroStatsRepository repository;
	private PomodoroStatsService service;

	@BeforeEach
	void setUp() {
		repository = mock(PomodoroStatsRepository.class);
		service = new PomodoroStatsService(repository);
	}

	@Test
	void syncUsesMaximumSnapshotPerDayToMakeRetriesIdempotent() {
		UUID deviceId = UUID.fromString("33333333-3333-4333-8333-333333333333");
		LocalDate date = LocalDate.parse("2026-12-14");
		PomodoroStatsSyncRequest request = new PomodoroStatsSyncRequest(deviceId, List.of(
				new PomodoroStatsDay(date, 1_000L, 2_500L),
				new PomodoroStatsDay(date, 1_500L, 2_000L)));

		service.syncDailySnapshots(7L, request);

		verify(repository).upsertDailySnapshot(7L, date, deviceId, 1_500L, 2_500L);
	}

	@Test
	void rejectsReversedOrExcessiveDateRanges() {
		UUID deviceId = UUID.fromString("33333333-3333-4333-8333-333333333333");

		assertThatThrownBy(() -> service.getOtherDeviceTotals(
				7L, LocalDate.parse("2026-12-15"), LocalDate.parse("2026-12-14"), deviceId))
				.isInstanceOf(InvalidRequestException.class);
		assertThatThrownBy(() -> service.getOtherDeviceTotals(
				7L, LocalDate.parse("2025-12-01"), LocalDate.parse("2026-12-14"), deviceId))
				.isInstanceOf(InvalidRequestException.class);
	}
}
