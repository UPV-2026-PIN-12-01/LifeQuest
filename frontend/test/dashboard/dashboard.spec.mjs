import { test, expect } from '@playwright/test'
import { createTaskApi, openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. Hay una misión pendiente esta semana.

PASOS:
Abrir Dashboard. Leer tareas activas. Pulsar Añadir tarea.

RESULTADO:
El recuento de activas es 1/1. El formulario de misión se abre.
*/
test('dashboard shows pending count and opens add-task', async ({ page }) => {
  const { session } = await signupAndLogin()
  await createTaskApi(session, `Dashboard ${Date.now()}`)
  await openAs(page, session, '/dashboard')
  await expect(page.getByText('Tareas activas')).toBeVisible()
  await expect(page.getByText('1/1')).toBeVisible()
  await page.getByRole('button', { name: 'Añadir tarea' }).click()
  await expect(page.getByLabel('Cerrar')).toBeVisible()
})
