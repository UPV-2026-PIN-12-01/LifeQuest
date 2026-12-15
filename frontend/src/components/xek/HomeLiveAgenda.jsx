import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import TaskActions from '../home/TaskActions.jsx'
import TaskFormModal from '../home/TaskFormModal.jsx'
import HomeGoalFormModal, { goalFormDefaults } from '../home/HomeGoalFormModal.jsx'
import ChallengeFormModal from '../challenges/ChallengeFormModal.jsx'
import {
  claimChallenge,
  evaluateChallenge,
  getAssignedChallengeTaskIds,
  getChallenges,
} from '../../services/challenges.js'
import { claimGoal, evaluateGoal, getGoalQuota, getGoals } from '../../services/goals.js'
import { getDailyQuests } from '../../services/player.js'
import { getTaskTestingMode, getTasksForWeek } from '../../services/tasks.js'
import { activityById } from '../../utils/taskOptions.js'
import { addDays, startOfWeek, toIsoDate } from '../../utils/week.js'
import useTaskHeartbeats from '../../hooks/useTaskHeartbeats.js'
import imgVector20 from '../../assets/xek/home/vector20.svg'
import imgGroup91 from '../../assets/xek/home/group91.svg'
import imgVector from '../../assets/xek/home/vector.svg'
import imgVector1 from '../../assets/xek/home/vector1.svg'
import imgArrowUpRight from '../../assets/xek/home/arrow-up-right.svg'
import imgUnion from '../../assets/xek/home/union.svg'
import imgArrow1 from '../../assets/xek/home/arrow1.svg'
import '../../styles/home.css'
import '../../styles/challenges.css'

const PRIORITY_LABEL = { low: 'Baja', medium: 'Media', high: 'Alta' }
const FIGMA_DIFFICULTY_LABEL = {
  EASY: 'Fácil',
  NORMAL: 'Difícil',
  HARD: 'Difícil',
  'VERY HARD': 'Muy difícil',
  'LEGENDARY FEAT': 'Muy difícil',
}

