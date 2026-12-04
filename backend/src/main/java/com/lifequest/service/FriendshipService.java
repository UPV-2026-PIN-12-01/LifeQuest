package com.lifequest.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.exception.InvalidStateException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.dto.FriendActivityDto;
import com.lifequest.model.dto.FriendProfileDto;
import com.lifequest.model.dto.FriendRequestDto;
import com.lifequest.model.dto.FriendSummaryDto;
import com.lifequest.model.dto.FriendTaskDto;
import com.lifequest.model.dto.FriendsOverviewDto;
import com.lifequest.model.dto.PlayerSuggestionDto;
import com.lifequest.model.dto.TaskDto;
import com.lifequest.model.entity.Achievement;
import com.lifequest.model.entity.AchievementIndex;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.Challenge;
import com.lifequest.model.entity.Friendship;
import com.lifequest.model.entity.FriendshipStatus;
import com.lifequest.model.entity.Goal;
import com.lifequest.model.entity.StreakMilestoneEvent;
import com.lifequest.model.entity.User;
import com.lifequest.repository.AchievementIndexRepository;
import com.lifequest.repository.AchievementRepository;
import com.lifequest.repository.CharacterStatsRepository;
import com.lifequest.repository.ChallengeRepository;
import com.lifequest.repository.FriendshipRepository;
import com.lifequest.repository.GoalRepository;
import com.lifequest.repository.StreakMilestoneEventRepository;
import com.lifequest.repository.UserRepository;

// Friend requests by playerName. Friends see your character and shared activity from the last week.
// Anything about someone who is not an accepted friend answers 404, so the API does not reveal who exists.
@Service
public class FriendshipService {

	static final int COMPLETED_TASK_DAYS = 7;
	static final String COMPLETED = "completed";
	static final int FEED_LIMIT = 100;
	static final int SEARCH_MIN_LENGTH = 2;
	static final int SEARCH_MAX_LENGTH = 80;
	static final int SEARCH_LIMIT = 8;

	private final FriendshipRepository friendshipRepository;
	private final UserRepository userRepository;
	private final CharacterStatsRepository characterStatsRepository;
	private final TaskService taskService;
	private final AchievementRepository achievementRepository;
	private final AchievementIndexRepository achievementIndexRepository;
	private final ChallengeRepository challengeRepository;
	private final GoalRepository goalRepository;
	private final StreakMilestoneEventRepository streakMilestoneEventRepository;
	private final Clock clock;

	public FriendshipService(FriendshipRepository friendshipRepository, UserRepository userRepository,
			CharacterStatsRepository characterStatsRepository, TaskService taskService,
			AchievementRepository achievementRepository, AchievementIndexRepository achievementIndexRepository,
			ChallengeRepository challengeRepository, GoalRepository goalRepository,
			StreakMilestoneEventRepository streakMilestoneEventRepository, Clock clock) {
		this.friendshipRepository = friendshipRepository;
		this.userRepository = userRepository;
		this.characterStatsRepository = characterStatsRepository;
		this.taskService = taskService;
		this.achievementRepository = achievementRepository;
		this.achievementIndexRepository = achievementIndexRepository;
		this.challengeRepository = challengeRepository;
		this.goalRepository = goalRepository;
		this.streakMilestoneEventRepository = streakMilestoneEventRepository;
		this.clock = clock;
	}

