import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. Ranking es local.

PASOS:
Abrir Ranking. Filtrar por "Luna". Ir a Amigos.

RESULTADO:
El podio dummy se filtra. El nombre del jugador aparece en "Tu posición". El toggle lleva a Amigos.
*/
test('ranking filters dummy board and opens friends', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  await openAs(page, session, '/ranking')
  await expect(page.getByText(playerName).first()).toBeVisible()
  await page.getByLabel('Buscar jugador').fill('Luna')
  await expect(page.locator('.xek-ranking-list')).toContainText('LunaArcana')
  await expect(page.locator('.xek-ranking-list')).not.toContainText('KaelSto')
  await page.getByRole('tab', { name: 'Amigos' }).click()
  await expect(page).toHaveURL(/\/friends/)
})
