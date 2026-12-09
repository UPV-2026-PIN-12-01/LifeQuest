import { test, expect } from '@playwright/test'
import {
  marketRequest,
  marketRequestRaw,
  openAs,
  seedGoldAndLevel,
  signupAndLogin,
} from '../helpers/e2eAuth.mjs'

test.use({ viewport: { width: 1280, height: 800 } })

function itemCard(page, name) {
  return page.locator('.character-item-card').filter({ hasText: name })
}

test('profile shop renders the complete backend catalog and passive details', async ({
  page,
}) => {
  const { session } = await signupAndLogin()
  const market = await marketRequest(session, '')
  await openAs(page, session, '/character/shop')

  await expect(page.locator('.character-item-card')).toHaveCount(
    market.shopItems.length,
  )

  for (const item of market.shopItems) {
    const card = itemCard(page, item.name)
    if (item.rarity) {
      await expect(card.getByText(`Tier ${item.rarity}`)).toBeVisible()
    }
    if (item.passive) {
      await expect(card.getByText(`Pasiva: ${item.passive}`)).toBeVisible()
    }
    if (item.passive_description) {
      await expect(card.getByText(item.passive_description)).toBeVisible()
    }
  }
})

/*
CONDICIONES: sesión iniciada. Personaje de nivel 3 con 300 de oro.

PASOS:
Abrir "Mi Personaje" y la pestaña "Tienda".
Filtrar por "Arma".

RESULTADO:
Cada objeto muestra icono, nombre, categoría, rareza, nivel, estadísticas y precio.
Se ve "Espada del Alba" (nivel 3, 260 de oro) con el botón "Comprar" activo.
"Arco del Rastreador" (nivel 5, 480 de oro) tiene el botón desactivado, con el motivo visible: nivel insuficiente u oro insuficiente.
Con el filtro "Arma" solo se ven armas.
*/
test('shop listing: Arma filter, Espada Comprar, Arco blocked', async ({
  page,
}) => {
  const { session, userId } = await signupAndLogin()
  await seedGoldAndLevel(userId, { gold: 300, level: 3 })
  await openAs(page, session, '/character/shop')
  await page.getByRole('button', { name: 'Arma', exact: true }).click()

  const sword = itemCard(page, 'Espada del Alba')
  await expect(sword).toBeVisible()
  await expect(sword.getByText('Arma')).toBeVisible()
  await expect(sword.getByText('Rare')).toBeVisible()
  await expect(sword.getByText('Nv. 3')).toBeVisible()
  await expect(sword.getByText('260')).toBeVisible()
  await expect(sword.getByRole('button', { name: 'Comprar' })).toBeEnabled()

  const bow = itemCard(page, 'Arco del Rastreador')
  await expect(bow).toBeVisible()
  await expect(bow.getByRole('button', { name: 'Nivel insuficiente' })).toBeDisabled()

  await expect(page.getByText('Coraza del Guardián')).toHaveCount(0)
})

/*
CONDICIONES: sesión iniciada. Personaje de nivel 3 con 300 de oro.

PASOS:
Pulsar "Comprar" en "Espada del Alba".
Recargar la página.

RESULTADO:
El oro pasa de 300 a 40, en pantalla y en la BD.
La espada aparece en el inventario, sin equipar.
Tras recargar, el oro sigue en 40 y la espada sigue en el inventario.
*/
test('buy Espada del Alba then reload keeps gold 40 and the sword', async ({
  page,
}) => {
  const { session, userId } = await signupAndLogin()
  await seedGoldAndLevel(userId, { gold: 300, level: 3 })
  await openAs(page, session, '/character/shop')
  await itemCard(page, 'Espada del Alba').getByRole('button', { name: 'Comprar' }).click()
  await expect(page.getByText('40 oro')).toBeVisible()

  await page.goto('/character/inventory', { waitUntil: 'networkidle' })
  await expect(itemCard(page, 'Espada del Alba')).toBeVisible()
  await expect(
    itemCard(page, 'Espada del Alba').getByRole('button', { name: 'Equipar' }),
  ).toBeVisible()

  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.getByText('40 oro')).toBeVisible()
  await expect(itemCard(page, 'Espada del Alba')).toBeVisible()

  const market = await marketRequest(session, '')
  await expect(page.locator('.character-item-card')).toHaveCount(
    market.inventory.length,
  )
  expect(market.gold).toBe(40)
  const ownedSword = market.inventory.find((item) => item.name === 'Espada del Alba')
  expect(ownedSword && !ownedSword.equipped).toBe(true)
  await expect(itemCard(page, 'Espada del Alba').getByText(`Tier ${ownedSword.rarity}`)).toBeVisible()
})

