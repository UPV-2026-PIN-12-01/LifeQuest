import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: sesión iniciada. El chat llama al backend.

PASOS:
Abrir Chat IA. Escribir una pregunta corta y enviarla.

RESULTADO:
Se ve el saludo y el compositor. El mensaje del usuario aparece en el hilo.
*/
test('chat shows greeting and sends a user message', async ({ page }) => {
  const { session } = await signupAndLogin()
  await openAs(page, session, '/chat')
  await expect(page.getByLabel('Pregunta a tu escudero')).toBeVisible()
  await page.getByLabel('Pregunta a tu escudero').fill('¿Qué tengo hoy?')
  await page.getByRole('button', { name: 'Enviar' }).click()
  await expect(page.getByText('¿Qué tengo hoy?')).toBeVisible()
})
