import { useEffect, useRef, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import { awardPomodoroXp } from '../services/pomodoro.js'
import '../styles/pomodoro.css'

const PRESETS = [
  { label: '25/5', work: 25, rest: 5 },
  { label: '50/10', work: 50, rest: 10 },
]

export default function PomodoroPage() {
  const location = useLocation()
  const { refreshPlayer } = useOutletContext()
  const [workMinutes, setWorkMinutes] = useState('25')
  const [restMinutes, setRestMinutes] = useState('5')
  const [selectedPreset, setSelectedPreset] = useState(0)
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
    setPhase('work')
    phaseRef.current = 'work'
    setSecondsLeft(Number(workMinutes) * 60)
  }

  const isSessionVisible = running || awardPending
  const phaseLabel = phase === 'rest' ? 'Descanso' : 'Estudio'

  return (
    <main className="pomodoro-page mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:py-12">
      <header className="mb-7 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Modo concentración</h1>
        {taskTitle && <p className="mt-2 text-slate-600">Tarea: {taskTitle}</p>}
      </header>

      <section className="rounded-3xl border border-violet-100 bg-white p-5 shadow-lg sm:p-8">
        {isSessionVisible ? (
          <div className="text-center">
            <p className="font-semibold uppercase tracking-widest text-violet-700">{phaseLabel}</p>
            <p className="my-5 font-mono text-6xl font-bold tabular-nums text-slate-900 sm:text-8xl">
              {formatTime(secondsLeft)}
            </p>
            <p className="text-slate-600">Rondas completadas: {completedRounds}</p>
            <p className="mt-1 text-sm text-amber-700">XP base al terminar: {completedRounds * 5}</p>
            <button
              type="button"
              onClick={finishTimer}
              disabled={busy}
              className="pomodoro-button pomodoro-button-danger mt-7"
            >
              {busy ? 'Guardando…' : awardPending ? 'Reintentar' : 'Terminar y añadir XP'}
            </button>
          </div>
        ) : ended ? (
          <div className="py-4 text-center">
            <h2 className="text-2xl font-bold text-slate-900">Sesión terminada</h2>
            <p className="mt-2 text-slate-600">Rondas completadas: {completedRounds}</p>
            <button
              type="button"
              onClick={resetTimer}
              className="pomodoro-button mt-6"
            >
              Nuevo temporizador
            </button>
          </div>
        ) : (
          <form onSubmit={startTimer}>
            <p className="mb-3 text-center font-semibold text-slate-800">Elige un modo</p>
            <div className="mb-5 grid grid-cols-2 gap-3">
              {PRESETS.map((preset, index) => (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={selectedPreset === index}
                  onClick={() => choosePreset(index)}
                  className="pomodoro-button pomodoro-preset"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">
                Estudio (minutos)
                <input
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={workMinutes}
                  onChange={(event) => updateDuration(setWorkMinutes, event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Descanso (minutos)
                <input
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={restMinutes}
                  onChange={(event) => updateDuration(setRestMinutes, event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base"
                />
              </label>
            </div>
            <button
              type="submit"
              className="pomodoro-button mt-6 w-full"
            >
              Empezar
            </button>
          </form>
        )}

        {notice && <p className="mt-5 text-center text-sm text-emerald-700" role="status">{notice}</p>}
        {error && <p className="mt-5 text-center text-sm text-rose-700" role="alert">{error}</p>}
      </section>
      <p className="mt-4 text-center text-sm text-slate-500">
        Termina la sesión desde esta página para añadir la XP de las rondas completadas. Si recargas o sales, el temporizador no se guarda.
      </p>
    </main>
  )
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}
