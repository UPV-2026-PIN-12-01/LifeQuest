import { useState } from 'react'
import SheetOverlay, { sheetDate, sheetTime } from '../xek/SheetOverlay.jsx'
import { createTask, deleteTask, updateTask } from '../../services/tasks.js'
import {
  TASK_ACTIVITY_TYPES,
  TASK_COLORS,
  TASK_ICONS,
  TASK_PRIORITIES,
  activityById,
  activityStatsLabel,
  taskDurationMultiplier,
  XP_BY_PRIORITY,
} from '../../utils/taskOptions.js'
import { addDays, toIsoDate } from '../../utils/week.js'

const TITLE_MAX = 80
const PAST_START_GRACE_MS = 15 * 60_000
const MIN_DURATION_MS = 15 * 60_000

const SERVER_ERRORS = {
  'Task cannot start in the past': 'La misión no puede empezar en el pasado.',
  'Task must last at least 15 minutes': 'La misión tiene que durar al menos 15 minutos.',
  'Task cannot cross midnight UTC': 'De momento una misión no puede cruzar la medianoche UTC. Ajusta las horas.',
  'Task cannot be edited once it has started': 'Una misión que ya ha empezado no se puede editar.',
  'endTime must be after startTime': 'La hora de fin tiene que ser posterior a la de inicio.',
}

