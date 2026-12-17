import { isDemo } from './demoMode.js'
import { clearSession, getAccessToken } from './session.js'
import { getCachedData, invalidateCachedData } from './dataCache.js'

const API_ORIGIN = (
  import.meta.env.VITE_API_URL
  ?? (import.meta.env.PROD ? 'https://lifequest-production-37c3b1cf.up.railway.app' : '')
).replace(/\/$/, '')

export function apiUrl(path) {
  return `${API_ORIGIN}${path}`
}

export async function getJson(url, { cacheKey = url } = {}) {
  return getCachedData(cacheKey, () => requestJson(url))
}

// Sends `body` as JSON when given; a 204 or empty response resolves to null.
export async function requestJson(url, { method = 'GET', body } = {}) {
  if (isDemo) {
    const { demoRequest } = await import('./demoApi.js')
    const result = await demoRequest(url, method, body, apiUrl('/api/demo/chat'))
    if (method !== 'GET') {
      invalidateAfterMutation(url)
      invalidateCachedData('/api/players/me/achievements', '/api/players/me/challenges')
    }
    return result
  }
  const token = getAccessToken()
  if (!token) {
    const error = new Error('Not logged in')
    error.status = 401
    throw error
  }
  const headers = { Authorization: `Bearer ${token}` }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch(apiUrl(url), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    const error = new Error('Network error')
    error.status = 0
    throw error
  }
  if (response.status === 401) {
    clearSession()
  }
  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  if (!response.ok) {
    const error = new Error(payload?.error || 'Request failed')
    error.status = response.status
    throw error
  }
  if (method !== 'GET') {
    invalidateAfterMutation(url)
  }
  return payload
}

export async function patchJson(url, body) {
  if (isDemo) return requestJson(url, { method: 'PATCH', body })
  const token = getAccessToken()
  if (!token) {
    const error = new Error('Not logged in')
    error.status = 401
    throw error
  }
  let response
  try {
    response = await fetch(apiUrl(url), {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
  } catch {
    const error = new Error('Network error')
    error.status = 0
    throw error
  }
  if (response.status === 401) {
    clearSession()
  }
  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  if (!response.ok) {
    const error = new Error(payload?.error || 'Request failed')
    error.status = response.status
    throw error
  }
  invalidateAfterMutation(url)
  return payload
}

export async function patchForm(url, formData) {
  if (isDemo) {
    if (url !== '/api/users/me/photo') throw new Error('Esta opción requiere una cuenta.')
    // Keep a small thumbnail since session storage also holds the demo and its cache.
    const image = await createImageBitmap(formData.get('photo'))
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 256 / Math.max(image.width, image.height))
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    image.close()
    return patchJson(url, { profileUrl: canvas.toDataURL('image/webp', 0.8) })
  }
  const token = getAccessToken()
  if (!token) {
    const error = new Error('Not logged in')
    error.status = 401
    throw error
  }
  let response
  try {
    response = await fetch(apiUrl(url), {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
  } catch {
    const error = new Error('Network error')
    error.status = 0
    throw error
  }
  if (response.status === 401) {
    clearSession()
  }
  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }
  if (!response.ok) {
    const error = new Error(payload?.error || 'Request failed')
    error.status = response.status
    throw error
  }
  invalidateAfterMutation(url)
  return payload
}

function invalidateAfterMutation(url) {
  const path = url.split('?')[0]
  if (path.startsWith('/api/players/me/market')) {
    invalidateCachedData('/api/players/me/market', '/api/players/me', '/api/character/stats')
    return
  }
  if (path.startsWith('/api/players/me/challenges')) {
    invalidateCachedData('/api/players/me/challenges', '/api/players/me', '/api/character/stats')
    return
  }
  if (path.startsWith('/api/players/me/achievements')) {
    invalidateCachedData('/api/players/me/achievements', '/api/players/me', '/api/character/stats')
    return
  }
  if (path.startsWith('/api/players/me/goals')) {
    invalidateCachedData('/api/players/me/goals', '/api/players/me', '/api/character/stats')
    return
  }
  if (path.startsWith('/api/players/me/tasks')) {
    invalidateCachedData('/api/players/me/tasks')
    const action = path.slice('/api/players/me/tasks'.length).split('/').filter(Boolean).at(-1)
    if (['start', 'heartbeat'].includes(action)) return

    invalidateCachedData('/api/players/me/daily-quests')
    if (action !== undefined && !['start', 'heartbeat'].includes(action)) {
      invalidateCachedData('/api/players/me', '/api/character/stats')
    }
    return
  }
  if (path.startsWith('/api/users/me')) {
    invalidateCachedData('/api/users/me', '/api/players/me', '/api/character/stats')
    return
  }
  if (path === '/api/character/stats') {
    invalidateCachedData('/api/character/stats', '/api/players/me')
    return
  }
  if (path === '/api/character/pomodoro-xp') {
    invalidateCachedData('/api/character/stats', '/api/players/me')
  }
}

export function playerUrl(path = '') {
  return `/api/players/me${path}`
}
