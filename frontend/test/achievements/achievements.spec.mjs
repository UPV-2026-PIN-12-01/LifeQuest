import { test, expect } from '@playwright/test'
import { openAs, signupAndLogin } from '../helpers/e2eAuth.mjs'

test('achievements distinguish locked, claimable and claimed rewards', async ({ page }) => {
  const { session } = await signupAndLogin()
  let achievements = [
    {
      id: 101,
      name: 'Racha constante',
      description: 'Completa varias tareas.',
      progress: 5,
      target: 5,
      unit: 'tareas',
      xpReward: 75,
      goldReward: 20,
      unlocked: true,
      rewardClaimed: false,
    },
    {
      id: 102,
      name: 'Meta futura',
      description: 'Completa más tareas.',
      progress: 2,
      target: 10,
      unit: 'tareas',
      xpReward: 100,
      goldReward: 30,
      unlocked: false,
      rewardClaimed: false,
    },
    {
      id: 103,
      name: 'Primer paso',
      description: 'Ya recibiste esta recompensa.',
      progress: 1,
      target: 1,
      unit: 'tareas',
      xpReward: 25,
      goldReward: 5,
      unlocked: true,
      rewardClaimed: true,
    },
  ]

  await page.route('**/api/players/me/achievements**', async (route) => {
    const request = route.request()
    if (request.method() === 'POST') {
      const pathParts = new URL(request.url()).pathname.split('/')
      const achievementId = Number(pathParts[pathParts.length - 2])
      const claimed = achievements.find((item) => item.id === achievementId)
      achievements = achievements.map((item) =>
        item.id === achievementId ? { ...item, rewardClaimed: true } : item,
      )
      await route.fulfill({ json: { ...claimed, rewardClaimed: true } })
      return
    }
    await route.fulfill({ json: achievements })
  })

  await openAs(page, session, '/achievements')
  const claimable = page.locator('.achievement-card').filter({ hasText: 'Racha constante' })
  const locked = page.locator('.achievement-card').filter({ hasText: 'Meta futura' })
  const claimed = page.locator('.achievement-card').filter({ hasText: 'Primer paso' })

  await expect(page.getByRole('heading', { name: 'Logros', level: 1 })).toBeVisible()
  await expect(claimable.getByRole('img', { name: 'Recompensa reclamable' })).toBeVisible()
  await expect(claimable.locator('.achievement-trophy-icon')).toBeVisible()
  await expect(claimable.locator('.achievement-claim-icon')).toBeVisible()
  await expect(claimable.getByRole('button', { name: 'Reclamar logro' })).toBeVisible()
  await expect(locked.getByRole('img', { name: 'Bloqueado' })).toBeVisible()
  await expect(locked.locator('.achievement-lock-icon')).toBeVisible()
  await expect(locked.getByRole('button', { name: 'Reclamar logro' })).toHaveCount(0)
  await expect(claimed.getByText('Recompensa reclamada')).toBeVisible()
  await expect(claimed.getByRole('img', { name: 'Desbloqueado' })).toBeVisible()
  await expect(claimed.locator('.achievement-trophy-icon')).toBeVisible()
  await expect(claimed.locator('.achievement-claim-icon')).toHaveCount(0)
  await expect(claimed.getByRole('button', { name: 'Reclamar logro' })).toHaveCount(0)

  await claimable.getByRole('button', { name: 'Reclamar logro' }).click()
  const rewardToast = page.getByRole('status').filter({ hasText: '¡Recompensa reclamada!' })
  await expect(rewardToast).toBeVisible()
  await expect(rewardToast.getByText('+75 XP · +20 oro')).toBeVisible()
  await expect(claimable.getByText('Recompensa reclamada')).toBeVisible()
  await expect(claimable.getByRole('img', { name: 'Desbloqueado' })).toBeVisible()
  await expect(claimable.locator('.achievement-claim-icon')).toHaveCount(0)
  await expect(claimable.getByRole('button', { name: 'Reclamar logro' })).toHaveCount(0)
})
