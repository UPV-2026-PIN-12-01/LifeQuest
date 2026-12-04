package com.lifequest.service;

import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.lifequest.exception.DuplicateUserException;
import com.lifequest.exception.ResourceNotFoundException;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.User;
import com.lifequest.repository.UserRepository;

@Service
public class UserService {

	private final UserRepository userRepository;
	private final CharacterStatsService characterStatsService;
	private final UserStreakService userStreakService;

	public UserService(
			UserRepository userRepository,
			CharacterStatsService characterStatsService,
			UserStreakService userStreakService) {
		this.userRepository = userRepository;
		this.characterStatsService = characterStatsService;
		this.userStreakService = userStreakService;
	}

	@Transactional(readOnly = true)
	public User getById(Long userId) {
		return userRepository.findById(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));
	}

	@Transactional
	public void lockForUpdate(Long userId) {
		userRepository.findByIdForUpdate(userId)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));
	}

	// The Supabase JWT subject is the auth user UUID stored in users.inner_id.
	@Transactional(readOnly = true)
	public User getByAuthSubject(String subject) {
		UUID innerId;
		try {
			innerId = UUID.fromString(subject);
		} catch (IllegalArgumentException | NullPointerException ex) {
			throw new ResourceNotFoundException("User not found");
		}
		return userRepository.findByInnerId(innerId)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));
	}

	@Transactional(readOnly = true)
	public Long getIdByAuthSubject(String subject) {
		return getByAuthSubject(subject).getId();
	}

	@Transactional(readOnly = true)
	public void ensureEmailAvailable(String email, Long userId) {
		if (userRepository.existsByEmailAndIdNot(email, userId)) {
			throw new DuplicateUserException("Email already exists");
		}
	}

	// Null fields mean leave them as they are. Username is never written.
	@Transactional
	public User updateAccount(String subject, String userIcon, String email, String playerName,
			Boolean shareTaskActivity, Boolean shareNewFriendshipActivity) {
		User user = getByAuthSubject(subject);
		if (userIcon == null && email == null && playerName == null
				&& shareTaskActivity == null && shareNewFriendshipActivity == null) {
			return user;
		}
		if (playerName != null) {
			characterStatsService.renameForUser(user.getId(), playerName);
			user.setPlayerName(playerName);
		}
		if (email != null) {
			ensureEmailAvailable(email, user.getId());
			user.setEmail(email);
		}
		if (userIcon != null) {
			user.setUserIcon(userIcon);
		}
		if (shareTaskActivity != null) {
			user.setShareTaskActivity(shareTaskActivity);
		}
		if (shareNewFriendshipActivity != null) {
			user.setShareNewFriendshipActivity(shareNewFriendshipActivity);
		}
		userStreakService.synchronizeAccountBoost(user);
		try {
			return userRepository.saveAndFlush(user);
		} catch (DataIntegrityViolationException ex) {
			throw duplicateFromIntegrity(ex);
		}
	}

	private static DuplicateUserException duplicateFromIntegrity(DataIntegrityViolationException ex) {
		String text = String.valueOf(ex.getMostSpecificCause().getMessage()).toLowerCase(Locale.ROOT);
		if (text.contains("playername")) {
			return new DuplicateUserException("Player name already exists");
		}
		if (text.contains("users_email_key") || text.contains("(email)")) {
			return new DuplicateUserException("Email already exists");
		}
		return new DuplicateUserException("Username already exists");
	}

	@Transactional(readOnly = true)
	public boolean existsByUsername(String username) {
		return userRepository.existsByUsername(username);
	}

	@Transactional(readOnly = true)
	public boolean existsByEmail(String email) {
		return userRepository.existsByEmail(email);
	}

	@Transactional(readOnly = true)
	public User getByInnerId(UUID innerId) {
		return userRepository.findByInnerId(innerId)
				.orElseThrow(() -> new ResponseStatusException(
						HttpStatus.NOT_FOUND, "User not found"));
	}

	@Transactional
	public User create(String username, String email, UUID innerId) {
		return create(username, email, innerId, null);
	}

	@Transactional
	public User create(String username, String email, UUID innerId, String userIcon) {
		User user = new User();
		user.setUsername(username);
		user.setEmail(email);
		user.setInnerId(innerId);
		if (userIcon != null) {
			user.setUserIcon(userIcon);
		}
		userStreakService.synchronizeAccountBoost(user);
		return userRepository.save(user);
	}

	@Transactional
	public User linkCharacter(User user, CharacterStats characterStats) {
		user.setPlayerName(characterStats.getPlayerName());
		user.setPlayerId(characterStats.getId());
		userStreakService.synchronizeAccountBoost(user);
		return userRepository.save(user);
	}

	@Transactional
	public void updateProfileUrl(Long userId, String profileUrl) {
		User user = userRepository.findById(userId).orElseThrow();
		user.setProfileUrl(profileUrl);
		userStreakService.synchronizeAccountBoost(user);
		userRepository.save(user);
	}
}
