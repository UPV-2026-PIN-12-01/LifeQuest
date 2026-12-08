import { useState } from 'react'
import SheetOverlay, { sheetDate, sheetTime } from '../xek/SheetOverlay.jsx'
import { createChallenge } from '../../services/challenges.js'
import { toIsoDate } from '../../utils/week.js'

const CONDITIONS = [
  {
    name: 'Tiempo riguroso',
    description: 'Completa la tarea respetando estrictamente el tiempo establecido.',
    difficulty: 'EASY',
    reward: [25, 10],
  },
  {
    name: 'No pedir ayuda',
    description: 'Resuelve la actividad sin solicitar ayuda a nadie.',
    difficulty: 'NORMAL',
    reward: [40, 15],
  },
  {
    name: 'No mirar el móvil',
    description: 'No consultar el móvil durante toda la sesión.',
    difficulty: 'HARD',
    reward: [75, 25],
  },
  {
    name: 'Sin interrupciones',
    description: 'Completa la actividad sin ninguna interrupción externa.',
    difficulty: 'HARD',
    reward: [75, 25],
  },
  {
    name: 'No usar solucionario',
    description: 'Resolver los ejercicios sin consultar las soluciones.',
    difficulty: 'HARD',
    reward: [75, 25],
  },
  {
    name: 'Método nuevo',
    description: 'Resolver utilizando un método que no hayas utilizado anteriormente.',
    difficulty: 'VERY HARD',
    reward: [120, 40],
  },
]

const CUSTOM_INDEX = CONDITIONS.length
const DIFFICULTIES = [
  { value: 'EASY', label: 'Fácil', reward: [25, 10] },
  { value: 'NORMAL', label: 'Normal', reward: [40, 15] },
  { value: 'HARD', label: 'Difícil', reward: [75, 25] },
  { value: 'VERY HARD', label: 'Muy difícil', reward: [120, 40] },
]

