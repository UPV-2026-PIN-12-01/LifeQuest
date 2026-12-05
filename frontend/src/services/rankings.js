import { requestJson } from './http.js'

// Not cached: other players' XP changes all the time. Each returns { entries, me },
// entries being { position, player, xpTotal, me, friend } and `me` the user's own row.
export function getGlobalRanking() {
  return requestJson('/api/rankings/global')
}

export function getFriendsRanking() {
  return requestJson('/api/rankings/friends')
}
