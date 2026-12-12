import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getDuels } from '../services/duels.js'

const POLL_MS = 15000
const TOAST_MS = 10000
const STORAGE_PREFIX = 'lifequest.duel-notified'

function readSeen(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}')
  } catch {
    return {}
  }
}

function writeSeen(key, seen) {
  try {
    localStorage.setItem(key, JSON.stringify(seen))
  } catch {
    // Without storage the same alert may show again after a reload.
  }
}

// Whether the browser can show system notifications and the player has not decided yet.
export function canAskDuelNotifications() {
  return typeof Notification !== 'undefined' && Notification.permission === 'default'
}

export function askDuelNotifications() {
  if (typeof Notification === 'undefined') return Promise.resolve('denied')
  return Notification.requestPermission()
}

// Polls the player's duels and raises an alert, once each, when a friend challenges them and when a duel is
// waiting for their action (including a challenge of theirs that was just accepted). Alerts show as an in-app
// toast and, if the tab is in the background and the player allowed it, as a browser notification.
// Nothing is alerted for the duel whose page is already open.
export default function useDuelNotifications(userKey) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [toasts, setToasts] = useState([])
  const pathRef = useRef(pathname)
  useEffect(() => {
    pathRef.current = pathname
  }, [pathname])

  const dismiss = useCallback((key) => {
    setToasts((current) => current.filter((toast) => toast.key !== key))
  }, [])

  const open = useCallback((toast) => {
    dismiss(toast.key)
    navigate(toast.to)
  }, [dismiss, navigate])

  useEffect(() => {
    if (!userKey) return undefined
    const storageKey = `${STORAGE_PREFIX}:${userKey}`
    let cancelled = false

    async function check() {
      let duels
      try {
        duels = await getDuels()
      } catch {
        return
      }
      if (cancelled) return
      const seen = readSeen(storageKey)
      const fresh = []
      for (const duel of duels.incoming ?? []) {
        const key = `challenge-${duel.id}`
        if (seen[key]) continue
        seen[key] = true
        fresh.push({
          key,
          title: `⚔️ ${duel.rival?.playerName ?? 'Un amigo'} te ha retado`,
          body: 'Acepta o rechaza el duelo desde Amigos.',
          to: '/friends?panel=duels',
        })
      }
      for (const duel of duels.active ?? []) {
        const key = `turn-${duel.id}`
        if (!duel.awaitingMe || seen[key]) continue
        seen[key] = true
        // Already looking at this duel: no alert needed.
        if (pathRef.current === `/duels/${duel.id}`) continue
        fresh.push({
          key,
          title: `🛡️ ¡Te toca! Duelo contra ${duel.rival?.playerName ?? 'tu amigo'}`,
          body: `Turno ${duel.turn + 1}: elige en 15 s o atacarás automáticamente.`,
          to: `/duels/${duel.id}`,
        })
      }
      writeSeen(storageKey, seen)
      if (fresh.length === 0) return

      setToasts((current) => [...current.filter((t) => !fresh.some((f) => f.key === t.key)), ...fresh].slice(-3))
      fresh.forEach((toast) => window.setTimeout(() => dismiss(toast.key), TOAST_MS))
      if (document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        fresh.forEach((toast) => {
          const notification = new Notification(toast.title, { body: toast.body, tag: toast.key })
          notification.onclick = () => {
            window.focus()
            navigate(toast.to)
            notification.close()
          }
        })
      }
    }

    check()
    const intervalId = window.setInterval(check, POLL_MS)
    const onVisible = () => {
      if (!document.hidden) check()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [userKey, dismiss, navigate])

  return { toasts, dismiss, open }
}
