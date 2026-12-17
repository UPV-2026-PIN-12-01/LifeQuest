import { ENEMIES, getEnemyStatsAtLevel } from '../data.jsx'

function member(stats, memberId, fighterType) {
  return {
    memberId, fighterType, name: stats.playerName ?? stats.name, level: stats.level,
    playerClass: stats.playerClass, passive: stats.passive, passiveDescription: stats.passiveDescription,
    actualHp: stats.hp, maxHp: stats.hp, actualStamina: stats.stamina, maxStamina: stats.stamina,
    strength: stats.strength, wisdom: stats.wisdom, speed: stats.speed,
    attackStaminaCost: Math.min(stats.stamina, Math.max(1, Math.floor(stats.strength * 0.2))),
    alive: true, commandSubmitted: false,
  }
}

function create(state, kind, id) {
  const enemy = ENEMIES.find(item => item.kind === kind && String(item.id) === id)
  if (!enemy) throw new Error('Rival no disponible.')
  const player = { ...state.stats }
  for (const [stat, bonus] of Object.entries(state.market.objectStats)) {
    player[stat === 'knowledge' ? 'wisdom' : stat] += bonus
  }
  const foe = getEnemyStatsAtLevel(enemy, player.level)
  const boss = kind === 'boss'
  const battle = {
    battleId: state.nextId++, creatorId: 1, turn: 0, finished: false, status: 'OK', trace: [],
    partyA: [member(player, 1, 'Player')], partyB: [member(foe, -1 - enemy.id, boss ? 'Boss' : 'Monster')],
    xpReward: Math.ceil(foe.level * (boss ? 1 : 0.25)), goldReward: Math.ceil(foe.level * (boss ? 0.5 : 0.1)),
  }
  state.battles.push(battle)
  return battle
}

function attack(actor, target, defending, trace) {
  actor.actualStamina -= actor.attackStaminaCost
  if (Math.random() > Math.max(0.5, actor.speed / Math.max(1, target.speed))) {
    trace.push(actor.name + ' falla el ataque.')
    return
  }
  const critical = Math.random() < 0.1 * (actor.wisdom / Math.max(1, target.wisdom)) ** 1.5
  const damage = Math.max(1, Math.floor((actor.strength * 0.5 - target.maxStamina * 0.15)
    * (defending ? 0.5 : 1) * (critical ? 2 : 1)))
  target.actualHp = Math.max(0, target.actualHp - damage)
  target.alive = target.actualHp > 0
  trace.push(actor.name + (critical ? ' asesta un golpe crítico de ' : ' causa ') + damage + ' de daño.')
}

function playTurn(state, battle, command, potionId) {
  const player = battle.partyA[0]
  const enemy = battle.partyB[0]
  if (battle.finished) return battle
  const trace = []
  const defending = command === 'DEFEND'
  if (command === 'HEAL') {
    const potion = state.market.inventory.find(item => item.category === 'Poción' && Number(item.id) === potionId)
    if (!potion?.quantity) throw new Error('No quedan pociones.')
    if (--potion.quantity === 0) state.market.inventory.splice(state.market.inventory.indexOf(potion), 1)
    player.actualHp = Math.min(player.maxHp, player.actualHp + Math.floor((potion.heal ?? 0) * (1 + player.level / 10)))
    player.actualStamina = Math.min(player.maxStamina, player.actualStamina + (potion.staminaRestore ?? 0))
    trace.push('Usas ' + potion.name + '.')
  } else if (defending) {
    player.actualHp += Math.floor((player.maxHp - player.actualHp) * 0.1)
    trace.push('Te defiendes y recuperas vida.')
  } else if (command === 'PASS') {
    trace.push('Descansas y recuperas estamina.')
  } else if (command !== 'ATTACK' || player.actualStamina < player.attackStaminaCost) {
    throw new Error('Pasa el turno para recuperar estamina.')
  }
  const strike = () => attack(player, enemy, false, trace)
  if (command === 'ATTACK' && player.speed >= enemy.speed) strike()
  if (enemy.alive) {
    if (enemy.actualStamina >= enemy.attackStaminaCost) attack(enemy, player, defending, trace)
    else trace.push(enemy.name + ' descansa.')
  }
  if (player.alive && command === 'ATTACK' && player.speed < enemy.speed) strike()
  for (const fighter of [player, enemy]) {
    fighter.actualStamina = Math.min(fighter.maxStamina, fighter.actualStamina + Math.ceil(fighter.maxStamina * 0.15))
  }
  battle.turn++
  battle.trace = trace
  if (!enemy.alive || !player.alive) {
    battle.finished = true
    battle.status = 'FINISHED'
    battle.winnerParty = player.alive ? 'PARTY_A' : 'PARTY_B'
    if (!player.alive) state.battles = state.battles.filter(item => item !== battle)
  }
  return battle
}

export function demoBattle(state, path, body, reward) {
  state.battles ??= []
  const parts = path.split('/')
  const action = parts[3]
  if (action === 'active') return state.battles
  if (action === 'limits') return { local: true, message: 'Sin límite en la demo' }
  if (action === 'requests' || action === 'invitations') return []
  if (action === 'create') return create(state, parts[4], parts[5])
  const battle = state.battles.find(item => item.battleId === Number(parts.at(-1)))
  if (!battle) throw Object.assign(new Error('Combate no encontrado.'), { status: 404 })
  if (action === 'send') return playTurn(state, battle, parts[5], body?.potionId)
  if (action === 'claim' || action === 'delete') {
    if (action === 'claim' && battle.winnerParty !== 'PARTY_A') throw new Error('Combate sin terminar.')
    state.battles = state.battles.filter(item => item !== battle)
    if (action === 'delete') return null
    reward(state, battle.xpReward, battle.goldReward)
    return { status: 'OK', xp: battle.xpReward, gold: battle.goldReward }
  }
  return battle
}
