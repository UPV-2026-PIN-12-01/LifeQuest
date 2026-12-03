import { test, expect } from '@playwright/test'
import { createTaskApi, openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. El jugador tiene una misión de estudio esta semana.

PASOS:
Abrir Home. Leer la lista de tareas. Pulsar "Añadir tarea".

RESULTADO:
La misión creada aparece con su título. El botón abre el formulario de nueva misión.
*/
test('home lists the week task and opens the create form', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  const title = `Estudiar ${Date.now()}`
  await createTaskApi(session, title)
  await openAs(page, session, '/home')
  await expect(page.getByText(playerName)).toBeVisible()
  await expect(page.getByText(title)).toBeVisible()
  await page.getByRole('button', { name: 'Añadir tarea' }).click()
  await expect(page.getByLabel('Cerrar')).toBeVisible()
})
