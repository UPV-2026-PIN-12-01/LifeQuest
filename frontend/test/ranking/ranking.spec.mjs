import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. El ranking viene de /api/rankings/global.

PASOS:
Abrir Ranking. Filtrar por un nombre que no existe. Ir a Amigos.

RESULTADO:
El nombre del jugador aparece en "Tu posición". El filtro vacía la lista. El toggle lleva a Amigos.
*/
test('ranking shows my position, filters the board and opens friends', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  await openAs(page, session, '/ranking')
  await expect(page.locator('.xek-ranking-you')).toContainText(playerName)
  await expect(page.locator('.xek-ranking-found')).toContainText('encontrado')
  await page.getByLabel('Buscar jugador').fill('nadie-se-llama-asi-123')
  await expect(page.locator('.xek-ranking-list li')).toHaveCount(0)
  await page.getByRole('tab', { name: 'Amigos' }).click()
  await expect(page).toHaveURL(/\/friends/)
})
