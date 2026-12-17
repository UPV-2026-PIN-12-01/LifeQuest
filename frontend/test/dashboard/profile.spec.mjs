import { expect, test } from '@playwright/test'

test('dashboard refreshes cached weeks, counts every activity and recovers from errors', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('lifequest.session', JSON.stringify({ access_token: 'test' }))
  })
  let unavailable = false
  let activities = ['WORK', 'STUDY', 'SPORTS']
  await page.route('**/api/**', route => {
    const { pathname, searchParams } = new URL(route.request().url())
    if (pathname === '/api/players/me/tasks') {
      if (unavailable) return route.fulfill({ status: 503, json: { error: 'Unavailable' } })
      return route.fulfill({
        json: activities.map((activityType, id) => ({
          id, activityType, date: searchParams.get('from'), status: 'completed', priority: 'medium',
        })),
      })
    }
    if (pathname === '/api/players/me') return route.fulfill({ json: { level: 3, gold: 20 } })
    if (pathname.endsWith('/market')) return route.fulfill({ json: { inventory: [], shopItems: [] } })
    return route.fulfill({ json: [] })
  })
  await page.goto('/dashboard')
  await expect(page.getByText('0/3', { exact: true })).toBeVisible()
  await expect(page.getByRole('img', { name: /Deporte 1/ })).toBeVisible()
  unavailable = true
  await page.getByRole('button', { name: 'Semana anterior' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(page.getByText('0/0', { exact: true })).toHaveCount(0)
  unavailable = false
  activities = []
  await page.getByText('Reintentar').click()
  await expect(page.getByText('0/0', { exact: true })).toBeVisible()
  activities = ['SOCIAL']
  await page.getByRole('button', { name: 'Esta semana' }).click()
  await expect(page.getByRole('img', { name: /Social 1/ })).toBeVisible()
  await expect(page.getByText('0/1', { exact: true })).toBeVisible()
})
