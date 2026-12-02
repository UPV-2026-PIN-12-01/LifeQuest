import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/focus.css'

const MODES = [
  { id: 'focus', label: 'Focus', seconds: 25 * 60 },
  { id: 'corto', label: 'Corto', seconds: 5 * 60 },
  { id: 'largo', label: 'Largo', seconds: 15 * 60 },
]

const ROUTINES = [
  { id: 'estudio', label: 'Estudio', ratio: '25/5' },
  { id: 'super', label: 'Súper focus', ratio: '90/15', hot: true },
]

function formatTime(total) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function FocusPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('focus')
  const [remaining, setRemaining] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [routine, setRoutine] = useState('estudio')
  const [range, setRange] = useState('hoy')
  const [focused] = useState(20)
  const [resting] = useState(5)
  const duration = MODES.find((item) => item.id === mode)?.seconds ?? 25 * 60

  useEffect(() => {
    if (!running) return undefined
    const id = window.setInterval(() => {
      setRemaining((current) => (current <= 1 ? 0 : current - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  function pickMode(next) {
    setMode(next)
    setRunning(false)
    setRemaining(MODES.find((item) => item.id === next)?.seconds ?? 25 * 60)
  }

  function handleStart() {
    if (remaining === 0) setRemaining(duration)
    setRunning(true)
  }

  function handleReset() {
    setRunning(false)
    setRemaining(duration)
  }

  function handleFinish() {
    setRunning(false)
    setRemaining(0)
  }

  const progress = duration === 0 ? 0 : remaining / duration
  const ring = 2 * Math.PI * 90

  return (
    <div className="focus-page">
      <div className="focus-top">
        <button type="button" className="focus-back" onClick={() => navigate(-1)} aria-label="Atrás">
          ‹
        </button>
        <div className="focus-modes" role="tablist" aria-label="Modo">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              className={mode === item.id ? 'focus-mode is-active' : 'focus-mode'}
              onClick={() => pickMode(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="focus-timer" aria-label="Temporizador">
        <p className="focus-timer-title">{routine === 'super' ? 'Súper focus' : 'Estudio'}</p>
        <div className="focus-ring-wrap">
          <div className="focus-ring">
            <svg className="focus-ring-svg" viewBox="0 0 220 220" aria-hidden="true">
              <circle className="focus-ring-track" cx="110" cy="110" r="90" />
              <circle
                className="focus-ring-value"
                cx="110"
                cy="110"
                r="90"
                strokeDasharray={ring}
                strokeDashoffset={ring * (1 - progress)}
              />
            </svg>
            {running ? null : (
              <div className="focus-pause" aria-hidden="true">
                <span />
                <span />
              </div>
            )}
          </div>
          <p className="focus-time">{formatTime(remaining)}</p>
        </div>
        <div className="focus-dots" aria-hidden="true">
          <i className="is-on" />
          <i />
          <i />
          <i />
        </div>
      </section>

      <div className="focus-actions">
        <button type="button" className="focus-btn focus-btn-start" onClick={handleStart}>
          Start
        </button>
        <button type="button" className="focus-btn focus-btn-reset" onClick={handleReset}>
          Reset
        </button>
        <button type="button" className="focus-btn focus-btn-finish" onClick={handleFinish}>
          Finish
        </button>
      </div>

      <div className="focus-routines-head">
        <h2>Tus rutinas</h2>
        <button type="button" className="focus-add" aria-label="Añadir rutina">
          +
        </button>
      </div>
      {ROUTINES.map((item) => (
        <button
          key={item.id}
          type="button"
          className={item.hot ? 'focus-routine is-hot' : 'focus-routine'}
          onClick={() => setRoutine(item.id)}
        >
          <span>{item.ratio}</span>
          <span>{item.label}</span>
        </button>
      ))}

      <div className="focus-stats-head">
        <h2>Tiempo total enfocado</h2>
        <div className="focus-range">
          {['hoy', 'semana', 'mes'].map((id) => (
            <button
              key={id}
              type="button"
              className={range === id ? 'is-active' : undefined}
              onClick={() => setRange(id)}
            >
              {id === 'hoy' ? 'Hoy' : id === 'semana' ? 'Semana' : 'Mes'}
            </button>
          ))}
        </div>
      </div>
      <div className="focus-stat">
        <div className="focus-stat-num">
          <strong>{focused}</strong>
          <span>min</span>
        </div>
        <p>Enfocado</p>
      </div>
      <div className="focus-stat">
        <div className="focus-stat-num">
          <strong>{resting}</strong>
          <span>min</span>
        </div>
        <p>Descansando</p>
      </div>
    </div>
  )
}
