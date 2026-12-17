import { test, expect } from '@playwright/test'

const sizes = [[320, 568], [844, 390], [768, 1024], [1440, 900], [390, 844]]

// Sections must stay stacked even when the viewport is wide enough for a sidebar.
const stackedSections = [
  ['.xek-login-logo', '.xek-login-art > input, .xek-character-band'],
  ['.xek-home-scale', '.xek-home-live'],
  ['.panel-player', '.panel-body'],
  ['.xek-perfil.is-base .xek-class-body', '.xek-perfil-overview'],
  ['.xek-ranking-you', '.xek-ranking-search'],
  ['.pomodoro-page > form', '.pomodoro-stats'],
  ['.xek-arena-head', '.xek-arena-group'],
  ['.xek-arena-section', '.xek-arena-section + .xek-arena-section'],
  ['.xek-arena-monster', '.xek-arena-monster + .xek-arena-monster'],
  ['.xek-friends-board li', '.xek-friends-board li + li'],
  ['.social-aside', '.social-main'],
]

async function checkLayout(page, selector) {
  await expect(page.locator(selector).first()).toBeVisible()
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const bounds = await page.locator('.phone-shell').boundingBox()
    expect(bounds).toEqual({ x: 0, y: 0, width, height })
    const split = await page.evaluate(pairs => pairs.filter(([first, second]) => {
      const above = document.querySelector(first)
      const below = document.querySelector(second)
      return above && below && above.getBoundingClientRect().bottom > below.getBoundingClientRect().top + 1
    }), stackedSections)
    expect(split, page.url() + ' at ' + width).toEqual([])
    const overflow = await page.locator('.phone-app-body, .phone-app-body > *, .xek-login, .panel-body')
      .evaluateAll(nodes => nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className))
    expect(overflow, page.url() + ' at ' + width).toEqual([])
    const clipped = await page.locator('.phone-tab, .panel-player a, .xek-auth-cta, .xek-chat-send, .xek-sheet-close')
      .evaluateAll(nodes => nodes.filter(el => {
        const rect = el.getBoundingClientRect()
        const pinned = el.matches('.phone-tab, .xek-chat-send, .xek-sheet-close')
        return rect.left < -1 || rect.right > innerWidth + 1 ||
          (pinned && (rect.top < -1 || rect.bottom > innerHeight + 1))
      }).map(el => el.className))
    expect(clipped, page.url() + ' at ' + width).toEqual([])
  }
}

test('login and both signup steps stay usable on resize', async ({ page }) => {
  await page.goto('/login')
  await checkLayout(page, '.xek-login-input-email')
  await page.locator('.xek-login-switch button').click()
  await checkLayout(page, '[name=username]')
  await page.fill('[name=username]', 'explorador')
  await page.fill('[name=email]', 'player@example.com')
  await page.fill('[name=password]', 'Example123!')
  await page.locator('.xek-auth-cta').click()
  await checkLayout(page, '.xek-character-classes')
  await page.locator('.xek-character-back').click()
  await expect(page.locator('[name=username]')).toHaveValue('explorador')
})

const screens = {
  home: '.xek-home-live',
  character: '.xek-perfil-content',
  'character?sheet=overview': '.xek-perfil-overview-heading',
  'character/shop': '.xek-shop-sheet',
  'character/inventory': '.panel-inventory',
  dashboard: '.panel-dashboard',
  achievements: '.panel-logros',
  friends: '.xek-friends-tiles',
  ranking: '.xek-ranking-list',
  focus: '.pomodoro-page',
  chat: '.xek-chat-composer',
  battle: '.xek-arena-monsters',
  settings: '.settings-body',
  social: '.social-layout',
  goals: '.challenges-header',
  challenges: '.challenges-header',
}

for (const [route, selector] of Object.entries(screens)) {
  test(route + ' fits the viewport through rotation and resize', async ({ page }) => {
    await page.goto('/demo/' + route)
    await checkLayout(page, selector)
    if (route === 'home') {
      await page.setViewportSize({ width: 844, height: 390 })
      await page.locator('.xek-home-fab-btn').click()
      await page.locator('.xek-home-live .xek-home-fab-menu button').first().click()
      await checkLayout(page, '.xek-sheet-fields')
      await page.locator('.xek-sheet-close').click()
    }
    if (route === 'friends') {
      await page.getByRole('button', { name: /Solicitudes/ }).click()
      await checkLayout(page, '.xek-sheet')
      await page.locator('.xek-sheet-close').click()
      await page.getByRole('link', { name: /Luna/ }).click()
      await checkLayout(page, '.friend-profile-card')
    }
    if (route === 'battle') {
      await page.getByRole('button', { name: /Combatir contra Duende/ }).click()
      await checkLayout(page, '.xek-duel')
      await page.getByRole('button', { name: 'Defender' }).click()
    }
  })
}

test('active friend duel resizes without a live opponent', async ({ page }) => {
  const fighter = { level: 2, hp: 40, maxHp: 50, stamina: 15, maxStamina: 20, potionsLeft: 1 }
  await page.addInitScript(() => sessionStorage.setItem('lifequest.session', '{"access_token":"layout-test"}'))
  await page.route('**/api/**', route => route.fulfill({ json: [] }))
  await page.route('**/api/duels/42', route => route.fulfill({ json: {
    status: 'ACTIVE', turns: [], turn: 0, maxTurns: 10,
    serverTime: new Date().toISOString(),
    turnDeadline: new Date(Date.now() + 15000).toISOString(),
    me: { ...fighter, name: 'Luna', playerClass: 'knight' },
    rivalFighter: { ...fighter, name: 'Vega', playerClass: 'archer' },
  } }))
  await page.goto('/duels/42')
  await checkLayout(page, '.xek-duel-controls')
})
