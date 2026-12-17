import { toIsoDate } from '../utils/week.js'

// Only the relationships change. IDs also identify pending requests in this local roster.
const roster = [
  [2, 'Luna', 'Mago', 108, 12900, '🌙', 'Leer un capítulo'],
  [3, 'Bruno', 'Guerrero', 96, 10320, '🛡️', 'Entrenar en el parque'],
  [4, 'Vega', 'Arquero', 88, 8900, '🏹', 'Practicar inglés'],
  [5, 'Leo', 'Guerrero', 99, 11000, '🦁', 'Caminar media hora'],
  [6, 'Alba', 'Mago', 110, 13200, '🌅', 'Repasar matemáticas'],
  [7, 'Nico', 'Arquero', 74, 6400, '🌲', 'Ordenar el escritorio'],
].map(([userId, playerName, playerClass, level, xpTotal, userIcon, task]) =>
  ({ userId, playerName, playerClass, level, xpTotal, userIcon, task }))

export function demoNameTaken(name) {
  return roster.some(player => player.playerName.toLowerCase() === name.toLowerCase())
}

function completedTask(player) {
  return {
    id: player.userId, date: toIsoDate(new Date()), title: player.task,
    icon: player.userIcon, durationMinutes: 30, xp: 15, activityType: 'UNDEFINED',
  }
}

function ranking(entries) {
  entries.sort((a, b) => b.xpTotal - a.xpTotal)
  entries.forEach((entry, i) => { entry.position = i + 1 })
  const me = entries.find(entry => entry.me)
  const next = entries[me.position - 2]
  return {
    entries, me, totalPlayers: entries.length, nextPosition: next?.position,
    xpToNextPosition: next ? next.xpTotal - me.xpTotal + 1 : null,
  }
}

function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}

export function demoSocial(state, path, params, method, body) {
  const relations = state.relations ??= { 2: 'FRIEND', 3: 'FRIEND', 4: 'INCOMING', 5: 'OUTGOING' }
  const { playerName, playerClassLabel, level, xpTotal, userIcon, profileUrl } = state.stats
  const self = { userId: 1, playerName, playerClass: playerClassLabel, level, xpTotal, userIcon, profileUrl }
  const entries = [self, ...roster].map(player => ({
    player, xpTotal: player.xpTotal, me: player === self,
    relation: player === self ? 'ME' : relations[player.userId] ?? 'NONE',
  }))
  const friends = roster.filter(p => relations[p.userId] === 'FRIEND')
  const requests = type => roster.filter(p => relations[p.userId] === type)
    .map(player => ({ id: player.userId, player, incoming: type === 'INCOMING' }))

  switch (path) {
    case '/api/rankings/global': return ranking(entries)
    case '/api/rankings/friends': return ranking(entries.filter(e => e.me || e.relation === 'FRIEND'))
    case '/api/friends': return { friends, incoming: requests('INCOMING'), outgoing: requests('OUTGOING') }
    case '/api/friends/feed': return friends.map(player => ({ player, task: completedTask(player) }))
    case '/api/friends/search': {
      const query = params.get('q').trim().toLowerCase()
      return entries.filter(e => e.player.playerName.toLowerCase().includes(query))
    }
    case '/api/friends/requests': {
      const name = body.playerName.trim().toLowerCase()
      if (name === playerName.toLowerCase()) fail(400, 'No puedes añadirte a ti mismo.')
      const player = roster.find(p => p.playerName.toLowerCase() === name)
      if (!player) fail(404, 'Jugador no disponible en la demo.')
      const id = player.userId
      if (relations[id] === 'INCOMING') {
        relations[id] = 'FRIEND'
        return null
      }
      if (relations[id]) fail(409, 'Ya sois amigos o la solicitud ya está enviada.')
      relations[id] = 'OUTGOING'
      return { id, player, incoming: false }
    }
  }

  const request = path.match(/^\/api\/friends\/requests\/(\d+)(\/accept)?$/)
  if (request) {
    const [, id, accept] = request
    if (accept && method === 'POST' && relations[id] === 'INCOMING') relations[id] = 'FRIEND'
    else if (!accept && method === 'DELETE' && ['INCOMING', 'OUTGOING'].includes(relations[id])) delete relations[id]
    else fail(404, 'Solicitud no disponible.')
    return null
  }
  const player = friends.find(p => path === '/api/friends/' + p.userId)
  if (!player) fail(404, 'Amigo no disponible.')
  if (method === 'DELETE') {
    delete relations[player.userId]
    return null
  }
  return {
    player, xp: 75, xpForNextLevel: 2 * player.level + 11,
    hp: player.level * 12, strength: player.level * 7, speed: player.level * 6,
    stamina: player.level * 6, wisdom: player.level * 8,
    dayStreak: 7, taskStreak: 4, completedTasks: [completedTask(player)],
  }
}
