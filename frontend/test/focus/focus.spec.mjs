import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'
import { startOfWeek, toIsoDate } from '../../src/utils/week.js'

test('runs a configured Pomodoro interval and awards XP when finished', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  await page.clock.install()
  const today = new Date()
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
  const weekStart = startOfWeek(today)
  const beforeWeek = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() - 1)
  const beforeMonth = new Date(today.getFullYear(), today.getMonth(), 0)
  const statsKey = `lifequest.pomodoro-stats.v1:${encodeURIComponent(playerName)}`
  const seededStats = {
    [toIsoDate(today)]: { focusedMs: 120_000, restingMs: 180_000 },
    [toIsoDate(yesterday)]: { focusedMs: 60_000, restingMs: 60_000 },
    [toIsoDate(beforeWeek)]: { focusedMs: 600_000, restingMs: 600_000 },
    [toIsoDate(beforeMonth)]: { focusedMs: 6_000_000, restingMs: 6_000_000 },
  }
  await page.addInitScript(({ key, stats }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(stats))
  }, { key: statsKey, stats: seededStats })
  await page.route('**/api/character/pomodoro-xp', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: '5',
  }))
  await page.route('**/api/character/pomodoro-stats**', (route) => (
    route.request().method() === 'GET'
      ? route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
      : route.fulfill({ status: 204 })
  ))
  await openAs(page, session, '/focus')
  await expect(page.getByRole('heading', { name: 'Temporizador Pomodoro' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Progreso del intervalo: 100 %' })).toBeVisible()

  await page.getByRole('button', { name: '90/15 Súper enfoque' }).click()
  await expect(page.getByText('90:00')).toBeVisible()
  await page.getByRole('button', { name: '25/5', exact: true }).click()
  await expect(page.getByText('25:00')).toBeVisible()
  await page.getByRole('button', { name: '90/15 Súper enfoque' }).click()
  await page.getByRole('button', { name: 'Configurar duración personalizada' }).click()
  await expect(page.getByLabel('Estudio (minutos)')).toHaveValue('90')
  await expect(page.getByLabel('Descanso (minutos)')).toHaveValue('15')
  await page.getByLabel('Estudio (minutos)').fill('1')
  await page.getByLabel('Descanso (minutos)').fill('1')
  await page.getByRole('button', { name: 'Empezar' }).click()

  await expect(page.getByRole('heading', { name: 'Estudio' })).toBeVisible()
  await expect(page.getByText('01:00')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Progreso del intervalo: 100 %' })).toBeVisible()
  await page.clock.fastForward(30_000)
  await expect(page.getByText('00:30')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Progreso del intervalo: 50 %' })).toBeVisible()
  await expect(page.locator('.pomodoro-ring-progress')).toHaveAttribute(
    'd',
    'M 110 24 A 86 86 0 0 0 110.000 196.000',
  )

  await page.getByRole('button', { name: 'Pausar temporizador' }).click()
  await page.clock.fastForward(30_000)
  await expect(page.getByText('00:30')).toBeVisible()
  await page.getByRole('button', { name: 'Reanudar' }).click()
  await page.clock.fastForward(30_000)
  await expect(page.getByRole('heading', { name: 'Descanso' })).toBeVisible()
  await expect(page.getByText('1 intervalo completado · 5 XP al terminar')).toBeVisible()
  await page.clock.fastForward(60_000)
  await expect(page.locator('.pomodoro-stats-value').nth(0).locator('strong')).toHaveText('3')
  await expect(page.locator('.pomodoro-stats-value').nth(1).locator('strong')).toHaveText('4')
  await page.getByRole('button', { name: 'Semana' }).click()
  const daysSinceMonday = (today.getDay() + 6) % 7
  await expect(page.locator('.pomodoro-stats-value').nth(0).locator('strong'))
    .toHaveText(daysSinceMonday > 0 ? '4' : '3')
  await page.getByRole('button', { name: 'Mes' }).click()
  const firstOfMonth = toIsoDate(new Date(today.getFullYear(), today.getMonth(), 1))
  const monthSeededMs = Object.entries(seededStats)
    .filter(([date]) => date >= firstOfMonth && date <= toIsoDate(today))
    .reduce((sum, [, totals]) => sum + totals.focusedMs, 0)
  const monthFocused = Math.floor((monthSeededMs + 60_000) / 60_000)
  await expect(page.locator('.pomodoro-stats-value').nth(0).locator('strong')).toHaveText(String(monthFocused))
  await page.getByRole('button', { name: 'Terminar y añadir XP' }).click()
  await expect(page.getByText('Sesión terminada. Has ganado 5 XP.')).toBeVisible()
  await page.getByRole('button', { name: '90/15 Súper enfoque' }).click()
  await expect(page.getByText('90:00')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Mes' }).click()
  await expect(page.locator('.pomodoro-stats-value').nth(0).locator('strong')).toHaveText(String(monthFocused))
})

test('opens Pomodoro from an in-progress task and shows its title', async ({ page }) => {
  const { session } = await signupAndLogin()
  const today = new Date()
  const taskTitle = 'Tarea vinculada al Pomodoro'
  let taskMutations = 0
  await page.route('**/api/character/pomodoro-stats**', (route) => (
    route.request().method() === 'GET'
      ? route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
      : route.fulfill({ status: 204 })
  ))
  await page.route('**/api/players/me/tasks**', async (route) => {
    if (route.request().method() !== 'GET') {
      taskMutations += 1
      await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([{
        id: 'pomodoro-task',
        title: taskTitle,
        description: '',
        icon: '📚',
        color: 'blue',
        date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
        startTime: '10:00',
        endTime: '11:00',
        priority: 'medium',
        activityType: 'STUDY',
        status: 'in_progress',
        xp: 10,
        gold: 0,
      }]),
    })
  })

  await openAs(page, session, '/home')
  await page.getByRole('button', { name: 'Modo Pomodoro' }).click()
  await expect(page).toHaveURL(/\/focus$/)
  await expect(page.getByText(`Tarea: ${taskTitle}`)).toBeVisible()
  expect(taskMutations).toBe(0)
})

test('merges and uploads device statistics', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  const todayKey = toIsoDate(new Date())
  const statsKey = `lifequest.pomodoro-stats.v1:${encodeURIComponent(playerName)}`
  await page.addInitScript(({ key, date }) => {
    localStorage.setItem(key, JSON.stringify({
      [date]: { focusedMs: 60_000, restingMs: 0 },
    }))
  }, { key: statsKey, date: todayKey })

  let uploadedSnapshot
  await page.route('**/api/character/pomodoro-stats**', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{ localDate: todayKey, focusedMs: 120_000, restingMs: 60_000 }]),
      })
      return
    }

    uploadedSnapshot = route.request().postDataJSON()
    await route.fulfill({ status: 204 })
  })

  await openAs(page, session, '/focus')
  await expect(page.locator('.pomodoro-stats-value').nth(0).locator('strong')).toHaveText('3')
  await expect(page.locator('.pomodoro-stats-value').nth(1).locator('strong')).toHaveText('1')
  await expect.poll(() => uploadedSnapshot?.entries?.[0]?.focusedMs).toBe(60_000)
  expect(uploadedSnapshot.deviceId).toMatch(/^[0-9a-f-]{36}$/i)
})
