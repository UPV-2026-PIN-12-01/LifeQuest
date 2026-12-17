import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import ProfilePanel from '../components/character/ProfilePanel.jsx'
import TaskFormModal from '../components/home/TaskFormModal.jsx'
import { useWeekTasks } from '../hooks/useWeekTasks.js'
import { getChallenges } from '../services/challenges.js'
import { toIsoDate, weekRangeLabel } from '../utils/week.js'
import { TASK_ACTIVITY_TYPES } from '../utils/taskOptions.js'
import '../styles/home.css'

const difficulty = { high: 'Difícil', medium: 'Media', low: 'Fácil' }
const colors = { WORK: '#060071', STUDY: '#5184ff', EXERCISE: '#06977e', SPORTS: '#e77820', SOCIAL: '#db4784', ENTERTAINMENT: '#8144d6' }

function ActivityChart({ tasks }) {
  const completed = tasks.filter(task => task.status === 'completed')
  const groups = TASK_ACTIVITY_TYPES.map(({ id, label }) => ({
    label, color: colors[id], count: completed.filter(task => task.activityType === id).length,
  })).filter(group => group.count)
  const other = completed.length - groups.reduce((sum, group) => sum + group.count, 0)
  if (other) groups.push({ label: 'Sin tipo', color: '#667085', count: other })
  if (!groups.length) groups.push({ label: 'Trabajo', count: 0, color: colors.WORK }, { label: 'Estudio', count: 0, color: colors.STUDY })
  const label = groups.map(group => group.label + ' ' + group.count).join(', ')
  return (
    <section className="progress-card">
      <h2>Actividad completada</h2>
      <div className="activity-chart">
        <svg viewBox="0 0 100 100" role="img" aria-label={'Tareas completadas: ' + label}>
          <circle cx="50" cy="50" r="41" fill="none" stroke="#edf0fa" strokeWidth="14" />
          {completed.length > 0 && groups.map((group, index) => {
            const percent = group.count / completed.length * 100
            const offset = groups.slice(0, index).reduce((sum, entry) => sum + entry.count, 0)
            return <circle key={group.label} cx="50" cy="50" r="41" fill="none" pathLength="100"
              transform="rotate(-90 50 50)" stroke={group.color} strokeWidth="14"
              strokeDasharray={percent + ' ' + (100 - percent)} strokeDashoffset={-100 * offset / completed.length} />
          })}
          <text x="50" y="58" textAnchor="middle" fill="#141055" fontSize="24" fontWeight="800">{completed.length}</text>
        </svg>
        <ul>{groups.map(group => (
          <li key={group.label}><i style={{ background: group.color }} />{group.label}<b>{group.count}</b></li>
        ))}</ul>
      </div>
    </section>
  )
}

export default function DashboardPage() {
  const { player } = useOutletContext()
  const [adding, setAdding] = useState(false)
  const [weekOffset, setWeekOffset] = useState(0)
  const [challengeCount, setChallengeCount] = useState('…')
  const { weekStart, summary, tasks, loading, loadError, refresh } = useWeekTasks(weekOffset, { fresh: true })
  const peak = Math.max(1, ...summary.xpByDay.map(day => day.count))

  useEffect(() => {
    let cancelled = false
    getChallenges(false, true)
      .then(items => { if (!cancelled) setChallengeCount(items.length) })
      .catch(() => { if (!cancelled) setChallengeCount('No disponible') })
    return () => { cancelled = true }
  }, [])

  return (
    <ProfilePanel section="dashboard" action={<button aria-label="Añadir tarea" onClick={() => setAdding(true)}>＋</button>}>
      <div className="week-controls">
        <button aria-label="Semana anterior" onClick={() => setWeekOffset(weekOffset - 1)}>‹</button>
        <strong aria-live="polite">Semana: {weekRangeLabel(weekStart)}</strong>
        <button aria-label="Semana siguiente" onClick={() => setWeekOffset(weekOffset + 1)}>›</button>
      </div>
      {weekOffset !== 0 && <button className="week-reset" onClick={() => setWeekOffset(0)}>Esta semana</button>}
      {loading ? <p role="status">Cargando actividad…</p> : loadError ? (
        <p role="alert">No se pudo cargar la semana. <button onClick={refresh}>Reintentar</button></p>
      ) : (
        <>
          <div className="profile-hero">
            <div><p>Tareas activas</p><strong>{summary.pending}/{summary.total}</strong></div>
            <div><p>Completadas</p><strong>{summary.completed}</strong></div>
          </div>
          {!tasks.length && <p>No tienes tareas esta semana.</p>}
          <section className="progress-card">
            <h2>Completadas por día</h2>
            <div className="week-bars">
              {summary.xpByDay.map(day => (
                <div key={day.iso}>
                  <b>{day.count}</b>
                  <div><i style={{ height: day.count / peak * 100 + '%' }} /></div>
                  {day.name}
                </div>
              ))}
            </div>
          </section>
          <ActivityChart tasks={tasks} />
          <dl className="progress-card">
            <div><dt>No completadas</dt><dd>{summary.notDone}</dd></div>
            <div><dt>Dificultad más frecuente</dt><dd>{difficulty[summary.frequent] ?? '—'}</dd></div>
          </dl>
        </>
      )}
      <dl className="progress-card"><div><dt>Desafíos activos ahora</dt><dd>{challengeCount}</dd></div></dl>
      {adding && <TaskFormModal player={player} defaultDate={weekOffset > 0 ? toIsoDate(weekStart) : undefined}
        onClose={() => setAdding(false)} onSaved={() => {
          setAdding(false)
          if (weekOffset < 0) setWeekOffset(0)
          else refresh()
        }} />}
    </ProfilePanel>
  )
}
