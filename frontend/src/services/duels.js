import { requestJson } from './http.js'

// Not cached: duels change from the other player's side and with time (15 s turns).
export function getDuels() {
  return requestJson('/api/duels')
}

export function challengeFriend(opponentUserId) {
  return requestJson('/api/duels', { method: 'POST', body: { opponentUserId } })
}

export function getDuel(duelId) {
  return requestJson(`/api/duels/${encodeURIComponent(duelId)}`)
}

export function acceptDuel(duelId) {
  return requestJson(`/api/duels/${encodeURIComponent(duelId)}/accept`, { method: 'POST' })
}

// Declines a challenge you received or cancels one you sent.
export function deleteDuel(duelId) {
  return requestJson(`/api/duels/${encodeURIComponent(duelId)}`, { method: 'DELETE' })
}

// action: 'ATTACK' | 'DEFEND' | 'HEAL'
export function sendDuelAction(duelId, action) {
  return requestJson(`/api/duels/${encodeURIComponent(duelId)}/action`, { method: 'POST', body: { action } })
}
