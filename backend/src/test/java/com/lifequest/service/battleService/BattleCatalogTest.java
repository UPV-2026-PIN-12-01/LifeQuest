package com.lifequest.service.battleService;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

import com.lifequest.model.entity.battleSystem.Boss;
import com.lifequest.model.entity.battleSystem.BossPassives;
import com.lifequest.model.entity.battleSystem.PartyMember;
import com.lifequest.model.entity.battleSystem.Player;
import com.lifequest.model.entity.battleSystem.PlayerPassives;

class BattleCatalogTest {

	private final MonsterCatalog monsterCatalog = new MonsterCatalog();
	private final BossCatalog bossCatalog = new BossCatalog();

	@Test
	void scalesMonsterStatsAndLevelFromCatalogBaseValues() {
		var vampire = monsterCatalog.getMonsterStatsById(4L, 1);

		assertThat(vampire.getName()).isEqualTo("Vampiro");
		assertThat(vampire.getHp()).isEqualTo(387L);
		assertThat(vampire.getStrength()).isEqualTo(131);
		assertThat(monsterCatalog.getMonsterLevelById(4L, 1)).isEqualTo(9);
	}

	@Test
	void scalesBossStatsAndUsesBossLevelCatalogForItsDisplayedLevel() {
		Boss trollKing = bossCatalog.getBossStatsById(2L, 4);

		assertThat(trollKing.getName()).isEqualTo("Rey Troll");
		assertThat(trollKing.getHp()).isEqualTo(630L);
		assertThat(bossCatalog.getBossLevelById(2L, 4)).isEqualTo(37);
		assertThat(trollKing.getBossPassive()).isEqualTo(BossPassives.TROLL_HELP);
	}

	@Test
	void exposesPassiveDescriptionsRatherThanRepeatingTheirLabels() {
		Player player = new Player(1L, "Arquero", 100L, 10, 10, 10, 10, PlayerPassives.QUICK_SHOT);
		PartyMember playerMember = new PartyMember(player);
		playerMember.setFighterType("Player");

		PartyMember bossMember = new PartyMember(
				new Boss(2L, "Jefe", 100L, 10, 10, 10, 10, 100, BossPassives.ROCK_SKIN));
		bossMember.setFighterType("Boss");

		assertThat(playerMember.getPassiveDescription()).contains("velocidad");
		assertThat(bossMember.getPassiveDescription()).contains("reducción de daño");
	}
}
