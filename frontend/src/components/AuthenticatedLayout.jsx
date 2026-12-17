import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import PhoneShell from './PhoneShell.jsx'
import PhoneTabBar from './PhoneTabBar.jsx'
import { isDemo, resetDemo } from '../services/demoMode.js'
import { clearSession } from '../services/session.js'
import { getPlayerProfile } from '../services/player.js'
import { DEFAULT_PLAYER_CLASS } from '../utils/playerClasses.js'
import { getActiveBattles } from '../services/battle.js'
import useDuelNotifications from '../hooks/useDuelNotifications.js'
import DuelToasts from './DuelToasts.jsx'

const demoPages = new Set(['/battle', '/battle/shop', '/chat', '/guide', '/home', '/focus', '/character', '/character/inventory', '/character/shop',
  '/achievements', '/goals', '/challenges', '/dashboard', '/settings', '/ranking', '/friends', '/social'])

const EMPTY_PLAYER = {
  username: '',
  profileUrl: '',
  userIcon: '⚔️',
  playerClass: DEFAULT_PLAYER_CLASS,
  level: 1,
  xp: 0,
  xpForNextLevel: 100,
  gold: 0,
  streakDays: 0,
  dayStreak: 0,
  taskStreak: 0,
  xpAccBoost: 1,
}

export default function AuthenticatedLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [player, setPlayer] = useState(EMPTY_PLAYER)
  const [hasActiveBattles, setHasActiveBattles] = useState(false)
  const [profileError, setProfileError] = useState(null)
  const [rewardToast, setRewardToast] = useState(null)
  const duelAlerts = useDuelNotifications(isDemo ? null : player.username || null)

  const notifyReward = useCallback((reward) => {
    const xp = reward?.xp
    const gold = reward?.gold
    if (
      !Number.isFinite(xp) ||
      !Number.isFinite(gold) ||
      xp < 0 ||
      gold < 0 ||
      (xp === 0 && gold === 0)
    ) {
      return
    }
    setRewardToast(reward)
  }, [])

  const dismissRewardToast = useCallback(() => {
    setRewardToast(null)
  }, [])

  useEffect(() => {
    try {
      if (!isDemo) sessionStorage.removeItem('lifequest.reward-toast')
    } catch {
      // Storage is optional.
    }
  }, [])

  const refreshPlayer = useCallback(async () => {
    try {
      setPlayer(await getPlayerProfile())
      setProfileError(null)
    } catch (error) {
      setProfileError(error)
      if (error.status === 401) navigate('/login', { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    let cancelled = false
    getPlayerProfile().then((profile) => {
      if (cancelled) return
      setPlayer(profile)
      setProfileError(null)
    }).catch((error) => {
      if (cancelled) return
      setProfileError(error)
      if (error.status === 401) navigate('/login', { replace: true })
    })
    return () => {
      cancelled = true
    }
  }, [navigate])

  useEffect(() => {
    let cancelled = false
    const refreshBattleAlert = async () => {
      try {
        const battles = await getActiveBattles()
        if (!cancelled) setHasActiveBattles(Array.isArray(battles) && battles.length > 0)
      } catch (error) {
        console.error('No se pudo actualizar el indicador de combates activos.', error)
      }
    }
    refreshBattleAlert()
    const intervalId = window.setInterval(refreshBattleAlert, 10000)
    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [pathname])

  function handleLogout() {
    if (isDemo) {
      resetDemo()
      return window.location.replace('/')
    }
    dismissRewardToast()
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <PhoneShell>
      <div className="phone-app">
        {isDemo && (
          <div className="demo-bar">
            <strong>Demo</strong>
            <button type="button" aria-label="Reiniciar" title="Reiniciar demo"
              onClick={() => { resetDemo(); window.location.replace('/demo') }}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 1.6 7.1" />
              </svg>
            </button>
            <a href="/" onClick={resetDemo} aria-label="Salir" title="Salir de la demo">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </a>
          </div>
        )}
        <div className="phone-app-body">
          {isDemo && !demoPages.has(pathname) && !/^\/friends\/\d+$/.test(pathname) ? (
            <section className="flex h-full flex-col items-center justify-center gap-4 bg-slate-950 px-8 text-center text-white">
              <h2 className="text-xl font-bold">Disponible con una cuenta</h2>
              <p>Prueba el combate individual o consulta a tu escudero en el chat.</p>
              <button className="rounded-full bg-amber-300 px-5 py-3 text-slate-950" onClick={() => navigate('/home')}>Volver al inicio</button>
              <a href="/login" onClick={resetDemo}>Entrar o registrarme</a>
            </section>
          ) : (
            <Outlet context={{ player, refreshPlayer, onLogout: handleLogout, notifyReward, hasActiveBattles }} />
          )}
        </div>
        <PhoneTabBar />
        <DuelToasts toasts={duelAlerts.toasts} onOpen={duelAlerts.open} onDismiss={duelAlerts.dismiss} />
      </div>
      {rewardToast && (
        <div
          role="status"
          className="absolute bottom-24 right-4 z-[100] rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-lg"
        >
          <strong>¡Recompensa reclamada!</strong>
          <p className="text-xs text-slate-300">
            +{rewardToast.xp} XP · +{rewardToast.gold} oro
          </p>
          <button type="button" onClick={dismissRewardToast} className="mt-1 text-xs underline">
            Cerrar
          </button>
        </div>
      )}
    </PhoneShell>
  )
}
