import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { awardPomodoroXp } from '../services/pomodoro.js'
import {
  addPomodoroElapsed,
  fetchOtherDevicePomodoroStats,
  getPomodoroDeviceId,
  loadPomodoroStats,
  mergePomodoroStats,
  savePomodoroStats,
  summarizePomodoroStats,
  syncPomodoroStats,
} from '../services/pomodoroStats.js'
import { toIsoDate } from '../utils/week.js'
import '../styles/pomodoro.css'

const PRESETS = [
  { label: '25/5', work: 25, rest: 5 },
  { label: '50/10', work: 50, rest: 10 },
]

const ROUTINES = [
  { label: '25/5', name: 'Estudio', work: 25, rest: 5 },
  { label: '90/15', name: 'Súper enfoque', work: 90, rest: 15 },
]
const EMPTY_STATS = {}

export default function PomodoroPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { player, refreshPlayer } = useOutletContext()
  const statsOwner = player?.username ?? ''
  const [deviceId] = useState(getPomodoroDeviceId)
  const [workMinutes, setWorkMinutes] = useState('25')
  const [restMinutes, setRestMinutes] = useState('5')
  const [selectedPreset, setSelectedPreset] = useState(0)
  const [customOpen, setCustomOpen] = useState(false)
  const [phase, setPhase] = useState('work')
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [completedRounds, setCompletedRounds] = useState(0)
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const [ended, setEnded] = useState(false)
  const [awardPending, setAwardPending] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [statsRange, setStatsRange] = useState('today')
  const [pomodoroStatsByOwner, setPomodoroStatsByOwner] = useState({})
  const [remoteStatsByOwner, setRemoteStatsByOwner] = useState({})
  const [statsStorageErrors, setStatsStorageErrors] = useState({})
  const [statsSyncErrors, setStatsSyncErrors] = useState({})
  const [statsFetchErrors, setStatsFetchErrors] = useState({})
  const phaseRef = useRef('work')
  const deadlineRef = useRef(0)
  const pausedAtRef = useRef(null)
  const lastActivityAtRef = useRef(null)
  const lastStatsSyncAtRef = useRef(0)
  const pomodoroStatsByOwnerRef = useRef({})
  const taskTitle = location.state?.taskTitle
  const storedStats = useMemo(() => loadPomodoroStats(statsOwner), [statsOwner])
  const localPomodoroStats = pomodoroStatsByOwner[statsOwner] ?? storedStats.entries
  const remotePomodoroStats = remoteStatsByOwner[statsOwner] ?? EMPTY_STATS
  const pomodoroStats = useMemo(
    () => mergePomodoroStats(localPomodoroStats, remotePomodoroStats),
    [localPomodoroStats, remotePomodoroStats],
  )
  const statsError = (
    (statsStorageErrors[statsOwner] ?? storedStats.error)
    || (statsSyncErrors[statsOwner] ?? false)
    || (statsFetchErrors[statsOwner] ?? false)
    || !deviceId
  )

  useEffect(() => {
    if (!statsOwner || !deviceId) return undefined

    let active = true
    const fetchRemoteStats = () => {
      const now = new Date()
      const from = toIsoDate(new Date(now.getFullYear(), now.getMonth(), 1))
      const to = toIsoDate(now)
      fetchOtherDevicePomodoroStats(deviceId, from, to)
        .then((entries) => {
          if (!active) return
          const remote = Object.fromEntries(entries.map((entry) => [
            entry.localDate,
            { focusedMs: entry.focusedMs, restingMs: entry.restingMs },
          ]))
          setRemoteStatsByOwner((current) => ({ ...current, [statsOwner]: remote }))
          setStatsFetchErrors((current) => ({ ...current, [statsOwner]: false }))
        })
        .catch(() => {
          if (active) setStatsFetchErrors((current) => ({ ...current, [statsOwner]: true }))
        })
    }

    syncPomodoroStats(deviceId, storedStats.entries)
      .then(() => {
        if (active) setStatsSyncErrors((current) => ({ ...current, [statsOwner]: false }))
      })
      .catch(() => {
        if (active) setStatsSyncErrors((current) => ({ ...current, [statsOwner]: true }))
      })
    fetchRemoteStats()
    const interval = window.setInterval(fetchRemoteStats, 60_000)

    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [deviceId, statsOwner, storedStats.entries])

  const recordActivityUntil = useCallback((now, updateView = true, forceSync = false) => {
    let cursor = lastActivityAtRef.current
    if (cursor === null || now <= cursor) return
    const phaseBoundary = deadlineRef.current
    if (now - cursor < 1000 && now < phaseBoundary && !forceSync) return

    let currentPhase = phaseRef.current
    let phaseDeadline = deadlineRef.current
    let nextStats = pomodoroStatsByOwnerRef.current[statsOwner]
      ?? loadPomodoroStats(statsOwner).entries

    while (cursor < now) {
      const segmentEnd = Math.min(now, phaseDeadline)
      nextStats = addPomodoroElapsed(nextStats, cursor, segmentEnd, currentPhase)
      cursor = segmentEnd
      if (cursor >= phaseDeadline && cursor < now) {
        currentPhase = currentPhase === 'work' ? 'rest' : 'work'
        phaseDeadline += Number(currentPhase === 'work' ? workMinutes : restMinutes) * 60_000
      }
    }

    lastActivityAtRef.current = now
    pomodoroStatsByOwnerRef.current = {
      ...pomodoroStatsByOwnerRef.current,
      [statsOwner]: nextStats,
    }
    if (updateView) {
      setPomodoroStatsByOwner((current) => ({ ...current, [statsOwner]: nextStats }))
    }
    const saved = savePomodoroStats(statsOwner, nextStats)
    if (updateView) {
      setStatsStorageErrors((current) => ({ ...current, [statsOwner]: !saved }))
    }
    if (deviceId && (forceSync || now - lastStatsSyncAtRef.current >= 30_000 || now >= phaseBoundary)) {
      lastStatsSyncAtRef.current = now
      syncPomodoroStats(deviceId, nextStats)
        .then(() => {
          if (updateView) setStatsSyncErrors((current) => ({ ...current, [statsOwner]: false }))
        })
        .catch(() => {
          if (updateView) setStatsSyncErrors((current) => ({ ...current, [statsOwner]: true }))
        })
    }
  }, [deviceId, restMinutes, statsOwner, workMinutes])

  const tickTimer = useCallback((now) => {
    recordActivityUntil(now)
    let phaseNow = phaseRef.current
    let deadline = deadlineRef.current
    let finishedRounds = 0
    let transitions = 0

    while (deadline <= now) {
      phaseNow = phaseNow === 'work' ? 'rest' : 'work'
      if (phaseNow === 'rest') finishedRounds += 1
      deadline += Number(phaseNow === 'work' ? workMinutes : restMinutes) * 60_000
      transitions += 1
    }

    if (transitions > 0) {
      phaseRef.current = phaseNow
      deadlineRef.current = deadline
      setPhase(phaseNow)
      if (finishedRounds > 0) setCompletedRounds((rounds) => rounds + finishedRounds)
      setNotice(phaseNow === 'rest' ? 'Intervalo completado. Tómate un descanso.' : 'Descanso terminado. ¡A concentrarse!')
    }
    setSecondsLeft(Math.max(0, Math.ceil((deadline - now) / 1000)))
  }, [recordActivityUntil, restMinutes, workMinutes])

  useEffect(() => {
    if (!running) return undefined

    const interval = window.setInterval(() => tickTimer(Date.now()), 250)
    return () => {
      recordActivityUntil(Date.now(), false, true)
      window.clearInterval(interval)
    }
  }, [recordActivityUntil, running, tickTimer])

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  function choosePreset(index) {
    setSelectedPreset(index)
    setWorkMinutes(String(PRESETS[index].work))
    setRestMinutes(String(PRESETS[index].rest))
    phaseRef.current = 'work'
    setPhase('work')
    setSecondsLeft(PRESETS[index].work * 60)
    setEnded(false)
    setNotice('')
    setError('')
  }

  function chooseRoutine(routine) {
    setWorkMinutes(String(routine.work))
    setRestMinutes(String(routine.rest))
    setSelectedPreset(PRESETS.findIndex((preset) => preset.work === routine.work && preset.rest === routine.rest))
    phaseRef.current = 'work'
    setPhase('work')
    setSecondsLeft(routine.work * 60)
    setEnded(false)
    setNotice('')
    setCustomOpen(false)
    setError('')
  }

  function updateDuration(setValue, value) {
    setValue(value)
    setSelectedPreset(-1)
    if (setValue === setWorkMinutes && Number(value) > 0) {
      phaseRef.current = 'work'
      setPhase('work')
      setSecondsLeft(Number(value) * 60)
      setEnded(false)
      setNotice('')
    }
  }

  function startTimer(event) {
    event.preventDefault()
    if (!statsOwner) {
      setError('No se pudieron cargar las estadísticas de este usuario.')
      return
    }
    const work = Number(workMinutes)
    const rest = Number(restMinutes)
    if (!Number.isInteger(work) || !Number.isInteger(rest) || work < 1 || rest < 1 || work > 120 || rest > 120) {
      setError('El estudio y el descanso deben durar entre 1 y 120 minutos.')
      return
    }

    setError('')
    setNotice('')
    setCompletedRounds(0)
    setEnded(false)
    setPaused(false)
    pausedAtRef.current = null
    setAwardPending(false)
    phaseRef.current = 'work'
    setPhase('work')
    setSecondsLeft(work * 60)
    const now = Date.now()
    lastActivityAtRef.current = now
    lastStatsSyncAtRef.current = now
    deadlineRef.current = now + work * 60_000
    setRunning(true)
  }

  async function finishTimer() {
    if (busy) return
    if (running) recordActivityUntil(Date.now(), true, true)
    setRunning(false)
    setPaused(false)
    pausedAtRef.current = null
    setError('')
    if (completedRounds === 0) {
      setEnded(true)
      setNotice('No has completado ningún intervalo; no se ha añadido XP.')
      return
    }

    setAwardPending(true)
    setBusy(true)
    try {
      const awardedXp = await awardPomodoroXp(completedRounds)
      setAwardPending(false)
      setEnded(true)
      setNotice(`Sesión terminada. Has ganado ${awardedXp} XP.`)
      await refreshPlayer()
    } catch {
      setError('No se pudo guardar la XP. Pulsa «Reintentar» para volver a intentarlo.')
    } finally {
      setBusy(false)
    }
  }

  function pauseTimer() {
    const now = Date.now()
    tickTimer(now)
    pausedAtRef.current = now
    setRunning(false)
    setPaused(true)
    setNotice('Temporizador pausado.')
  }

  function resumeTimer() {
    const now = Date.now()
    if (pausedAtRef.current !== null) {
      deadlineRef.current += now - pausedAtRef.current
      lastActivityAtRef.current = now
    }
    pausedAtRef.current = null
    setPaused(false)
    setRunning(true)
    setNotice('')
  }

  function resetTimer() {
    setRunning(false)
    setPaused(false)
    pausedAtRef.current = null
    setCompletedRounds(0)
    setEnded(false)
    setAwardPending(false)
    setError('')
    setNotice('')
    setPhase('work')
    phaseRef.current = 'work'
    setSecondsLeft(Number(workMinutes) * 60)
  }

  const isSessionVisible = running || paused || awardPending
  const phaseLabel = phase === 'rest' ? 'Descanso' : 'Estudio'
  const phaseDuration = Number(phase === 'rest' ? restMinutes : workMinutes) * 60
  const progress = phaseDuration > 0
    ? (isSessionVisible || ended
      ? Math.min(1, Math.max(0, secondsLeft / phaseDuration))
      : 1)
    : 0
  const endpointAngle = -Math.PI / 2 - progress * 2 * Math.PI
  const endpointX = 110 + 86 * Math.cos(endpointAngle)
  const endpointY = 110 + 86 * Math.sin(endpointAngle)
  const arcPath = progress > 0 && progress < 1
    ? `M 110 24 A 86 86 0 ${progress > 0.5 ? 1 : 0} 0 ${endpointX.toFixed(3)} ${endpointY.toFixed(3)}`
    : ''
  const statsTotals = useMemo(
    () => summarizePomodoroStats(pomodoroStats, statsRange),
    [pomodoroStats, statsRange],
  )
  const focusedMinutes = Math.floor(statsTotals.focusedMs / 60_000)
  const restingMinutes = Math.floor(statsTotals.restingMs / 60_000)

  return (
    <main className="pomodoro-page">
      <h1 className="visually-hidden">Temporizador Pomodoro</h1>
      <header className="pomodoro-top">
        <button
          type="button"
          className="pomodoro-back"
          aria-label="Volver"
          onClick={() => navigate(-1)}
        >
          ‹
        </button>
        <div className="pomodoro-modes" role="group" aria-label="Modos predefinidos">
          {PRESETS.map((preset, index) => (
            <button
              key={preset.label}
              type="button"
              aria-pressed={selectedPreset === index}
              disabled={isSessionVisible}
              onClick={() => choosePreset(index)}
              className="pomodoro-mode"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </header>

      <form onSubmit={startTimer}>
        <section className="pomodoro-timer-card" aria-label="Temporizador de concentración">
          <h2 className="pomodoro-timer-heading">
            {phaseLabel}
            {taskTitle && <span className="pomodoro-task-name">Tarea: {taskTitle}</span>}
          </h2>
          <div
            className="pomodoro-ring-wrap"
            role="img"
            aria-label={`Progreso del intervalo: ${Math.round(progress * 100)} %`}
          >
            <svg className="pomodoro-ring" viewBox="0 0 220 220" aria-hidden="true">
              <circle className="pomodoro-ring-track" cx="110" cy="110" r="86" />
              {progress === 1 ? (
                <circle className="pomodoro-ring-progress" cx="110" cy="110" r="86" />
              ) : progress > 0 ? (
                <path className="pomodoro-ring-progress" d={arcPath} />
              ) : null}
            </svg>
            <div className="pomodoro-ring-center" aria-hidden="true">
              <span>{phaseLabel}</span>
              <span>{phase === 'rest' ? `${restMinutes} min` : `${workMinutes} min`}</span>
            </div>
          </div>
          <p className="pomodoro-clock" aria-live="off">{formatTime(secondsLeft)}</p>
          <div
            className="pomodoro-round-dots"
            role="img"
            aria-label={`Intervalos de trabajo completados: ${completedRounds}`}
          >
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={`pomodoro-round-dot${index < completedRounds ? ' is-complete' : ''}`}
              />
            ))}
          </div>
        </section>

        <div className="pomodoro-actions">
          {isSessionVisible ? (
            <>
              <p className="pomodoro-session-end">
                {completedRounds} {completedRounds === 1 ? 'intervalo completado' : 'intervalos completados'} · {completedRounds * 5} XP al terminar
              </p>
              {(running || paused) && (
                <button
                  type="button"
                  onClick={paused ? resumeTimer : pauseTimer}
                  className="pomodoro-action pomodoro-action-pause"
                >
                  {paused ? 'Reanudar' : 'Pausar temporizador'}
                </button>
              )}
              <button
                type="button"
                onClick={finishTimer}
                disabled={busy}
                className="pomodoro-action pomodoro-action-finish"
              >
                {busy ? 'Guardando…' : awardPending ? 'Reintentar' : 'Terminar y añadir XP'}
              </button>
            </>
          ) : ended ? (
            <button
              type="button"
              onClick={resetTimer}
              className="pomodoro-action pomodoro-action-start"
            >
              Nuevo temporizador
            </button>
          ) : (
            <>
              <button
                type="submit"
                className="pomodoro-action pomodoro-action-start"
                disabled={!statsOwner}
              >
                Empezar
              </button>
              <button
                type="button"
                onClick={resetTimer}
                className="pomodoro-action pomodoro-action-reset"
              >
                Restablecer
              </button>
            </>
          )}
        </div>

        {!isSessionVisible && (
          <section aria-labelledby="pomodoro-routines-title">
            <div className="pomodoro-custom-head">
              <h2 id="pomodoro-routines-title">Tus rutinas</h2>
              <button
                type="button"
                className="pomodoro-custom-toggle"
                aria-label={customOpen ? 'Ocultar configuración personalizada' : 'Configurar duración personalizada'}
                aria-expanded={customOpen}
                onClick={() => setCustomOpen((open) => !open)}
              >
                {customOpen ? '−' : '+'}
              </button>
            </div>
            <div className="pomodoro-routines">
              {ROUTINES.map((routine, index) => {
                const active = Number(workMinutes) === routine.work && Number(restMinutes) === routine.rest
                return (
                  <button
                    key={routine.label}
                    type="button"
                    className={`pomodoro-routine${index === 1 ? ' is-highlight' : ''}`}
                    aria-pressed={active}
                    onClick={() => chooseRoutine(routine)}
                  >
                    <span>{routine.label}</span>
                    <span>{routine.name}</span>
                  </button>
                )
              })}
            </div>
            {customOpen && (
              <div className="pomodoro-custom-fields">
                <label className="pomodoro-duration-field">
                  Estudio (minutos)
                  <input
                    type="number"
                    min="1"
                    max="120"
                    required
                    value={workMinutes}
                    onChange={(event) => updateDuration(setWorkMinutes, event.target.value)}
                  />
                </label>
                <label className="pomodoro-duration-field">
                  Descanso (minutos)
                  <input
                    type="number"
                    min="1"
                    max="120"
                    required
                    value={restMinutes}
                    onChange={(event) => updateDuration(setRestMinutes, event.target.value)}
                  />
                </label>
                <p className="pomodoro-custom-note">Este ajuste solo se aplica a la sesión actual.</p>
              </div>
            )}
          </section>
        )}

        {notice && <p className="pomodoro-feedback is-notice" role="status">{notice}</p>}
        {error && <p className="pomodoro-feedback is-error" role="alert">{error}</p>}
      </form>

      <section className="pomodoro-stats" aria-labelledby="pomodoro-stats-title">
        <h2 id="pomodoro-stats-title">Tiempo total enfocado</h2>
        <div className="pomodoro-stats-ranges" role="group" aria-label="Periodo de estadísticas">
          {[
            { id: 'today', label: 'Hoy' },
            { id: 'week', label: 'Semana' },
            { id: 'month', label: 'Mes' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className="pomodoro-stats-range"
              aria-pressed={statsRange === item.id}
              onClick={() => setStatsRange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="pomodoro-stats-value">
          <div className="pomodoro-stats-number">
            <strong>{focusedMinutes}</strong>
            <span>min</span>
          </div>
          <p>Enfocado</p>
        </div>
        <div className="pomodoro-stats-value">
          <div className="pomodoro-stats-number">
            <strong>{restingMinutes}</strong>
            <span>min</span>
          </div>
          <p>Descansando</p>
        </div>
        <p className="pomodoro-stats-note">Estadísticas sincronizadas con tu cuenta.</p>
        {statsError && (
          <p className="pomodoro-stats-error" role="status">
            No se pudieron sincronizar las estadísticas; se volverá a intentar al regresar.
          </p>
        )}
      </section>

      <p className="pomodoro-disclaimer">
        Cada intervalo de estudio completado concede 5 XP al terminar la sesión. Si sales o recargas, el temporizador no se guarda.
      </p>
    </main>
  )
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}
