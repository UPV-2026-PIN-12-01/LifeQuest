import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const apiOrigin = process.env.PLAYWRIGHT_API_URL || 'http://localhost:8080'
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

function envValue(name) {
  if (process.env[name]) return process.env[name]
  const envPath = path.join(repoRoot, '.env')
  if (!fs.existsSync(envPath)) return ''
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#') || !line.startsWith(`${name}=`)) continue
    return line.slice(name.length + 1).trim().replace(/^['"]|['"]$/g, '')
  }
  return ''
}

export async function signupAndLogin() {
  const stamp = Date.now()
  const username = `test-can-delete-later-mkt-${stamp}`
  const email = `${username}@lifequest.test`
  const password = 'secret1'
  const playerName = `test-can-delete-later-mkt-hero-${stamp}`
  const signupBody = new FormData()
  signupBody.append('username', username)
  signupBody.append('email', email)
  signupBody.append('password', password)
  signupBody.append('playerClass', 'Guerrero')
  signupBody.append('playerName', playerName)
  signupBody.append('userIcon', '⚔️')
  const signup = await fetch(`${apiOrigin}/api/auth/signup`, {
    method: 'POST',
    body: signupBody,
  })
  if (!signup.ok) {
    throw new Error(`signup ${signup.status} ${await signup.text()}`)
  }
  const login = await fetch(`${apiOrigin}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ email, password }),
  })
  const session = await login.json()
  if (!login.ok) {
    throw new Error(`login ${login.status} ${JSON.stringify(session)}`)
  }
  const profileRes = await fetch(`${apiOrigin}/api/players/me`, {
    headers: { Authorization: `Bearer ${session.access_token}` },
  })
  const profile = await profileRes.json()
  if (!profileRes.ok) {
    throw new Error(`profile ${profileRes.status} ${JSON.stringify(profile)}`)
  }
  return { email, password, session, userId: profile.userId, playerName }
}

export async function seedGoldAndLevel(userId, { gold, level }) {
  const supabaseUrl = envValue('SUPABASE_URL').replace(/\/$/, '')
  const serviceKey = envValue('SUPABASE_SERVICE_ROLE_KEY')
  if (!supabaseUrl || !serviceKey) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY needed in repo-root .env to seed gold/level')
  }
  const xpCurrent = 0
  const xpTotal = level === 1 ? 0 : level * level + 10 * level
  const response = await fetch(
    `${supabaseUrl}/rest/v1/character_stats?user_id=eq.${userId}`,
    {
      method: 'PATCH',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ gold, level, xpCurrent, xpTotal }),
    },
  )
  if (!response.ok) {
    throw new Error(`seed stats ${response.status} ${await response.text()}`)
  }
}

export async function marketRequestRaw(session, path, { method = 'GET', body } = {}) {
  const response = await fetch(`${apiOrigin}/api/players/me/market${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const payload = await response.json().catch(() => null)
  return { ok: response.ok, status: response.status, payload }
}

export async function marketRequest(session, path, options) {
  const result = await marketRequestRaw(session, path, options)
  if (!result.ok) {
    throw new Error(
      `market ${options?.method ?? 'GET'} ${path} ${result.status} ${JSON.stringify(result.payload)}`,
    )
  }
  return result.payload
}

export async function createTaskApi(session, title) {
  const pad = (value) => String(value).padStart(2, '0')
  const start = new Date()
  start.setDate(start.getDate() + 1)
  start.setHours(10, 0, 0, 0)
  const end = new Date(start)
  end.setHours(10, 30, 0, 0)
  const iso = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`
  const hhmm = (date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`
  const response = await fetch(`${apiOrigin}/api/players/me/tasks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title,
      description: '',
      icon: '⚔️',
      color: 'blue',
      date: iso,
      startTime: hhmm(start),
      endTime: hhmm(end),
      priority: 'medium',
      activityType: 'STUDY',
    }),
  })
  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(`create task ${response.status} ${JSON.stringify(payload)}`)
  }
  return payload
}

export async function openAs(page, session, path) {
  await page.addInitScript((value) => {
    sessionStorage.setItem('lifequest.session', JSON.stringify(value))
  }, session)
  await page.goto(path, { waitUntil: 'networkidle' })
}
