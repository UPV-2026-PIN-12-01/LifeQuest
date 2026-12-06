import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. Concentración es local, sin backend.

PASOS:
Abrir Focus. Pulsar Start.

RESULTADO:
El temporizador está en la vista Concentración y Start no navega fuera.
*/
test('start focus keeps concentracion timer on screen', async ({ page }) => {
  const { session } = await signupAndLogin()
  await openAs(page, session, '/focus')
  await expect(page.locator('.xek-focus')).toBeVisible()
  await expect(page.getByText('11:35')).toBeVisible()
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.locator('.xek-focus')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start' })).toBeVisible()
})
