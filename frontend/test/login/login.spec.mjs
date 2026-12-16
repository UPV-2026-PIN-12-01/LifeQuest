import { test, expect } from '@playwright/test'
import { signupAndLogin } from '../helpers/e2eAuth.mjs'

/*
CONDICIONES: hay una cuenta creada.

PASOS:
Abrir /login. Escribir email y contraseña. Enviar.

RESULTADO:
Entra en Home.
*/
test('login with a real account reaches home', async ({ page }) => {
  const { email, password } = await signupAndLogin()
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page).toHaveURL(/\/home/)
})
