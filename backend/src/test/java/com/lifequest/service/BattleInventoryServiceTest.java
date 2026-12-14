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
import com.lifequest.model.entity.PlayerClass;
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

	@Test
	void appliesTwentyFivePercentToSameClassWeaponStatsWithoutMutatingInventory() {
		CharacterStatsService statsService = mock(CharacterStatsService.class);
		PlayerInventoryRepository inventoryRepository = mock(PlayerInventoryRepository.class);
		ToolIndexRepository toolIndexRepository = mock(ToolIndexRepository.class);
		BattleInventoryService service = new BattleInventoryService(
				statsService, inventoryRepository, mock(MarketService.class), toolIndexRepository);
		CharacterStats character = new CharacterStats();
		ReflectionTestUtils.setField(character, "id", 72L);
		character.setPlayerClass(PlayerClass.knight);
		when(statsService.getByUserId(7L)).thenReturn(character);

		PlayerInventoryItem weapon = inventoryItem("knight-sword", true);
		weapon.setStats(new java.util.HashMap<>(Map.of("strength", 8, "speed", 2)));
		when(inventoryRepository.findByCharacterIdOrderById(72L)).thenReturn(List.of(weapon));
		ToolIndexItem catalogItem = catalogItem("knight-sword", "Arma", PlayerClass.knight);
		when(toolIndexRepository.findByCatalogId("knight-sword")).thenReturn(Optional.of(catalogItem));

		assertThat(service.getEquippedBonuses(7L))
				.containsEntry("strength", 10)
				.containsEntry("speed", 3);
		assertThat(weapon.getStats()).containsEntry("strength", 8).containsEntry("speed", 2);

		assertThat(service.getEquippedBonuses(7L))
				.containsEntry("strength", 10)
				.containsEntry("speed", 3);
		assertThat(weapon.getStats()).containsEntry("strength", 8).containsEntry("speed", 2);
	}

	@Test
	void doesNotApplyWeaponBonusWhenClassDoesNotMatch() {
		CharacterStatsService statsService = mock(CharacterStatsService.class);
		PlayerInventoryRepository inventoryRepository = mock(PlayerInventoryRepository.class);
		ToolIndexRepository toolIndexRepository = mock(ToolIndexRepository.class);
		BattleInventoryService service = new BattleInventoryService(
				statsService, inventoryRepository, mock(MarketService.class), toolIndexRepository);
		CharacterStats character = new CharacterStats();
		ReflectionTestUtils.setField(character, "id", 72L);
		character.setPlayerClass(PlayerClass.archer);
		when(statsService.getByUserId(7L)).thenReturn(character);

		PlayerInventoryItem weapon = inventoryItem("knight-sword", true);
		weapon.setStats(Map.of("strength", 8));
		when(inventoryRepository.findByCharacterIdOrderById(72L)).thenReturn(List.of(weapon));
		when(toolIndexRepository.findByCatalogId("knight-sword"))
				.thenReturn(Optional.of(catalogItem("knight-sword", "Arma", PlayerClass.knight)));

		assertThat(service.getEquippedBonuses(7L)).containsEntry("strength", 8);
	}

	@Test
	void doesNotApplyWeaponBonusToSameClassItems() {
		CharacterStatsService statsService = mock(CharacterStatsService.class);
		PlayerInventoryRepository inventoryRepository = mock(PlayerInventoryRepository.class);
		ToolIndexRepository toolIndexRepository = mock(ToolIndexRepository.class);
		BattleInventoryService service = new BattleInventoryService(
				statsService, inventoryRepository, mock(MarketService.class), toolIndexRepository);
		CharacterStats character = new CharacterStats();
		ReflectionTestUtils.setField(character, "id", 72L);
		character.setPlayerClass(PlayerClass.knight);
		when(statsService.getByUserId(7L)).thenReturn(character);

		PlayerInventoryItem armor = inventoryItem("knight-armor", true);
		armor.setStats(Map.of("hp", 15));
		when(inventoryRepository.findByCharacterIdOrderById(72L)).thenReturn(List.of(armor));
		when(toolIndexRepository.findByCatalogId("knight-armor"))
				.thenReturn(Optional.of(catalogItem("knight-armor", "Armadura", PlayerClass.knight)));

		assertThat(service.getEquippedBonuses(7L)).containsEntry("hp", 19);
	}

	private static PlayerInventoryItem inventoryItem(String catalogId, boolean equipped) {
		PlayerInventoryItem item = new PlayerInventoryItem();
		item.setCatalogId(catalogId);
		item.setEquipped(equipped);
		return item;
	}

	private static ToolIndexItem catalogItem(String catalogId, String category, PlayerClass itemClass) {
		ToolIndexItem catalogItem = new ToolIndexItem();
		ReflectionTestUtils.setField(catalogItem, "catalogId", catalogId);
		ReflectionTestUtils.setField(catalogItem, "category", category);
		catalogItem.setItemClass(itemClass);
		return catalogItem;
	}
}
