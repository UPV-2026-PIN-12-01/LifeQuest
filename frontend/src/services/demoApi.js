import { demoNameTaken, demoSocial } from './demoSocial.js'
import template from './demo.json'
import { demoChat, settleDemoProposal } from './demoChat.js'
import { demoBattle } from './demoBattle.js'
import { demoKey } from './demoMode.js'
import { addDays, toIsoDate } from '../utils/week.js'
import { XP_BY_PRIORITY, taskDurationMultiplier } from '../utils/taskOptions.js'
import { updateMarket } from './demoMarket.js'

function newCopy() {
  const state = structuredClone(template)
  const offset = (Date.parse(toIsoDate(new Date())) - Date.parse(state.date)) / 86400000
  function shift(value) {
    const date = new Date(value.slice(0, 10) + 'T12:00')
    return toIsoDate(addDays(date, offset)) + value.slice(10)
  }
  for (const task of state.tasks) task.date = shift(task.date)
  for (const goal of state.goals) {
    for (const field of ['startDate', 'endDate', 'createdAt', 'rewardClaimableAt']) {
      if (goal[field]) goal[field] = shift(goal[field])
    }
  }
  for (const challenge of state.challenges) challenge.createdAt = shift(challenge.createdAt)
  state.nextId = 10000
  state.battles = []
  state.createdThisWeek = state.goals.length
  return state
}

// Chat uses a separate anonymous endpoint. All other demo data stays in this tab.
export function demoRequest(url, method, body, chatEndpoint) {
  const saved = sessionStorage.getItem(demoKey)
  const state = saved ? JSON.parse(saved) : newCopy()
  if (url.startsWith('/api/chat/')) {
    if (!state.copyId) {
      state.copyId = crypto.randomUUID()
      sessionStorage.setItem(demoKey, JSON.stringify(state))
    }
    const match = url.match(/^\/api\/chat\/proposals\/([^/]+)\/(confirm|discard)$/)
    if (method === 'POST' && match) {
      const card = settleDemoProposal(state, match[1], match[2], (path, draft) =>
        dispatch(state, path, null, 'POST', draft))
      // Commit the item and its card status together, even across a reload.
      sessionStorage.setItem(demoKey, JSON.stringify(state))
      return card
    }
    return demoChat(url, body, state, chatEndpoint)
  }
  const { pathname, searchParams } = new URL(url, location.origin)
  const path = pathname.replace(/^\/api\/players\/me(?=\/|$)/, '')
  const result = dispatch(state, path, searchParams, method, body)
  if (!saved || method !== 'GET') sessionStorage.setItem(demoKey, JSON.stringify(state))
  return result
}

function reward(state, xp, gold) {
  const stats = state.stats
  stats.gold += gold
  state.market.gold = stats.gold
  stats.xpCurrent += xp
  stats.xpTotal += xp
  while (stats.xpCurrent >= 2 * stats.level + 11) {
    stats.xpCurrent -= 2 * stats.level + 11
    stats.level++
  }
}

function dispatch(state, path, params, method, body) {
  const { stats, quests, tasks, challenges } = state
  if (path.startsWith('/api/battle/')) return demoBattle(state, path, body, reward)
  if (path.startsWith('/api/friends') || path.startsWith('/api/rankings/')) {
    return demoSocial(state, path, params, method, body)
  }
  switch (path) {
    case '/api/users/me':
    case '/api/users/me/photo': {
      if (method === 'PATCH') {
        if (path.endsWith('/photo')) stats.profileUrl = body.profileUrl
        else {
          if (demoNameTaken(body.playerName)) throw new Error('Player name already exists')
          stats.playerName = body.playerName
          stats.userIcon = body.userIcon
          state.email = body.email
        }
      }
      return { user: {
        ...stats, username: 'demo', email: state.email ?? 'demo@example.com',
        playerClass: stats.playerClassLabel, dayStreak: state.dayStreak,
        maxDayStreak: state.dayStreak, taskStreak: state.taskStreak, xpAccBoost: state.xpAccBoost,
      } }
    }
    case '': return {
      ...stats, xp: stats.xpCurrent, xpForNextLevel: 2 * stats.level + 11,
      dayStreak: state.dayStreak, taskStreak: state.taskStreak,
      xpAccBoost: state.xpAccBoost, playerClass: stats.playerClassLabel,
    }
    case '/api/character/stats': return { ...stats, userId: 1 }
    case '/api/character/pomodoro-stats': return [] // Timer totals already live in tab storage.
    case '/api/character/pomodoro-xp':
      reward(state, body.completedRounds * 5, 0)
      return body.completedRounds * 5
    case '/daily-quests': return quests
    case '/tasks/testing-mode': return { enabled: true }
    case '/goals/quota': return { createdThisWeek: state.createdThisWeek, weeklyLimit: 3 }
    case '/challenges/assigned-task-ids': return challenges.map(item => item.taskId)
    case '/achievements': return state.achievements
  }
  const [, resource, id, action] = path.split('/')
  if (resource === 'market') return updateMarket(state, path, body)
  if (resource === 'tasks') {
    if (method === 'GET') return tasks.filter(t => t.date >= params.get('from') && t.date <= params.get('to'))
    return changeTask(state, Number(id), action, method, body)
  }
  if (['goals', 'challenges', 'achievements'].includes(resource)) {
    return changeProgress(state, resource, Number(id), action, params, method, body)
  }
  throw new Error('Esta opción requiere una cuenta.')
}

