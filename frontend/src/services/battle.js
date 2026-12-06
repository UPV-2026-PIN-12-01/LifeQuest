import { requestJson } from './http.js'

export function getBattle(battleId) {
  return requestJson(`/api/battle/${encodeURIComponent(battleId)}`)
}

export function getActiveBattles() {
  return requestJson('/api/battle/active')
}

export function getBattleLimits() {
  return requestJson('/api/battle/limits')
}

export function createBattle(typeOrRequest, typeId) {
  const type = typeof typeOrRequest === 'object' && typeOrRequest !== null
    ? typeOrRequest.type ?? 'monster'
    : typeOrRequest ?? 'monster'
  const id = typeof typeOrRequest === 'object' && typeOrRequest !== null
    ? typeOrRequest.typeId ?? typeOrRequest.monsterId
    : typeId
  if (id === undefined || id === null) throw new Error('createBattle requiere un typeId válido')
  return requestJson(`/api/battle/create/${encodeURIComponent(type)}/${encodeURIComponent(id)}`, {
    method: 'POST',
  })
}

export function insertCommand(battleId, commandOrPayload, targetId, potionId) {
  const rawCommand =
    typeof commandOrPayload === 'object' && commandOrPayload !== null
      ? commandOrPayload.command ?? commandOrPayload.action ?? commandOrPayload.type
      : commandOrPayload

  const resolvedTargetId =
    targetId ??
    (typeof commandOrPayload === 'object' && commandOrPayload !== null
      ? commandOrPayload.targetId
      : undefined)
  const resolvedPotionId =
    potionId ??
    (typeof commandOrPayload === 'object' && commandOrPayload !== null
      ? commandOrPayload.potionId
      : undefined)

  if (
    battleId === undefined ||
    battleId === null ||
    resolvedTargetId === undefined ||
    resolvedTargetId === null ||
    resolvedTargetId === ''
  ) {
    throw new Error('insertCommand requiere battleId y targetId válidos')
  }

  const command = encodeURIComponent(String(rawCommand ?? ''))
  const target = encodeURIComponent(String(resolvedTargetId))
  const id = encodeURIComponent(String(battleId))

  return requestJson(`/api/battle/send/command/${command}/${target}/${id}`, {
    method: 'POST',
    body: resolvedPotionId == null ? undefined : { potionId: resolvedPotionId },
  })
}

export function joinBattle(battleId, memberId, side = 'A') {
  if (!['A', 'B'].includes(String(side).toUpperCase())) {
    throw new Error('joinBattle requiere un equipo A o B válido')
  }
  if (memberId == null) throw new Error('joinBattle requiere el id del miembro')
  return requestJson(`/api/battle/join/${encodeURIComponent(battleId)}/${encodeURIComponent(memberId)}/${String(side).toUpperCase()}`, {
    method: 'POST',
  })
}

export function requestBattleJoin(battleId, side = 'A') {
  if (!['A', 'B'].includes(String(side).toUpperCase())) {
    throw new Error('requestBattleJoin requiere un equipo A o B válido')
  }
  return requestJson(`/api/battle/request/${encodeURIComponent(battleId)}/${String(side).toUpperCase()}`, {
    method: 'POST',
  })
}

export function getBattleJoinRequests(battleId) {
  return requestJson(`/api/battle/requests/${encodeURIComponent(battleId)}`)
}

export function getBattleInvitations() {
  return requestJson('/api/battle/invitations')
}

export function createBattleInvitation(friendId) {
  return requestJson(`/api/battle/invitations/${encodeURIComponent(friendId)}`, { method: 'POST' })
}

export function acceptBattleInvitation(invitationId) {
  return requestJson(`/api/battle/invitations/${encodeURIComponent(invitationId)}/accept`, {
    method: 'POST',
  })
}

export function declineBattleInvitation(invitationId) {
  return requestJson(`/api/battle/invitations/${encodeURIComponent(invitationId)}`, {
    method: 'DELETE',
  })
}

export function deleteBattle(battleId) {
  return requestJson(`/api/battle/delete/${encodeURIComponent(battleId)}`, {
    method: 'DELETE',
  })
}

export function claimBattle(battleId) {
  return requestJson(`/api/battle/claim/${encodeURIComponent(battleId)}`, {
    method: 'POST',
  })
}