export default function TaskFormModal({ task, defaultDate, onClose, onSaved, player }) {
  const [form, setForm] = useState(() => initialForm(task, defaultDate))
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const taskStreak = Math.min(Math.max(Number(player?.taskStreak) || 0, 0), 10)
  const accountXpBoost = Math.min(Math.max(Number(player?.xpAccBoost) || 1, 1), 1.35)
  const isEdit = Boolean(task)
  const durationMinutes = getDurationMinutes(form.startTime, form.endTime)
  const durationMultiplier = taskDurationMultiplier(durationMinutes)
  const estimatedXp = Math.round(
    XP_BY_PRIORITY[form.priority] * durationMultiplier * accountXpBoost * (1 + taskStreak * 0.05),
  )
  const activity = activityById(form.activityType)

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setError(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = validate(form)
    if (problem) {
      setError(problem)
      return
    }
    setBusy(true)
    try {
      const body = { ...form, title: form.title.trim(), description: form.description.trim() }
      if (isEdit) {
        await updateTask(task.id, body)
      } else {
        await createTask(body)
      }
      onSaved()
    } catch (requestError) {
      setError(requestErrorMessage(requestError))
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setBusy(true)
    try {
      await deleteTask(task.id)
      onSaved()
    } catch (requestError) {
      setError(requestErrorMessage(requestError))
      setBusy(false)
    }
  }

  return (
    <SheetOverlay titleId="task-modal-title" onClose={onClose}>
      <form className="xek-sheet-form" onSubmit={handleSubmit} noValidate>
        <header className="xek-sheet-head">
          <div>
            <h2 id="task-modal-title">{isEdit ? 'Editar misión' : 'Añadir tarea'}</h2>
            <p className="xek-sheet-sub">
              {isEdit ? 'Editar misión' : 'Nueva misión'} · mínimo 15 min
            </p>
          </div>
          <button type="button" className="xek-sheet-close" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </header>

        <div className="xek-sheet-fields">
          <label className="xek-sheet-field">
            <span className="xek-sheet-label">Título</span>
            <input
              type="text"
              value={form.title}
              maxLength={TITLE_MAX}
              onChange={(event) => update('title', event.target.value)}
              placeholder="Repasar el tema 3"
              required
              autoFocus
            />
          </label>

          <label className="xek-sheet-field">
            <span className="xek-sheet-label">Descripción (opcional)</span>
            <textarea
              rows={1}
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              placeholder="Notas de la misión..."
            />
          </label>

          <div className="xek-sheet-time-row">
            <label className="xek-sheet-field">
              <span className="xek-sheet-label">Día</span>
              <span className="xek-sheet-time-pill">
                <span>{sheetDate(form.date)}</span>
                <input type="date" value={form.date} onChange={(event) => update('date', event.target.value)} required />
              </span>
            </label>
            <label className="xek-sheet-field">
              <span className="xek-sheet-label">Inicio</span>
              <span className="xek-sheet-time-pill">
                <span>{sheetTime(form.startTime)}</span>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(event) => update('startTime', event.target.value)}
                  required
                />
              </span>
            </label>
            <label className="xek-sheet-field">
              <span className="xek-sheet-label">Fin</span>
              <span className="xek-sheet-time-pill">
                <span>{sheetTime(form.endTime)}</span>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(event) => update('endTime', event.target.value)}
                  required
                />
              </span>
            </label>
          </div>

          <div className="xek-sheet-field" role="radiogroup" aria-label="Tipo de actividad">
            <span className="xek-sheet-label">Tipo de actividad</span>
            <div className="xek-sheet-chips">
              {TASK_ACTIVITY_TYPES.map((activityType) => (
                <label
                  key={activityType.id}
                  className={`xek-sheet-chip${form.activityType === activityType.id ? ' is-on' : ''}`}
                >
                  <input
                    type="radio"
                    name="activityType"
                    value={activityType.id}
                    checked={form.activityType === activityType.id}
                    onChange={() => update('activityType', activityType.id)}
                  />
                  <span>{activityType.label}</span>
                </label>
              ))}
            </div>
            <p className="xek-sheet-hint">
              {activity.label}: {activityStatsLabel(form.activityType)}
            </p>
          </div>

          <div className="xek-sheet-field" role="radiogroup" aria-label="Prioridad">
            <span className="xek-sheet-label">Prioridad</span>
            <div className="xek-sheet-priority">
              {TASK_PRIORITIES.map((priority) => (
                <label
                  key={priority.id}
                  className={`xek-sheet-priority-item${form.priority === priority.id ? ' is-on' : ''}`}
                >
                  <input
                    type="radio"
                    name="priority"
                    value={priority.id}
                    checked={form.priority === priority.id}
                    onChange={() => update('priority', priority.id)}
                  />
                  <span>
                    {priority.label}
                    <small>+{XP_BY_PRIORITY[priority.id]} XP</small>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="xek-sheet-meta">
            <div className="xek-sheet-field" role="radiogroup" aria-label="Icono">
              <span className="xek-sheet-label">Icono</span>
              <div className="xek-sheet-icons">
                {TASK_ICONS.map((icon) => (
                  <label key={icon} className={`xek-sheet-icon${form.icon === icon ? ' is-on' : ''}`}>
                    <input
                      type="radio"
                      name="icon"
                      value={icon}
                      checked={form.icon === icon}
                      onChange={() => update('icon', icon)}
                    />
                    <span>{icon}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="xek-sheet-field" role="radiogroup" aria-label="Color">
              <span className="xek-sheet-label">Color</span>
              <div className="xek-sheet-colors">
                {TASK_COLORS.map((color) => (
                  <label
                    key={color.id}
                    className={`xek-sheet-swatch task-color-${color.id}${form.color === color.id ? ' is-on' : ''}`}
                  >
                    <input
                      type="radio"
                      name="color"
                      value={color.id}
                      checked={form.color === color.id}
                      onChange={() => update('color', color.id)}
                      aria-label={color.label}
                    />
                    <span aria-hidden="true" />
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="xek-sheet-preview">
            <strong>
              ×{durationMultiplier.toLocaleString('es-ES', { maximumFractionDigits: 2 })} · {estimatedXp} XP estimada
            </strong>
            <span>Bonus por {durationHint(durationMinutes)} · antes del bonus de verificación</span>
          </div>

          {error && (
            <p className="xek-sheet-error" role="alert">
              {error}
            </p>
          )}
          {isEdit && (
            <button type="button" className="xek-sheet-delete" onClick={handleDelete} disabled={busy}>
              {confirmDelete ? '¿Seguro? Eliminar' : 'Eliminar'}
            </button>
          )}
        </div>

        <div className="xek-sheet-fade" aria-hidden="true" />
        <button type="submit" className="xek-sheet-submit" disabled={busy}>
          {isEdit ? 'Guardar cambios' : 'Crear misión'}
        </button>
      </form>
    </SheetOverlay>
  )
}

function initialForm(task, defaultDate) {
  if (task) {
    return {
      title: task.title,
      description: task.description ?? '',
      icon: task.icon || TASK_ICONS[0],
      color: task.color,
      date: task.date,
      startTime: task.startTime,
      endTime: task.endTime,
      priority: task.priority,
      activityType: task.activityType || 'STUDY',
    }
  }
  return {
    title: '',
    description: '',
    icon: TASK_ICONS[0],
    color: TASK_COLORS[0].id,
    ...defaultSlot(defaultDate),
    priority: 'medium',
    activityType: 'STUDY',
  }
}

function defaultSlot(defaultDate) {
  const now = new Date()
  const today = toIsoDate(now)
  const date = defaultDate || today
  const nextHour = now.getHours() + 1
  if (date !== today) {
    return { date, startTime: '09:00', endTime: '10:00' }
  }
  if (nextHour <= 22) {
    const pad = (hour) => `${String(hour).padStart(2, '0')}:00`
    return { date, startTime: pad(nextHour), endTime: pad(nextHour + 1) }
  }
  return { date: toIsoDate(addDays(now, 1)), startTime: '09:00', endTime: '10:00' }
}

function validate(form) {
  if (!form.title.trim()) return 'Ponle un título a la misión.'
  if (!form.date || !form.startTime || !form.endTime) return 'Elige el día y las horas.'
  if (form.endTime <= form.startTime) return 'La hora de fin tiene que ser posterior a la de inicio.'
  const start = new Date(`${form.date}T${form.startTime}`)
  const end = new Date(`${form.date}T${form.endTime}`)
  if (start.getUTCDate() !== end.getUTCDate()) {
    return SERVER_ERRORS['Task cannot cross midnight UTC']
  }
  if (end - start < MIN_DURATION_MS) return SERVER_ERRORS['Task must last at least 15 minutes']
  if (start.getTime() < Date.now() - PAST_START_GRACE_MS) return SERVER_ERRORS['Task cannot start in the past']
  return null
}

function getDurationMinutes(startTime, endTime) {
  if (!startTime || !endTime) return 0
  const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }
  return Math.max(0, toMinutes(endTime) - toMinutes(startTime))
}

function durationHint(minutes) {
  if (minutes >= 60) {
    const hours = minutes / 60
    const label = Number.isInteger(hours)
      ? `${hours} h`
      : `${hours.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`
    return label
  }
  return `${minutes || 0} min`
}

function requestErrorMessage(error) {
  if (error.status === 401) return 'Tu sesión ha caducado. Vuelve a iniciar sesión.'
  if (error.status === 404) return 'Esta misión ya no existe.'
  if (SERVER_ERRORS[error.message]) return SERVER_ERRORS[error.message]
  if (error.status === 400) return 'Revisa los datos de la misión.'
  return 'No se pudo guardar. Inténtalo de nuevo más tarde.'
}
