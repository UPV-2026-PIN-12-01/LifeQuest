import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada.

PASOS:
Abrir Perfil. Ir a Inventario y a Tienda.

RESULTADO:
El nombre del personaje aparece en Perfil. Inventario y Tienda cargan el tablero de mercado.
*/
test('perfil shows the player and opens inventory and shop', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  await openAs(page, session, '/character')
  await expect(page.getByText(playerName).first()).toBeVisible()
  const sections = page.getByRole('navigation', { name: 'Secciones del perfil' })
  await expect(sections.locator('.xek-perfil-sections-art img')).toHaveCount(3)
  await sections.getByRole('button', { name: 'Dashboard' }).click()
  await expect(page).toHaveURL(/sheet=dashboard/)
  await page.goto('/character')
  const profileSections = page.getByRole('navigation', { name: 'Secciones del perfil' })
  await profileSections.getByRole('button', { name: 'Logros' }).click()
  await expect(page).toHaveURL(/sheet=logros/)
  await page.goto('/character')
  await page.getByRole('navigation', { name: 'Secciones del perfil' })
    .getByRole('button', { name: 'Inventario' })
    .click()
  await expect(page.getByText('Inventario').first()).toBeVisible()
  await page.goto('/character/shop', { waitUntil: 'networkidle' })
  await expect(page.getByRole('button', { name: 'Arma', exact: true })).toBeVisible()
})

test('profile page shows class passive and all backend stats below the portrait', async ({
  page,
}) => {
  const { session, playerName } = await signupAndLogin()
  const apiOrigin = process.env.PLAYWRIGHT_API_URL || 'http://localhost:8080'
  const response = await page.request.get(`${apiOrigin}/api/character/stats`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
  })
  expect(response.ok()).toBe(true)
  const characterStats = await response.json()

  await openAs(page, session, '/character')
  const overview = page.getByRole('region', { name: 'Estadísticas del personaje' })
  await expect(overview.getByText(playerName)).toBeVisible()
  await expect(overview.getByText(characterStats.playerClassLabel, { exact: false })).toBeVisible()
  await expect(overview.getByText(characterStats.passive, { exact: true })).toBeVisible()
  await expect(overview.getByText(characterStats.passiveDescription, { exact: true })).toBeVisible()

  for (const statName of ['Vida', 'Fuerza', 'Conocimiento', 'Velocidad', 'Estamina']) {
    await expect(overview.getByText(statName, { exact: true })).toBeVisible()
  }
})

test('achievement details stay above the phone tab bar', async ({ page }) => {
  const { session } = await signupAndLogin()
  await page.setViewportSize({ width: 390, height: 667 })
  await page.route('**/api/players/me/achievements**', (route) =>
    route.fulfill({
      json: [{
        id: 101,
        name: 'Logro de prueba',
        description: 'Descripción del logro. '.repeat(30),
        progress: 1,
        target: 1,
        unit: 'tareas',
        xpReward: 20,
        goldReward: 5,
        unlocked: true,
        rewardClaimed: false,
      }],
    }),
  )

  await openAs(page, session, '/character?sheet=logros')
  await page.getByRole('button', { name: 'Logro de prueba, desbloqueado' }).click()

  const detail = page.locator('.xek-logros-modal')
  const tabBar = page.getByRole('navigation', { name: 'Navegación principal' })
  await expect(detail).toBeVisible()
  await detail.evaluate((node) => {
    node.scrollTop = node.scrollHeight
  })
  await expect(detail.getByRole('button', { name: 'Reclamar' })).toBeVisible()

  const detailBox = await detail.boundingBox()
  const tabBarBox = await tabBar.boundingBox()
  expect(detailBox).not.toBeNull()
  expect(tabBarBox).not.toBeNull()
  expect(detailBox.y + detailBox.height).toBeLessThan(tabBarBox.y)
  const claimButtonBox = await detail.getByRole('button', { name: 'Reclamar' }).boundingBox()
  expect(claimButtonBox).not.toBeNull()
  expect(claimButtonBox.y + claimButtonBox.height).toBeLessThan(tabBarBox.y)
})

test('character subpages do not chain scrolling to the phone shell', async ({ page }) => {
  const { session } = await signupAndLogin()
  await openAs(page, session, '/character')

  for (const path of [
    '/character',
    '/character?sheet=dashboard',
    '/character?sheet=inventory',
    '/character?sheet=logros',
  ]) {
    await page.goto(path, { waitUntil: 'networkidle' })
    const body = page.locator('.phone-app-body')
    const profile = page.locator('.xek-perfil')
    await expect(profile).toBeVisible()
    await expect(body).toHaveCSS('overflow-y', 'hidden')
    await expect(profile).toHaveCSS('overscroll-behavior-y', 'none')
  }
})

test('settings page contains vertical scrolling within its content', async ({ page }) => {
  const { session } = await signupAndLogin()
  await page.setViewportSize({ width: 390, height: 667 })
  await openAs(page, session, '/settings')

  const body = page.locator('.phone-app-body')
  const settings = page.locator('.settings-page')
  await expect(page.getByRole('heading', { name: 'Ajustes' })).toBeVisible()
  await expect(body).toHaveCSS('overflow-y', 'hidden')
  await expect(settings).toHaveCSS('overflow-y', 'auto')

  const scrollState = await page.evaluate(() => {
    const bodyElement = document.querySelector('.phone-app-body')
    const settingsElement = document.querySelector('.settings-page')
    settingsElement.scrollTop = settingsElement.scrollHeight
    bodyElement.scrollTop = bodyElement.scrollHeight
    return {
      bodyScrollTop: bodyElement.scrollTop,
      bodyScrollHeight: bodyElement.scrollHeight,
      bodyClientHeight: bodyElement.clientHeight,
      settingsScrollTop: settingsElement.scrollTop,
      settingsScrollHeight: settingsElement.scrollHeight,
      settingsClientHeight: settingsElement.clientHeight,
    }
  })

  expect(scrollState.bodyScrollTop).toBe(0)
  expect(scrollState.bodyScrollHeight).toBeLessThanOrEqual(scrollState.bodyClientHeight + 1)
  expect(scrollState.settingsScrollTop).toBeGreaterThan(0)
  expect(scrollState.settingsScrollTop).toBe(
    scrollState.settingsScrollHeight - scrollState.settingsClientHeight,
  )
})

test('profile and overview scroll ends at the last content above the tab bar', async ({ page }) => {
  const { session } = await signupAndLogin()
  await page.setViewportSize({ width: 390, height: 667 })
  await openAs(page, session, '/character')

  for (const path of [
    '/character',
    '/character?sheet=overview',
  ]) {
    await page.goto(path, { waitUntil: 'networkidle' })
    const profile = page.locator('.xek-perfil')
    const content = page.locator('.xek-perfil-content')
    const tabBar = page.getByRole('navigation', { name: 'Navegación principal' })
    await expect(content).toBeVisible()
    await profile.evaluate((node) => {
      node.scrollTop = node.scrollHeight
    })
    const contentBox = await content.boundingBox()
    const tabBarBox = await tabBar.boundingBox()
    expect(contentBox).not.toBeNull()
    expect(tabBarBox).not.toBeNull()
    const gap = tabBarBox.y - (contentBox.y + contentBox.height)
    expect(gap).toBeGreaterThanOrEqual(0)
    expect(gap).toBeLessThan(40)
  }
})
