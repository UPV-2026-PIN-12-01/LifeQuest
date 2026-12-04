package com.lifequest.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.exception.InvalidStateException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.dto.TaskDto;
import com.lifequest.model.entity.Achievement;
import com.lifequest.model.entity.AchievementIndex;
import com.lifequest.model.entity.ActivityType;
import com.lifequest.model.entity.Challenge;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.Friendship;
import com.lifequest.model.entity.FriendshipStatus;
import com.lifequest.model.entity.Goal;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.model.entity.StreakMilestoneEvent;
import com.lifequest.model.entity.User;
import com.lifequest.repository.CharacterStatsRepository;
import com.lifequest.repository.AchievementIndexRepository;
import com.lifequest.repository.AchievementRepository;
import com.lifequest.repository.ChallengeRepository;
import com.lifequest.repository.FriendshipRepository;
import com.lifequest.repository.GoalRepository;
import com.lifequest.repository.StreakMilestoneEventRepository;
import com.lifequest.repository.UserRepository;

class FriendshipServiceTest {

	private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-11-07T12:00:00Z"), ZoneId.of("Europe/Madrid"));

	private FriendshipRepository friendshipRepository;
	private UserRepository userRepository;
	private CharacterStatsRepository statsRepository;
	private TaskService taskService;
	private AchievementRepository achievementRepository;
	private AchievementIndexRepository achievementIndexRepository;
	private ChallengeRepository challengeRepository;
	private GoalRepository goalRepository;
	private StreakMilestoneEventRepository streakMilestoneEventRepository;
	private FriendshipService service;

	@BeforeEach
	void setUp() {
		friendshipRepository = mock(FriendshipRepository.class);
		userRepository = mock(UserRepository.class);
		statsRepository = mock(CharacterStatsRepository.class);
		taskService = mock(TaskService.class);
		achievementRepository = mock(AchievementRepository.class);
		achievementIndexRepository = mock(AchievementIndexRepository.class);
		challengeRepository = mock(ChallengeRepository.class);
		goalRepository = mock(GoalRepository.class);
		streakMilestoneEventRepository = mock(StreakMilestoneEventRepository.class);
		service = new FriendshipService(friendshipRepository, userRepository, statsRepository, taskService,
				achievementRepository, achievementIndexRepository, challengeRepository, goalRepository,
				streakMilestoneEventRepository, CLOCK);
		when(friendshipRepository.save(any(Friendship.class))).thenAnswer(call -> call.getArgument(0));
	}

	@Test
	void sendRequestCreatesPendingFriendship() {
		when(statsRepository.findByPlayerNameIgnoreCase("Hero-test-can-delete-later")).thenReturn(Optional.of(stats(8L, "Hero-test-can-delete-later")));
		when(friendshipRepository.findBetween(7L, 8L)).thenReturn(Optional.empty());

		service.sendRequest(7L, " Hero-test-can-delete-later ");

		verify(friendshipRepository).save(org.mockito.ArgumentMatchers.argThat(f -> f.getRequesterId() == 7L
				&& f.getAddresseeId() == 8L && f.getStatus() == FriendshipStatus.PENDING));
	}

	@Test
	void sendRequestToSelfIsRejected() {
		when(statsRepository.findByPlayerNameIgnoreCase("Me")).thenReturn(Optional.of(stats(7L, "Me")));

		assertThatThrownBy(() -> service.sendRequest(7L, "Me")).isInstanceOf(InvalidRequestException.class);
	}

	@Test
	void sendRequestToUnknownPlayerIsNotFound() {
		when(statsRepository.findByPlayerNameIgnoreCase("Nobody")).thenReturn(Optional.empty());

		assertThatThrownBy(() -> service.sendRequest(7L, "Nobody")).isInstanceOf(ResourceNotFoundException.class);
	}

	@Test
	void sendingBackAcceptsTheirPendingRequest() {
		Friendship theirs = friendship(8L, 7L, FriendshipStatus.PENDING);
		when(statsRepository.findByPlayerNameIgnoreCase("Hero")).thenReturn(Optional.of(stats(8L, "Hero")));
		when(friendshipRepository.findBetween(7L, 8L)).thenReturn(Optional.of(theirs));

		service.sendRequest(7L, "Hero");

		assertThat(theirs.getStatus()).isEqualTo(FriendshipStatus.ACCEPTED);
		assertThat(theirs.getAcceptedAt()).isEqualTo(CLOCK.instant());
	}

	@Test
	void sendingTwiceIsAConflict() {
		when(statsRepository.findByPlayerNameIgnoreCase("Hero")).thenReturn(Optional.of(stats(8L, "Hero")));
		when(friendshipRepository.findBetween(7L, 8L)).thenReturn(Optional.of(friendship(7L, 8L, FriendshipStatus.PENDING)));

		assertThatThrownBy(() -> service.sendRequest(7L, "Hero")).isInstanceOf(InvalidStateException.class);
	}