function changeTask(state, id, action, method, body) {
  const task = state.tasks.find(item => item.id === id)
  if (method === 'DELETE') {
    state.tasks = state.tasks.filter(item => item !== task)
    state.challenges = state.challenges.filter(item => item.taskId !== id)
    return null
  }
  if (!action) {
    const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
    const factor = taskDurationMultiplier(minutes(body.endTime) - minutes(body.startTime))
    const updated = Object.assign(task ?? { id: state.nextId++, status: 'pending', verification: 'none',
      focusedSeconds: 0, sessionOpen: false, newlyUnlockedAchievements: [] }, body, {
      xp: Math.round(XP_BY_PRIORITY[body.priority] * factor * state.xpAccBoost * (1 + Math.min(state.taskStreak, 10) * 0.05)),
      gold: Math.round(({ low: 5, medium: 6, high: 7 })[body.priority] * factor),
    })
    if (!task) state.tasks.push(updated)
    return updated
  }
  if (['completed', 'not_completed'].includes(task.status)) return task
  if (action === 'start') {
    Object.assign(task, { sessionOpen: true, sessionStartedAt: new Date().toISOString(), status: 'in_progress' })
  } else if (action === 'heartbeat') {
    if (task.sessionOpen) task.focusedSeconds += 60
  } else if (action === 'skip') {
    task.status = 'not_completed'
    task.sessionOpen = false
  } else if (['complete', 'complete-instant'].includes(action)) {
    task.status = 'completed'
    task.sessionOpen = false
    reward(state, task.xp, task.gold)
    state.taskStreak++
    for (const achievement of state.achievements) {
      // The three general task milestones in the exported catalog.
      if (![81, 82, 87].includes(achievement.id) || achievement.unlocked) continue
      achievement.progress++
      if (achievement.progress >= achievement.target) {
        achievement.unlocked = true
        achievement.unlockedAt = new Date().toISOString()
        task.newlyUnlockedAchievements.push(achievement.name)
      }
    }
    const quest = state.quests.find(item => item.id === 'tasks')
    if (quest && task.date === toIsoDate(new Date())) quest.progress = Math.min(quest.goal, quest.progress + 1)
  }
  return task
}

const challengeRewards = {
  EASY: [25, 10], NORMAL: [40, 15], HARD: [75, 25], 'VERY HARD': [120, 40], 'LEGENDARY FEAT': [200, 75],
}

function changeProgress(state, resource, id, action, params, method, body) {
  const list = state[resource]
  if (method === 'GET') {
    const items = list.filter(item => item.completed === (params.get('history') === 'true'))
    if (resource === 'challenges') {
      return items.map(item => ({ ...item, task: state.tasks.find(t => t.id === item.taskId) }))
    }
    return items
  }
  const now = new Date().toISOString()
  if (!id) {
    const item = { ...body, id: state.nextId++, createdAt: now, completed: false, rewardClaimed: false }
    if (resource === 'goals') {
      const xpReward = 50 * (Number(body.rewardTier) + 1)
      Object.assign(item, { status: 'pending', xpReward, goldReward: xpReward / 2, rewardClaimableAt: now })
      state.createdThisWeek++
    } else {
      const [xp, gold] = challengeRewards[body.difficulty] ?? challengeRewards.NORMAL
      Object.assign(item, { xp, gold })
    }
    list.unshift(item)
    return item
  }
  const item = list.find(entry => entry.id === id)
  if (method === 'DELETE') {
    state[resource] = list.filter(entry => entry !== item)
    return null
  }
  if (action === 'evaluate') {
    Object.assign(item, { completed: true, rating: body.rating, status: body.completed ? 'completed' : 'failed',
      rewardClaimableAt: now })
  }
  if (action === 'claim' && !item.rewardClaimed && (item.unlocked || (item.completed && item.status !== 'failed'))) {
    reward(state, item.xpReward ?? item.xp, item.goldReward ?? item.gold)
    item.rewardClaimed = true
  }
  return item
}