export default function HomeLiveAgenda({
  player,
  refreshPlayer,
  tasks,
  onTaskChanged,
  onReload,
  form,
  setForm,
  selectedIso,
  calendarView,
  fabOpen,
  setFabOpen,
  onMonthDates,
}) {
  const [challenges, setChallenges] = useState([])
  const [goals, setGoals] = useState([])
  const [quota, setQuota] = useState({ createdThisWeek: 0, weeklyLimit: 3 })
  const [quests, setQuests] = useState([])
  const [monthTasks, setMonthTasks] = useState(tasks)
  const [challengeSheet, setChallengeSheet] = useState(false)
  const [challengeTasks, setChallengeTasks] = useState([])
  const [challengeTasksLoading, setChallengeTasksLoading] = useState(false)
  const [goalSheet, setGoalSheet] = useState(false)
  const [evaluateChallengeItem, setEvaluateChallengeItem] = useState(null)
  const [evaluateGoalItem, setEvaluateGoalItem] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [toast, setToast] = useState(null)
  const [goalIndex, setGoalIndex] = useState(0)
  const [testingMode, setTestingMode] = useState(false)
  const [testingModeError, setTestingModeError] = useState(null)
  const goalRowRef = useRef(null)
  const toastTimerRef = useRef(null)
  useTaskHeartbeats(tasks)

  useEffect(() => {
    let cancelled = false
    getTaskTestingMode()
      .then((mode) => {
        if (!cancelled) setTestingMode(mode?.enabled === true)
      })
      .catch((error) => {
        if (cancelled || error.status === 404) return
        setTestingModeError(error)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const weeks = weeksCovering(selectedIso)
    Promise.all([
      getChallenges(false),
      getGoals(false),
      getGoalQuota(),
      getDailyQuests(),
      ...weeks.map((weekStart) => getTasksForWeek(weekStart)),
    ])
      .then(([nextChallenges, nextGoals, nextQuota, nextQuests, ...weekLists]) => {
        if (cancelled) return
        setChallenges(nextChallenges)
        setGoals(nextGoals)
        setQuota(nextQuota)
        setQuests(Array.isArray(nextQuests) ? nextQuests : nextQuests?.quests ?? [])
        const merged = mergeTasks(weekLists.flat(), tasks)
        setMonthTasks(merged)
        onMonthDates?.(merged.map((task) => task.date))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [selectedIso, tasks, refreshVersion])

  useEffect(() => {
    setGoalIndex((index) => (goals.length === 0 ? 0 : Math.min(index, goals.length - 1)))
  }, [goals])

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
  }, [])

  const pending = useMemo(() => {
    const open = monthTasks.filter((task) => !['completed', 'not_completed'].includes(task.status))
    if (calendarView === 'day') return open.filter((task) => task.date === selectedIso)
    if (calendarView === 'week') {
      const startIso = toIsoDate(startOfWeek(parseIso(selectedIso)))
      const endIso = toIsoDate(addDays(parseIso(startIso), 6))
      return open.filter((task) => task.date >= startIso && task.date <= endIso)
    }
    return open
  }, [monthTasks, calendarView, selectedIso])

  const groups = useMemo(() => groupTasks(pending, selectedIso), [pending, selectedIso])

  async function openChallengeSheet() {
    setChallengeSheet(true)
    setChallengeTasksLoading(true)
    try {
      const [weekTasks, assigned] = await Promise.all([
        getTasksForWeek(new Date()),
        getAssignedChallengeTaskIds(),
      ])
      const taken = new Set(assigned.map(String))
      setChallengeTasks(weekTasks.filter((task) => !taken.has(String(task.id))))
    } catch {
      setChallengeTasks([])
    } finally {
      setChallengeTasksLoading(false)
    }
  }

  function showToast(message) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast(message)
    toastTimerRef.current = setTimeout(() => setToast(null), 3200)
  }

  async function handleClaimChallenge(challenge) {
    const taskDone = challenge.task?.status === 'finished' || challenge.task?.status === 'completed'
    const canClaim = challenge.completed && challenge.rating != null && !challenge.rewardClaimed
    const canEvaluate = !challenge.completed && taskDone
    if (canEvaluate) {
      setEvaluateChallengeItem(challenge)
      return
    }
    if (!canClaim) {
      showToast(challengeClaimBlockedReason(challenge, taskDone))
      return
    }
    setBusyId(challenge.id)
    try {
      const claimed = await claimChallenge(challenge.id)
      showToast(`+${claimed.xp} XP + ${claimed.gold} oro`)
      await refreshPlayer?.()
      setRefreshVersion((version) => version + 1)
    } catch {
      showToast('No se pudo reclamar el desafío.')
    } finally {
      setBusyId(null)
    }
  }

  function cycleGoals(event) {
    event?.preventDefault()
    event?.currentTarget?.blur()
    if (goals.length < 2) return
    const row = goalRowRef.current
    const next = (visibleCardIndex(row, '.xek-home-goal-card') + 1) % goals.length
    setGoalIndex(next)
    scrollCardIntoView(row, '.xek-home-goal-card', next)
  }

  function handleGoalScroll(event) {
    const nextIndex = visibleCardIndex(event.currentTarget, '.xek-home-goal-card')
    setGoalIndex((current) => (current === nextIndex ? current : nextIndex))
  }

  async function handleClaimGoal(goal) {
    const now = Date.now()
    const isSuccessful = goal.completed && goal.rating !== null
    const claimableAt = goal.rewardClaimableAt ? new Date(goal.rewardClaimableAt).getTime() : Infinity
    const canClaim = isSuccessful && !goal.rewardClaimed && now >= claimableAt
    const canEvaluate = !goal.completed && goal.endDate && now >= new Date(goal.endDate).getTime()
    if (canEvaluate) {
      setEvaluateGoalItem(goal)
      return
    }
    if (!canClaim) {
      showToast(goalClaimBlockedReason(goal, now, isSuccessful, claimableAt))
      return
    }
    setBusyId(goal.id)
    try {
      const claimed = await claimGoal(goal.id)
      showToast(`+${claimed.xpReward} XP + ${claimed.goldReward} oro`)
      await refreshPlayer?.()
      setRefreshVersion((version) => version + 1)
    } catch {
      showToast('No se pudo reclamar el objetivo.')
    } finally {
      setBusyId(null)
    }
  }

  const toastHost = document.querySelector('.phone-app')

  return (
    <div className={`xek-home-live${fabOpen ? ' is-fab-open' : ''}`}>
      <button type="button" className="xek-home-sr-add" onClick={() => setForm({ task: null })}>
        Añadir tarea
      </button>

      {fabOpen && toastHost
        ? createPortal(
            <div
              className="xek-home-fab-scrim"
              role="presentation"
              onClick={() => setFabOpen(false)}
            />,
            toastHost,
          )
        : null}

      <div className={`xek-home-fab${fabOpen ? ' is-open' : ''}`}>
        {fabOpen ? (
          <div className="xek-home-fab-menu">
            <button
              type="button"
              onClick={() => {
                setForm({ task: null })
                setFabOpen(false)
              }}
            >
              Añadir tarea
            </button>
            <button
              type="button"
              onClick={() => {
                setGoalSheet(true)
                setFabOpen(false)
              }}
            >
              Añadir objetivo
            </button>
            <button
              type="button"
              onClick={() => {
                openChallengeSheet()
                setFabOpen(false)
              }}
            >
              Añadir desafío
            </button>
          </div>
        ) : null}
        <button type="button" className="xek-home-fab-btn" onClick={() => setFabOpen((open) => !open)} aria-label="Añadir">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path fill="currentColor" d="M10.5 3h3v18h-3zM3 10.5h18v3H3z" />
          </svg>
        </button>
      </div>

      <div className="xek-home-agenda">
        {testingModeError ? (
          <p className="xek-live-error" role="alert">
            No se pudo comprobar el modo local de pruebas: {testingModeError.message}
          </p>
        ) : null}
        <p className="xek-home-pending">
          {pending.length} {pending.length === 1 ? 'tarea pendiente' : 'tareas pendientes'}{' '}
          {calendarView === 'day'
            ? 'para este día'
            : calendarView === 'week'
              ? 'para esta semana'
              : 'para este mes'}
        </p>

        {groups.length === 0 ? (
          <p className="xek-home-pending">No hay misiones abiertas.</p>
        ) : (
          groups.map((group) => (
            <section key={group.key} className="xek-home-group">
              <h2 className="xek-home-group-label">
                <span>{group.label}</span>
                <img alt="" src={imgVector20} />
              </h2>
              <ul className="xek-home-slots">
                {group.tasks.map((task) => (
                  <li key={task.id} className="xek-home-slot">
                    <div className="xek-home-slot-time">
                      <span>{formatClock(task.startTime)}</span>
                      <img alt="" src={imgGroup91} />
                    </div>
                    <article className="xek-home-task-card">
                      <button type="button" className="xek-home-task-go" onClick={() => setForm({ task })} aria-label="Abrir tarea">
                        <img alt="" src={imgArrowUpRight} />
                      </button>
                      <button type="button" className="xek-home-task-main" onClick={() => setForm({ task })}>
                        <h3>{task.title}</h3>
                        <p>
                          {formatClock(task.startTime)}-{formatClock(task.endTime)}
                        </p>
                      </button>
                      <div className="xek-home-task-chips">
                        <span className="xek-home-chip-activity">{activityById(task.activityType).label}</span>
                        <span className="xek-home-chip-priority">
                          <img alt="" src={task.priority === 'low' ? imgVector1 : imgVector} />
                          {PRIORITY_LABEL[task.priority] ?? 'Media'}
                        </span>
                      </div>
                      {testingMode || task.sessionOpen || task.sessionStartedAt || task.status === 'finished' || task.status === 'in_progress' ? (
                        <TaskActions task={task} testingMode={testingMode} onChanged={onTaskChanged} />
                      ) : null}
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}

        <section className="xek-home-challenges">
          <header className="xek-home-section-head">
            <h2>Desafíos activos</h2>
            <span>
              {Math.min(3, challenges.length + quests.length)}/3
            </span>
          </header>
          <div className="xek-home-challenge-row">
            {challenges.length === 0 && quests.length === 0 ? (
              <p className="xek-home-pending">Ningún desafío activo.</p>
            ) : (
              <>
                {challenges.map((challenge) => (
                  <ChallengeCard
                    key={challenge.id}
                    challenge={challenge}
                    busy={busyId === challenge.id}
                    onClaim={() => handleClaimChallenge(challenge)}
                  />
                ))}
                {quests.map((quest) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    onBlocked={(message) => showToast(message)}
                  />
                ))}
              </>
            )}
          </div>
        </section>

        <section className="xek-home-goals">
          <header className="xek-home-section-head">
            <h2>Objetivos</h2>
            <span>
              {goals.length === 0
                ? `0/${quota.weeklyLimit || 3}`
                : `${goalIndex + 1}/${goals.length}`}
            </span>
          </header>
          {goals.length === 0 ? (
            <p className="xek-home-pending">Ningún objetivo activo.</p>
          ) : (
            <div className="xek-home-goal-stage">
              <div className="xek-home-goal-row" ref={goalRowRef} onScroll={handleGoalScroll}>
                {goals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    busy={busyId === goal.id}
                    onClaim={() => handleClaimGoal(goal)}
                  />
                ))}
              </div>
              {goals.length > 1 ? (
                <button
                  type="button"
                  className="xek-home-goal-next"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={cycleGoals}
                  aria-label="Siguiente objetivo"
                >
                  <img alt="" src={imgArrowUpRight} />
                </button>
              ) : null}
            </div>
          )}
        </section>
      </div>

      {form ? (
        <TaskFormModal
          task={form.task}
          defaultDate={selectedIso}
          player={player}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            onReload()
          }}
        />
      ) : null}
      {challengeSheet ? (
        <ChallengeFormModal
          tasks={challengeTasks}
          loading={challengeTasksLoading}
          todayCount={challenges.filter((challenge) => challenge.task?.date === toIsoDate(new Date())).length}
          onClose={() => setChallengeSheet(false)}
          onCreated={() => {
            setChallengeSheet(false)
            setRefreshVersion((version) => version + 1)
          }}
        />
      ) : null}
      {goalSheet ? (
        <HomeGoalFormModal
          quotaReached={quota.createdThisWeek >= (quota.weeklyLimit || 3)}
          createdThisWeek={quota.createdThisWeek}
          weeklyLimit={quota.weeklyLimit || 3}
          defaults={goalFormDefaults()}
          onClose={() => setGoalSheet(false)}
          onCreated={() => {
            setGoalSheet(false)
            setRefreshVersion((version) => version + 1)
          }}
        />
      ) : null}
      {evaluateChallengeItem ? (
        <HomeEvaluateDialog
          title="Evaluar desafío"
          name={evaluateChallengeItem.name}
          onClose={() => setEvaluateChallengeItem(null)}
          onSubmit={async (completed, rating) => {
            await evaluateChallenge(evaluateChallengeItem.id, { completed, rating: completed ? rating : null })
            setEvaluateChallengeItem(null)
            setRefreshVersion((version) => version + 1)
          }}
        />
      ) : null}
      {evaluateGoalItem ? (
        <HomeEvaluateDialog
          title="Evaluar objetivo"
          name={evaluateGoalItem.title}
          onClose={() => setEvaluateGoalItem(null)}
          onSubmit={async (completed, rating) => {
            await evaluateGoal(evaluateGoalItem.id, { completed, rating: completed ? rating : null })
            setEvaluateGoalItem(null)
            setRefreshVersion((version) => version + 1)
          }}
        />
      ) : null}
      {toast && toastHost
        ? createPortal(
            <p className="xek-live-feedback" role="status">
              {toast}
            </p>,
            toastHost,
          )
        : null}
    </div>
  )
}

function ChallengeCard({ challenge, busy, onClaim }) {
  const taskDone = challenge.task?.status === 'finished' || challenge.task?.status === 'completed'
  const canClaim = challenge.completed && challenge.rating != null && !challenge.rewardClaimed
  const canEvaluate = !challenge.completed && taskDone
  const blocked = !canClaim && !canEvaluate
  return (
    <article className="xek-home-challenge-card">
      <div className="xek-home-challenge-tags">
        <span className="xek-home-chip-difficulty">{figmaDifficultyLabel(challenge.difficulty)}</span>
        <span className="xek-home-chip-status">{challenge.completed ? 'Hecho' : 'Activo'}</span>
      </div>
      <div className="xek-home-challenge-copy">
        <h3>{challenge.name}</h3>
        <p>{rewardLine(challenge.xp, challenge.gold)}</p>
      </div>
      <button
        type="button"
        className={`xek-home-challenge-claim${blocked ? ' is-blocked' : ''}`}
        aria-disabled={blocked || busy}
        disabled={busy}
        onClick={onClaim}
      >
        {busy ? '…' : 'Reclamar'}
      </button>
    </article>
  )
}

function QuestCard({ quest, onBlocked }) {
  const complete = Number(quest.progress) >= Number(quest.goal)
  return (
    <article className="xek-home-challenge-card">
      <div className="xek-home-challenge-tags">
        <span className="xek-home-chip-difficulty">Diario</span>
        <span className="xek-home-chip-status">{complete ? 'Hecho' : 'Activo'}</span>
      </div>
      <div className="xek-home-challenge-copy">
        <h3>{quest.title}</h3>
        <p>+ {quest.xp ?? 0} XP</p>
      </div>
      <button
        type="button"
        className="xek-home-challenge-claim is-blocked"
        aria-disabled="true"
        onClick={() =>
          onBlocked(
            complete
              ? 'Esta misión diaria ya está cumplida; no hay recompensa que reclamar.'
              : 'Completa el desafío para reclamar.',
          )
        }
      >
        Reclamar
      </button>
    </article>
  )
}

function GoalCard({ goal, busy, onClaim }) {
  const now = Date.now()
  const isSuccessful = goal.completed && goal.rating !== null
  const claimableAt = goal.rewardClaimableAt ? new Date(goal.rewardClaimableAt).getTime() : Infinity
  const canClaim = isSuccessful && !goal.rewardClaimed && now >= claimableAt
  const canEvaluate = !goal.completed && goal.endDate && now >= new Date(goal.endDate).getTime()
  const blocked = !canClaim && !canEvaluate
  return (
    <article className="xek-home-goal-card">
      <img alt="" className="xek-home-goal-union" src={imgUnion} />
      <div className="xek-home-goal-dates">
        <span>{shortDate(goal.startDate)}</span>
        <img alt="" src={imgArrow1} />
        <span>{shortDate(goal.endDate)}</span>
      </div>
      <span className="xek-home-chip-status xek-home-goal-status">
        {goal.status === 'failed' ? 'Fallido' : isSuccessful ? 'Hecho' : 'Activo'}
      </span>
      <h3>{goal.title}</h3>
      <p className="xek-home-goal-copy">{goal.description}</p>
      <p className="xek-home-goal-reward">
        +{goal.xpReward ?? 0} XP + {goal.goldReward ?? 0} oro
      </p>
      <button
        type="button"
        className={`xek-home-goal-claim${blocked ? ' is-blocked' : ''}`}
        aria-disabled={blocked || busy}
        disabled={busy}
        onClick={onClaim}
      >
        {busy ? '…' : 'Reclamar'}
      </button>
    </article>
  )
}

function HomeEvaluateDialog({ title, name, onClose, onSubmit }) {
  const [rating, setRating] = useState(5)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(completed) {
    setBusy(true)
    setError(null)
    try {
      await onSubmit(completed, completed ? Number(rating) : null)
    } catch {
      setError('No se pudo guardar. Inténtalo de nuevo.')
      setBusy(false)
    }
  }

  return (
    <dialog className="challenge-modal challenge-evaluation-modal" open>
      <div className="challenge-evaluation">
        <h2>{title}</h2>
        <p>“{name}”</p>
        <h3>¿Lo has cumplido?</h3>
        <div className="challenge-evaluation-actions">
          <button type="button" className="challenge-success-button" onClick={() => submit(true)} disabled={busy}>
            Sí
          </button>
          <button type="button" className="challenge-failure-button" onClick={() => submit(false)} disabled={busy}>
            No
          </button>
        </div>
        <label className="challenge-rating">
          Valoración: {rating}/10
          <input type="range" min="1" max="10" value={rating} onChange={(event) => setRating(event.target.value)} />
        </label>
        {error ? <p className="challenge-form-error" role="alert">{error}</p> : null}
        <button type="button" className="challenge-evaluation-cancel" onClick={onClose} disabled={busy}>
          Cancelar
        </button>
      </div>
    </dialog>
  )
}

function weeksCovering(iso) {
  const date = parseIso(iso)
  const first = startOfWeek(new Date(date.getFullYear(), date.getMonth(), 1))
  const last = startOfWeek(new Date(date.getFullYear(), date.getMonth() + 1, 0))
  const weeks = []
  for (let cursor = new Date(first); cursor <= last; cursor = addDays(cursor, 7)) {
    weeks.push(new Date(cursor))
  }
  return weeks
}

function mergeTasks(monthTasks, weekTasks) {
  const byId = new Map()
  monthTasks.forEach((task) => byId.set(task.id, task))
  weekTasks.forEach((task) => byId.set(task.id, task))
  return [...byId.values()].sort((left, right) => {
    if (left.date !== right.date) return left.date.localeCompare(right.date)
    return String(left.startTime).localeCompare(String(right.startTime))
  })
}

function groupTasks(tasks, selectedIso) {
  const todayIso = toIsoDate(new Date())
  const buckets = new Map()
  tasks.forEach((task) => {
    const key = task.date
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(task)
  })
  return [...buckets.entries()].map(([iso, list]) => ({
    key: iso,
    label: groupLabel(iso, todayIso, selectedIso),
    tasks: list,
  }))
}

function groupLabel(iso, todayIso) {
  if (iso === todayIso) return 'Hoy'
  const date = parseIso(iso)
  const weekday = date.toLocaleDateString('es-ES', { weekday: 'long' })
  return `${capitalize(weekday)} ${date.getDate()}`
}

function formatClock(value) {
  if (!value) return ''
  return String(value).slice(0, 5)
}

function shortDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${String(date.getFullYear()).slice(2)}`
}

function parseIso(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function figmaDifficultyLabel(value) {
  return FIGMA_DIFFICULTY_LABEL[value] ?? 'Fácil'
}

function rewardLine(xp, gold) {
  return `+ ${xp ?? 0} XP + ${gold ?? 0} oro`
}

function visibleCardIndex(row, selector) {
  if (!row) return 0
  const cards = [...row.querySelectorAll(selector)]
  if (cards.length === 0) return 0
  const origin = row.getBoundingClientRect().left
  return cards.reduce((best, card, index) => {
    const distance = Math.abs(card.getBoundingClientRect().left - origin)
    const bestDistance = Math.abs(cards[best].getBoundingClientRect().left - origin)
    return distance < bestDistance ? index : best
  }, 0)
}

function scrollCardIntoView(row, selector, index) {
  const card = row?.querySelectorAll(selector)[index]
  if (!row || !card) return
  const pad = Number.parseFloat(getComputedStyle(row).paddingLeft) || 0
  const left = card.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft - pad
  row.scrollTo({ left: Math.max(0, left), behavior: 'auto' })
}

function challengeClaimBlockedReason(challenge, taskDone) {
  if (challenge.rewardClaimed) return 'Esta recompensa ya se reclamó.'
  if (!taskDone) return 'Completa la tarea del desafío para reclamar.'
  if (!challenge.completed) return 'Evalúa el desafío al terminar la tarea para reclamar.'
  if (challenge.rating == null) return 'Solo los desafíos cumplidos dan recompensa.'
  return 'Aún no se puede reclamar este desafío.'
}

function goalClaimBlockedReason(goal, now, isSuccessful, claimableAt) {
  if (goal.rewardClaimed) return 'Esta recompensa ya se reclamó.'
  if (!goal.completed) {
    if (goal.endDate && now < new Date(goal.endDate).getTime()) {
      return 'El objetivo sigue activo. Reclama cuando termine.'
    }
    return 'Evalúa el objetivo al terminar para reclamar.'
  }
  if (!isSuccessful) return 'Solo los objetivos cumplidos dan recompensa.'
  if (now < claimableAt) return 'La recompensa aún no está disponible.'
  return 'Aún no se puede reclamar este objetivo.'
}
