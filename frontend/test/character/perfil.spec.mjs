import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada.

PASOS:
Abrir Perfil. Ir a Inventario y a Tienda.

RESULTADO:
El nombre del personaje aparece en Perfil. Inventario y Tienda cargan el tablero de mercado.
*/
test('perfil shows the player and opens inventory and shop', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  await openAs(page, session, '/character')
  await expect(page.getByText(playerName).first()).toBeVisible()
  await page.getByRole('link', { name: 'Inventario' }).click()
  await expect(page.getByText('Inventario').first()).toBeVisible()
  await page.goto('/character/shop', { waitUntil: 'networkidle' })
  await expect(page.getByRole('button', { name: 'Arma', exact: true })).toBeVisible()
})
