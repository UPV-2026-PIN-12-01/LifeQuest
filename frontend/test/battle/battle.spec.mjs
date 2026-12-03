import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. Combate aún no tiene API.

PASOS:
Abrir Combate. Pulsar Combate en un jefe. En la pelea, pulsar Atrás.

RESULTADO:
Se ve el lobby con el nombre del jugador. La pelea muestra "Tu turno". Atrás vuelve al lobby.
*/
test('battle lobby opens a fight and returns', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  await openAs(page, session, '/battle')
  await expect(page.getByText(playerName).first()).toBeVisible()
  await page.getByRole('button', { name: 'Combate' }).first().click()
  await expect(page.getByText(`Tu turno, ${playerName}`)).toBeVisible()
  await page.getByRole('button', { name: 'Atrás' }).click()
  await expect(page.getByText('Bichillo')).toBeVisible()
})