	@Test
	void onlyTheAddresseeCanAccept() {
		Friendship mine = friendship(7L, 8L, FriendshipStatus.PENDING);
		when(friendshipRepository.findById(1L)).thenReturn(Optional.of(mine));

		assertThatThrownBy(() -> service.acceptRequest(7L, 1L)).isInstanceOf(ResourceNotFoundException.class);
		verify(friendshipRepository, never()).save(mine);
	}

	@Test
	void profileOfNonFriendIsNotFound() {
		when(friendshipRepository.findBetween(7L, 9L)).thenReturn(Optional.of(friendship(7L, 9L, FriendshipStatus.PENDING)));

		assertThatThrownBy(() -> service.profile(7L, 9L)).isInstanceOf(ResourceNotFoundException.class);
	}

	@Test
	void profileSharesOnlyCompletedTasksWithoutDescription() {
		when(friendshipRepository.findBetween(7L, 8L)).thenReturn(Optional.of(friendship(7L, 8L, FriendshipStatus.ACCEPTED)));
		User friend = mock(User.class);
		when(friend.getId()).thenReturn(8L);
		when(friend.getStreakDays()).thenReturn(3);
		when(userRepository.findById(8L)).thenReturn(Optional.of(friend));
		when(statsRepository.findByUserId(8L)).thenReturn(Optional.of(stats(8L, "Hero")));
		when(taskService.findForUser(8L, LocalDate.parse("2026-11-01"), LocalDate.parse("2026-11-07"))).thenReturn(List.of(
				task(1L, "2026-11-05", "completed"),
				task(2L, "2026-11-06", "pending"),
				task(3L, "2026-11-07", "completed")));

		var profile = service.profile(7L, 8L);

		assertThat(profile.completedTasks()).extracting(t -> t.id()).containsExactly(3L, 1L);
		assertThat(profile.completedTasks()).extracting(t -> t.durationMinutes()).containsOnly(60L);
		assertThat(profile.player().playerName()).isEqualTo("Hero");
		assertThat(profile.dayStreak()).isEqualTo(3);
	}

	@Test
	void searchNeedsTwoCharacters() {
		assertThat(service.searchPlayers(7L, " a ")).isEmpty();
		assertThat(service.searchPlayers(7L, null)).isEmpty();

		verify(statsRepository, never()).searchByPlayerName(anyString(), anyLong(), any());
	}

	@Test
	void searchReturnsMatchesInOrderWithTheirRelation() {
		when(statsRepository.searchByPlayerName("an", 7L, PageRequest.of(0, FriendshipService.SEARCH_LIMIT)))
				.thenReturn(List.of(stats(8L, "Ana"), stats(9L, "Juan"), stats(10L, "Anabel"), stats(11L, "Fran")));
		List<User> users = List.of(8L, 9L, 10L, 11L).stream().map(id -> {
			User user = mock(User.class);
			when(user.getId()).thenReturn(id);
			return user;
		}).toList();
		when(userRepository.findAllById(List.of(8L, 9L, 10L, 11L))).thenReturn(users);
		when(statsRepository.findByUserIdIn(List.of(8L, 9L, 10L, 11L))).thenReturn(
				List.of(stats(8L, "Ana"), stats(9L, "Juan"), stats(10L, "Anabel"), stats(11L, "Fran")));
		when(friendshipRepository.findBetweenUserAnd(7L, List.of(8L, 9L, 10L, 11L))).thenReturn(List.of(
				friendship(7L, 8L, FriendshipStatus.ACCEPTED),
				friendship(7L, 9L, FriendshipStatus.PENDING),
				friendship(10L, 7L, FriendshipStatus.PENDING)));

		var suggestions = service.searchPlayers(7L, "  AN ");

		assertThat(suggestions).extracting(suggestion -> suggestion.player().playerName())
				.containsExactly("Ana", "Juan", "Anabel", "Fran");
		assertThat(suggestions).extracting(suggestion -> suggestion.relation())
				.containsExactly("FRIEND", "OUTGOING", "INCOMING", "NONE");
	}

	@Test
	void searchTreatsLikeWildcardsAsText() {
		assertThat(FriendshipService.escapeLike("50%_a\\b")).isEqualTo("50\\%\\_a\\\\b");
	}

