import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

test('week view maps task names into their weekday columns', async ({ page }) => {
  const { session } = await signupAndLogin()
  const today = new Date()
  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')
  const title = 'Week view task name only'

  await page.route('**/api/players/me/tasks**', (route) => {
    if (route.request().method() !== 'GET') return route.continue()
    return route.fulfill({
      json: [{
        id: 501,
        title,
        description: 'This detail should not appear in the week table.',
        date,
        startTime: '10:00',
        endTime: '11:00',
        priority: 'medium',
        activityType: 'STUDY',
        status: 'pending',
      }],
    })
  })

  await openAs(page, session, '/home')
  await page.getByRole('button', { name: 'Semana', exact: true }).click()

  const calendar = page.getByRole('table', { name: 'Tareas de la semana' })
  await expect(calendar).toBeVisible()
  await expect(calendar.locator('thead th')).toHaveCount(7)
  const mondayFirstIndex = (today.getDay() + 6) % 7
  const taskBlock = calendar.locator('tbody td').nth(mondayFirstIndex).locator('li')
  await expect(taskBlock).toHaveText([title])
  await expect(taskBlock).toHaveCSS('text-align', 'center')
  await expect(taskBlock).toHaveCSS('border-top-style', 'solid')
  await expect(calendar).not.toContainText('This detail should not appear')
})

test('day view reports the remaining tasks scheduled for today', async ({ page }) => {
  const { session } = await signupAndLogin()
  const today = new Date()
  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  await page.route('**/api/players/me/tasks**', (route) => {
    if (route.request().method() !== 'GET') return route.continue()
    return route.fulfill({
      json: [
        { id: 601, title: 'Tarea pendiente', date, status: 'pending' },
        { id: 602, title: 'Tarea completada', date, status: 'completed' },
        { id: 603, title: 'Tarea no realizada', date, status: 'not_completed' },
      ],
    })
  })

  await openAs(page, session, '/home')
  await page.getByRole('button', { name: 'Día', exact: true }).click()

  await expect(page.locator('.xek-home-day-summary')).toHaveText('Te queda 1 tarea por hacer hoy.')
})

test('day view reports when no tasks remain scheduled', async ({ page }) => {
  const { session } = await signupAndLogin()
  await page.route('**/api/players/me/tasks**', (route) => {
    if (route.request().method() !== 'GET') return route.continue()
    return route.fulfill({ json: [] })
  })

  await openAs(page, session, '/home')
  await page.getByRole('button', { name: 'Día', exact: true }).click()

  await expect(page.locator('.xek-home-day-summary'))
    .toHaveText('No te quedan tareas programadas.')
})
