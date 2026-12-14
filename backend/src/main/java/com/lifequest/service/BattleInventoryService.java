package com.lifequest.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.PlayerClass;
import com.lifequest.model.entity.PlayerInventoryItem;
import com.lifequest.model.entity.ToolIndexItem;
import com.lifequest.repository.PlayerInventoryRepository;
import com.lifequest.repository.ToolIndexRepository;

@Service
public class BattleInventoryService {

	private final CharacterStatsService characterStatsService;
	private final PlayerInventoryRepository inventoryRepository;
	private final MarketService marketService;
	private final ToolIndexRepository toolIndexRepository;

	public BattleInventoryService(
			CharacterStatsService characterStatsService,
			PlayerInventoryRepository inventoryRepository,
			MarketService marketService,
			ToolIndexRepository toolIndexRepository) {
		this.characterStatsService = characterStatsService;
		this.inventoryRepository = inventoryRepository;
		this.marketService = marketService;
		this.toolIndexRepository = toolIndexRepository;
	}

	@Transactional(readOnly = true)
	public Map<String, Integer> getEquippedBonuses(Long userId) {
		CharacterStats character = characterStatsService.getByUserId(userId);
		Map<String, Integer> bonuses = new HashMap<>();
		inventoryRepository.findByCharacterIdOrderById(character.getId()).stream()
				.filter(Objects::nonNull)
				.filter(item -> Boolean.TRUE.equals(item.getEquipped()))
				.filter(item -> item.getStats() != null)
				.flatMap(item -> applyClassModifiers(item, character.getPlayerClass())
						.entrySet().stream())
				.filter(entry -> entry.getKey() != null && entry.getValue() != null)
				.forEach(entry -> bonuses.merge(normalizeStat(entry.getKey()), entry.getValue(), Integer::sum));
		return bonuses;
	}

	private Map<String, Integer> applyClassModifiers(PlayerInventoryItem item, PlayerClass playerClass) {
		Map<String, Integer> stats = new HashMap<>(item.getStats());
		if (item.getCatalogId() == null || playerClass == null || playerClass == PlayerClass.none) {
			return stats;
		}

		ToolIndexItem catalogItem = toolIndexRepository.findByCatalogId(item.getCatalogId())
				.orElse(null);
		if (catalogItem == null
				|| catalogItem.getItemClass() != playerClass) {
			return stats;
		}

		stats.replaceAll((statKey, statValue) ->
				statValue == null ? null : (int) Math.round(statValue * 1.25));
		return stats;
	}
	// Obtener pasivas de ítems equipados
	@Transactional(readOnly = true)
	public List<String> getEquippedPassives(Long userId) {
		CharacterStats character = characterStatsService.getByUserId(userId);
		if (character == null || character.getId() == null) {
			return List.of();
		}

		List<String> passives = new ArrayList<>();

		inventoryRepository.findByCharacterIdOrderById(character.getId()).stream()
				.filter(Objects::nonNull)
				.filter(item -> Boolean.TRUE.equals(item.getEquipped()))
				.map(item -> item.getCatalogId())
				.filter(Objects::nonNull)
				.distinct()
				.flatMap(catalogId -> toolIndexRepository.findByCatalogId(catalogId).stream())
				.filter(Objects::nonNull)
				.filter(entry -> entry.getCatalogId() != null && entry.getPassive() != null)
				.forEach(entry -> {
					String passive = entry.getPassive();
					if (!passive.isBlank()) {
						passives.add(passive);
					}
				});

		return passives;
	}

	@Transactional
	public PotionEffect consumePotion(Long userId, Long potionId) {
		if (potionId == null) {
			throw new InvalidRequestException("Selecciona una poción para curarte.");
		}
		CharacterStats character = characterStatsService.getByUserId(userId);
		PlayerInventoryItem potion = inventoryRepository.findByIdAndCharacterId(potionId, character.getId())
				.orElseThrow(() -> new InvalidRequestException("La poción no pertenece a tu inventario."));
		if (!"Poción".equalsIgnoreCase(potion.getSlot()) || potion.getQuantity() == null
				|| potion.getQuantity() < 1) {
			throw new InvalidRequestException("El objeto seleccionado no es una poción disponible.");
		}
		ToolIndexItem catalogItem = marketService.getBattlePotionDefinition(potion.getCatalogId());

		potion.setQuantity(potion.getQuantity() - 1);
		inventoryRepository.save(potion);
		return new PotionEffect(
				catalogItem.getHeal() == null ? 0 : (int)(catalogItem.getHeal()*(1+(character.getLevel()*1.0/10))),
				catalogItem.getStaminaRestore() == null ? 0 : (int)(catalogItem.getStaminaRestore()*(1+(character.getLevel()*1.0/10))),
				catalogItem.getName());
	}

	private String normalizeStat(String stat) {
		return "knowledge".equalsIgnoreCase(stat) ? "wisdom" : stat.toLowerCase();
	}

	public record PotionEffect(int heal, int staminaRestore, String name) {
	}
}
