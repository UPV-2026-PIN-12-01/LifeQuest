import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

test('starts a configured Pomodoro timer in Concentration', async ({ page }) => {
  const { session } = await signupAndLogin()
  await page.clock.install()
  await page.route('**/api/character/pomodoro-xp', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: '5',
  }))
  await openAs(page, session, '/focus')
  await expect(page.getByRole('heading', { name: 'Temporizador Pomodoro' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Progreso del intervalo: 100 %' })).toBeVisible()
  await page.getByRole('button', { name: '50/10' }).click()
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
    'M 110.000 196.000 A 86 86 0 0 0 110 24',
  )
  await page.clock.fastForward(60_000)
  await expect(page.getByRole('heading', { name: 'Descanso' })).toBeVisible()
  await expect(page.getByText('1 intervalo completado · 5 XP al terminar')).toBeVisible()
  await page.getByRole('button', { name: 'Terminar y añadir XP' }).click()
  await expect(page.getByText('Sesión terminada. Has ganado 5 XP.')).toBeVisible()
})
