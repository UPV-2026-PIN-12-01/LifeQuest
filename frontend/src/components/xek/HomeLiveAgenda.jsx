import { useEffect, useState } from 'react'
import TaskActions from '../home/TaskActions.jsx'
import TaskFormModal from '../home/TaskFormModal.jsx'
import { getChallenges } from '../../services/challenges.js'
import { getGoals } from '../../services/goals.js'
import { activityById, statusById } from '../../utils/taskOptions.js'
import useTaskHeartbeats from '../../hooks/useTaskHeartbeats.js'
import '../../styles/home.css'

const PRIORITY_LABEL = { low: 'Baja', medium: 'Media', high: 'Alta' }

export default function HomeLiveAgenda({ player, tasks, onTaskChanged, onReload }) {
  const [form, setForm] = useState(null)
  const [challenges, setChallenges] = useState([])
  const [goals, setGoals] = useState([])
  useTaskHeartbeats(tasks)

  useEffect(() => {
    let cancelled = false
    Promise.all([getChallenges(false), getGoals(false)])
      .then(([nextChallenges, nextGoals]) => {
        if (cancelled) return
        setChallenges(nextChallenges)
        setGoals(nextGoals)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [tasks])

  const pending = tasks.filter((task) => !['completed', 'not_completed'].includes(task.status))

  return (
    <div className="xek-home-live">
      <p className="xek-home-live-count">
        {pending.length} {pending.length === 1 ? 'tarea pendiente' : 'tareas pendientes'} esta semana
      </p>
      <button type="button" className="xek-home-live-add" onClick={() => setForm({ task: null })}>
        Añadir tarea
      </button>
      {pending.length === 0 ? (
        <p className="xek-home-live-empty">No hay misiones abiertas. Crea una para este semana.</p>
      ) : (
        <ul className="xek-home-live-list">
          {pending.map((task) => (
            <li key={task.id}>
              <button type="button" className="xek-home-live-card" onClick={() => setForm({ task })}>
                <strong>{task.title}</strong>
                <span>
                  {task.startTime}–{task.endTime} · {activityById(task.activityType).label} ·{' '}
                  {PRIORITY_LABEL[task.priority] ?? 'Media'}
                </span>
                <em>{statusById(task.status).label}</em>
              </button>
              <TaskActions task={task} onChanged={onTaskChanged} />
            </li>
          ))}
        </ul>
      )}
      <section className="xek-home-live-block">
        <h2>Desafíos</h2>
        {challenges.length === 0 ? (
          <p>Ningún desafío activo.</p>
        ) : (
          <ul>
            {challenges.map((challenge) => (
              <li key={challenge.id}>
                <strong>{challenge.title || challenge.task?.title || 'Desafío'}</strong>
                <span>
                  +{challenge.xp ?? challenge.xpReward ?? 0} XP + {challenge.gold ?? challenge.goldReward ?? 0} oro
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="xek-home-live-block">
        <h2>Objetivos</h2>
        {goals.length === 0 ? (
          <p>Ningún objetivo activo.</p>
        ) : (
          <ul>
            {goals.map((goal) => (
              <li key={goal.id}>
                <strong>{goal.title}</strong>
                <span>
                  +{goal.xpReward ?? goal.xp ?? 0} XP + {goal.goldReward ?? goal.gold ?? 0} oro
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      {form ? (
        <TaskFormModal
          task={form.task}
          player={player}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            onReload()
          }}
        />
      ) : null}
    </div>
  )
}