	@Transactional(readOnly = true)
	public FriendsOverviewDto overview(Long userId) {
		List<Friendship> accepted = friendshipRepository.findByUserAndStatus(userId, FriendshipStatus.ACCEPTED);
		List<Friendship> incoming = friendshipRepository
				.findByAddresseeIdAndStatusOrderByCreatedAtDesc(userId, FriendshipStatus.PENDING);
		List<Friendship> outgoing = friendshipRepository
				.findByRequesterIdAndStatusOrderByCreatedAtDesc(userId, FriendshipStatus.PENDING);

		List<Long> otherIds = Stream.of(accepted, incoming, outgoing)
				.flatMap(List::stream)
				.map(friendship -> friendship.otherUserId(userId))
				.distinct()
				.toList();
		Map<Long, FriendSummaryDto> summaries = summaries(otherIds);

		List<FriendSummaryDto> friends = accepted.stream()
				.map(friendship -> summaries.get(friendship.otherUserId(userId)))
				.filter(Objects::nonNull)
				.sorted(Comparator.comparing(FriendSummaryDto::playerName, String.CASE_INSENSITIVE_ORDER))
				.toList();
		return new FriendsOverviewDto(friends, requests(incoming, userId, summaries, true),
				requests(outgoing, userId, summaries, false));
	}

	// Suggestions for the "add friend" box: names containing the text, ignoring case, prefix matches first.
	// Needs SEARCH_MIN_LENGTH characters and returns at most SEARCH_LIMIT players, so it cannot list everyone.
	@Transactional(readOnly = true)
	public List<PlayerSuggestionDto> searchPlayers(Long userId, String text) {
		String trimmed = text == null ? "" : text.trim();
		if (trimmed.length() < SEARCH_MIN_LENGTH) {
			return List.of();
		}
		if (trimmed.length() > SEARCH_MAX_LENGTH) {
			trimmed = trimmed.substring(0, SEARCH_MAX_LENGTH);
		}
		List<Long> ids = characterStatsRepository
				.searchByPlayerName(escapeLike(trimmed.toLowerCase(Locale.ROOT)), userId, PageRequest.of(0, SEARCH_LIMIT))
				.stream()
				.map(CharacterStats::getUserId)
				.distinct()
				.toList();
		if (ids.isEmpty()) {
			return List.of();
		}
		Map<Long, FriendSummaryDto> summaries = summaries(ids);
		Map<Long, String> relations = friendshipRepository.findBetweenUserAnd(userId, ids).stream()
				.collect(Collectors.toMap(f -> f.otherUserId(userId), f -> relation(f, userId), (a, b) -> a));
		return ids.stream()
				.filter(summaries::containsKey)
				.map(id -> new PlayerSuggestionDto(summaries.get(id), relations.getOrDefault(id, "NONE")))
				.toList();
	}

	private static String relation(Friendship friendship, Long userId) {
		if (friendship.getStatus() == FriendshipStatus.ACCEPTED) {
			return "FRIEND";
		}
		return userId.equals(friendship.getRequesterId()) ? "OUTGOING" : "INCOMING";
	}

	// So that % and _ typed by the user are matched literally.
	static String escapeLike(String text) {
		return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
	}

	// If the other player had already asked you, sending a request back accepts theirs.
	@Transactional
	public FriendRequestDto sendRequest(Long userId, String playerName) {
		CharacterStats target = characterStatsRepository.findByPlayerNameIgnoreCase(playerName.trim())
				.filter(stats -> stats.getUserId() != null)
				.orElseThrow(() -> new ResourceNotFoundException("Player not found"));
		Long targetId = target.getUserId();
		if (targetId.equals(userId)) {
			throw new InvalidRequestException("You cannot add yourself as a friend");
		}

		Friendship friendship = friendshipRepository.findBetween(userId, targetId).orElse(null);
		if (friendship == null) {
			friendship = new Friendship();
			friendship.setRequesterId(userId);
			friendship.setAddresseeId(targetId);
			friendship.setStatus(FriendshipStatus.PENDING);
		} else if (friendship.getStatus() == FriendshipStatus.ACCEPTED) {
			throw new InvalidStateException("You are already friends");
		} else if (friendship.getRequesterId().equals(userId)) {
			throw new InvalidStateException("Friend request already sent");
		} else {
			accept(friendship);
		}
		Friendship saved = friendshipRepository.save(friendship);
		return toRequest(saved, userId, summaries(List.of(targetId)), false);
	}