/*
CONDICIONES: personaje de nivel 3 con 100 de oro.

PASOS:
Llamar directamente al endpoint de compra para "Espada del Alba" (260 de oro).
Llamar al endpoint para un objeto de nivel 5 teniendo oro suficiente.

RESULTADO:
En ambos casos el servidor rechaza la compra con un mensaje claro: "Oro insuficiente" o "Nivel insuficiente".
El oro y el inventario no cambian.
*/
test('buy endpoint rejects sword for gold and bow for level', async () => {
  const { session, userId } = await signupAndLogin()
  await seedGoldAndLevel(userId, { gold: 100, level: 3 })

  const poor = await marketRequestRaw(session, '/purchases', {
    method: 'POST',
    body: { catalogId: 'sword' },
  })
  expect(poor.ok).toBe(false)
  expect(JSON.stringify(poor.payload)).toContain('Oro insuficiente')
  let market = await marketRequest(session, '')
  expect(market.gold).toBe(100)
  expect(market.inventory).toHaveLength(0)

  await seedGoldAndLevel(userId, { gold: 500, level: 3 })
  const lowLevel = await marketRequestRaw(session, '/purchases', {
    method: 'POST',
    body: { catalogId: 'bow' },
  })
  expect(lowLevel.ok).toBe(false)
  expect(JSON.stringify(lowLevel.payload)).toContain('Nivel insuficiente')
  market = await marketRequest(session, '')
  expect(market.gold).toBe(500)
  expect(market.inventory).toHaveLength(0)
})

/*
CONDICIONES: el usuario tiene "Coraza del Guardián" (comprada por 340) sin equipar, y 50 de oro.

PASOS:
Pulsar "Vender" y confirmar.

RESULTADO:
El oro pasa a 288: 50 más 238, que es el 70 % de 340.
La coraza desaparece del inventario, en pantalla y en la BD.
*/
test('sell unequipped Coraza adds 238 gold and leaves the inventory', async ({
  page,
}) => {
  const { session, userId } = await signupAndLogin()
  await seedGoldAndLevel(userId, { gold: 340, level: 4 })
  await marketRequest(session, '/purchases', {
    method: 'POST',
    body: { catalogId: 'armor' },
  })
  await seedGoldAndLevel(userId, { gold: 50, level: 4 })

  await openAs(page, session, '/character/inventory')
  const card = itemCard(page, 'Coraza del Guardián')
  await card.getByRole('button', { name: 'Vender' }).click()
  await page.getByRole('button', { name: 'Confirmar venta' }).click()

  await expect(page.getByText('288 oro')).toBeVisible()
  await expect(itemCard(page, 'Coraza del Guardián')).toHaveCount(0)

  const market = await marketRequest(session, '')
  expect(market.gold).toBe(288)
  expect(market.inventory.some((item) => item.name === 'Coraza del Guardián')).toBe(false)
})

/*
CONDICIONES: el usuario tiene "Coraza del Guardián" equipada.

PASOS:
Intentar venderla, desde la app o llamando al endpoint.

RESULTADO:
La venta se rechaza con el mensaje "Desequipa el objeto antes de venderlo".
El oro, el inventario y las estadísticas no cambian.
*/
test('sell equipped Coraza is blocked on screen and on the endpoint', async ({
  page,
}) => {
  const { session, userId } = await signupAndLogin()
  await seedGoldAndLevel(userId, { gold: 400, level: 4 })
  await marketRequest(session, '/purchases', {
    method: 'POST',
    body: { catalogId: 'armor' },
  })
  const afterBuy = await marketRequest(session, '')
  const armor = afterBuy.inventory.find((item) => item.name === 'Coraza del Guardián')
  const goldBefore = afterBuy.gold
  await marketRequest(session, `/inventory/${armor.id}/equipment`, {
    method: 'PUT',
    body: { equipped: true },
  })

  await openAs(page, session, '/character/inventory')
  const card = itemCard(page, 'Coraza del Guardián')
  await expect(card.getByRole('button', { name: 'Vender' })).toBeDisabled()
  await expect(card.getByText('Desequipa el objeto antes de venderlo.')).toBeVisible()

  const rejected = await marketRequestRaw(session, `/inventory/${armor.id}/sales`, {
    method: 'POST',
  })
  expect(rejected.ok).toBe(false)
  expect(JSON.stringify(rejected.payload)).toContain('Desequipa el objeto antes de venderlo')

  const market = await marketRequest(session, '')
  expect(market.gold).toBe(goldBefore)
  expect(market.inventory.some((item) => item.name === 'Coraza del Guardián' && item.equipped)).toBe(
    true,
  )
})
