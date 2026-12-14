import { test, expect } from '@playwright/test'
import { createTaskApi, openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

test('local testing mode can complete a pending task immediately', async ({ page }) => {
  const { session } = await signupAndLogin()
  const title = `Task testing local ${Date.now()}`
  const task = await createTaskApi(session, title)
  let instantCompletionCalled = false

  await page.route('**/api/players/me/tasks/testing-mode', (route) =>
    route.fulfill({ json: { enabled: true } }),
  )
  await page.route(`**/api/players/me/tasks/${task.id}/complete-instant`, async (route) => {
    instantCompletionCalled = true
    await route.fulfill({ json: { ...task, status: 'completed', verification: 'none' } })
  })

  await openAs(page, session, '/home')
  const taskCard = page.locator('.xek-home-task-card').filter({ hasText: title })
  const instantButton = taskCard.getByRole('button', { name: 'Terminar ya (solo pruebas locales)' })
  await expect(instantButton).toBeVisible()

  const completionResponse = page.waitForResponse((response) =>
    response.url().includes(`/tasks/${task.id}/complete-instant`),
  )
  await instantButton.click()
  expect((await completionResponse).ok()).toBe(true)
  expect(instantCompletionCalled).toBe(true)
})

test('non-local testing-mode response does not expose instant completion', async ({ page }) => {
  const { session } = await signupAndLogin()
  const title = `Task testing normal ${Date.now()}`
  await createTaskApi(session, title)

  await page.route('**/api/players/me/tasks/testing-mode', (route) =>
    route.fulfill({ status: 404, json: { message: 'Not Found' } }),
  )

  await openAs(page, session, '/home')
  const taskCard = page.locator('.xek-home-task-card').filter({ hasText: title })
  await expect(taskCard).toBeVisible()
  await expect(taskCard.getByRole('button', { name: 'Terminar ya (solo pruebas locales)' })).toHaveCount(0)
  await expect(page.locator('.xek-live-error')).toHaveCount(0)
})
