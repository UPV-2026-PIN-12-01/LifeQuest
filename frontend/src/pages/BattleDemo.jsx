import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { ENEMIES, getEnemyStatsAtLevel } from '../data'
import imgGoblin from '../assets/xek/battle/goblin.svg'
import imgEsqueleto from '../assets/xek/battle/esqueleto.svg'
import imgIlustracion from '../assets/xek/battle/ilustracion.svg'
import imgIlustracion1 from '../assets/xek/battle/ilustracion1.svg'
import imgImage41 from '../assets/xek/battle/image41.svg'
import { getJson } from '../services/http'
import { clearCachedData, invalidateCachedData } from '../services/dataCache.js'
import { classBody, classPortrait } from '../utils/playerClasses.js'
import SheetOverlay from '../components/xek/SheetOverlay.jsx'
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
import '../styles/xek-battle.css'
import '../styles/xek-duel.css'

const ACTIVE_BATTLE_KEY = 'lifequest.active-battle'
const PENDING_REWARD_KEY = 'lifequest.pending-battle-reward'

function sessionKey(baseKey, userId) {
  return userId == null ? null : `${baseKey}:${userId}`
}

const ENEMY_ART = [
  { pattern: /duende|goblin/, image: imgGoblin },
  { pattern: /esqueleto|zombi/, image: imgEsqueleto },
  { pattern: /lobo|werewolf|vampiro/, image: imgImage41 },
  { pattern: /troll|montaña/, image: imgIlustracion },
  { pattern: /dragón|dragon|demonio/, image: imgIlustracion1 },
]

function playerPortrait(playerClass) {
  const className = String(playerClass ?? '').toLowerCase()
  if (className.includes('archer') || className.includes('arquero')) return classPortrait('Arquero')
  if (className.includes('mage') || className.includes('magician') || className.includes('mago')) {
    return classPortrait('Mago')
  }
  return classPortrait('Guerrero')
}

function enemyArt(enemy) {
  if (!enemy) return null
  const normalizedName = enemy.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  return ENEMY_ART.find(({ pattern }) => pattern.test(normalizedName))?.image ?? null
}

function fighterArt(member, fallbackEnemy = null) {
  if (member.fighterType === 'Player') return playerPortrait(member.playerClass)
  // Battle members carry their own id, not the catalogue id, so match the monster by name first.
  const enemy = enemyFor(String(member.fighterType ?? '').toLowerCase(), member.memberId)
  return enemyArt({ name: member.name ?? '' }) ?? enemyArt(enemy) ?? enemyArt(fallbackEnemy)
}

// Where the face sits inside each full-body picture (fractions of width and height).
const FACE_POINT = { Arquero: [0.37, 0.31], Mago: [0.64, 0.37], Guerrero: [0.65, 0.33] }
const MONSTER_FACE_POINT = [0.5, 0.22]

function playerClassName(playerClass) {
  const className = String(playerClass ?? '').toLowerCase()
  if (className.includes('archer') || className.includes('arquero')) return 'Arquero'
  if (className.includes('mage') || className.includes('magician') || className.includes('mago')) return 'Mago'
  return 'Guerrero'
}

// Full-body art for the arena: the player's class figure, or the monster's illustration.
function fighterBody(member, fallbackEnemy) {
  if (member?.fighterType === 'Player') {
    const className = playerClassName(member.playerClass)
    return { src: classBody(className).src, face: FACE_POINT[className], player: true }
  }
  return { src: fighterArt(member, fallbackEnemy), face: MONSTER_FACE_POINT, player: false }
}