	@Transactional
	public void acceptRequest(Long userId, Long requestId) {
		Friendship friendship = friendshipRepository.findById(requestId)
				.filter(f -> f.getStatus() == FriendshipStatus.PENDING && userId.equals(f.getAddresseeId()))
				.orElseThrow(() -> new ResourceNotFoundException("Friend request not found"));
		accept(friendship);
		friendshipRepository.save(friendship);
	}

	// Rejects an incoming request or cancels one you sent.
	@Transactional
	public void deleteRequest(Long userId, Long requestId) {
		Friendship friendship = friendshipRepository.findById(requestId)
				.filter(f -> f.getStatus() == FriendshipStatus.PENDING && f.involves(userId))
				.orElseThrow(() -> new ResourceNotFoundException("Friend request not found"));
		friendshipRepository.delete(friendship);
	}

	@Transactional
	public void removeFriend(Long userId, Long friendUserId) {
		friendshipRepository.delete(acceptedFriendship(userId, friendUserId));
	}

	@Transactional(readOnly = true)
	public FriendProfileDto profile(Long userId, Long friendUserId) {
		acceptedFriendship(userId, friendUserId);
		User friend = userRepository.findById(friendUserId)
				.orElseThrow(() -> new ResourceNotFoundException("Friend not found"));
		CharacterStats stats = characterStatsRepository.findByUserId(friendUserId)
				.orElseThrow(() -> new ResourceNotFoundException("Friend not found"));
		int level = level(stats);

		List<FriendTaskDto> completed = recentCompletedTasks(friendUserId).stream()
				.map(FriendshipService::toFriendTask)
				.toList();

		return new FriendProfileDto(
				summary(friend, stats),
				orZero(stats.getHp()),
				orZero(stats.getStrength()),
				orZero(stats.getSpeed()),
				orZero(stats.getStamina()),
				orZero(stats.getWisdom()),
				orZero(stats.getXpCurrent()),
				CharacterStatsService.xpForNextLevel(level),
				friend.getStreakDays(),
				friend.getTaskStreak() == null ? 0 : friend.getTaskStreak(),
				completed);
	}

