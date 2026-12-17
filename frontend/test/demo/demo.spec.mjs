import { test, expect } from '@playwright/test'

test('QR demo isolates visitors, preserves sign-in and never calls the server API', async ({ context, page }) => {
  const calls = []
  await context.route('**/api/**', route => {
    calls.push(route.request().url())
    return route.abort()
  })
  const other = await context.newPage()
  const errors = []
  for (const tab of [page, other]) {
    tab.on('pageerror', error => errors.push(error.message))
    await tab.addInitScript(() => sessionStorage.setItem('lifequest.session', '{"access_token":"original"}'))
    await tab.goto('/demo')
    await expect(tab.getByText('Feria de proyectos', { exact: true }).first()).toBeVisible({ timeout: 20000 })
  }
  const state = tab => tab.evaluate(() => JSON.parse(sessionStorage.getItem('lifequest.demo.v1')))
  const initial = await state(other)
  await page.getByRole('button', { name: 'Completar ahora' }).first().click()
  await expect.poll(async () => (await state(page)).stats.gold).toBeGreaterThan(initial.stats.gold)
  await page.reload()
  await expect(page.getByText('Feria de proyectos', { exact: true }).first()).toBeVisible()
  expect((await state(page)).tasks.filter(t => t.status === 'completed')).toHaveLength(1)
  const before = (await state(page)).stats.gold
  await page.goto('/demo/character/shop')
  await page.getByRole('button', { name: 'Comprar', exact: true }).first().click({ timeout: 8000 })
  await expect.poll(async () => (await state(page)).stats.gold).toBeLessThan(before)
  expect((await state(page)).market.inventory.length).toBe(initial.market.inventory.length + 1)
  expect(await state(other)).toEqual(initial)
  await page.goto('/demo/character')
  await expect(page.getByText('Guerrero de la rutina').first()).toBeVisible()
  await page.goto('/demo/friends')
  await expect(page.getByText('Disponible con una cuenta')).toBeVisible()
  await page.getByRole('button', { name: 'Reiniciar' }).click()
  await expect(page.getByText('Feria de proyectos', { exact: true }).first()).toBeVisible()
  expect(await state(page)).toEqual(initial)
  expect(await page.evaluate(() => sessionStorage.getItem('lifequest.session'))).toBe('{"access_token":"original"}')
  expect(errors).toEqual([])
  expect(calls).toEqual([])
})
