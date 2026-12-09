import { useState } from 'react'
import SheetOverlay, { sheetDateTime } from '../xek/SheetOverlay.jsx'
import { GOAL_REWARD_TIERS } from '../../data.jsx'
import { createGoal } from '../../services/goals.js'

export function goalFormDefaults() {
  const start = new Date(Date.now() + 60_000)
  const end = new Date(start.getTime() + 13 * 60 * 60_000)
  return {
    minStart: localDateTimeInput(start),
    startDate: localDateTimeInput(start),
    endDate: localDateTimeInput(end),
  }
}

export default function HomeGoalFormModal({
  quotaReached,
  createdThisWeek = 0,
  weeklyLimit = 3,
  defaults,
  onClose,
  onCreated,
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState(defaults.startDate)
  const [endDate, setEndDate] = useState(defaults.endDate)
  const [rewardTier, setRewardTier] = useState(1)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const selectedTier = GOAL_REWARD_TIERS.find((tier) => tier.level === rewardTier)
  const minStart = defaults.minStart
  const minEnd = startDate
    ? localDateTimeInput(new Date(new Date(startDate).getTime() + 12 * 60 * 60_000))
    : minStart

  async function submit(event) {
    event.preventDefault()
    if (!title.trim() || !startDate || !endDate) {
      setError('Completa el título y las fechas del objetivo.')
      return
    }
    if (new Date(startDate) < new Date(minStart) || new Date(endDate) < new Date(minEnd)) {
      setError('El objetivo debe empezar ahora o más tarde y durar al menos 12 horas.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await createGoal({
        title: title.trim(),
        description: description.trim(),
        startDate,
        endDate,
        rewardTier,
      })
      onCreated()
    } catch (requestError) {
      setError(requestError.message || 'No se pudo crear el objetivo.')
      setBusy(false)
    }
  }

  return (
    <SheetOverlay titleId="goal-modal-title" sheetClassName="is-goal" onClose={onClose}>
      <form className="xek-sheet-form" onSubmit={submit} noValidate>
        <header className="xek-sheet-head">
          <div>
            <h2 id="goal-modal-title">Crear objetivo</h2>
            <p className="xek-sheet-sub">
              {createdThisWeek} / {weeklyLimit} esta semana · duración mínima 12 h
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
              value={title}
              maxLength={120}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Completar el curso de React"
              required
            />
          </label>
          <label className="xek-sheet-field">
            <span className="xek-sheet-label">Descripción</span>
            <textarea
              rows={1}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe qué quieres conseguir..."
            />
          </label>
          <div className="xek-sheet-dates">
            <label className="xek-sheet-field">
              <span className="xek-sheet-label">Inicio</span>
              <span className="xek-sheet-time-pill">
                <span>{sheetDateTime(startDate)}</span>
                <input
                  type="datetime-local"
                  value={startDate}
                  min={minStart}
                  onChange={(event) => {
                    const nextStart = event.target.value
                    setStartDate(nextStart)
                    if (nextStart && (!endDate || new Date(endDate) < new Date(new Date(nextStart).getTime() + 12 * 60 * 60_000))) {
                      setEndDate(localDateTimeInput(new Date(new Date(nextStart).getTime() + 12 * 60 * 60_000)))
                    }
                  }}
                  required
                />
              </span>
            </label>
            <span className="xek-sheet-date-arrow" aria-hidden="true">→</span>
            <label className="xek-sheet-field">
              <span className="xek-sheet-label">Fin</span>
              <span className="xek-sheet-time-pill">
                <span>{sheetDateTime(endDate)}</span>
                <input
                  type="datetime-local"
                  value={endDate}
                  min={minEnd}
                  onChange={(event) => setEndDate(event.target.value)}
                  required
                />
              </span>
            </label>
          </div>
          <div className="xek-sheet-field" role="radiogroup" aria-label="Nivel de recompensa">
            <span className="xek-sheet-label">Nivel de recompensa</span>
            <div className="xek-sheet-tiers">
              {GOAL_REWARD_TIERS.map((tier) => (
                <label
                  key={tier.level}
                  className={`xek-sheet-tier${rewardTier === tier.level ? ' is-on' : ''}`}
                >
                  <input
                    type="radio"
                    name="home-goal-reward-tier"
                    value={tier.level}
                    checked={rewardTier === tier.level}
                    onChange={() => setRewardTier(tier.level)}
                  />
                  <span className="xek-sheet-tier-number">{tier.level}</span>
                  <small>{tier.name}</small>
                </label>
              ))}
            </div>
          </div>
          {selectedTier ? (
            <div className="xek-sheet-preview">
              <strong>
                {selectedTier.xp} XP · {selectedTier.gold} oro
              </strong>
              <span>Reclama tras {selectedTier.claimWaitHours} h desde el fin</span>
            </div>
          ) : null}
          {quotaReached ? (
            <p className="xek-sheet-error" role="alert">
              Ya has creado tres objetivos esta semana.
            </p>
          ) : null}
          {error ? (
            <p className="xek-sheet-error" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <div className="xek-sheet-fade" aria-hidden="true" />
        <button type="submit" className="xek-sheet-submit" disabled={busy || quotaReached}>
          {busy ? 'Creando…' : 'Crear objetivo'}
        </button>
      </form>
    </SheetOverlay>
  )
}

function localDateTimeInput(date) {
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}
