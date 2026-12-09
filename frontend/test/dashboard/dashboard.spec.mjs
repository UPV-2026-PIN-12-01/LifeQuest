import { test, expect } from '@playwright/test'
import { createTaskApi, openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. Hay una misión pendiente esta semana.

PASOS:
Abrir Dashboard. Leer tareas activas. Pulsar Añadir tarea.

RESULTADO:
El recuento de activas es 1/1. El formulario de misión se abre.
*/
test('dashboard shows pending count and opens add-task', async ({ page }) => {
  const { session } = await signupAndLogin()
  await createTaskApi(session, `Dashboard ${Date.now()}`)
  await openAs(page, session, '/dashboard')
  await expect(page.getByText('Tareas activas')).toBeVisible()
  await expect(page.getByText('1/1')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Tareas completadas: Trabajo 0, Estudio 0' })).toBeVisible()
  await page.getByRole('button', { name: 'Añadir tarea' }).click()
  await expect(page.getByRole('heading', { name: 'Añadir tarea' })).toBeVisible()
})

test('dashboard navigates between weeks and returns to the current week', async ({ page }) => {
  const { session } = await signupAndLogin()
  await createTaskApi(session, `Dashboard ${Date.now()}`)
  await openAs(page, session, '/dashboard')

  const weekLabel = page.getByText(/^Semana:/)
  const currentWeek = await weekLabel.textContent()
  await page.getByRole('button', { name: 'Semana anterior' }).click()
  await expect(weekLabel).not.toHaveText(currentWeek)
  await expect(page.getByText('0/0')).toBeVisible()
  await page.getByRole('button', { name: 'Esta semana' }).click()
  await expect(weekLabel).toHaveText(currentWeek)
  await expect(page.getByText('1/1')).toBeVisible()
})

test('dashboard circle reflects the completed work and study proportions', async ({ page }) => {
  const { session } = await signupAndLogin()
  const date = new Date().toISOString().slice(0, 10)
  await page.route('**/api/players/me/tasks?*', (route) =>
    route.fulfill({
      json: [
        { id: 1, status: 'completed', priority: 'medium', activityType: 'WORK', date },
        { id: 2, status: 'completed', priority: 'medium', activityType: 'WORK', date },
        { id: 3, status: 'completed', priority: 'medium', activityType: 'STUDY', date },
      ],
    }),
  )
  await openAs(page, session, '/dashboard')

  const chart = page.getByRole('img', { name: 'Tareas completadas: Trabajo 2, Estudio 1' })
  await expect(chart).toBeVisible()
  const workArc = await chart.locator('circle[stroke="#060071"]').getAttribute('stroke-dasharray')
  const [workPercent, studyPercent] = workArc.split(' ').map(Number)
  expect(workPercent).toBeCloseTo(66.67, 1)
  expect(studyPercent).toBeCloseTo(33.33, 1)
})
