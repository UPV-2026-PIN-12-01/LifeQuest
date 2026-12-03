import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TaskActions from '../home/TaskActions.jsx'
import TaskFormModal from '../home/TaskFormModal.jsx'
import { getChallenges } from '../../services/challenges.js'
import { getGoals } from '../../services/goals.js'
import { getDailyQuests } from '../../services/player.js'
import { activityById, statusById } from '../../utils/taskOptions.js'
import { weekDays, startOfWeek } from '../../utils/week.js'
import useTaskHeartbeats from '../../hooks/useTaskHeartbeats.js'
import '../../styles/home.css'

const PRIORITY_LABEL = { low: 'Baja', medium: 'Media', high: 'Alta' }

export default function HomeLiveAgenda({ player, tasks, onTaskChanged, onReload, form, setForm }) {
  const [challenges, setChallenges] = useState([])
  const [goals, setGoals] = useState([])
  const [quests, setQuests] = useState([])
  const [day, setDay] = useState(null)
  useTaskHeartbeats(tasks)

  useEffect(() => {
    let cancelled = false
    Promise.all([getChallenges(false), getGoals(false), getDailyQuests()])
      .then(([nextChallenges, nextGoals, nextQuests]) => {
        if (cancelled) return
        setChallenges(nextChallenges)
        setGoals(nextGoals)
        setQuests(Array.isArray(nextQuests) ? nextQuests : nextQuests?.quests ?? [])
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [tasks])

  const days = weekDays(startOfWeek(new Date()))
  const pending = tasks.filter(
    (task) =>
      !['completed', 'not_completed'].includes(task.status) && (!day || task.date === day),
  )

  return (
    <div className="xek-home-live">
      <div className="xek-home-live-days" role="tablist" aria-label="Día de la semana">
        <button
          type="button"
          role="tab"
          aria-selected={!day}
          className={!day ? 'is-active' : ''}
          onClick={() => setDay(null)}
        >
          Semana
        </button>
        {days.map((item) => (
          <button
            key={item.iso}
            type="button"
            role="tab"
            aria-selected={item.iso === day}
            className={item.iso === day ? 'is-active' : ''}
            onClick={() => setDay(item.iso)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p className="xek-home-live-count">
        {pending.length} {pending.length === 1 ? 'tarea pendiente' : 'tareas pendientes'} {day ? 'este día' : 'esta semana'}
      </p>
      <button type="button" className="xek-home-live-add" onClick={() => setForm({ task: null })}>
        Añadir tarea
      </button>
      {pending.length === 0 ? (
        <p className="xek-home-live-empty">No hay misiones abiertas.</p>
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
      {quests.length > 0 ? (
        <section className="xek-home-live-block">
          <h2>Desafíos diarios</h2>
          <ul>
            {quests.map((quest) => (
              <li key={quest.id}>
                <strong>{quest.title}</strong>
                <span>
                  {quest.progress}/{quest.goal} · +{quest.xp} XP
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="xek-home-live-block">
        <h2>Desafíos</h2>
        <Link to="/challenges">Ver todos</Link>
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
        <Link to="/goals">Ver todos</Link>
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
