import { useEffect, useMemo, useRef, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { ENEMIES, getEnemyStatsAtLevel } from '../data'
import warriorImg from '../assets/warrior1.png'
import archerImg from '../assets/archer1.png'
import magicianImg from '../assets/magician1.png'
import { getJson } from '../services/http'
import { clearCachedData, invalidateCachedData } from '../services/dataCache.js'
import {
  claimBattle,
  createBattle,
  deleteBattle,
  getBattleJoinRequests,
  getActiveBattles,
  getBattle,
  getBattleLimits,
  insertCommand,
  joinBattle,
  requestBattleJoin,
} from '../services/battle.js'
import '../styles/achievements.css'

const ACTIVE_BATTLE_KEY = 'lifequest.active-battle'
const PENDING_REWARD_KEY = 'lifequest.pending-battle-reward'

function sessionKey(baseKey, userId) {
  return userId == null ? null : `${baseKey}:${userId}`
}

const PLAYER_IMAGES = {
  knight: warriorImg,
  archer: archerImg,
  magician: magicianImg,
}

function readSessionValue(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

function writeSessionValue(key, value) {
  try {
    if (value == null) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The battle can continue in memory when browser storage is unavailable.
  }
}

function enemyFor(kind, id) {
  return ENEMIES.find((enemy) => enemy.kind === kind && String(enemy.id) === String(id))
}

function getPotionHealing(potion, level) {
  const baseHeal = Number(potion.heal ?? 0)
  return Math.trunc(baseHeal * (1 + (Number(level) || 1) / 10))
}

function ProgressBar({ value = 0, max = 0, type, attackCost = 0 }) {
  const percentage = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0
  const costPercentage = type === 'stamina' && max > 0
    ? Math.min(percentage, (Math.min(value, attackCost) / max) * 100)
    : 0
  const costStart = percentage - costPercentage
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span>{type === 'hp' ? 'Vida' : 'Estamina'}</span>
        <span>{Math.max(0, value)} / {max}</span>
      </div>
      <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full transition-all duration-500"
          style={{ width: `${percentage}%`, background: type === 'hp' ? '#ef4444' : '#10b981' }} />
        {costPercentage > 0 && (
          <div className="absolute inset-y-0 transition-all duration-500"
            style={{ left: `${costStart}%`, width: `${costPercentage}%`, background: '#a7f3d0' }} />
        )}
      </div>
    </div>
  )
}

function FighterCard({ member, active, icon, selectable = false, selected = false, onSelect }) {
  const playerImage = PLAYER_IMAGES[String(member.playerClass ?? '').toLowerCase()]
  function handleKeyDown(event) {
    if (selectable && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      onSelect?.()
    }
  }
  return (
    <div
      role={selectable ? 'button' : undefined}
      tabIndex={selectable ? 0 : undefined}
      aria-pressed={selectable ? selected : undefined}
      onClick={selectable ? onSelect : undefined}
      onKeyDown={handleKeyDown}
      className={`rounded-2xl bg-white p-3 transition sm:p-5 ${active ? 'ring-4 ring-indigo-400' : ''} ${selected ? 'ring-4 ring-amber-400' : ''} ${selectable ? 'cursor-pointer hover:ring-2 hover:ring-amber-300' : ''} ${Number(member.actualHp) > 0 ? '' : 'opacity-60'}`}
    >
      <div className="mb-4 flex flex-col items-center gap-3 sm:flex-row">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-indigo-950 text-4xl">
          {member.fighterType === 'Player'
            ? <img src={playerImage ?? warriorImg} alt={member.name} className="h-full w-full object-contain" />
            : icon}
        </div>
        <div className="text-center sm:text-left">
          <div className="text-slate-800">
            <span className="font-bold">{member.name}</span>{" "}
            <span className="font-normal bg-white text-slate-500 text-sm">Nivel: {member.level ?? 1}</span>
            <p className="font-normal bg-white text-sm text-slate-500"
              title={member.passiveDescription || 'Este combatiente no tiene una habilidad pasiva.'}>
              Habilidad: {member.passive || 'Sin habilidad'}
            </p>
          </div>
          <p className="text-xs text-slate-400">{member.fighterType || 'Combatiente'}</p>
          {selected && <p className="text-xs font-semibold text-amber-700">Objetivo seleccionado</p>}
        </div>
      </div>
      <div className="space-y-2">
        <ProgressBar value={member.actualHp} max={member.maxHp} type="hp" />
        <ProgressBar value={member.actualStamina} max={member.maxStamina} type="stamina"
          attackCost={member.attackStaminaCost} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-slate-50 p-2"><span className="text-slate-400">Fuerza</span><p className="font-bold">{member.strength}</p></div>
        <div className="rounded-lg bg-slate-50 p-2"><span className="text-slate-400">Velocidad</span><p className="font-bold">{member.speed}</p></div>
        <div className="rounded-lg bg-slate-50 p-2"><span className="text-slate-400">Sabiduría</span><p className="font-bold">{member.wisdom}</p></div>
      </div>
    </div>
  )
}

export default function Battle() {
  const outletContext = useOutletContext() ?? {}
  const { player, refreshPlayer, notifyReward } = outletContext
  const [searchParams, setSearchParams] = useSearchParams()
  const routeBattleId = searchParams.get('battleId')
  const [selected, setSelected] = useState(ENEMIES[0])
  const [battle, setBattle] = useState(null)
  const [selectedTargetId, setSelectedTargetId] = useState(null)
  const [enemySelection, setEnemySelection] = useState(null)
  const [stats, setStats] = useState(null)
  const [inventory, setInventory] = useState([])
  const [battleTrace, setBattleTrace] = useState([])
  const traceRef = useRef([])
  const [showPotions, setShowPotions] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [claimNotice, setClaimNotice] = useState('')
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [joinId, setJoinId] = useState('')
  const [joinSide, setJoinSide] = useState('A')
  const [activeBattles, setActiveBattles] = useState([])
  const [battleLimits, setBattleLimits] = useState(null)
  const [joinRequests, setJoinRequests] = useState([])
  const [joinSides, setJoinSides] = useState({})
  const [joinRequestNotice, setJoinRequestNotice] = useState('')
  const [autoAttackSeconds, setAutoAttackSeconds] = useState(null)
  const [firstTurnSeconds, setFirstTurnSeconds] = useState(null)
  const commandInFlightRef = useRef(false)
  const autoAttackKeyRef = useRef(null)
  const commandHandlerRef = useRef(null)

  const potions = useMemo(
    () => inventory.filter((item) => item.category?.toLowerCase() === 'poción' && item.quantity > 0),
    [inventory],
  )
  const currentUserId = stats?.userId
  const activeBattleKey = sessionKey(ACTIVE_BATTLE_KEY, currentUserId)
  const pendingRewardKey = sessionKey(PENDING_REWARD_KEY, currentUserId)
  const playerName = stats?.playerName ?? player?.username ?? 'Jugador'
  const allMembers = [...(battle?.partyA ?? []), ...(battle?.partyB ?? [])]
  const ownMember = currentUserId == null
    ? null
    : allMembers.find((member) => String(member.memberId) === String(currentUserId))
  const ownPartyKey = ownMember && battle?.partyA?.some(
    (member) => String(member.memberId) === String(ownMember.memberId),
  ) ? 'partyA' : ownMember ? 'partyB' : null
  const opponentParty = ownPartyKey
    ? battle?.[ownPartyKey === 'partyA' ? 'partyB' : 'partyA'] ?? []
    : []
  const aliveOpponents = opponentParty.filter((member) => Number(member.actualHp) > 0)
  const target = aliveOpponents.find(
    (member) => String(member.memberId) === String(selectedTargetId),
  ) ?? aliveOpponents[0] ?? null
  const targetId = target?.memberId
  const isWon = Boolean(ownPartyKey && battle?.winnerParty === (ownPartyKey === 'partyA' ? 'PARTY_A' : 'PARTY_B'))
  const isFinished = Boolean(battle?.finished)
  const canAct = Boolean(battle && ownMember?.alive && !ownMember.commandSubmitted && !isFinished)
  const isFriendBattle = allMembers.length > 1 && allMembers.every((member) => member.fighterType === 'Player')
  const autoAttackActionKey = isFriendBattle && canAct && targetId != null
    ? `${battle.battleId}:${battle.turn}:${currentUserId}`
    : null
  const enemyMeta = enemySelection ?? selected

  useEffect(() => {
    let cancelled = false
    async function loadPlayerData() {
      try {
        const [character, market] = await Promise.all([
          getJson('/api/character/stats'),
          getJson('/api/players/me/market'),
        ])
        if (cancelled) return
        setStats(character)
        setInventory(market?.inventory ?? [])
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || 'No se pudieron cargar los datos del personaje.')
      }
    }
    loadPlayerData()
    return () => { cancelled = true }
  }, [refreshVersion])

  useEffect(() => {
    if (currentUserId == null) return undefined
    let cancelled = false
    async function loadBattleOverview(includeLimits = false) {
      try {
        const [battles, limits] = await Promise.all([
          getActiveBattles(),
          includeLimits ? getBattleLimits() : Promise.resolve(null),
        ])
        if (cancelled) return
        setActiveBattles(Array.isArray(battles) ? battles : [])
        if (limits) setBattleLimits(limits)
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || 'No se pudieron cargar tus combates.')
      }
    }
    loadBattleOverview(true)
    const intervalId = window.setInterval(() => loadBattleOverview(), 10000)
    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [currentUserId, refreshVersion])

  useEffect(() => {
    if (currentUserId == null) return undefined
    let cancelled = false
    const savedBattle = readSessionValue(activeBattleKey)
    const pendingReward = readSessionValue(pendingRewardKey)
    const legacyBattle = readSessionValue(ACTIVE_BATTLE_KEY)
    const legacyReward = readSessionValue(PENDING_REWARD_KEY)
    const saved = savedBattle ?? pendingReward ?? legacyBattle ?? legacyReward
    const savedId = routeBattleId ?? saved?.battleId
    if (savedId == null) return undefined

    async function restoreBattle() {
      try {
        const data = await getBattle(savedId)
        if (cancelled) return
        setSelectedTargetId(null)
        const meta = enemyFor(saved?.enemyKind, saved?.enemyId)
        setEnemySelection(meta ?? ENEMIES[0])
        setSelected(meta ?? ENEMIES[0])
        setBattle(data)
        traceRef.current = saved?.trace ?? []
        setBattleTrace(traceRef.current)
        const persisted = { ...(saved ?? {}), battleId: data.battleId, userId: currentUserId }
        writeSessionValue(ACTIVE_BATTLE_KEY, null)
        writeSessionValue(PENDING_REWARD_KEY, null)
        setActiveBattles((current) => [
          data,
          ...current.filter((item) => item.battleId !== data.battleId),
        ])
        if (data.finished) {
          writeSessionValue(activeBattleKey, null)
          if (data.winnerParty) writeSessionValue(pendingRewardKey, persisted)
          else writeSessionValue(pendingRewardKey, null)
        } else {
          writeSessionValue(activeBattleKey, persisted)
        }
        if (routeBattleId != null) {
          setSearchParams((current) => {
            const next = new URLSearchParams(current)
            next.delete('battleId')
            return next
          }, { replace: true })
        }
      } catch (restoreError) {
        if (cancelled) return
        writeSessionValue(activeBattleKey, null)
        writeSessionValue(pendingRewardKey, null)
        writeSessionValue(ACTIVE_BATTLE_KEY, null)
        writeSessionValue(PENDING_REWARD_KEY, null)
        setActiveBattles((current) => current.filter((item) => String(item.battleId) !== String(savedId)))
        if (routeBattleId != null) {
          setSearchParams((current) => {
            const next = new URLSearchParams(current)
            next.delete('battleId')
            return next
          }, { replace: true })
        }
        setError(restoreError.status === 404
          ? 'La batalla guardada ya no está disponible en el servidor.'
          : restoreError.message || 'No se pudo recuperar la batalla.')
      }
    }
    restoreBattle()
    return () => { cancelled = true }
  }, [currentUserId, activeBattleKey, pendingRewardKey, routeBattleId, setSearchParams])

  useEffect(() => {
    if (!battle?.battleId || isFinished || currentUserId == null) {
      return undefined
    }
    let cancelled = false
    let polling = false
    async function refreshBattle() {
      if (polling || commandInFlightRef.current) return
      polling = true
      try {
        const latest = await getBattle(battle.battleId)
        if (cancelled) return
        setBattle(latest)
        setActiveBattles((current) => [
          latest,
          ...current.filter((item) => item.battleId !== latest.battleId),
        ])
        const saved = readSessionValue(activeBattleKey) ?? {}
        const persisted = {
          ...saved,
          battleId: latest.battleId,
          userId: currentUserId,
          trace: traceRef.current,
        }
        if (latest.finished) {
          writeSessionValue(activeBattleKey, null)
          writeSessionValue(pendingRewardKey, latest.winnerParty ? persisted : null)
        } else {
          writeSessionValue(activeBattleKey, persisted)
        }
        if (latest.creatorId === currentUserId && latest.turn === 0) {
          setJoinRequests(await getBattleJoinRequests(latest.battleId))
        } else {
          setJoinRequests([])
        }
      } catch (pollError) {
        if (cancelled) return
        if (pollError.status === 404) {
          writeSessionValue(activeBattleKey, null)
          writeSessionValue(pendingRewardKey, null)
          setBattle(null)
          setJoinRequests([])
          setActiveBattles((current) => current.filter((item) => item.battleId !== battle.battleId))
          setError('La batalla ya no existe o ha caducado por inactividad.')
        } else {
          setError(pollError.message || 'No se pudo actualizar el combate.')
        }
      } finally {
        polling = false
      }
    }
    const intervalId = window.setInterval(refreshBattle, 2000)
    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [battle?.battleId, isFinished, currentUserId, activeBattleKey, pendingRewardKey])

  useEffect(() => {
    if (!battle?.firstTurnDeadline || battle.turn > 0 || isFinished) {
      return undefined
    }
    const deadline = new Date(battle.firstTurnDeadline).getTime()
    const updateRemaining = () => setFirstTurnSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    const initialTimeout = window.setTimeout(updateRemaining, 0)
    const intervalId = window.setInterval(updateRemaining, 250)
    return () => {
      window.clearTimeout(initialTimeout)
      window.clearInterval(intervalId)
    }
  }, [battle?.firstTurnDeadline, battle?.turn, isFinished])

  useEffect(() => {
    if (!autoAttackActionKey || busy) {
      return undefined
    }
    if (autoAttackKeyRef.current === autoAttackActionKey) return undefined
    let remaining = 10
    const initialTimeout = window.setTimeout(() => setAutoAttackSeconds(remaining), 0)
    const intervalId = window.setInterval(() => {
      remaining -= 1
      setAutoAttackSeconds(Math.max(remaining, 0))
      if (remaining <= 0) {
        window.clearInterval(intervalId)
        autoAttackKeyRef.current = autoAttackActionKey
        if (!commandInFlightRef.current) {
          commandHandlerRef.current?.({ command: 'ATTACK', targetId })
        }
      }
    }, 1000)
    return () => {
      window.clearTimeout(initialTimeout)
      window.clearInterval(intervalId)
    }
  }, [autoAttackActionKey, busy, targetId])

  function applyBattleResponse(data, metadata = enemyMeta) {
    setBattle(data)
    if (Array.isArray(data?.trace) && data.trace.length) {
      traceRef.current = [...traceRef.current, ...data.trace]
      setBattleTrace(traceRef.current)
    }
    const persisted = {
      battleId: data?.battleId,
      enemyKind: metadata?.kind,
      enemyId: metadata?.id,
      trace: traceRef.current,
      userId: currentUserId,
    }
    if (data?.finished) {
      writeSessionValue(activeBattleKey, null)
      writeSessionValue(pendingRewardKey, data.winnerParty ? persisted : null)
    } else {
      writeSessionValue(activeBattleKey, persisted)
    }
    setActiveBattles((current) => [
      data,
      ...current.filter((item) => item.battleId !== data?.battleId),
    ])
  }

  async function handleCreateBattle(enemy = selected) {
    if (currentUserId == null) {
      setError('Espera a que se cargue tu personaje antes de iniciar un combate.')
      return null
    }
    setBusy(true)
    setError('')
    setClaimNotice('')
    try {
      const data = await createBattle({ type: enemy.kind, typeId: enemy.id })
      setSelected(enemy)
      setEnemySelection(enemy)
      setSelectedTargetId(null)
      traceRef.current = []
      setBattleTrace([])
      applyBattleResponse(data, enemy)
      setBattleLimits(await getBattleLimits())
      return data
    } catch (createError) {
      setError(createError.message || 'No se pudo crear la batalla.')
      return null
    } finally {
      setBusy(false)
    }
  }

  async function handleInsertCommand(payload, targetId) {
    if (!battle?.battleId) throw new Error('No hay una batalla activa.')
    if (commandInFlightRef.current) return null
    commandInFlightRef.current = true
    setBusy(true)
    setError('')
    try {
      const command = typeof payload === 'string' ? payload : payload.command
      const resolvedTarget = targetId ?? payload?.targetId
      const data = await insertCommand(battle.battleId, command, resolvedTarget, payload?.potionId)
      applyBattleResponse(data)
      if (data.status?.startsWith('BAD') || ['ERROR', 'NO_ACTOR', 'NO_COMMAND'].includes(data.status)) {
        setError(data.trace?.join(' ') || 'El servidor no pudo aceptar la acción.')
      }

      if (command === 'HEAL') {
        invalidateCachedData('/api/players/me/market')
        const market = await getJson('/api/players/me/market')
        setInventory(market?.inventory ?? [])
      }
      return data
    } catch (commandError) {
      setError(commandError.message || 'No se pudo enviar la acción.')
      return null
    } finally {
      commandInFlightRef.current = false
      setBusy(false)
    }
  }

  useEffect(() => {
    commandHandlerRef.current = handleInsertCommand
  })

  async function handleClaimBattleReward() {
    if (!battle?.battleId) return
    setBusy(true)
    setError('')
    try {
      const reward = await claimBattle(battle.battleId)
      if (reward?.status !== 'OK' && reward?.status !== 'NO_REWARD') {
        throw new Error('El servidor no pudo reclamar la recompensa.')
      }
      setClaimNotice('')
      clearCachedData()
      writeSessionValue(activeBattleKey, null)
      writeSessionValue(pendingRewardKey, null)
      if (reward.status === 'OK' && (reward.xp > 0 || reward.gold > 0)) {
        notifyReward?.({ xp: reward.xp, gold: reward.gold })
      } else {
        setClaimNotice('No había una recompensa pendiente para ti en esta batalla.')
      }
      await refreshPlayer?.()
      setRefreshVersion((version) => version + 1)
      setActiveBattles((current) => current.filter((item) => item.battleId !== battle.battleId))
      setBattle(null)
      setEnemySelection(null)
      setSelectedTargetId(null)
      traceRef.current = []
      setBattleTrace([])
      return reward
    } catch (claimError) {
      if (claimError.status === 404) {
        clearCachedData()
        writeSessionValue(activeBattleKey, null)
        writeSessionValue(pendingRewardKey, null)
        await refreshPlayer?.()
        setRefreshVersion((version) => version + 1)
        setActiveBattles((current) => current.filter((item) => item.battleId !== battle.battleId))
        setBattle(null)
        setEnemySelection(null)
        setSelectedTargetId(null)
        traceRef.current = []
        setBattleTrace([])
        setError('')
        setClaimNotice('La batalla ya no está disponible. No se ha generado una recompensa nueva.')
        return { status: 'ALREADY_CLAIMED' }
      }
      setError(claimError.message || 'No se pudo reclamar la recompensa.')
      return null
    } finally {
      setBusy(false)
    }
  }

  const handleClaimReward = handleClaimBattleReward

  async function handleRequestBattleJoin(battleId, side) {
    if (currentUserId == null) {
      setError('Espera a que se cargue tu personaje antes de solicitar unirte.')
      return null
    }
    setBusy(true)
    setError('')
    setJoinRequestNotice('')
    try {
      const request = await requestBattleJoin(battleId, side)
      setJoinRequestNotice(`Solicitud enviada. El creador debe aceptarla antes de que comience el combate.`)
      return request
    } catch (joinError) {
      setError(joinError.message || 'No se pudo solicitar acceso a la batalla.')
      return null
    } finally {
      setBusy(false)
    }
  }

  async function handleAcceptJoinRequest(request, side) {
    if (!battle?.battleId) return
    setBusy(true)
    setError('')
    try {
      const data = await joinBattle(battle.battleId, request.memberId, side)
      if (data.status !== 'JOINED' && data.status !== 'ALREADY_JOINED') {
        throw new Error(data.trace?.join(' ') || 'No se pudo unir al jugador solicitado.')
      }
      setJoinRequests((current) => current.filter((item) => item.memberId !== request.memberId))
      applyBattleResponse(data)
      return data
    } catch (joinError) {
      setError(joinError.message || 'No se pudo unir al jugador solicitado.')
      return null
    } finally {
      setBusy(false)
    }
  }

  async function handleResumeBattle(battleId) {
    setBusy(true)
    setError('')
    try {
      const data = await getBattle(battleId)
      const enemyMember = [...(data.partyA ?? []), ...(data.partyB ?? [])]
        .find((member) => member.fighterType === 'Monster' || member.fighterType === 'Boss')
      const metadata = ENEMIES.find((enemy) => enemy.kind === enemyMember?.fighterType?.toLowerCase()
        && enemy.name === enemyMember?.name)
      setSelected(metadata ?? ENEMIES[0])
      setEnemySelection(metadata ?? ENEMIES[0])
      setSelectedTargetId(null)
      traceRef.current = []
      setBattleTrace([])
      applyBattleResponse(data, metadata ?? ENEMIES[0])
      return data
    } catch (resumeError) {
      if (resumeError.status === 404) {
        setActiveBattles((current) => current.filter((item) => item.battleId !== battleId))
        writeSessionValue(activeBattleKey, null)
        writeSessionValue(pendingRewardKey, null)
        setBattle(null)
        setJoinRequests([])
        traceRef.current = []
        setBattleTrace([])
      }
      setError(resumeError.message || 'No se pudo recuperar el combate.')
      return null
    } finally {
      setBusy(false)
    }
  }

  async function sendSimpleAction(command) {
    const actionTarget = command === 'ATTACK' ? target?.memberId : ownMember?.memberId
    if (actionTarget == null) return
    await handleInsertCommand({ command, targetId: actionTarget })
  }

  async function handleUsePotion(potion) {
    setShowPotions(false)
    await handleInsertCommand({
      command: 'HEAL',
      targetId: ownMember?.memberId,
      potionId: Number(potion.id),
    })
  }

  function leaveBattle() {
    writeSessionValue(activeBattleKey, null)
    writeSessionValue(pendingRewardKey, null)
    setBattle(null)
    setEnemySelection(null)
    setSelectedTargetId(null)
    traceRef.current = []
    setBattleTrace([])
    setError('')
  }

  async function handleDeleteBattle() {
    if (!battle?.battleId || currentUserId == null) return
    setBusy(true)
    setError('')
    try {
      await deleteBattle(battle.battleId)
      writeSessionValue(activeBattleKey, null)
      writeSessionValue(pendingRewardKey, null)
      setActiveBattles((current) => current.filter((item) => item.battleId !== battle.battleId))
      setBattle(null)
      setJoinRequests([])
      setEnemySelection(null)
      setSelectedTargetId(null)
      traceRef.current = []
      setBattleTrace([])
    } catch (deleteError) {
      setError(deleteError.message || 'No se pudo abandonar la batalla.')
    } finally {
      setBusy(false)
    }
  }

  if (battle) {
    const teamA = battle.partyA ?? []
    const teamB = battle.partyB ?? []
    const playerCount = allMembers.filter((member) => member.fighterType === 'Player').length
    const canDeleteBattle = playerCount === 1 && ownMember?.fighterType === 'Player'
    const creatorSide = teamA.some((member) => String(member.memberId) === String(battle.creatorId)) ? 'A' : 'B'
    const winningPlayers = (battle.winnerParty === 'PARTY_A' ? teamA : teamB)
      .filter((member) => member.fighterType === 'Player').length
    const turnText = isFinished
      ? 'Combate finalizado'
      : canAct
        ? `Tu turno, ${playerName}`
        : ownMember?.commandSubmitted
          ? 'Acción enviada; esperando las acciones del equipo...'
          : 'Esperando las acciones del equipo...'
    return (
      <div className="p-4 lg:p-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                {isFriendBattle ? 'Combate contra amigos' : `Combate PvE · ${enemyMeta?.kind === 'boss' ? 'Jefe' : 'Monstruo'}`}
              </p>
              <h1 className="text-2xl font-bold text-slate-800">Arena de combate</h1>
              <p className="text-xs text-slate-400">ID de batalla: {battle.battleId}</p>
            </div>
            {canDeleteBattle && !isFinished && (
              <button type="button" onClick={handleDeleteBattle} className="button" disabled={busy}>
                Abandonar combate
              </button>
            )}
          </div>

          {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

          <div className="mb-4 rounded-3xl p-4 sm:p-6" style={{ background: 'linear-gradient(145deg,#1e1b4b,#312e81)' }}>
            <div className="mb-4 text-center">
              <span className={`inline-flex rounded-full px-4 py-2 text-xs font-bold ${isFinished ? 'bg-amber-400 text-amber-950' : 'bg-white/10 text-white'}`}>
                {turnText} · Turno {battle.turn}
              </span>
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 sm:gap-6">
              <div className="space-y-3">
                {teamA.map((member) => (
                  <FighterCard key={member.memberId} member={member}
                    active={canAct && String(member.memberId) === String(ownMember?.memberId)}
                    selectable={ownPartyKey === 'partyB' && Number(member.actualHp) > 0}
                    selected={String(member.memberId) === String(targetId)}
                    onSelect={() => setSelectedTargetId(member.memberId)}
                    icon="⚔️" />
                ))}
              </div>
              <div className="pt-8 text-lg font-black text-white sm:pt-12 sm:text-2xl">VS</div>
              <div className="space-y-3">
                {teamB.map((member) => (
                  <FighterCard key={member.memberId} member={member}
                    active={canAct && String(member.memberId) === String(ownMember?.memberId)}
                    selectable={ownPartyKey === 'partyA' && Number(member.actualHp) > 0}
                    selected={String(member.memberId) === String(targetId)}
                    onSelect={() => setSelectedTargetId(member.memberId)}
                    icon={enemyMeta?.icon ?? '👾'} />
                ))}
              </div>
            </div>
          </div>

          {firstTurnSeconds !== null && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
              Primer turno: {firstTurnSeconds}s restantes. Si no se completa antes, el combate se cancelará.
            </p>
          )}

          {joinRequests.length > 0 && String(ownMember?.memberId) === String(battle.creatorId) && battle.turn === 0 && (
            <section className="mb-4 rounded-2xl border border-indigo-100 bg-white p-4">
              <h2 className="mb-3 font-bold text-slate-800">Solicitudes para unirse</h2>
              <div className="space-y-3">
                {joinRequests.map((request) => {
                  const side = joinSides[request.memberId] ?? request.proposedSide
                  return (
                    <div key={request.memberId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                      <div>
                        <strong className="text-slate-800">{request.playerName}</strong>
                        <p className="text-xs text-slate-500">
                          {request.playerClass} · Nivel {request.level} · Vida {request.hp} · Fuerza {request.strength} ·
                          Velocidad {request.speed} · Estamina {request.stamina} · Sabiduría {request.wisdom}
                        </p>
                        <p className="text-xs font-semibold text-indigo-600">
                          Se propone como {side === creatorSide ? 'aliado' : 'enemigo'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select aria-label={`Bando de ${request.playerName}`} value={side}
                          onChange={(event) => setJoinSides((current) => ({ ...current, [request.memberId]: event.target.value }))}
                          className="rounded-lg border border-slate-200 px-2 py-2 text-sm">
                          <option value="A">{creatorSide === 'A' ? 'Aliado' : 'Enemigo'}</option>
                          <option value="B">{creatorSide === 'B' ? 'Aliado' : 'Enemigo'}</option>
                        </select>
                        <button type="button" disabled={busy} style={{ color: 'blue', fontSize: '16px', backgroundColor: 'white', border: '2px solid blue'}}
                          onClick={() => handleAcceptJoinRequest(request, side)}
                          className=" rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
                          Añadir
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {!isFinished && (
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-100 bg-white p-4 lg:col-span-2">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-bold text-slate-800">Acciones</h2>
                  <span className="text-xs text-slate-400">Las acciones y resultados los determina el servidor.</span>
                </div>
                <p className="mb-3 text-xs text-slate-500">
                  Objetivo: {target?.name ?? 'No quedan enemigos con vida'} · Haz clic en una tarjeta enemiga para cambiarlo.
                </p>
                {autoAttackActionKey && autoAttackSeconds !== null && (
                  <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
                    Atacar automáticamente en {autoAttackSeconds}s si no eliges una acción.
                  </p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" title={`Atacar gasta ${ownMember?.attackStaminaCost ?? 0} de estamina`}
                    disabled={!canAct || busy || !target} onClick={() => sendSimpleAction('ATTACK')}
                    className="rounded-2xl py-4 font-bold text-white disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg,#ef4444,#f97316)' }}>
                    ⚔️ ATACAR ({ownMember?.attackStaminaCost ?? 0})
                    {ownMember && ownMember.actualStamina < ownMember.attackStaminaCost && (
                      <span className="ml-2" aria-label="Estamina insuficiente" title="Estamina insuficiente">⚠️</span>
                    )}
                  </button>
                  <button type="button" disabled={!canAct || busy} onClick={() => sendSimpleAction('DEFEND')}
                    className="rounded-2xl py-4 font-bold text-white disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#ef1F04,#a91386)' }}>🛡️ DEFENDER</button>
                  <button type="button" disabled={!canAct || busy || potions.length === 0} onClick={() => setShowPotions(true)}
                    className="rounded-2xl py-4 font-bold text-white disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
                    🧪 CURAR ({potions.reduce((sum, item) => sum + item.quantity, 0)})
                  </button>
                  <button type="button" disabled={!canAct || busy} onClick={() => sendSimpleAction('PASS')}
                    className="rounded-2xl bg-slate-600 py-4 font-bold text-white disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#114444,#111316)' }}>⏭️ PASAR</button>
                </div>
              </div>
              <div className="flex max-h-72 flex-col rounded-3xl border border-slate-100 bg-white p-4">
                <h2 className="mb-3 font-bold text-slate-800">Registro de combate</h2>
                <div className="flex-1 space-y-2 overflow-y-auto pr-1">
                  {battleTrace.map((entry, index) => (
                    <p key={`${battle.turn}-${index}`} className="text-xs leading-relaxed text-slate-700">› {entry}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          {showPotions && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/70 p-4" onClick={() => setShowPotions(false)}>
              <div className="w-full max-w-md rounded-3xl bg-white p-6" onClick={(event) => event.stopPropagation()}>
                <h2 className="text-xl font-bold text-slate-800">Elige una poción</h2>
                <p className="mt-1 text-sm text-slate-500">La poción real del inventario consumirá tu turno.</p>
                <div className="mt-4 space-y-2">
                  {potions.map((potion) => (
                    <button type="button" key={potion.id} disabled={busy} onClick={() => handleUsePotion(potion)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 p-3 text-left hover:border-emerald-300">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-2xl">{potion.icon ?? '🧪'}</span>
                      <span className="flex-1">
                        <b className="text-sm text-slate-800">{potion.name}</b>
                        <small className="block text-slate-400" title="Curación por nivel; no incluye el efecto adicional por vida faltante.">
                          {potion.heal ? `+${getPotionHealing(potion, stats?.level)} vida` : ''}
                          {potion.heal && potion.staminaRestore ? ' · ' : ''}
                          {potion.staminaRestore ? `+${potion.staminaRestore} estamina` : ''}
                        </small>
                      </span>
                      <span className="font-bold text-indigo-600">×{potion.quantity}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {isFinished && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/75 p-4">
              <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl">
                <div className="text-6xl">{isWon ? '🏆' : '🛡️'}</div>
                <h2 className={`mt-3 text-3xl font-bold ${isWon ? 'text-indigo-600' : 'text-slate-700'}`}>
                  {isWon ? '¡Victoria!' : 'Derrota'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {isWon ? 'El servidor ha confirmado la victoria.' : 'El servidor ha confirmado el resultado del combate.'}
                </p>
                {isWon && (
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-violet-50 p-3"><p className="font-bold text-violet-600">{battle.xpReward ?? 0} XP</p><p className="text-xs text-violet-400">Total del equipo</p></div>
                    <div className="rounded-2xl bg-amber-50 p-3"><p className="font-bold text-amber-600">{battle.goldReward ?? 0} oro</p><p className="text-xs text-amber-400">Total del equipo</p></div>
                    <p className="col-span-2 text-xs text-slate-500">
                      Repartido entre {winningPlayers} {winningPlayers === 1 ? 'jugador vencedor' : 'jugadores vencedores'} al reclamar.
                    </p>
                  </div>
                )}
                {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
                {isWon ? (
                  <button type="button" disabled={busy} onClick={handleClaimReward}
                    className="mt-5 w-full rounded-xl py-3 font-semibold text-white disabled:opacity-50"
                    style={{ background: 'var(--color-primary)' }}>Reclamar recompensa y volver a la arena</button>
                ) : (
                  <button type="button" onClick={leaveBattle} className="mt-5 w-full rounded-xl py-3 font-semibold text-white"
                    style={{ background: 'var(--color-primary)' }}>Volver a la arena</button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl p-4 lg:p-6">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-800">Combate PvE</h1>
        <p className="text-sm text-slate-500">Pon a prueba el progreso que consigues completando tus objetivos.</p>
        {battleLimits && (
          <p className="mt-2 text-sm font-medium text-indigo-700">
            {battleLimits.local
              ? battleLimits.message || 'En local no hay límite de monstruos'
              : `Combates hoy: monstruos ${battleLimits.monsterBattlesUsed}/${battleLimits.monsterBattlesLimit} · jefes ${battleLimits.bossBattlesUsed}/${battleLimits.bossBattlesLimit}`}
          </p>
        )}
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {claimNotice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{claimNotice}</p>}
      {activeBattles.length > 0 && (
        <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-4">
          <h2 className="mb-3 font-bold text-slate-800">Tus combates activos</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {activeBattles.map((activeBattle) => {
              const members = [...(activeBattle.partyA ?? []), ...(activeBattle.partyB ?? [])]
              const opponentNames = members
                .filter((member) => String(member.memberId) !== String(currentUserId))
                .map((member) => member.name)
              return (
                <button type="button" key={activeBattle.battleId} disabled={busy}
                  onClick={() => handleResumeBattle(activeBattle.battleId)}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left hover:border-indigo-300 disabled:opacity-40">
                  <span>
                    <b className="block text-sm text-slate-800">Batalla #{activeBattle.battleId}</b>
                    <small className="text-slate-500">{opponentNames.join(', ') || 'Sin rival'}</small>
                  </span>
                  <span className="text-xs font-semibold text-indigo-600">
                    {activeBattle.finished ? 'Reclamar / ver' : 'Reanudar'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}
      <form className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-white p-4"
        onSubmit={(event) => {
          event.preventDefault()
          const parsedId = Number(joinId)
          if (Number.isInteger(parsedId) && parsedId > 0) handleRequestBattleJoin(parsedId, joinSide)
          else setError('Introduce un ID de batalla válido.')
        }}>
        <label className="flex-1 text-xs font-semibold text-slate-600">
          Solicitar unirse a una batalla
          <input value={joinId} onChange={(event) => setJoinId(event.target.value)} inputMode="numeric"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Equipo
          <select value={joinSide} onChange={(event) => setJoinSide(event.target.value)}
            className="mt-1 block rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option value="A">A</option><option value="B">B</option>
          </select>
        </label>
        <button type="submit" disabled={busy || currentUserId == null} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
          Solicitar unirse
        </button>
      </form>
      {joinRequestNotice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{joinRequestNotice}</p>}
      {['monster', 'boss'].map((kind) => (
        <section key={kind} className="mb-6">
          <div className="mb-3">
            <h2 className="text-lg font-bold text-slate-800">{kind === 'monster' ? 'Monstruos' : 'Jefes'}</h2>
            <p className="text-xs text-slate-500">{kind === 'monster' ? 'Estadísticas iniciales del catálogo; el servidor las ajusta al nivel.' : 'Enemigos superiores con estadísticas ajustadas por el servidor.'}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {ENEMIES.filter((enemy) => enemy.kind === kind).map((enemy) => {
              const projected = getEnemyStatsAtLevel(enemy, stats?.level ?? 1)
              return (
              <div key={`${enemy.kind}-${enemy.id}`} onClick={() => setSelected(enemy)}
                className={`cursor-pointer rounded-3xl border bg-white p-4 transition ${selected.id === enemy.id && selected.kind === enemy.kind ? 'border-indigo-400 shadow-sm' : 'border-slate-100'}`}>
                <div className={`flex h-24 items-center justify-center rounded-2xl text-5xl ${kind === 'boss' ? 'bg-violet-50' : 'bg-slate-50'}`}>{enemy.icon}</div>
                <div className="mt-3 flex items-start justify-between">
                  <div>
                    <span className="text-sm font-bold text-slate-800">{enemy.name}</span>
                    <p className="text-xs text-slate-400">Nivel {projected.level} · Proyección del servidor</p>
                  </div>
                  <span className="text-xs font-bold text-rose-500">♥ {projected.hp}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-1 text-xs text-slate-500">
                  <span>💪 {projected.strength}</span><span>⚡ {projected.speed}</span>
                  <span>🧠 {projected.wisdom}</span><span>🌿 {projected.stamina}</span>
                </div>
                <button type="button" disabled={busy || currentUserId == null} onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  setSelected(enemy)
                  handleCreateBattle(enemy)
                }} className="mt-4 w-full rounded-xl py-2.5 text-sm font-semibold text-white disabled:opacity-40"
                  style={{ background: kind === 'boss' ? '#7c3aed' : 'var(--color-primary)' }}>
                  {busy ? 'Conectando...' : 'Combatir'}
                </button>
              </div>
              )
            })}
          </div>
        </section>
      ))}
      <div className="bg-white">
        <h3 className="font-bold">Reglas rápidas</h3>
        <div className="text-slate-500">
          <br />
          <p>⚔️ El daño, acierto y crítico se calculan en el backend.</p>
          <p>🌿 El servidor controla el consumo y recuperación de estamina.</p>
          <p>🧠 Las acciones y estadísticas mostradas se reciben del combate.</p>
        </div>
      </div>
    </div>
  )
}
