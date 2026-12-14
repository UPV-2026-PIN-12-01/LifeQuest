import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { claimAchievement, getAchievements } from '../services/achievements.js'
import imgClaimReward from '../assets/xek/perfil/achievement-claim.svg'
import imgLock from '../assets/xek/perfil/achievement-lock.svg'
import imgTrophy from '../assets/xek/perfil/trophy.svg'
import '../styles/achievements.css'

export default function AchievementsPage() {
  const { refreshPlayer, notifyReward } = useOutletContext() ?? {}
  const [achievements, setAchievements] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [claimError, setClaimError] = useState(null)
  const [claimingId, setClaimingId] = useState(null)

  useEffect(() => {
    let cancelled = false
    getAchievements()
      .then((items) => {
        if (!cancelled) setAchievements(items)
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleClaim(achievement) {
    if (!achievement.unlocked || achievement.rewardClaimed || claimingId != null) return
    setClaimingId(achievement.id)
    setClaimError(null)
    try {
      const claimed = await claimAchievement(achievement.id)
      notifyReward?.({
        xp: Number(claimed.xpReward ?? achievement.xpReward),
        gold: Number(claimed.goldReward ?? achievement.goldReward),
      })
      setAchievements((current) => current.map((item) =>
        item.id === achievement.id ? claimed : item,
      ))
      if (typeof refreshPlayer === 'function') await refreshPlayer()
      setAchievements(await getAchievements())
      setSelected(null)
    } catch (error) {
      setClaimError(error)
    } finally {
      setClaimingId(null)
    }
  }

  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length

  return (
    <main className="achievements-page">
      <header className="achievements-header">
        <div className="achievements-title-row">
          <div>
            <h1>Logros</h1>
            <p>Desbloquea hitos y reclama las recompensas que has conseguido.</p>
          </div>
          <span className="achievements-count">
            {unlockedCount} / {achievements.length}
          </span>
        </div>
        <Link className="achievements-back" to="/character">Volver al personaje</Link>
      </header>

      {loadError ? (
        <p className="achievements-error" role="alert">
          {loadError.message || 'No se pudieron cargar los logros.'}
        </p>
      ) : null}
      {claimError ? (
        <p className="achievements-error" role="alert">
          {claimError.message || 'No se pudo reclamar la recompensa.'}
        </p>
      ) : null}
      {loading ? <p className="achievements-state" role="status">Cargando logros…</p> : null}

      {!loading && !loadError && achievements.length === 0 ? (
        <p className="achievements-state" role="status">Todavía no hay logros disponibles.</p>
      ) : null}

      {achievements.length > 0 ? (
        <section className="achievements-grid" aria-label="Lista de logros">
          {achievements.map((achievement) => {
            const canClaim = achievement.unlocked && !achievement.rewardClaimed
            const iconLabel = !achievement.unlocked
              ? 'Bloqueado'
              : canClaim
                ? 'Recompensa reclamable'
                : 'Desbloqueado'

            return (
              <article
                key={achievement.id}
                className={`achievement-card ${achievement.unlocked ? 'is-unlocked' : 'is-locked'}${canClaim ? ' is-claimable' : ''}${achievement.rewardClaimed ? ' is-claimed' : ''}`}
              >
                <button
                  type="button"
                  className="achievement-card-main"
                  onClick={() => setSelected(achievement)}
                  aria-label={`Ver logro ${achievement.name}`}
                >
                  <span
                    className="achievement-icon"
                    role="img"
                    aria-label={iconLabel}
                  >
                    {!achievement.unlocked ? (
                      <img className="achievement-lock-icon" src={imgLock} alt="" />
                    ) : (
                      <>
                        <img className="achievement-trophy-icon" src={imgTrophy} alt="" />
                        {canClaim ? (
                          <img className="achievement-claim-icon" src={imgClaimReward} alt="" />
                        ) : null}
                      </>
                    )}
                  </span>
                  <span className="achievement-card-content">
                    <strong>{achievement.name}</strong>
                    <span className={`achievement-status${achievement.unlocked ? '' : ' is-locked'}`}>
                      {!achievement.unlocked
                        ? 'Bloqueado'
                        : achievement.rewardClaimed
                          ? 'Recompensa reclamada'
                          : 'Desbloqueado · Recompensa disponible'}
                    </span>
                    <span className="achievement-progress">
                      Progreso: {achievement.progress} / {achievement.target} {achievement.unit}
                    </span>
                    <span className="achievement-reward">
                      +{achievement.xpReward} XP · +{achievement.goldReward} oro
                    </span>
                  </span>
                </button>
                {canClaim ? (
                  <button
                    type="button"
                    className="achievement-claim-button"
                    disabled={claimingId != null}
                    onClick={() => handleClaim(achievement)}
                  >
                    {claimingId === achievement.id ? 'Reclamando…' : 'Reclamar logro'}
                  </button>
                ) : null}
              </article>
            )
          })}
        </section>
      ) : null}

      {selected ? (
        <div className="achievement-modal-backdrop" onClick={() => setSelected(null)}>
          <section
            className="achievement-modal"
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="achievement-close"
              aria-label="Cerrar detalle"
              onClick={() => setSelected(null)}
            >
              ×
            </button>
            <span className="achievement-modal-icon" aria-hidden="true">
              {!selected.unlocked ? <img src={imgLock} alt="" /> : (
                <>
                  <img className="achievement-trophy-icon" src={imgTrophy} alt="" />
                  {!selected.rewardClaimed ? (
                    <img className="achievement-claim-icon" src={imgClaimReward} alt="" />
                  ) : null}
                </>
              )}
            </span>
            <h2>{selected.name}</h2>
            <p>{selected.description}</p>
            <p>Progreso: {selected.progress} / {selected.target} {selected.unit}</p>
            <p>Recompensa: +{selected.xpReward} XP · +{selected.goldReward} oro</p>
            {!selected.unlocked ? <p>Este logro todavía está bloqueado.</p> : null}
            {selected.rewardClaimed ? (
              <p className="achievement-claimed">Recompensa reclamada</p>
            ) : null}
          </section>
        </div>
      ) : null}
    </main>
  )
}