	@Transactional(readOnly = true)
	public List<FriendActivityDto> activityFeed(Long userId) {
		List<Long> friendIds = friendshipRepository.findByUserAndStatus(userId, FriendshipStatus.ACCEPTED).stream()
				.map(friendship -> friendship.otherUserId(userId))
				.distinct()
				.toList();
		if (friendIds.isEmpty()) {
			return List.of();
		}

		LocalDate today = LocalDate.now(clock);
		LocalDate firstDay = today.minusDays(COMPLETED_TASK_DAYS - 1L);
		Instant since = firstDay.atStartOfDay(clock.getZone()).toInstant();
		Map<Long, FriendSummaryDto> friendSummaries = summaries(friendIds);
		Map<Long, User> friends = userRepository.findAllById(friendIds).stream()
				.collect(Collectors.toMap(User::getId, Function.identity(), (a, b) -> a));
		List<FriendActivityDto> entries = new ArrayList<>();

		for (Long friendId : friendIds) {
			FriendSummaryDto player = friendSummaries.get(friendId);
			User friend = friends.get(friendId);
			if (player == null || friend == null || !friend.isShareTaskActivity()) {
				continue;
			}
			for (TaskDto task : recentCompletedTasks(friendId, firstDay, today)) {
				Instant occurredAt = LocalDate.parse(task.date()).atTime(LocalTime.parse(task.endTime()))
						.atZone(clock.getZone()).toInstant();
				entries.add(new FriendActivityDto("TASK", "task-" + task.id(), occurredAt,
						task.date(), player, toFriendTask(task), null, null, List.of()));
			}
		}

		List<Achievement> achievements = achievementRepository
				.findByUserIdInAndAcquiredAtGreaterThanEqual(friendIds, since);
		Map<Long, String> achievementNames = achievements.isEmpty() ? Map.of()
				: achievementIndexRepository.findAllById(achievements.stream()
						.map(Achievement::getIndexId).distinct().toList()).stream()
						.collect(Collectors.toMap(AchievementIndex::getId, AchievementIndex::getName, (a, b) -> a));
		for (Achievement achievement : achievements) {
			FriendSummaryDto player = friendSummaries.get(achievement.getUserId());
			if (player == null) {
				continue;
			}
			String title = achievementNames.getOrDefault(achievement.getIndexId(), "Logro");
			entries.add(activity("ACHIEVEMENT", "achievement-" + achievement.getId(),
					achievement.getAcquiredAt(), player, title, null, List.of()));
		}

		for (Challenge challenge : challengeRepository.findCompletedVisibleSince(friendIds, "SHOWN", since)) {
			FriendSummaryDto player = friendSummaries.get(challenge.getUserId());
			if (player != null) {
				entries.add(activity("CHALLENGE", "challenge-" + challenge.getId(),
						challenge.getCompletedAt(), player, challenge.getName(), null, List.of()));
			}
		}

		for (Goal goal : goalRepository.findCompletedVisibleSince(friendIds, "SHOWN", since)) {
			FriendSummaryDto player = friendSummaries.get(goal.getUserId());
			if (player != null) {
				entries.add(activity("GOAL", "goal-" + goal.getId(),
						goal.getCompletedAt(), player, goal.getName(), null, List.of()));
			}
		}

		for (StreakMilestoneEvent event : streakMilestoneEventRepository
				.findByUserIdInAndOccurredAtGreaterThanEqual(friendIds, since)) {
			FriendSummaryDto player = friendSummaries.get(event.getUserId());
			if (player != null) {
				entries.add(activity("STREAK", "streak-" + event.getId(),
						event.getOccurredAt(), player, null, event.getStreakDays(), List.of()));
			}
		}

		Set<Long> involvedUsers = new HashSet<>(friendIds);
		involvedUsers.add(userId);
		List<Friendship> newFriendships = friendshipRepository.findRecentInvolvingUsers(
				involvedUsers, FriendshipStatus.ACCEPTED, since);
		Set<Long> participantIds = new HashSet<>();
		newFriendships.forEach(friendship -> {
			participantIds.add(friendship.getRequesterId());
			participantIds.add(friendship.getAddresseeId());
		});
		Map<Long, FriendSummaryDto> participantSummaries = summaries(new ArrayList<>(participantIds));
		Map<Long, User> participants = userRepository.findAllById(participantIds).stream()
				.collect(Collectors.toMap(User::getId, Function.identity(), (a, b) -> a));
		for (Friendship friendship : newFriendships) {
			Long firstId = friendship.getRequesterId();
			Long secondId = friendship.getAddresseeId();
			boolean viewerIsParticipant = userId.equals(firstId) || userId.equals(secondId);
			boolean viewerIsMutualFriend = friendIds.contains(firstId) && friendIds.contains(secondId);
			if (!viewerIsParticipant && !viewerIsMutualFriend) {
				continue;
			}
			if (!viewerIsParticipant && (!isOptedIntoFriendshipPosts(participants.get(firstId))
					|| !isOptedIntoFriendshipPosts(participants.get(secondId)))) {
				continue;
			}
			FriendSummaryDto first = participantSummaries.get(firstId);
			FriendSummaryDto second = participantSummaries.get(secondId);
			if (first == null || second == null) {
				continue;
			}
			entries.add(new FriendActivityDto("FRIENDSHIP", "friendship-" + friendship.getId(),
					friendship.getAcceptedAt(), eventDate(friendship.getAcceptedAt()), null, null, null,
					null, List.of(first, second)));
		}

		return entries.stream()
				.sorted(Comparator.comparing(FriendActivityDto::occurredAt).reversed()
						.thenComparing(FriendActivityDto::type)
						.thenComparing(FriendActivityDto::id))
				.limit(FEED_LIMIT)
				.toList();
	}

	private FriendActivityDto activity(String type, String id, Instant occurredAt, FriendSummaryDto player,
			String title, Integer streakDays, List<FriendSummaryDto> participants) {
		return new FriendActivityDto(type, id, occurredAt, eventDate(occurredAt), player, null, title,
				streakDays, participants);
	}