	@Test
	void feedMixesFriendsTasksNewestFirst() {
		when(friendshipRepository.findByUserAndStatus(7L, FriendshipStatus.ACCEPTED)).thenReturn(List.of(
				friendship(7L, 8L, FriendshipStatus.ACCEPTED), friendship(9L, 7L, FriendshipStatus.ACCEPTED)));
		User ana = mock(User.class);
		when(ana.getId()).thenReturn(8L);
		when(ana.isShareTaskActivity()).thenReturn(true);
		User luis = mock(User.class);
		when(luis.getId()).thenReturn(9L);
		when(luis.isShareTaskActivity()).thenReturn(true);
		when(userRepository.findAllById(List.of(8L, 9L))).thenReturn(List.of(ana, luis));
		when(statsRepository.findByUserIdIn(List.of(8L, 9L))).thenReturn(List.of(stats(8L, "Ana"), stats(9L, "Luis")));
		LocalDate from = LocalDate.parse("2026-11-01");
		LocalDate to = LocalDate.parse("2026-11-07");
		when(taskService.findForUser(8L, from, to)).thenReturn(List.of(
				task(1L, "2026-11-06", "completed", "10:00"), task(2L, "2026-11-07", "pending", "12:00")));
		when(taskService.findForUser(9L, from, to)).thenReturn(List.of(
				task(3L, "2026-11-06", "completed", "18:00"), task(4L, "2026-11-07", "completed", "09:00")));

		var feed = service.activityFeed(7L);

		assertThat(feed).extracting(entry -> entry.task().id()).containsExactly(4L, 3L, 1L);
		assertThat(feed).extracting(entry -> entry.task().durationMinutes()).containsExactly(60L, 600L, 120L);
		assertThat(feed).extracting(entry -> entry.player().playerName()).containsExactly("Luis", "Luis", "Ana");
	}

	@Test
	void feedMixesRecentFriendActivitiesNewestFirstAndHonorsTaskSharingPreference() {
		when(friendshipRepository.findByUserAndStatus(7L, FriendshipStatus.ACCEPTED))
				.thenReturn(List.of(friendship(7L, 8L, FriendshipStatus.ACCEPTED)));
		User ana = mock(User.class);
		when(ana.getId()).thenReturn(8L);
		when(ana.isShareTaskActivity()).thenReturn(true);
		when(userRepository.findAllById(List.of(8L))).thenReturn(List.of(ana));
		when(statsRepository.findByUserIdIn(List.of(8L))).thenReturn(List.of(stats(8L, "Ana")));
		when(taskService.findForUser(8L, LocalDate.parse("2026-11-01"), LocalDate.parse("2026-11-07")))
				.thenReturn(List.of(task(1L, "2026-11-07", "completed", "11:00")));

		Instant since = Instant.parse("2026-10-31T23:00:00Z");
		Achievement achievement = mock(Achievement.class);
		when(achievement.getId()).thenReturn(2L);
		when(achievement.getUserId()).thenReturn(8L);
		when(achievement.getIndexId()).thenReturn(5L);
		when(achievement.getAcquiredAt()).thenReturn(Instant.parse("2026-11-07T08:00:00Z"));
		when(achievementRepository.findByUserIdInAndAcquiredAtGreaterThanEqual(List.of(8L), since))
				.thenReturn(List.of(achievement));
		AchievementIndex achievementIndex = mock(AchievementIndex.class);
		when(achievementIndex.getId()).thenReturn(5L);
		when(achievementIndex.getName()).thenReturn("Constante");
		when(achievementIndexRepository.findAllById(List.of(5L))).thenReturn(List.of(achievementIndex));

		Challenge challenge = mock(Challenge.class);
		when(challenge.getId()).thenReturn(3L);
		when(challenge.getUserId()).thenReturn(8L);
		when(challenge.getName()).thenReturn("Reto");
		when(challenge.getCompletedAt()).thenReturn(Instant.parse("2026-11-07T11:00:00Z"));
		when(challengeRepository.findCompletedVisibleSince(List.of(8L), "SHOWN", since))
				.thenReturn(List.of(challenge));

		Goal goal = mock(Goal.class);
		when(goal.getId()).thenReturn(4L);
		when(goal.getUserId()).thenReturn(8L);
		when(goal.getName()).thenReturn("Objetivo");
		when(goal.getCompletedAt()).thenReturn(Instant.parse("2026-11-07T09:00:00Z"));
		when(goalRepository.findCompletedVisibleSince(List.of(8L), "SHOWN", since))
				.thenReturn(List.of(goal));

		StreakMilestoneEvent milestone = mock(StreakMilestoneEvent.class);
		when(milestone.getId()).thenReturn(5L);
		when(milestone.getUserId()).thenReturn(8L);
		when(milestone.getStreakDays()).thenReturn(7);
		when(milestone.getOccurredAt()).thenReturn(Instant.parse("2026-11-07T07:00:00Z"));
		when(streakMilestoneEventRepository.findByUserIdInAndOccurredAtGreaterThanEqual(List.of(8L), since))
				.thenReturn(List.of(milestone));

		var feed = service.activityFeed(7L);

		assertThat(feed).extracting(entry -> entry.type())
				.containsExactly("CHALLENGE", "TASK", "GOAL", "ACHIEVEMENT", "STREAK");
		assertThat(feed).allSatisfy(entry -> assertThat(entry.player().playerName()).isEqualTo("Ana"));
		assertThat(feed.get(3).title()).isEqualTo("Constante");
		assertThat(feed.get(4).streakDays()).isEqualTo(7);

		when(ana.isShareTaskActivity()).thenReturn(false);
		assertThat(service.activityFeed(7L)).extracting(entry -> entry.type()).doesNotContain("TASK");
	}