export default function ChallengeFormModal({ tasks, loading, todayCount = 0, onClose, onCreated }) {
  const [taskId, setTaskId] = useState(tasks[0]?.id ? String(tasks[0].id) : '')
  const [conditionIndex, setConditionIndex] = useState(0)
  const [customName, setCustomName] = useState('')
  const [customDescription, setCustomDescription] = useState('')
  const [customDifficulty, setCustomDifficulty] = useState('NORMAL')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const selectedTaskId = tasks.some((task) => String(task.id) === taskId)
    ? taskId
    : (tasks[0]?.id ? String(tasks[0].id) : '')
  const condition = conditionIndex === CUSTOM_INDEX
    ? {
      name: customName.trim(),
      description: customDescription.trim(),
      difficulty: customDifficulty,
      reward: DIFFICULTIES.find((difficulty) => difficulty.value === customDifficulty).reward,
    }
    : CONDITIONS[conditionIndex]
  const selectedTask = tasks.find((task) => String(task.id) === selectedTaskId)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!selectedTaskId) {
      setError('Selecciona una tarea programada.')
      return
    }
    if (conditionIndex === CUSTOM_INDEX && (!condition.name || !condition.description)) {
      setError('Escribe un nombre y describe tu condición personalizada.')
      return
    }

    setBusy(true)
    setError(null)
    try {
      await createChallenge({
        name: condition.name,
        description: condition.description,
        difficulty: condition.difficulty,
        taskId: Number(selectedTaskId),
        requirement: condition.description,
      })
      onCreated()
    } catch (requestError) {
      setError(requestError.message === 'Internal Server Error'
        ? 'El servidor no pudo crear el desafío. Reinicia el backend y revisa sus logs.'
        : requestError.message || 'No se pudo crear el desafío.')
      setBusy(false)
    }
  }

  return (
    <SheetOverlay titleId="challenge-modal-title" sheetClassName="is-challenge" onClose={onClose}>
      <form className="xek-sheet-form" onSubmit={handleSubmit} noValidate>
        <header className="xek-sheet-head">
          <div>
            <h2 id="challenge-modal-title">Crear desafío</h2>
            <p className="xek-sheet-sub">Desafíos de hoy: {todayCount} / 3</p>
          </div>
          <button type="button" className="xek-sheet-close" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </header>

        <div className="xek-sheet-fields">
          {loading ? (
            <p className="xek-sheet-empty">Cargando tus tareas programadas…</p>
          ) : tasks.length === 0 ? (
            <p className="xek-sheet-empty">
              No tienes tareas programadas disponibles esta semana. Crea una tarea nueva o elige una que no esté vinculada a otro desafío.
            </p>
          ) : (
            <>
              <span className="xek-sheet-label">Tarea</span>
              <label className="xek-sheet-task-pick">
                <span className="xek-sheet-task-copy">
                  <strong>{selectedTask?.title ?? 'Selecciona una tarea'}</strong>
                  <small>{selectedTask ? taskWhen(selectedTask) : ''}</small>
                </span>
                <span className="xek-sheet-chevron" aria-hidden="true">›</span>
                <select value={selectedTaskId} onChange={(event) => setTaskId(event.target.value)} required>
                  {tasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title} [{task.status === 'completed' ? 'Completada' : 'Programada'}]
                    </option>
                  ))}
                </select>
              </label>

              <div className="xek-sheet-field" role="radiogroup" aria-label="Condición del desafío">
                <span className="xek-sheet-label">Condición del desafío</span>
                <div className="xek-sheet-chips">
                  {CONDITIONS.map((option, index) => (
                    <label
                      key={option.name}
                      className={`xek-sheet-chip${conditionIndex === index ? ' is-on' : ''}`}
                    >
                      <input
                        type="radio"
                        name="challenge-condition"
                        checked={conditionIndex === index}
                        onChange={() => setConditionIndex(index)}
                      />
                      <span>{option.name}</span>
                    </label>
                  ))}
                  <label
                    className={`xek-sheet-chip is-dashed${conditionIndex === CUSTOM_INDEX ? ' is-on' : ''}`}
                  >
                    <input
                      type="radio"
                      name="challenge-condition"
                      checked={conditionIndex === CUSTOM_INDEX}
                      onChange={() => setConditionIndex(CUSTOM_INDEX)}
                    />
                    <span>Personalizada</span>
                  </label>
                </div>
              </div>

              {conditionIndex === CUSTOM_INDEX ? (
                <div className="xek-sheet-custom">
                  <label className="xek-sheet-field">
                    <span className="xek-sheet-label">Nombre de la condición</span>
                    <input
                      type="text"
                      value={customName}
                      maxLength={120}
                      onChange={(event) => setCustomName(event.target.value)}
                      placeholder="Ej. Trabajar sin interrupciones"
                    />
                  </label>
                  <label className="xek-sheet-field">
                    <span className="xek-sheet-label">Describe la condición</span>
                    <textarea
                      rows={1}
                      value={customDescription}
                      onChange={(event) => setCustomDescription(event.target.value)}
                      placeholder="Describe qué debes cumplir..."
                    />
                  </label>
                  <div className="xek-sheet-field" role="radiogroup" aria-label="Dificultad de tu condición">
                    <span className="xek-sheet-label">Dificultad de tu condición</span>
                    <div className="xek-sheet-chips">
                      {DIFFICULTIES.map((difficulty) => (
                        <label
                          key={difficulty.value}
                          className={`xek-sheet-chip${customDifficulty === difficulty.value ? ' is-on' : ''}`}
                        >
                          <input
                            type="radio"
                            name="custom-difficulty"
                            checked={customDifficulty === difficulty.value}
                            onChange={() => setCustomDifficulty(difficulty.value)}
                          />
                          <span>{difficulty.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="xek-sheet-detail">
                <h3>{condition.name || 'Condición personalizada'}</h3>
                <p>{condition.description || 'Describe qué debes cumplir.'}</p>
                <span className="xek-sheet-difficulty">{difficultyLabel(condition.difficulty)}</span>
              </div>

              <div className="xek-sheet-preview">
                <strong>+{condition.reward[0]} XP · +{condition.reward[1]} oro</strong>
              </div>
            </>
          )}

          {error && (
            <p className="xek-sheet-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="xek-sheet-fade" aria-hidden="true" />
        <button type="submit" className="xek-sheet-submit" disabled={busy || tasks.length === 0}>
          {busy ? 'Creando…' : 'Crear desafío'}
        </button>
      </form>
    </SheetOverlay>
  )
}

function difficultyLabel(difficulty) {
  return {
    EASY: 'Fácil',
    NORMAL: 'Normal',
    HARD: 'Difícil',
    'VERY HARD': 'Muy difícil',
  }[difficulty] || difficulty
}

function taskWhen(task) {
  const today = toIsoDate(new Date())
  const when = task.date === today ? 'Hoy' : sheetDate(task.date)
  return `${sheetTime(task.startTime)}–${sheetTime(task.endTime)} · ${when}`
}
