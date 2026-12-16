import { getCachedDataValue, setCachedDataValue } from './dataCache.js'
import { requestJson } from './http.js'

// Always asked again (requests and friends change from the other player's side too), but the
// last answer is kept so the Amigos screen can show it at once while the fresh one loads.
export async function getFriends() {
  const data = await requestJson('/api/friends')
  setCachedDataValue('/api/friends', data)
  return data
}

export function cachedFriends() {
  return getCachedDataValue('/api/friends') ?? null
}

export function sendFriendRequest(playerName) {
  return requestJson('/api/friends/requests', { method: 'POST', body: { playerName } })
}

export function acceptFriendRequest(requestId) {
  return requestJson(`/api/friends/requests/${requestId}/accept`, { method: 'POST' })
}

// Rejects an incoming request or cancels one you sent.
export function deleteFriendRequest(requestId) {
  return requestJson(`/api/friends/requests/${requestId}`, { method: 'DELETE' })
}

export function getFriendProfile(friendUserId) {
  return requestJson(`/api/friends/${friendUserId}`)
}

export function removeFriend(friendUserId) {
  return requestJson(`/api/friends/${friendUserId}`, { method: 'DELETE' })
}

export function getFriendFeed() {
  return requestJson('/api/friends/feed')
}

// Players whose name contains the text (2+ characters), each with { player, relation }.
export function searchPlayers(text) {
  return requestJson(`/api/friends/search?q=${encodeURIComponent(text)}`)
}
