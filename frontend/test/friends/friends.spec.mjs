import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: dos jugadores nuevos. A busca a B por nombre.

PASOS:
Abrir Amigos. Buscar el nombre de B. Enviar solicitud.

RESULTADO:
La búsqueda muestra a B. Tras enviar, la lista deja de mostrar el resultado de búsqueda.
*/
test('search another player and send a friend request', async ({ page }) => {
  const a = await signupAndLogin()
  const b = await signupAndLogin()
  await openAs(page, a.session, '/friends')
  await page.getByLabel('Buscar jugador').fill(b.playerName)
  await page.getByRole('button', { name: 'Buscar' }).click()
  await expect(page.getByText(b.playerName)).toBeVisible()
  await page.getByRole('button', { name: 'Añadir' }).click()
  await expect(page.getByRole('button', { name: 'Añadir' })).toHaveCount(0)
})
