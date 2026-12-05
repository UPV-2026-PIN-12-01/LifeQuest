import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AvatarDisplay from '../AvatarDisplay.jsx'
import { getFriendFeed } from '../../services/friends.js'
import { activityById } from '../../utils/taskOptions.js'
import { formatDuration } from '../../utils/duration.js'

function dayLabel(date) {
  const today = new Date()
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  if (date === iso(today)) return 'Hoy'
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (date === iso(yesterday)) return 'Ayer'
  const label = new Date(`${date}T12:00:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

// Completed tasks of every friend in the last 7 days, grouped by day, newest first (the server sorts them).
export default function ActivityFeed() {
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    getFriendFeed()
      .then((feed) => !cancelled && setEntries(feed))
      .catch((err) => !cancelled && setError(err))
    return () => {
      cancelled = true
    }
  }, [])

  if (error) return <p className="challenges-error" role="alert">No se pudo cargar la actividad.</p>
  if (entries === null) return <p className="friends-section friends-muted">Cargando…</p>
  if (entries.length === 0) {
    return (
      <div className="challenges-empty-state">
        <h2>Sin actividad esta semana</h2>
        <p>Cuando tus amigos completen tareas aparecerán aquí. Puedes añadir amigos desde la pestaña Amigos.</p>
      </div>
    )
  }

  const days = []
  for (const entry of entries) {
    const last = days.at(-1)
    if (last?.date === entry.task.date) last.entries.push(entry)
    else days.push({ date: entry.task.date, entries: [entry] })
  }

  return days.map((day) => (
    <section key={day.date} className="friends-section" aria-label={dayLabel(day.date)}>
      <h2>{dayLabel(day.date)}</h2>
      <ul className="friends-list">
        {day.entries.map(({ player, task }) => (
          <li key={`${player.userId}-${task.id}`}>
            <Link to={`/friends/${player.userId}`} className="friend-row is-link">
              <div className="friend-summary">
                <AvatarDisplay avatar={player.profileUrl || player.userIcon || '⚔️'} size={44} />
                <div>
                  <strong>{task.icon} {task.title}</strong>
                  <span className="friends-muted">
                    {[player.playerName, activityById(task.activityType).label, formatDuration(task.durationMinutes)]
                      .filter(Boolean).join(' · ')}
                  </span>
                </div>
              </div>
              <span className="challenge-status is-completed">+{task.xp} XP</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ))
}
