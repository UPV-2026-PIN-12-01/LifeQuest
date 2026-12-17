import { test, expect } from '@playwright/test'

const state = page => page.evaluate(() => JSON.parse(sessionStorage.getItem('lifequest.demo.v1')))

test('solo battle resumes and rewards stay in the demo tab', async ({ page }) => {
  const calls = []
  await page.route('**/api/**', route => {
    calls.push(route.request().url())
    return route.abort()
  })
  await page.goto('/demo/battle')
  await page.getByRole('button', { name: /Combatir contra Duende/ }).click({ timeout: 15000 })
  await page.getByRole('button', { name: 'Defender' }).click({ timeout: 5000 })
  await expect.poll(async () => (await state(page)).battles[0].turn).toBe(1)
  const before = await state(page)
  await page.reload()
  const attack = page.getByRole('button', { name: /Atacar/ })
  await expect(attack).toBeVisible({ timeout: 10000 })
  for (let turn = 1; turn <= 8; turn++) {
    await attack.click({ timeout: 5000 })
    await expect.poll(async () => (await state(page)).battles[0].turn).toBe(turn + 1)
    if ((await state(page)).battles[0].finished) break
  }
  await page.getByRole('button', { name: /Reclamar recompensa/ }).click({ timeout: 5000 })
  await expect.poll(async () => (await state(page)).stats.gold).toBeGreaterThan(before.stats.gold)
  expect((await state(page)).battles).toHaveLength(0)
  expect(calls).toEqual([])
})

test('AI uses anonymous demo endpoint and isolated thread history', async ({ page, context }) => {
  const requests = []
  await context.route('**/api/**', route => {
    const request = route.request()
    requests.push({ path: new URL(request.url()).pathname, auth: request.headers().authorization, body: request.postDataJSON() })
    return route.fulfill({ json: { reply: 'Consejo ' + requests.length } })
  })
  await page.goto('/demo/chat')
  const ask = async text => {
    await page.getByLabel('Pregunta a tu escudero').fill(text, { timeout: 10000 })
    await page.getByRole('button', { name: 'Enviar', exact: true }).click()
  }
  await ask('Mi semana')
  await expect(page.getByText('Consejo 1', { exact: true }).first()).toBeVisible()
  await ask('¿Y mañana?')
  await expect(page.getByText('Consejo 2', { exact: true }).first()).toBeVisible()
  expect(requests).toHaveLength(2)
  expect(requests[1].path).toBe('/api/demo/chat')
  expect(requests[1].auth).toBeUndefined()
  expect(requests[1].body.history).toEqual([{ question: 'Mi semana', answer: 'Consejo 1' }])
  const other = await context.newPage()
  await other.goto('/demo/chat')
  await expect(other.getByLabel('Pregunta a tu escudero')).toBeEnabled()
  expect((await state(other)).threads).toBeUndefined()
  await page.getByRole('button', { name: 'Reiniciar' }).click()
  await expect(page).toHaveURL(/demo\/home/)
  expect((await state(page))?.threads).toBeUndefined()
})

test('suggestions stay above the input while typing and across replies and new chats', async ({ page }) => {
  await page.route('**/api/demo/chat', route => route.fulfill({ json: { reply: 'Vamos allá' } }))
  await page.goto('/demo/chat')
  const questions = page.getByRole('group', { name: 'Preguntas sugeridas' }).getByRole('button')
  const input = page.getByRole('textbox', { name: 'Pregunta a tu escudero' })
  await input.fill('Borrador')
  await expect(questions).toHaveCount(3)
  for (let index = 0; index < 3; index++) {
    const button = questions.nth(index)
    await expect(button).toBeInViewport({ ratio: 1 })
    const bounds = await button.boundingBox()
    expect(bounds.y + bounds.height).toBeLessThan((await input.boundingBox()).y)
    const question = await button.innerText()
    await button.click()
    await expect(page.locator('.guide-bubble.user').last()).toHaveText(question)
    await expect(page.locator('.guide-bubble.assistant').nth(index)).toHaveText('Vamos allá')
    await expect(input).toHaveValue('Borrador')
  }
  await page.getByRole('button', { name: 'Nuevo chat', exact: true }).click()
  await expect(questions).toHaveCount(3)
})

test('AI cards create and discard locally and open the proposed calendar date', async ({ page }) => {
  const calls = []
  await page.goto('/demo/chat')
  const input = page.getByLabel('Pregunta a tu escudero')
  await expect(input).toBeEnabled()
  const before = await state(page)
  const date = before.tasks.at(-1).date
  const task = { kind: 'task', title: 'Leer un cuento', date, startTime: '15:00', endTime: '15:30', xp: 99999 }
  await page.route('**/api/**', route => {
    calls.push(new URL(route.request().url()).pathname)
    return route.fulfill({ json: { reply: 'Aquí tienes tres ideas', proposals: [
      task, { kind: 'challenge', title: 'Organizar sin pausa', taskId: 1, difficulty: 'EASY' },
      { ...task, title: 'Tarea descartable' },
    ] } })
  })
  await input.fill('Dame ideas')
  await page.getByRole('button', { name: 'Enviar', exact: true }).click()
  const cards = page.locator('.guide-proposal')
  await expect(cards).toHaveCount(3)
  expect((await state(page)).tasks).toEqual(before.tasks)
  await cards.last().getByText('Descartar').click()
  await expect(cards.last()).toContainText('Descartada')
  await cards.first().getByText('Crear', { exact: true }).click()
  await expect(cards.first()).toContainText('Ver misiones')
  await cards.nth(1).getByText('Crear', { exact: true }).click()
  await expect(cards.nth(1)).toContainText('Ver desafíos')
  await cards.first().getByText('Ver misiones').click()
  await expect(page.locator('.xek-home-task-main').filter({ hasText: task.title })).toBeVisible()
  await page.reload()
  const after = await state(page)
  expect(after.tasks).toHaveLength(before.tasks.length + 1)
  expect(after.tasks.at(-1).xp).toBeLessThan(99999)
  expect(after.challenges).toHaveLength(before.challenges.length + 1)
  expect(after.challenges[0].taskId).toBe(1)
  expect(calls).toEqual(['/api/demo/chat'])
  await page.getByRole('button', { name: 'Reiniciar' }).click()
  await expect.poll(async () => (await state(page))?.tasks.length).toBe(before.tasks.length)
  expect((await state(page)).challenges).toEqual(before.challenges)
})