function ArenaBar({ label, value, max, low }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className="xek-duel-bar">
      <span>{label}</span>
      <span>{Math.max(0, value ?? 0)}</span>
      <div className="xek-duel-track">
        <div className={`xek-duel-fill${low && percent <= 30 ? ' is-low' : ''}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function ArenaStats({ member, side }) {
  const passive = member.passive || 'Sin habilidad'
  const passiveDescription =
    member.passiveDescription || 'Este combatiente no tiene una habilidad pasiva.'

  return (
    <div className={`xek-duel-stats is-${side}`}>
      <div className="xek-duel-card">
        <ArenaBar label="Hp" value={member.actualHp} max={member.maxHp} low />
        <ArenaBar label="Estamina" value={member.actualStamina} max={member.maxStamina} />
        <details className="xek-duel-passive">
          <summary>Pasiva: {passive}</summary>
          <p>{passiveDescription}</p>
        </details>
      </div>
      <p className="xek-duel-name">
        <b>{member.name}</b>
        <span>Nivel {member.level ?? 1}</span>
      </p>
    </div>
  )
}

function ArenaSprite({ member, side, icon, enemy }) {
  const body = fighterBody(member, enemy)
  const down = Number(member.actualHp) <= 0
  return (
    <div className={`xek-duel-sprite is-${side}${down ? ' is-down' : ''}${body.player ? '' : ' is-monster'}`}>
      <span className="xek-duel-shadow" aria-hidden="true" />
      {body.src
        ? <img src={body.src} alt={member.name} />
        : <span className="xek-duel-sprite-icon" role="img" aria-label={member.name}>{icon}</span>}
    </div>
  )
}

function BannerFace({ member, side, icon, enemy }) {
  const body = fighterBody(member, enemy)
  const mirrored = side === 'rival' && body.player
  const [fx, fy] = body.face
  return (
    <span className={`xek-duel-banner-head is-${side}${body.player ? '' : ' is-monster'}`}>
      {body.src
        ? <img src={body.src} alt="" style={{ '--fx': mirrored ? 1 - fx : fx, '--fy': fy }} />
        : <span className="xek-duel-banner-icon">{icon}</span>}
    </span>
  )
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
  const [logOpen, setLogOpen] = useState(false)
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
  const playerLevel = Math.max(1, Math.trunc(Number(stats?.level ?? player?.level) || 1))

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
    const projected = getEnemyStatsAtLevel(enemy, playerLevel)
    if (enemy.kind === 'monster' && projected.level > playerLevel) {
      setError(`Necesitas alcanzar el nivel ${projected.level} para enfrentarte a ${enemy.name}.`)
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
    const allies = (ownPartyKey === 'partyB' ? teamB : teamA).filter(
      (member) => String(member.memberId) !== String(ownMember?.memberId))
    const shownSelf = ownMember ?? teamA[0]
    const shownFoe = target ?? opponentParty[0] ?? (ownPartyKey === 'partyB' ? teamA[0] : teamB[0])
    const foeIcon = enemyMeta?.icon ?? '👾'
    const potionCount = potions.reduce((sum, item) => sum + item.quantity, 0)
    const tired = ownMember && ownMember.actualStamina < ownMember.attackStaminaCost
    const lastLine = battleTrace[battleTrace.length - 1]
    const chipClass = isFinished ? ' is-done' : canAct ? '' : ' is-waiting'
    return (
      <main className="xek-duel is-battle">
        {shownSelf && shownFoe && (
          <header className="xek-duel-banner" aria-hidden="true">
            <BannerFace member={shownSelf} side="me" icon="⚔️" />
            <BannerFace member={shownFoe} side="rival" icon={foeIcon} enemy={enemyMeta} />
            <span className="xek-duel-banner-stripe" />
          </header>
        )}

        <div className="xek-duel-topbar">
          <button type="button" className="xek-duel-back" onClick={leaveBattle} aria-label="Volver a la arena">‹</button>
          <span className="xek-duel-turnno">
            {isFriendBattle ? 'Contra amigos' : enemyMeta?.kind === 'boss' ? 'Jefe' : 'Monstruo'} · Turno {battle.turn}
          </span>
          <span className={`xek-duel-chip${chipClass}`}>
            {turnText}
            {canAct && autoAttackActionKey && autoAttackSeconds !== null && (
              <b className={autoAttackSeconds <= 5 ? 'is-urgent' : ''}> · {autoAttackSeconds}s</b>
            )}
          </span>
        </div>
        <div className="xek-duel-id" aria-label={`ID de batalla ${battle.battleId}`}>
          <span>ID de batalla</span>
          <code>{battle.battleId}</code>
          <small>Compártelo para que otros puedan solicitar unirse.</small>
        </div>

        <section className="xek-duel-arena">
          {shownFoe && <ArenaStats member={shownFoe} side="rival" />}
          {shownFoe && <ArenaSprite member={shownFoe} side="rival" icon={foeIcon} enemy={enemyMeta} />}
          {shownSelf && <ArenaSprite member={shownSelf} side="me" icon="⚔️" />}
          {shownSelf && <ArenaStats member={shownSelf} side="me" />}
          {opponentParty.length > 1 && (
            <div className="xek-duel-target-picker">
              <span className="xek-duel-target-current">
                Objetivo: <b>{target?.name ?? 'Sin objetivos disponibles'}</b>
              </span>
              <div className="xek-duel-party is-rival" role="group" aria-label="Seleccionar objetivo">
                {opponentParty.map((member) => {
                  const art = fighterBody(member, enemyMeta)
                  const alive = Number(member.actualHp) > 0
                  const isSelected = String(member.memberId) === String(targetId)
                  return (
                    <button key={member.memberId} type="button" disabled={!alive}
                      className={isSelected ? 'is-selected' : ''}
                      aria-pressed={isSelected}
                      aria-label={`Seleccionar ${member.name} como objetivo${alive ? '' : ', fuera de combate'}`}
                      title={`${member.name} · ${Math.max(0, member.actualHp)}/${member.maxHp} Hp`}
                      onClick={() => setSelectedTargetId(member.memberId)}>
                      {art.src ? <img src={art.src} alt="" /> : <span>{foeIcon}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
          {allies.length > 0 && (
            <div className="xek-duel-party is-me" aria-label="Tu equipo">
              {allies.map((member) => {
                const art = fighterBody(member)
                return (
                  <span key={member.memberId} title={`${member.name} · ${Math.max(0, member.actualHp)}/${member.maxHp} Hp`}
                    className={Number(member.actualHp) > 0 ? '' : 'is-down'}>
                    {art.src ? <img src={art.src} alt={member.name} /> : <span>⚔️</span>}
                  </span>
                )
              })}
            </div>
          )}
          <div className="xek-duel-hill" aria-hidden="true" />
        </section>

        <section className="xek-duel-controls">
          {error && <p className="xek-duel-error" role="alert">{error}</p>}
          {firstTurnSeconds !== null && (
            <p className="xek-duel-hint">
              Primer turno: <b>{firstTurnSeconds}s</b>. Si no se completa antes, el combate se cancelará.
            </p>
          )}
          {joinRequests.length > 0 && String(ownMember?.memberId) === String(battle.creatorId) && battle.turn === 0 && (
            <section className="xek-battle-panel xek-duel-requests">
              <h2>Solicitudes para unirse</h2>
              <div className="xek-battle-requests">
                {joinRequests.map((request) => {
                  const side = joinSides[request.memberId] ?? request.proposedSide
                  return (
                    <div key={request.memberId} className="xek-battle-request">
                      <div>
                        <strong>{request.playerName}</strong>
                        <p>{request.playerClass} · Nivel {request.level}</p>
                        <p className="xek-battle-request-side">
                          Se propone como {side === creatorSide ? 'aliado' : 'enemigo'}
                        </p>
                      </div>
                      <div className="xek-battle-request-actions">
                        <select aria-label={`Bando de ${request.playerName}`} value={side}
                          onChange={(event) => setJoinSides((current) => ({ ...current, [request.memberId]: event.target.value }))}
                          className="xek-battle-select">
                          <option value="A">{creatorSide === 'A' ? 'Aliado' : 'Enemigo'}</option>
                          <option value="B">{creatorSide === 'B' ? 'Aliado' : 'Enemigo'}</option>
                        </select>
                        <button type="button" disabled={busy}
                          onClick={() => handleAcceptJoinRequest(request, side)}
                          className="xek-battle-secondary-button">
                          Añadir
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}
          {lastLine && (
            <button type="button" className="xek-duel-last" onClick={() => setLogOpen(true)}>
              <b>Turno {battle.turn}</b>
              <span className="xek-duel-last-line">{lastLine}</span>
              <span className="xek-duel-last-more">Registro ›</span>
            </button>
          )}
          {!isFinished && (
            <>
              <div className="xek-duel-row">
                <button type="button" className="xek-duel-btn is-defend" disabled={!canAct || busy}
                  onClick={() => sendSimpleAction('DEFEND')}>
                  Defender
                </button>
                <button type="button" className="xek-duel-btn is-heal" disabled={!canAct || busy || potions.length === 0}
                  onClick={() => setShowPotions(true)}>
                  Curar x{potionCount}
                </button>
              </div>
              <button type="button" className="xek-duel-btn is-attack" disabled={!canAct || busy || !target}
                title={`Atacar gasta ${ownMember?.attackStaminaCost ?? 0} de estamina`}
                onClick={() => sendSimpleAction('ATTACK')}>
                Atacar{tired ? ' ⚠️' : ''}
              </button>
              <div className="xek-duel-subactions">
                <button type="button" disabled={!canAct || busy} onClick={() => sendSimpleAction('PASS')}>
                  Pasar turno
                </button>
                {canDeleteBattle && (
                  <button type="button" disabled={busy} onClick={handleDeleteBattle}>
                    Abandonar
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        {logOpen && (
          <SheetOverlay titleId="battle-log-title" sheetClassName="is-duel-log" onClose={() => setLogOpen(false)}>
            <header className="xek-sheet-head">
              <div>
                <h2 id="battle-log-title">Registro de combate</h2>
                <p className="xek-sheet-sub">Turno {battle.turn}</p>
              </div>
              <button type="button" className="xek-sheet-close" onClick={() => setLogOpen(false)} aria-label="Cerrar">×</button>
            </header>
            <ol className="xek-duel-log">
              {battleTrace.map((entry, index) => (
                <li key={`${battle.turn}-${index}`}><p>{entry}</p></li>
              ))}
            </ol>
          </SheetOverlay>
        )}

          {showPotions && (
            <div className="xek-battle-modal" onClick={() => setShowPotions(false)}>
              <div className="xek-battle-modal-card" onClick={(event) => event.stopPropagation()}>
                <h2>Elige una poción</h2>
                <p>La poción real del inventario consumirá tu turno.</p>
                <div className="xek-battle-potions">
                  {potions.map((potion) => (
                    <button type="button" key={potion.id} disabled={busy} onClick={() => handleUsePotion(potion)}
                      className="xek-battle-potion">
                      <span className="xek-battle-potion-icon">{potion.icon ?? '🧪'}</span>
                      <span>
                        <b>{potion.name}</b>
                        <small title="Curación por nivel; no incluye el efecto adicional por vida faltante.">
                          {potion.heal ? `+${getPotionHealing(potion, stats?.level)} vida` : ''}
                          {potion.heal && potion.staminaRestore ? ' · ' : ''}
                          {potion.staminaRestore ? `+${potion.staminaRestore} estamina` : ''}
                        </small>
                      </span>
                      <strong>×{potion.quantity}</strong>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {isFinished && (
            <div className="xek-battle-modal">
              <div className={`xek-battle-modal-card xek-battle-result${isWon ? ' is-victory' : ''}`}>
                <div className="xek-battle-result-icon">{isWon ? '🏆' : '🛡️'}</div>
                <h2>
                  {isWon ? '¡Victoria!' : 'Derrota'}
                </h2>
                <p>
                  {isWon ? 'El servidor ha confirmado la victoria.' : 'El servidor ha confirmado el resultado del combate.'}
                </p>
                {isWon && (
                  <div className="xek-battle-reward-preview">
                    <div><strong>{battle.xpReward ?? 0} XP</strong><small>Total del equipo</small></div>
                    <div><strong>{battle.goldReward ?? 0} oro</strong><small>Total del equipo</small></div>
                    <p>
                      Repartido entre {winningPlayers} {winningPlayers === 1 ? 'jugador vencedor' : 'jugadores vencedores'} al reclamar.
                    </p>
                  </div>
                )}
                {error && <p role="alert" className="xek-battle-alert">{error}</p>}
                {isWon ? (
                  <button type="button" disabled={busy} onClick={handleClaimReward}
                    className="xek-battle-primary-button">
                    Reclamar recompensa y volver a la arena
                  </button>
                ) : (
                  <button type="button" onClick={leaveBattle} className="xek-battle-primary-button">
                    Volver a la arena
                  </button>
                )}
              </div>
            </div>
          )}
      </main>
    )
  }

  return (
    <main className="xek-battle">
      <div className="xek-battle-content">
        <header className="xek-battle-profile">
          <div className="xek-battle-profile-name">
            <br></br>
            <strong>{playerName}</strong>
            <span>Nivel {stats?.level ?? player?.level ?? 1}</span>
          </div>
          <div className="xek-battle-profile-meta">
            <span>🔥 {player?.dayStreak ?? player?.streakDays ?? 0}</span>
            <span>🪙 {player?.gold ?? 0}</span>
          </div>
        </header>
        <div className="xek-battle-lobby-heading">
          <div>
            <p className="xek-battle-eyebrow">Arena</p>
            <h1>Elige tu combate</h1>
            <p>Pon a prueba tu progreso frente a enemigos del servidor.</p>
          </div>
          <nav aria-label="Accesos de combate">
            <Link to="/friends">Amigos</Link>
            <Link to="/character">Perfil</Link>
          </nav>
        </div>
        {battleLimits && (
          <p className="xek-battle-limit">
            {battleLimits.local
              ? battleLimits.message || 'En local no hay límite de monstruos'
              : `Combates hoy: monstruos ${battleLimits.monsterBattlesUsed}/${battleLimits.monsterBattlesLimit} · jefes ${battleLimits.bossBattlesUsed}/${battleLimits.bossBattlesLimit}`}
          </p>
        )}
      {error && <p role="alert" className="xek-battle-alert">{error}</p>}
      {claimNotice && <p role="status" className="xek-battle-notice">{claimNotice}</p>}
      {activeBattles.length > 0 && (
        <section className="xek-battle-panel">
          <div className="xek-battle-panel-heading">
            <h2>Tus combates activos</h2>
            <span>{activeBattles.length}</span>
          </div>
          <div className="xek-battle-active-list">
            {activeBattles.map((activeBattle) => {
              const members = [...(activeBattle.partyA ?? []), ...(activeBattle.partyB ?? [])]
              const opponentNames = members
                .filter((member) => String(member.memberId) !== String(currentUserId))
                .map((member) => member.name)
              return (
                <button type="button" key={activeBattle.battleId} disabled={busy}
                  onClick={() => handleResumeBattle(activeBattle.battleId)}
                  className="xek-battle-active-card">
                  <span>
                    <b>Batalla #{activeBattle.battleId}</b>
                    <small>{opponentNames.join(', ') || 'Sin rival'}</small>
                  </span>
                  <span>
                    {activeBattle.finished ? 'Reclamar / ver' : 'Reanudar'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}
      <form className="xek-battle-panel xek-battle-join-form"
        onSubmit={(event) => {
          event.preventDefault()
          const parsedId = Number(joinId)
          if (Number.isInteger(parsedId) && parsedId > 0) handleRequestBattleJoin(parsedId, joinSide)
          else setError('Introduce un ID de batalla válido.')
        }}>
        <h2>Unirse a una batalla</h2>
        <label>
          ID de batalla
          <input value={joinId} onChange={(event) => setJoinId(event.target.value)} inputMode="numeric"
            className="xek-battle-input" />
        </label>
        <label>
          Equipo
          <select value={joinSide} onChange={(event) => setJoinSide(event.target.value)}
            className="xek-battle-select">
            <option value="A">A</option><option value="B">B</option>
          </select>
        </label>
        <button type="submit" disabled={busy || currentUserId == null} className="xek-battle-secondary-button">
          Solicitar unirse
        </button>
      </form>
      {joinRequestNotice && <p role="status" className="xek-battle-notice">{joinRequestNotice}</p>}
      {['monster', 'boss'].map((kind) => (
        <section key={kind} className="xek-battle-enemy-section">
          <div className="xek-battle-section-heading">
            <div>
              <p className="xek-battle-eyebrow">{kind === 'monster' ? 'Criaturas' : 'Desafío superior'}</p>
              <h2>{kind === 'monster' ? 'Monstruos' : 'Jefes'}</h2>
            </div>
            <span>{ENEMIES.filter((enemy) => enemy.kind === kind).length}</span>
          </div>
          <div className="xek-battle-enemy-grid">
            {ENEMIES.filter((enemy) => enemy.kind === kind).map((enemy) => {
              const projected = getEnemyStatsAtLevel(enemy, playerLevel)
              const isLevelLocked = enemy.kind === 'monster' && projected.level > playerLevel
              const levelRatio = playerLevel / projected.level
              const needsLevelWarning = enemy.kind === 'monster'
                && levelRatio >= 1
                && levelRatio <= 1.2
              return (
                <article key={`${enemy.kind}-${enemy.id}`}
                  className={`xek-battle-enemy-card${selected.id === enemy.id && selected.kind === enemy.kind ? ' is-selected' : ''}${kind === 'boss' ? ' is-boss' : ''}${isLevelLocked ? ' is-locked' : ''}`}>
                  <button type="button" className="xek-battle-enemy-art"
                    aria-label={`Seleccionar ${enemy.name}${isLevelLocked ? `, requiere nivel ${projected.level}` : ''}`}
                    disabled={isLevelLocked}
                    aria-pressed={selected.id === enemy.id && selected.kind === enemy.kind}
                    onClick={() => setSelected(enemy)}>
                    {enemyArt(enemy)
                      ? <img src={enemyArt(enemy)} alt="" />
                      : <span aria-hidden="true">{enemy.icon}</span>}
                    <span className="xek-battle-enemy-level">Nv. {projected.level}</span>
                  </button>
                  <div className="xek-battle-enemy-info">
                    <h3>{enemy.name}</h3>
                    <span className="xek-battle-enemy-hp">♥ {projected.hp}</span>
                  </div>
                  <div className="xek-battle-enemy-stats">
                    <span><small>Fuerza</small>{projected.strength}</span>
                    <span><small>Velocidad</small>{projected.speed}</span>
                    <span><small>Sabiduría</small>{projected.wisdom}</span>
                    <span><small>Estamina</small>{projected.stamina}</span>
                  </div>
                  {isLevelLocked && (
                    <p className="xek-battle-level-locked" role="note">
                      Nivel requerido: {projected.level}
                    </p>
                  )}
                  {needsLevelWarning && (
                    <p className="xek-battle-level-warning" role="note">
                      ⚠️ Tu nivel está muy próximo al del monstruo; podría ser insuficiente.
                    </p>
                  )}
                  <button type="button" disabled={busy || currentUserId == null || isLevelLocked}
                    onClick={() => {
                      setSelected(enemy)
                      handleCreateBattle(enemy)
                    }}
                    className="xek-battle-primary-button">
                    {busy ? 'Conectando...' : isLevelLocked ? 'Nivel insuficiente' : 'Combatir'}
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      ))}
      </div>
    </main>
  )
}
