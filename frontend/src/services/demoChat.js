import { demoKey } from './demoMode.js'
import { toIsoDate } from '../utils/week.js'
import { activityById, priorityById } from '../utils/taskOptions.js'

function available(state, task) {
  return task.status === 'pending' && !state.challenges.some(c => c.taskId === task.id)
}

// Only send this tab's game context, never credentials or unrelated conversations.
function summary(state) {
  const { stats, tasks, challenges } = state
  const now = new Date()
  const lines = [
    'Hoy: ' + toIsoDate(now) + ' ' + now.toTimeString().slice(0, 5),
    stats.playerClassLabel + ', nivel ' + stats.level + ', oro ' + stats.gold,
    ...challenges.filter(c => !c.completed).map(c => 'Desafío: ' + c.name),
    ...tasks.slice().reverse().map(t => [
      'id=' + t.id, available(state, t) ? 'libre' : 'no disponible',
      t.date, t.startTime, t.endTime, t.title, t.status,
    ].join(' ')),
  ]
  return lines.join('\n').slice(0, 1500)
}

function minutes(value) {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3))
}

// Construct only supported fields. The model never chooses record IDs, status or rewards.
function preview(state, suggestion) {
  if (typeof suggestion?.title !== 'string' || !suggestion.title.trim()) return null
  const title = suggestion.title.trim().slice(0, 120)
  const why = typeof suggestion.why === 'string' ? suggestion.why.trim().slice(0, 300) : ''
  const card = { kind: suggestion.kind, title, why, status: 'pending', id: crypto.randomUUID() }
  if (card.kind === 'task') {
    const { date, startTime, endTime, priority, activityType } = suggestion
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)
        || toIsoDate(new Date(date + 'T12:00')) !== date || date < toIsoDate(new Date())
        || !(minutes(endTime) - minutes(startTime) >= 15)) return null
    const task = {
      title, date, startTime, endTime, description: why, color: 'purple', icon: '📆',
      priority: priorityById(priority).id === priority ? priority : 'medium',
      activityType: activityById(activityType).id,
    }
    return { ...card, draft: task, whenLabel: date + ' · ' + startTime + '–' + endTime }
  }
  if (card.kind !== 'challenge') return null
  const task = state.tasks.find(t => t.id === Number(suggestion.taskId))
  if (!task || !available(state, task)) return null
  const difficulty = ['EASY', 'NORMAL', 'HARD'].includes(suggestion.difficulty) ? suggestion.difficulty : 'NORMAL'
  const challenge = { taskId: task.id, name: title, description: why, requirement: why || title, difficulty }
  return { ...card, draft: challenge, whenLabel: task.title + ' · ' + task.date + ' · ' + difficulty }
}

export function settleDemoProposal(state, id, action, create) {
  const card = state.threads?.flatMap(t => t.messages).flatMap(m => m.proposals ?? []).find(p => p.id === id)
  if (!card) throw new Error('Propuesta no encontrada.')
  if (card.status !== 'pending') return card
  if (action === 'discard') {
    card.status = 'discarded'
  } else {
    const checked = preview(state, { ...card.draft, kind: card.kind, title: card.title, why: card.why })
    if (!checked) throw new Error('La fecha o la tarea ya no está disponible. Pide otra propuesta.')
    create(checked.kind === 'task' ? '/tasks' : '/challenges', checked.draft)
    card.status = 'created'
  }
  return card
}

export async function demoChat(url, body, state, endpoint) {
  const threads = state.threads ?? []
  if (url === '/api/chat/threads') return threads
  if (url.startsWith('/api/chat/threads/')) {
    return threads.find(t => t.id === Number(url.split('/').at(-1)))
  }
  if (url !== '/api/chat/messages') throw new Error('Esta opción requiere una cuenta.')
  const thread = threads.find(t => t.id === body.threadId) ?? {
    id: Date.now(), title: body.message.slice(0, 52), messages: [],
  }
  const history = []
  for (let i = Math.max(0, thread.messages.length - 6); i < thread.messages.length; i += 2) {
    history.push({ question: thread.messages[i].text, answer: thread.messages[i + 1].text.slice(0, 1500) })
  }
  let response
  try {
    response = await fetch(endpoint, {
      method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: body.message, summary: summary(state), history }),
      signal: AbortSignal.timeout(30000),
    })
  } catch {
    throw Object.assign(new Error('Network error'), { status: 0 })
  }
  if (!response.ok) throw Object.assign(new Error('Chat is unavailable'), { status: response.status })
  const { reply, proposals } = await response.json()
  if (!reply?.trim()) throw new Error('Chat is unavailable')

  // Preserve other actions taken while Groq was generating the response.
  const current = JSON.parse(sessionStorage.getItem(demoKey))
  if (!current || current.copyId !== state.copyId) throw new Error('Demo reiniciada.')
  const latest = current.threads?.find(t => t.id === thread.id) ?? thread
  const suggestions = Array.isArray(proposals) ? proposals.slice(0, 3) : []
  const cards = suggestions.map(item => preview(current, item)).filter(Boolean)
  const text = cards.length === suggestions.length ? reply
    : reply + '\n\nAlguna propuesta no es válida. Prueba con otra fecha o una misión sin desafío.'
  latest.messages.push({ role: 'user', text: body.message }, { role: 'assistant', text, proposals: cards })
  latest.preview = text.slice(0, 80)
  latest.updatedAt = new Date().toISOString()
  current.threads = [latest, ...(current.threads ?? []).filter(t => t.id !== latest.id)].slice(0, 20)
  sessionStorage.setItem(demoKey, JSON.stringify(current))
  return { reply: text, threadId: latest.id }
}
