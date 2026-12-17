import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { claimAchievement, getAchievements } from '../services/achievements.js'
import { achievementIcon } from '../utils/achievementIcon.js'
import ProfilePanel from '../components/character/ProfilePanel.jsx'
import '../styles/achievements.css'

const statusLabels = {
  pending: 'Recompensa disponible',
  claimed: 'Recompensa reclamada',
  progressing: 'En progreso',
  locked: 'Bloqueado',
}

function achievementStatus(item) {
  if (item.unlocked) return item.rewardClaimed ? 'claimed' : 'pending'
  return item.progress > 0 ? 'progressing' : 'locked'
}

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

  useEffect(() => {
    if (!selected) return
    function closeDetail(event) {
      if (event.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', closeDetail)
    return () => window.removeEventListener('keydown', closeDetail)
  }, [selected])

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

  const groups = { pending: [], claimed: [], progressing: [], locked: [] }
  for (const item of achievements) groups[achievementStatus(item)].push(item)
  const unlockedCount = groups.pending.length + groups.claimed.length
  const listed = [...groups.pending, ...groups.claimed, ...groups.progressing, ...groups.locked]

  return (
    <ProfilePanel section="logros">
      {!loading && !loadError && (
        <div className="profile-hero">
          <div>
            <p>Desbloqueados</p>
            <strong>{unlockedCount} / {achievements.length}</strong>
          </div>
          <div>
            <p>Por reclamar</p>
            <strong>{groups.pending.length}</strong>
          </div>
        </div>
      )}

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
          {listed.map((achievement) => (
            <article
              key={achievement.id}
              className={`achievement-card ${achievement.unlocked ? 'is-unlocked' : 'is-locked'}${achievement.rewardClaimed ? ' is-claimed' : ''}`}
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
                  aria-label={!achievement.unlocked ? statusLabels[achievementStatus(achievement)] : achievement.rewardClaimed ? 'Desbloqueado' : 'Recompensa reclamable'}
                >
                  <span aria-hidden="true">{achievementIcon(achievement)}</span>
                  {achievement.unlocked && !achievement.rewardClaimed && <span className="achievement-claim-icon">★</span>}
                </span>
                <span className="achievement-card-content">
                  <strong>{achievement.name}</strong>
                  <span className={`achievement-status${achievement.unlocked ? '' : ' is-locked'}`}>
                    {statusLabels[achievementStatus(achievement)]}
                  </span>
                  <progress aria-label={achievement.name} max={achievement.target || 1} value={achievement.progress ?? 0} />
                  <span className="achievement-progress">
                    {achievement.progress} / {achievement.target} {achievement.unit}
                  </span>
                  <span className="achievement-reward">
                    +{achievement.xpReward} XP · +{achievement.goldReward} oro
                  </span>
                </span>
              </button>
              {achievement.unlocked && !achievement.rewardClaimed ? (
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
          ))}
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
              {achievementIcon(selected)}
            </span>
            <h2>{selected.name}</h2>
            <p>{selected.description}</p>
            <p>Progreso: {selected.progress} / {selected.target} {selected.unit}</p>
            <p>Recompensa: +{selected.xpReward} XP · +{selected.goldReward} oro</p>
            {!selected.unlocked ? <p>{statusLabels[achievementStatus(selected)]}</p> : null}
            {selected.rewardClaimed ? (
              <p className="achievement-claimed">Recompensa reclamada</p>
            ) : null}
          </section>
        </div>
      ) : null}
    </ProfilePanel>
  )
}
