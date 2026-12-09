import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import { awardPomodoroXp } from '../services/pomodoro.js'
import '../styles/pomodoro.css'

const PRESETS = [
  { label: '25/5', work: 25, rest: 5 },
  { label: '50/10', work: 50, rest: 10 },
]

const ROUTINES = [
  { label: '25/5', name: 'Estudio', work: 25, rest: 5 },
  { label: '90/15', name: 'Súper enfoque', work: 90, rest: 15 },
]

export default function PomodoroPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { refreshPlayer } = useOutletContext()
  const [workMinutes, setWorkMinutes] = useState('25')
  const [restMinutes, setRestMinutes] = useState('5')
  const [selectedPreset, setSelectedPreset] = useState(0)
  const [customOpen, setCustomOpen] = useState(false)
  const [phase, setPhase] = useState('work')
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [completedRounds, setCompletedRounds] = useState(0)
  const [running, setRunning] = useState(false)
  const [ended, setEnded] = useState(false)
  const [awardPending, setAwardPending] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const phaseRef = useRef('work')
  const deadlineRef = useRef(0)
  const taskTitle = location.state?.taskTitle

  useEffect(() => {
    if (!running) return undefined

    const tick = () => {
      const now = Date.now()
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
        setNotice(phaseNow === 'rest' ? 'Ronda completada. Tómate un descanso.' : 'Descanso terminado. ¡A concentrarse!')
      }
      setSecondsLeft(Math.max(0, Math.ceil((deadline - now) / 1000)))
    }

    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [restMinutes, running, workMinutes])

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  function choosePreset(index) {
    setSelectedPreset(index)
    setWorkMinutes(String(PRESETS[index].work))
    setRestMinutes(String(PRESETS[index].rest))
  }

  function chooseRoutine(routine) {
    setWorkMinutes(String(routine.work))
    setRestMinutes(String(routine.rest))
    setSelectedPreset(PRESETS.findIndex((preset) => preset.work === routine.work && preset.rest === routine.rest))
    setCustomOpen(false)
    setError('')
  }

  function updateDuration(setValue, value) {
    setValue(value)
    setSelectedPreset(-1)
  }

  function startTimer(event) {
    event.preventDefault()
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
    setAwardPending(false)
    phaseRef.current = 'work'
    setPhase('work')
    setSecondsLeft(work * 60)
    deadlineRef.current = Date.now() + work * 60_000
    setRunning(true)
  }

  async function finishTimer() {
    if (busy) return
    setRunning(false)
    setError('')
    if (completedRounds === 0) {
      setEnded(true)
      setNotice('No has completado ninguna ronda; no se ha añadido XP.')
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
      setError('No se pudo guardar la XP. Pulsa “Reintentar” para volver a intentarlo.')
    } finally {
      setBusy(false)
    }
  }

  function resetTimer() {
    setCompletedRounds(0)
    setEnded(false)
    setAwardPending(false)
    setError('')
    setNotice('')
    setPhase('work')
    phaseRef.current = 'work'
    setSecondsLeft(Number(workMinutes) * 60)
  }

  const isSessionVisible = running || awardPending
  const phaseLabel = phase === 'rest' ? 'Descanso' : 'Estudio'
  const phaseDuration = Number(phase === 'rest' ? restMinutes : workMinutes) * 60
  const progress = phaseDuration > 0
    ? (isSessionVisible || ended
      ? Math.min(1, Math.max(0, secondsLeft / phaseDuration))
      : 1)
    : 0
  const progressStartAngle = -Math.PI / 2 - (1 - progress) * 2 * Math.PI
  const progressStartX = 110 + 86 * Math.cos(progressStartAngle)
  const progressStartY = 110 + 86 * Math.sin(progressStartAngle)
  const progressPath = progress > 0 && progress < 1
    ? `M ${progressStartX.toFixed(3)} ${progressStartY.toFixed(3)} A 86 86 0 ${progress > 0.5 ? 1 : 0} 0 110 24`
    : ''
  const roundDots = Array.from({ length: 4 }, (_, index) => index)

  return (
    <main className="pomodoro-page">
      <h1 className="sr-only">Temporizador Pomodoro</h1>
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
                <path className="pomodoro-ring-progress" d={progressPath} />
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
            {roundDots.map((index) => (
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
              <button type="submit" className="pomodoro-action pomodoro-action-start">
                Empezar
              </button>
              <button
                type="button"
                onClick={() => choosePreset(0)}
                className="pomodoro-action pomodoro-action-reset"
              >
                Restablecer
              </button>
            </>
          )}
        </div>

        {!isSessionVisible && !ended && (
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

      <p className="pomodoro-disclaimer">
        Cada intervalo de estudio completado concede 5 XP al terminar la sesión. Si sales o recargas, el temporizador no se guarda.
      </p>
    </main>
  )
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}
