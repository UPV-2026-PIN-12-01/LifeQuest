import { isDemo, demoKey } from './demoMode.js'
import { startOfWeek, toIsoDate } from '../utils/week.js'
import { requestJson } from './http.js'

const STORAGE_PREFIX = isDemo ? demoKey + '.pomodoro' : 'lifequest.pomodoro-stats.v1:'
const DEVICE_STORAGE_KEY = isDemo ? demoKey + '.device' : 'lifequest.pomodoro-device.v1'
const MAX_SYNC_ENTRIES = 366

export function loadPomodoroStats(username) {
  if (!username) return { entries: {}, error: false }

  try {
    const stored = storage().getItem(storageKey(username))
    if (!stored) return { entries: {}, error: false }

    const parsed = JSON.parse(stored)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { entries: {}, error: true }
    }

    const entries = Object.fromEntries(
      Object.entries(parsed)
        .filter(([, totals]) => (
          totals
          && Number.isFinite(totals.focusedMs)
          && Number.isFinite(totals.restingMs)
          && totals.focusedMs >= 0
          && totals.restingMs >= 0
        )),
    )
    return { entries, error: false }
  } catch {
    return { entries: {}, error: true }
  }
}

export function addPomodoroElapsed(entries, startMs, endMs, phase) {
  if (endMs <= startMs) return entries

  const next = { ...entries }
  let cursor = startMs
  const field = phase === 'rest' ? 'restingMs' : 'focusedMs'

  while (cursor < endMs) {
    const currentDate = new Date(cursor)
    const nextDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate() + 1,
    ).getTime()
    const segmentEnd = Math.min(endMs, nextDay)
    const dateKey = toIsoDate(currentDate)
    const totals = next[dateKey] ?? { focusedMs: 0, restingMs: 0 }

    next[dateKey] = {
      ...totals,
      [field]: totals[field] + segmentEnd - cursor,
    }
    cursor = segmentEnd
  }

  return next
}

export function savePomodoroStats(username, entries) {
  if (!username) return false

  try {
    storage().setItem(storageKey(username), JSON.stringify(entries))
    return true
  } catch {
    return false
  }
}

export function getPomodoroDeviceId() {
  try {
    const stored = storage().getItem(DEVICE_STORAGE_KEY)
    if (stored) return stored

    const deviceId = createUuid()
    storage().setItem(DEVICE_STORAGE_KEY, deviceId)
    return deviceId
  } catch {
    return null
  }
}

export async function fetchOtherDevicePomodoroStats(deviceId, from, to) {
  const query = new URLSearchParams({
    from,
    to,
    deviceId,
  })
  return requestJson(`/api/character/pomodoro-stats?${query}`)
}

export async function syncPomodoroStats(deviceId, entries) {
  const snapshots = Object.entries(entries)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .slice(-MAX_SYNC_ENTRIES)
    .map(([localDate, totals]) => ({
      localDate,
      focusedMs: Math.floor(totals.focusedMs),
      restingMs: Math.floor(totals.restingMs),
    }))

  if (snapshots.length === 0) return

  await requestJson('/api/character/pomodoro-stats', {
    method: 'PUT',
    body: { deviceId, entries: snapshots },
  })
}

export function mergePomodoroStats(localEntries, remoteEntries) {
  const merged = { ...localEntries }
  for (const [date, remote] of Object.entries(remoteEntries)) {
    const local = merged[date] ?? { focusedMs: 0, restingMs: 0 }
    merged[date] = {
      focusedMs: local.focusedMs + remote.focusedMs,
      restingMs: local.restingMs + remote.restingMs,
    }
  }
  return merged
}

export function summarizePomodoroStats(entries, range, now = new Date()) {
  let start
  if (range === 'week') {
    start = startOfWeek(now)
  } else if (range === 'month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  }

  const firstDate = toIsoDate(start)
  const lastDate = toIsoDate(now)
  return Object.entries(entries).reduce((totals, [date, entry]) => {
    if (date < firstDate || date > lastDate) return totals
    totals.focusedMs += entry.focusedMs
    totals.restingMs += entry.restingMs
    return totals
  }, { focusedMs: 0, restingMs: 0 })
}

function storageKey(username) {
  return `${STORAGE_PREFIX}${encodeURIComponent(username)}`
}

function createUuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16)
    const value = character === 'x' ? random : (random & 0x3) | 0x8
    return value.toString(16)
  })
}

function storage() {
  return isDemo ? sessionStorage : localStorage
}
