const statKeys = {
  Vida: 'hp', Fuerza: 'strength', Estamina: 'stamina', Conocimiento: 'knowledge', Velocidad: 'speed',
}

function equippedStats(inventory) {
  const totals = {}
  for (const item of inventory.filter(item => item.equipped)) {
    for (const label of item.stats) {
      const [name, value] = label.split(' +')
      const key = statKeys[name]
      if (key) totals[key] = (totals[key] ?? 0) + Number(value)
    }
  }
  return totals
}

export function updateMarket(state, path, body) {
  const { market, stats } = state
  const { inventory, shopItems } = market
  function spend(amount) {
    if (stats.gold < amount) throw new Error('No tienes suficiente oro.')
    stats.gold -= amount
  }

  if (path === '/market') return market
  if (path === '/market/purchases') {
    const item = shopItems.find(entry => entry.catalogId === body.catalogId)
    spend(item.buyPrice)
    const stack = item.category === 'Poción' && inventory.find(entry => entry.catalogId === item.catalogId)
    if (stack) stack.quantity++
    else inventory.push({ ...item, id: String(state.nextId++), quantity: 1 })
  } else {
    const [, , , id, action] = path.split('/')
    const item = inventory.find(entry => entry.id === id)
    if (!item) throw new Error('Objeto no disponible.')
    if (action === 'equipment') {
      if (body.equipped) {
        for (const other of inventory) {
          if (other.category === item.category) other.equipped = false
        }
      }
      item.equipped = body.equipped
    } else if (action === 'sales') {
      if (item.equipped) throw new Error('Desequipa el objeto antes de venderlo.')
      stats.gold += Math.floor(item.buyPrice * 0.7)
      if (--item.quantity === 0) inventory.splice(inventory.indexOf(item), 1)
    } else if (action === 'upgrades') {
      if (!item.nextLevelStats || item.upgradeCost == null) throw new Error('Mejora no disponible en la demo.')
      spend(item.upgradeCost)
      item.level++
      item.stats = item.nextLevelStats
      item.nextLevelStats = null
      item.upgradeCost = null
    }
  }
  market.objectStats = equippedStats(inventory)
  market.gold = stats.gold
  return market
}
