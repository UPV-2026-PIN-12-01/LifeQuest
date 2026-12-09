package com.lifequest.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import com.lifequest.exception.InvalidRequestException;
import com.lifequest.model.entity.CharacterStats;
import com.lifequest.model.entity.PlayerInventoryItem;
import com.lifequest.model.entity.ToolIndexItem;
import com.lifequest.repository.PlayerInventoryRepository;
import com.lifequest.repository.ToolIndexRepository;

class BattleInventoryServiceTest {

	@Test
	void consumesOwnedPotionAndScalesHealingWithCharacterLevel() {
		CharacterStatsService statsService = mock(CharacterStatsService.class);
		PlayerInventoryRepository inventoryRepository = mock(PlayerInventoryRepository.class);
		ToolIndexRepository toolIndexRepository = mock(ToolIndexRepository.class);
		MarketService marketService = mock(MarketService.class);
		BattleInventoryService service = new BattleInventoryService(
				statsService, inventoryRepository, marketService, toolIndexRepository);
		CharacterStats character = new CharacterStats();
		ReflectionTestUtils.setField(character, "id", 72L);
		character.setLevel(10);
		when(statsService.getByUserId(7L)).thenReturn(character);

		PlayerInventoryItem potion = new PlayerInventoryItem();
		ReflectionTestUtils.setField(potion, "id", 501L);
		potion.setCharacterId(72L);
		potion.setCatalogId("minor-potion");
		potion.setSlot("Poción");
		potion.setQuantity(2);
		when(inventoryRepository.findByIdAndCharacterId(501L, 72L)).thenReturn(Optional.of(potion));

		ToolIndexItem catalogItem = new ToolIndexItem();
		ReflectionTestUtils.setField(catalogItem, "catalogId", "minor-potion");
		ReflectionTestUtils.setField(catalogItem, "name", "Poción menor");
		ReflectionTestUtils.setField(catalogItem, "category", "Poción");
		ReflectionTestUtils.setField(catalogItem, "heal", 30);
		ReflectionTestUtils.setField(catalogItem, "staminaRestore", 5);
		when(marketService.getBattlePotionDefinition("minor-potion")).thenReturn(catalogItem);

		var effect = service.consumePotion(7L, 501L);

		assertThat(effect.heal()).isEqualTo(60);
		assertThat(effect.staminaRestore()).isEqualTo(10);
		assertThat(effect.name()).isEqualTo("Poción menor");
		assertThat(potion.getQuantity()).isEqualTo(1);
		verify(inventoryRepository).save(potion);
	}

	@Test
	void rejectsPotionThatIsNotOwnedByTheCharacter() {
		CharacterStatsService statsService = mock(CharacterStatsService.class);
		PlayerInventoryRepository inventoryRepository = mock(PlayerInventoryRepository.class);
		ToolIndexRepository toolIndexRepository = mock(ToolIndexRepository.class);
		BattleInventoryService service = new BattleInventoryService(
				statsService, inventoryRepository, mock(MarketService.class), toolIndexRepository);
		CharacterStats character = new CharacterStats();
		ReflectionTestUtils.setField(character, "id", 72L);
		when(statsService.getByUserId(7L)).thenReturn(character);
		when(inventoryRepository.findByIdAndCharacterId(501L, 72L)).thenReturn(Optional.empty());

		assertThatThrownBy(() -> service.consumePotion(7L, 501L))
				.isInstanceOf(InvalidRequestException.class)
				.hasMessageContaining("no pertenece");
	}

	@Test
	void sumsEquippedStatsForBattleFighters() {
		CharacterStatsService statsService = mock(CharacterStatsService.class);
		PlayerInventoryRepository inventoryRepository = mock(PlayerInventoryRepository.class);
		ToolIndexRepository toolIndexRepository = mock(ToolIndexRepository.class);
		BattleInventoryService service = new BattleInventoryService(
				statsService, inventoryRepository, mock(MarketService.class), toolIndexRepository);
		CharacterStats character = new CharacterStats();
		ReflectionTestUtils.setField(character, "id", 72L);
		when(statsService.getByUserId(7L)).thenReturn(character);
		PlayerInventoryItem item = new PlayerInventoryItem();
		item.setEquipped(true);
		item.setStats(Map.of("hp", 12, "knowledge", 4));
		when(inventoryRepository.findByCharacterIdOrderById(72L)).thenReturn(java.util.List.of(item));

		assertThat(service.getEquippedBonuses(7L)).containsEntry("hp", 12).containsEntry("wisdom", 4);
	}

	@Test
	void returnsPassivesOnlyForEquippedCatalogItems() {
		CharacterStatsService statsService = mock(CharacterStatsService.class);
		PlayerInventoryRepository inventoryRepository = mock(PlayerInventoryRepository.class);
		ToolIndexRepository toolIndexRepository = mock(ToolIndexRepository.class);
		BattleInventoryService service = new BattleInventoryService(
				statsService, inventoryRepository, mock(MarketService.class), toolIndexRepository);
		CharacterStats character = new CharacterStats();
		ReflectionTestUtils.setField(character, "id", 72L);
		when(statsService.getByUserId(7L)).thenReturn(character);

		PlayerInventoryItem equipped = inventoryItem("wolf-ring", true);
		PlayerInventoryItem unequipped = inventoryItem("wolf-cloak", false);
		when(inventoryRepository.findByCharacterIdOrderById(72L)).thenReturn(List.of(equipped, unequipped));

		ToolIndexItem catalogItem = new ToolIndexItem();
		ReflectionTestUtils.setField(catalogItem, "catalogId", "wolf-ring");
		catalogItem.setPassive("Robo de vida");
		when(toolIndexRepository.findByCatalogId("wolf-ring")).thenReturn(Optional.of(catalogItem));

		assertThat(service.getEquippedPassives(7L)).containsExactly("Robo de vida");
		verify(toolIndexRepository).findByCatalogId("wolf-ring");
		verify(toolIndexRepository, org.mockito.Mockito.never()).findByCatalogId("wolf-cloak");
	}

	private static PlayerInventoryItem inventoryItem(String catalogId, boolean equipped) {
		PlayerInventoryItem item = new PlayerInventoryItem();
		item.setCatalogId(catalogId);
		item.setEquipped(equipped);
		return item;
	}
}
