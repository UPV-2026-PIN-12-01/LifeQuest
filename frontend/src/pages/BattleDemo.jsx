import { useEffect, useMemo, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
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
  getActiveBattles,
  getBattle,
  getBattleLimits,
  insertCommand,
  joinBattle,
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

function FighterCard({ member, active, icon }) {
  const playerImage = PLAYER_IMAGES[String(member.playerClass ?? '').toLowerCase()]
  return (
    <div className={`rounded-2xl bg-white p-3 transition sm:p-5 ${active ? 'ring-4 ring-indigo-400' : ''}`}>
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
  const [selected, setSelected] = useState(ENEMIES[0])
  const [battle, setBattle] = useState(null)
  const [enemySelection, setEnemySelection] = useState(null)
  const [stats, setStats] = useState(null)
  const [inventory, setInventory] = useState([])
  const [battleTrace, setBattleTrace] = useState([])
  const traceRef = useRef([])
  const [showPotions, setShowPotions] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [joinId, setJoinId] = useState('')
  const [joinSide, setJoinSide] = useState('A')
  const [activeBattles, setActiveBattles] = useState([])
  const [battleLimits, setBattleLimits] = useState(null)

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
  const target = opponentParty.find((member) => member.alive)
  const isWon = Boolean(ownPartyKey && battle?.winnerParty === (ownPartyKey === 'partyA' ? 'PARTY_A' : 'PARTY_B'))
  const isFinished = Boolean(battle?.finished)
  const canAct = Boolean(battle && ownMember?.alive && !ownMember.commandSubmitted && !isFinished)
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
    async function loadBattleOverview() {
      try {
        const [battles, limits] = await Promise.all([getActiveBattles(), getBattleLimits()])
        if (cancelled) return
        setActiveBattles(Array.isArray(battles) ? battles : [])
        setBattleLimits(limits)
      } catch (loadError) {
        if (!cancelled) setError(loadError.message || 'No se pudieron cargar tus combates.')
      }
    }
    loadBattleOverview()
    return () => { cancelled = true }
  }, [currentUserId, refreshVersion])

  useEffect(() => {
    if (currentUserId == null) return undefined
    let cancelled = false
    const savedBattle = readSessionValue(activeBattleKey)
    const pendingReward = readSessionValue(pendingRewardKey)
    const legacyBattle = readSessionValue(ACTIVE_BATTLE_KEY)
    const legacyReward = readSessionValue(PENDING_REWARD_KEY)
    const saved = savedBattle ?? pendingReward ?? legacyBattle ?? legacyReward
    const savedId = saved?.battleId
    if (savedId == null) return undefined

    async function restoreBattle() {
      try {
        const data = await getBattle(savedId)
        if (cancelled) return
        const meta = enemyFor(saved.enemyKind, saved.enemyId)
        setEnemySelection(meta ?? ENEMIES[0])
        setSelected(meta ?? ENEMIES[0])
        setBattle(data)
        traceRef.current = saved.trace ?? []
        setBattleTrace(traceRef.current)
        const persisted = { ...saved, userId: currentUserId }
        writeSessionValue(ACTIVE_BATTLE_KEY, null)
        writeSessionValue(PENDING_REWARD_KEY, null)
        if (data.finished) {
          writeSessionValue(activeBattleKey, null)
          if (data.winnerParty) writeSessionValue(pendingRewardKey, persisted)
          else writeSessionValue(pendingRewardKey, null)
        } else {
          writeSessionValue(activeBattleKey, persisted)
        }
      } catch (restoreError) {
        if (cancelled) return
        writeSessionValue(activeBattleKey, null)
        writeSessionValue(pendingRewardKey, null)
        writeSessionValue(ACTIVE_BATTLE_KEY, null)
        writeSessionValue(PENDING_REWARD_KEY, null)
        setError(restoreError.status === 404
          ? 'La batalla guardada ya no está disponible en el servidor.'
          : restoreError.message || 'No se pudo recuperar la batalla.')
      }
    }
    restoreBattle()
    return () => { cancelled = true }
  }, [currentUserId, activeBattleKey, pendingRewardKey])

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
    try {
      const data = await createBattle({ type: enemy.kind, typeId: enemy.id })
      setSelected(enemy)
      setEnemySelection(enemy)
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
      setBusy(false)
    }
  }

  async function handleClaimBattleReward() {
    if (!battle?.battleId) return
    setBusy(true)
    setError('')
    try {
      const reward = await claimBattle(battle.battleId)
      if (reward?.status !== 'OK') throw new Error('El servidor no pudo reclamar la recompensa.')
      clearCachedData()
      writeSessionValue(activeBattleKey, null)
      writeSessionValue(pendingRewardKey, null)
      notifyReward?.({ xp: reward.xp ?? 0, gold: reward.gold ?? 0 })
      await refreshPlayer?.()
      setRefreshVersion((version) => version + 1)
      setActiveBattles((current) => current.filter((item) => item.battleId !== battle.battleId))
      setBattle(null)
      setEnemySelection(null)
      traceRef.current = []
      setBattleTrace([])
      return reward
    } catch (claimError) {
      setError(claimError.message || 'No se pudo reclamar la recompensa.')
      return null
    } finally {
      setBusy(false)
    }
  }

  const handleClaimReward = handleClaimBattleReward

  async function handleJoinBattle(battleId, side) {
    if (currentUserId == null) {
      setError('Espera a que se cargue tu personaje antes de unirte a una batalla.')
      return null
    }
    setBusy(true)
    setError('')
    try {
      const data = await joinBattle(battleId, side)
      if (!['JOINED', 'ALREADY_JOINED'].includes(data.status)) {
        setError(data.trace?.join(' ') || 'No se pudo unir al equipo seleccionado.')
        return null
      }
      const enemyMember = [...(data.partyA ?? []), ...(data.partyB ?? [])]
        .find((member) => member.fighterType === 'Monster' || member.fighterType === 'Boss')
      const metadata = ENEMIES.find((enemy) => enemy.kind === enemyMember?.fighterType?.toLowerCase()
        && enemy.name === enemyMember?.name)
      if (metadata) {
        setSelected(metadata)
        setEnemySelection(metadata)
      }
      applyBattleResponse(data, metadata ?? enemyMeta)
      return data
    } catch (joinError) {
      setError(joinError.message || 'No se pudo unir a la batalla.')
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
      traceRef.current = []
      setBattleTrace([])
      applyBattleResponse(data, metadata ?? ENEMIES[0])
      return data
    } catch (resumeError) {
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
      setEnemySelection(null)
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
                Combate PvE · {enemyMeta?.kind === 'boss' ? 'Jefe' : 'Monstruo'}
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
                    active={canAct && String(member.memberId) === String(ownMember?.memberId)} icon="⚔️" />
                ))}
              </div>
              <div className="pt-8 text-lg font-black text-white sm:pt-12 sm:text-2xl">VS</div>
              <div className="space-y-3">
                {teamB.map((member) => (
                  <FighterCard key={member.memberId} member={member}
                    active={false} icon={enemyMeta?.icon ?? '👾'} />
                ))}
              </div>
            </div>
          </div>

          {!isFinished && (
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-100 bg-white p-4 lg:col-span-2">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-bold text-slate-800">Acciones</h2>
                  <span className="text-xs text-slate-400">Las acciones y resultados los determina el servidor.</span>
                </div>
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
                    <div className="rounded-2xl bg-violet-50 p-3"><p className="font-bold text-violet-600">+{battle.xpReward ?? 0} XP</p><p className="text-xs text-violet-400">Experiencia</p></div>
                    <div className="rounded-2xl bg-amber-50 p-3"><p className="font-bold text-amber-600">+{battle.goldReward ?? 0} oro</p><p className="text-xs text-amber-400">Oro</p></div>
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
          if (Number.isInteger(parsedId) && parsedId > 0) handleJoinBattle(parsedId, joinSide)
          else setError('Introduce un ID de batalla válido.')
        }}>
        <label className="flex-1 text-xs font-semibold text-slate-600">
          ID de batalla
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
          Recuperar / unirse
        </button>
      </form>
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
