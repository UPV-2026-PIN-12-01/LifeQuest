import { useEffect, useMemo, useState } from 'react'
import {
  getCachedTasksForWeek,
  getTasksForWeek,
  setCachedTasksForWeek,
} from '../services/tasks.js'
import { addDays, startOfWeek, weekDays } from '../utils/week.js'

const EMPTY = []
const TASK_DIFFICULTY_KEYS = ['high', 'medium', 'low']

export function useWeekTasks(weekOffset = 0) {
  const weekStart = addDays(startOfWeek(new Date()), weekOffset * 7)
  const weekKey = weekStart.getTime()
  const [taskData, setTaskData] = useState(() => ({
    weekKey,
    tasks: getCachedTasksForWeek(weekStart) ?? EMPTY,
  }))
  const [loadError, setLoadError] = useState(null)
  const cached = getCachedTasksForWeek(weekStart)
  const tasks = taskData.weekKey === weekKey ? taskData.tasks : cached ?? EMPTY

  useEffect(() => {
    let cancelled = false
    const requested = new Date(weekKey)
    getTasksForWeek(requested)
      .then((weekTasks) => {
        if (cancelled) return
        setTaskData({ weekKey, tasks: weekTasks })
        setCachedTasksForWeek(requested, weekTasks)
        setLoadError(null)
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error)
      })
    return () => {
      cancelled = true
    }
  }, [weekKey])

  function replaceTask(updated) {
    setTaskData((current) => ({
      weekKey: current.weekKey,
      tasks: current.tasks.map((task) => (task.id === updated.id ? updated : task)),
    }))
  }

  function reload() {
    const requested = new Date(weekKey)
    return getTasksForWeek(requested).then((weekTasks) => {
      setTaskData({ weekKey, tasks: weekTasks })
      setCachedTasksForWeek(requested, weekTasks)
      setLoadError(null)
      return weekTasks
    })
  }

  const summary = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'completed')
    const notDone = tasks.filter((task) => task.status === 'not_completed')
    const pending = tasks.filter((task) => !['completed', 'not_completed'].includes(task.status))
    const study = completed.filter((task) => task.activityType === 'STUDY').length
    const work = completed.filter((task) => task.activityType === 'WORK').length
    const counts = TASK_DIFFICULTY_KEYS.map((priority) => ({
      priority,
      n: tasks.filter((task) => task.priority === priority).length,
    }))
    const frequent = counts.sort((a, b) => b.n - a.n)[0]
    return {
      completed: completed.length,
      notDone: notDone.length,
      pending: pending.length,
      total: tasks.length,
      study,
      work,
      frequent: frequent?.n ? frequent.priority : '—',
      xpByDay: weekDays(weekStart).map((day) => ({
        ...day,
        count: completed.filter((task) => task.date === day.iso).length,
      })),
    }
  }, [tasks, weekStart])

  return { weekStart, tasks, loadError, summary, replaceTask, reload }
}