	private String eventDate(Instant instant) {
		return LocalDate.ofInstant(instant, clock.getZone()).toString();
	}

	private static boolean isOptedIntoFriendshipPosts(User user) {
		return user != null && user.isShareNewFriendshipActivity();
	}

	// Completed tasks of the last COMPLETED_TASK_DAYS days, newest first.
	private List<TaskDto> recentCompletedTasks(Long friendUserId) {
		LocalDate today = LocalDate.now(clock);
		return recentCompletedTasks(friendUserId, today.minusDays(COMPLETED_TASK_DAYS - 1L), today);
	}

	private List<TaskDto> recentCompletedTasks(Long friendUserId, LocalDate firstDay, LocalDate today) {
		return taskService.findForUser(friendUserId, firstDay, today).stream()
				.filter(task -> COMPLETED.equals(task.status()))
				.sorted(Comparator.comparing((TaskDto task) -> task.date() + " " + task.endTime()).reversed())
				.toList();
	}

	private static FriendTaskDto toFriendTask(TaskDto task) {
		return new FriendTaskDto(task.id(), task.title(), task.icon(), task.activityType(), task.date(),
				durationMinutes(task), task.xp());
	}

	// Times are HH:mm on the same day (day_task_check), so the planned length is their difference.
	static long durationMinutes(TaskDto task) {
		return Duration.between(LocalTime.parse(task.startTime()), LocalTime.parse(task.endTime())).toMinutes();
	}

	private Friendship acceptedFriendship(Long userId, Long friendUserId) {
		return friendshipRepository.findBetween(userId, friendUserId)
				.filter(f -> f.getStatus() == FriendshipStatus.ACCEPTED)
				.orElseThrow(() -> new ResourceNotFoundException("Friend not found"));
	}

	private void accept(Friendship friendship) {
		friendship.setStatus(FriendshipStatus.ACCEPTED);
		friendship.setAcceptedAt(clock.instant());
	}

	private Map<Long, FriendSummaryDto> summaries(List<Long> userIds) {
		if (userIds.isEmpty()) {
			return Map.of();
		}
		Map<Long, CharacterStats> statsByUser = characterStatsRepository.findByUserIdIn(userIds).stream()
				.collect(Collectors.toMap(CharacterStats::getUserId, Function.identity(), (a, b) -> a));
		return userRepository.findAllById(userIds).stream()
				.filter(user -> statsByUser.containsKey(user.getId()))
				.collect(Collectors.toMap(User::getId, user -> summary(user, statsByUser.get(user.getId()))));
	}

	private List<FriendRequestDto> requests(List<Friendship> friendships, Long userId,
			Map<Long, FriendSummaryDto> summaries, boolean incoming) {
		return friendships.stream()
				.filter(friendship -> summaries.containsKey(friendship.otherUserId(userId)))
				.map(friendship -> toRequest(friendship, userId, summaries, incoming))
				.toList();
	}

	private static FriendRequestDto toRequest(Friendship friendship, Long userId,
			Map<Long, FriendSummaryDto> summaries, boolean incoming) {
		return new FriendRequestDto(friendship.getId(), summaries.get(friendship.otherUserId(userId)), incoming,
				friendship.getCreatedAt() == null ? null : friendship.getCreatedAt().toString());
	}

	private static FriendSummaryDto summary(User user, CharacterStats stats) {
		return new FriendSummaryDto(user.getId(), stats.getPlayerName(), stats.getPlayerClass().displayName(),
				user.getUserIcon(), user.getProfileUrl(), level(stats));
	}

	private static int level(CharacterStats stats) {
		return stats.getLevel() == null ? 1 : stats.getLevel();
	}

	private static long orZero(Long value) {
		return value == null ? 0 : value;
	}

	private static int orZero(Integer value) {
		return value == null ? 0 : value;
	}
}
