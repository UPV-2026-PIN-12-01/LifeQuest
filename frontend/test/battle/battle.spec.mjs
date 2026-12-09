import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

test('battle lobby starts a server battle and returns to the enemy list', async ({ page }) => {
  const { session, playerName } = await signupAndLogin()
  await openAs(page, session, '/battle')
  await expect(page.getByText(playerName).first()).toBeVisible()
  await page.getByRole('button', { name: 'Combatir' }).first().click()
  await expect(page.getByText(`Tu turno, ${playerName}`)).toBeVisible()
  await page.getByRole('button', { name: 'Volver a la arena' }).click()
  await expect(page.getByText('Duende salvaje')).toBeVisible()
})
