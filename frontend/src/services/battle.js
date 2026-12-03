import { getJson, requestJson } from './http.js'

export function getBattle(battleId) {
  return getJson(`/api/battle/${battleId}`)
}

export function createBattle(monsterIdOrRequest) {
  const monsterId =
    typeof monsterIdOrRequest === 'object' && monsterIdOrRequest !== null
      ? monsterIdOrRequest.typeId ?? monsterIdOrRequest.monsterId
      : monsterIdOrRequest

  return requestJson(`/api/battle/create/monster/${encodeURIComponent(monsterId)}`, {
    method: 'POST',
  })
}

export function insertCommand(battleId, commandOrPayload) {
  const rawCommand =
    typeof commandOrPayload === 'object' && commandOrPayload !== null
      ? commandOrPayload.command ?? commandOrPayload.action ?? commandOrPayload.type
      : commandOrPayload

  const command = encodeURIComponent(String(rawCommand ?? ''))
  const id = encodeURIComponent(String(battleId))

  return requestJson(`/api/battle/send/command/${command}/${id}`, {
    method: 'POST',
  })
}

export function joinBattle(battleId, payload = {}) {
  return requestJson(`/api/battle/${battleId}/join`, {
    method: 'POST',
    body: payload,
  })
}

export function claimBattle(battleId) {
  return requestJson(`/api/battle/claim/${encodeURIComponent(battleId)}`, {
    method: 'POST',
  })
}