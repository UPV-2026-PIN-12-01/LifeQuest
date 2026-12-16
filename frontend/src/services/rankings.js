import { getCachedDataValue, setCachedDataValue } from './dataCache.js'
import { getFriends } from './friends.js'
import { requestJson } from './http.js'

// Each returns { entries, me, totalPlayers, nextPosition, xpToNextPosition }, entries being
// { position, player, xpTotal, me, relation }. Other players' XP changes all the time, so pages
// show the last copy at once (cachedXxx) and always ask the server again for a fresh one.
const GLOBAL_URL = '/api/rankings/global'
const FRIENDS_URL = '/api/rankings/friends'

async function fetchAndKeep(url) {
  const data = await requestJson(url)
  setCachedDataValue(url, data)
  return data
}

export function getGlobalRanking() {
  return fetchAndKeep(GLOBAL_URL)
}

export function getFriendsRanking() {
  return fetchAndKeep(FRIENDS_URL)
}

export function cachedGlobalRanking() {
  return getCachedDataValue(GLOBAL_URL) ?? null
}

export function cachedFriendsRanking() {
  return getCachedDataValue(FRIENDS_URL) ?? null
}

// Warm both rankings and the friends list before the user opens Ranking or Amigos.
export function prefetchSocial() {
  getGlobalRanking().catch(() => {})
  getFriendsRanking().catch(() => {})
  getFriends().catch(() => {})
}
