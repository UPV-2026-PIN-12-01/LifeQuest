import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

test('battle lobby starts a server battle and returns to the enemy list', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  const apiOrigin = process.env.PLAYWRIGHT_API_URL || 'http://localhost:8080'
  const statsResponse = await page.request.get(`${apiOrigin}/api/character/stats`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
  })
  expect(statsResponse.ok()).toBe(true)
  const characterStats = await statsResponse.json()

  await openAs(page, session, '/battle')
  await expect(page.getByText(playerName).first()).toBeVisible()
  const playerLevel = Number(characterStats.level ?? 1)
  const firstMonsterLevel = Math.trunc(3 + playerLevel * 0.7)
  const monsterBooster = Math.pow(1 + firstMonsterLevel * 0.65, 1.125) - 0.25
  const firstMonster = page.locator('.xek-battle-enemy-card').first()
  await expect(firstMonster.locator('.xek-battle-enemy-level'))
    .toHaveText(`Nv. ${firstMonsterLevel}`)
  await expect(firstMonster.locator('.xek-battle-enemy-hp'))
    .toHaveText(`♥ ${Math.trunc(22 * 0.85 * monsterBooster)}`)
  const monsterStats = firstMonster.locator('.xek-battle-enemy-stats span')
  await expect(monsterStats.nth(0)).toContainText(String(Math.trunc(5 * monsterBooster)))
  await expect(monsterStats.nth(1)).toContainText(String(Math.trunc(6 * monsterBooster)))
  await expect(monsterStats.nth(2)).toContainText(String(Math.trunc(4 * monsterBooster)))
  await expect(monsterStats.nth(3)).toContainText(String(Math.trunc(5 * monsterBooster)))

  if (firstMonsterLevel > playerLevel) {
    await expect(firstMonster.locator('.xek-battle-primary-button')).toBeDisabled()
    await expect(firstMonster.locator('.xek-battle-enemy-art')).toBeDisabled()
    await expect(firstMonster.getByText(`Nivel requerido: ${firstMonsterLevel}`)).toBeVisible()
  }

  const bossLevel = Math.trunc(25 + playerLevel * 1.5)
  const bossBooster = Math.pow(1 + playerLevel * 0.125, 1.05)
  const firstBoss = page.locator('.xek-battle-enemy-card.is-boss').first()
  await expect(firstBoss.locator('.xek-battle-enemy-level')).toHaveText(`Nv. ${bossLevel}`)
  await expect(firstBoss.locator('.xek-battle-enemy-hp'))
    .toHaveText(`♥ ${Math.trunc(300 * bossBooster)}`)
  const bossStats = firstBoss.locator('.xek-battle-enemy-stats span')
  await expect(bossStats.nth(0)).toContainText(String(Math.trunc(50 * bossBooster)))
  await expect(bossStats.nth(1)).toContainText(String(Math.trunc(50 * bossBooster)))
  await expect(bossStats.nth(2)).toContainText(String(Math.trunc(70 * bossBooster)))
  await expect(bossStats.nth(3)).toContainText(String(Math.trunc(50 * bossBooster)))

  await page.locator('.xek-battle-enemy-card button.xek-battle-primary-button:not(:disabled)')
    .first().click()
  await expect(page.getByText(`Tu turno, ${playerName}`)).toBeVisible()
  await expect(page.getByLabel(/^ID de batalla \d+$/)).toBeVisible()

  const ownPassive = page.getByText(`Pasiva: ${characterStats.passive}`, { exact: true })
  await expect(ownPassive).toBeVisible()
  await ownPassive.click()
  await expect(page.getByText(characterStats.passiveDescription, { exact: true })).toBeVisible()

  const enemyPassive = page.locator('.xek-duel-passive summary').first()
  await expect(enemyPassive).toBeVisible()
  await enemyPassive.click()
  await expect(page.locator('.xek-duel-passive p').first()).toBeVisible()

  await page.getByRole('button', { name: 'Volver a la arena' }).click()
  await expect(page.getByText('Duende salvaje')).toBeVisible()
})

test('battle lobby warns when player level is close to a monster level', async ({ page }) => {
  const { session } = await signupAndLogin()
  await page.route('**/api/character/stats', async (route) => {
    const response = await route.fetch()
    const characterStats = await response.json()
    await route.fulfill({ response, json: { ...characterStats, level: 11 } })
  })

  await openAs(page, session, '/battle')
  const firstMonster = page.locator('.xek-battle-enemy-card').first()
  await expect(firstMonster.locator('.xek-battle-enemy-level')).toHaveText('Nv. 10')
  await expect(firstMonster.getByText(/podría ser insuficiente/)).toBeVisible()
})
