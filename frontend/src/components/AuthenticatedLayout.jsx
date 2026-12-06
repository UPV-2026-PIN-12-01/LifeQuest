import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import BottomNav from './BottomNav.jsx'
import Sidebar from './Sidebar.jsx'
import { clearSession } from '../services/session.js'
import { getPlayerProfile } from '../services/player.js'
import { DEFAULT_PLAYER_CLASS } from '../utils/playerClasses.js'
import { getActiveBattles } from '../services/battle.js'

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
  const [rewardToast, setRewardToast] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('lifequest.reward-toast') || 'null')
    } catch {
      return null
    }
  })

  const notifyReward = useCallback((reward) => {
    setRewardToast(reward)
    try {
      sessionStorage.setItem('lifequest.reward-toast', JSON.stringify(reward))
    } catch {
      // The toast remains available for the current app session.
    }
  }, [])

  const dismissRewardToast = useCallback(() => {
    setRewardToast(null)
    try {
      sessionStorage.removeItem('lifequest.reward-toast')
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
    dismissRewardToast()
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <Sidebar player={player} onLogout={handleLogout} hasActiveBattles={hasActiveBattles} />
      <BottomNav hasActiveBattles={hasActiveBattles} />
      <div className="min-h-screen pb-20 lg:ml-64 lg:pb-0">
        {profileError && profileError.status !== 401 && (
          <div
            role="alert"
            className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-4 text-sm text-rose-700 lg:px-6"
          >
            <span>
              {profileError.status === 404
                ? 'No se pudo encontrar el perfil del personaje.'
                : 'No se pudo cargar el perfil del personaje.'}
            </span>
            <button
              type="button"
              onClick={refreshPlayer}
              className="rounded-lg border border-rose-200 px-3 py-1.5 font-semibold"
            >
              Reintentar
            </button>
          </div>
        )}
        <Outlet context={{ player, refreshPlayer, notifyReward }} />
      </div>
      {rewardToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-[100] rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-lg"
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
    </>
  )
}
