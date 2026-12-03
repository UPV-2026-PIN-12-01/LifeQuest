import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. Concentración es local, sin backend.

PASOS:
Abrir Focus. Pulsar Start.

RESULTADO:
Entra en modo Concentrado. Se ve el temporizador y se puede volver atrás.
*/
test('start focus opens concentrado and back returns to setup', async ({ page }) => {
  const { session } = await signupAndLogin()
  await openAs(page, session, '/focus')
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.locator('.xek-focus-run')).toBeVisible()
  await page.getByRole('button', { name: 'Atrás' }).click()
  await expect(page.locator('.xek-focus')).toBeVisible()
})