	@Test
	void mutualFriendsOnlySeeNewFriendshipWhenBothParticipantsOptIn() {
		Friendship firstViewerFriend = friendship(7L, 8L, FriendshipStatus.ACCEPTED);
		Friendship secondViewerFriend = friendship(7L, 9L, FriendshipStatus.ACCEPTED);
		when(friendshipRepository.findByUserAndStatus(7L, FriendshipStatus.ACCEPTED))
				.thenReturn(List.of(firstViewerFriend, secondViewerFriend));

		User ana = user(8L, true);
		User luis = user(9L, true);
		when(userRepository.findAllById(any())).thenAnswer(invocation -> {
			Iterable<Long> ids = invocation.getArgument(0);
			List<User> results = new java.util.ArrayList<>();
			for (Long id : ids) {
				if (id.equals(8L)) results.add(ana);
				if (id.equals(9L)) results.add(luis);
			}
			return results;
		});
		when(statsRepository.findByUserIdIn(anyCollection()))
				.thenReturn(List.of(stats(8L, "Ana"), stats(9L, "Luis")));

		Friendship newFriendship = mock(Friendship.class);
		when(newFriendship.getId()).thenReturn(12L);
		when(newFriendship.getRequesterId()).thenReturn(8L);
		when(newFriendship.getAddresseeId()).thenReturn(9L);
		when(newFriendship.getAcceptedAt()).thenReturn(Instant.parse("2026-11-07T10:00:00Z"));
		when(friendshipRepository.findRecentInvolvingUsers(anyCollection(), eq(FriendshipStatus.ACCEPTED),
				eq(Instant.parse("2026-10-31T23:00:00Z")))).thenReturn(List.of(newFriendship));

		var visible = service.activityFeed(7L);
		assertThat(visible).extracting(entry -> entry.type()).containsExactly("FRIENDSHIP");
		assertThat(visible.getFirst().participants()).extracting(player -> player.playerName())
				.containsExactlyInAnyOrder("Ana", "Luis");

		when(luis.isShareNewFriendshipActivity()).thenReturn(false);
		assertThat(service.activityFeed(7L)).isEmpty();

		when(friendshipRepository.findByUserAndStatus(8L, FriendshipStatus.ACCEPTED))
				.thenReturn(List.of(friendship(8L, 9L, FriendshipStatus.ACCEPTED)));
		assertThat(service.activityFeed(8L)).extracting(entry -> entry.type()).containsExactly("FRIENDSHIP");
	}

	private static TaskDto task(Long id, String date, String status, String endTime) {
		return new TaskDto(id, "Tarea test-can-delete-later", "Privada", "📘", "purple", date, "08:00", endTime,
				status, "medium", 20, 6, ActivityType.STUDY, "none", null, false, 0);
	}

	private static TaskDto task(Long id, String date, String status) {
		return new TaskDto(id, "Tarea test-can-delete-later", "Privada", "📘", "purple", date, "09:00", "10:00",
				status, "medium", 20, 6, ActivityType.STUDY, "none", null, false, 0);
	}

	private static CharacterStats stats(Long userId, String name) {
		CharacterStats stats = new CharacterStats();
		stats.setUserId(userId);
		stats.setPlayerName(name);
		stats.setPlayerClass(PlayerClass.knight);
		return stats;
	}

	private static User user(Long id, boolean shareNewFriendshipActivity) {
		User user = mock(User.class);
		when(user.getId()).thenReturn(id);
		when(user.isShareTaskActivity()).thenReturn(true);
		when(user.isShareNewFriendshipActivity()).thenReturn(shareNewFriendshipActivity);
		return user;
	}

	private static Friendship friendship(Long requester, Long addressee, FriendshipStatus status) {
		Friendship friendship = new Friendship();
		friendship.setRequesterId(requester);
		friendship.setAddresseeId(addressee);
		friendship.setStatus(status);
		return friendship;
	}
}
