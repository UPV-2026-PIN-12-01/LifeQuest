import { test, expect } from '@playwright/test'
import { openAs } from '../helpers/e2eAuth.mjs'

test('dismiss notifications and keep the inbox cleared after reload', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ json: [] }))
  await page.route('**/api/players/me', (route) => route.fulfill({
    json: { userId: 'demo-player', username: 'Aventurero', level: 1 },
  }))
  await openAs(page, { access_token: 'demo' }, '/home')

  const inbox = page.getByRole('button', { name: 'Notificaciones', exact: true })
  const sheet = page.getByRole('dialog', { name: 'Notificaciones' })
  await expect(inbox).toHaveText('3')
  await inbox.click()
  await sheet.getByRole('button', { name: 'Descartar Tareas pendientes' }).click()
  await expect(inbox).toHaveText('3')
  await sheet.getByRole('button', { name: 'Descartar Mira te ha retado' }).click()
  await expect(inbox).toHaveText('2')
  await expect(sheet.getByRole('listitem')).toHaveCount(3)

  await sheet.getByRole('button', { name: 'Borrar todas' }).click()
  await expect(sheet.getByRole('status')).toHaveText('No tienes notificaciones.')
  await page.reload()
  await expect(inbox).toHaveText('')
  await inbox.click()
  await expect(sheet.getByRole('status')).toBeVisible()
  await expect(sheet.getByRole('listitem')).toHaveCount(0)
})
