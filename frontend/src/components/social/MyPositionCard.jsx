import { formatXp } from './format.js'

// Dark card with the user's place in a ranking and how much XP they need to climb.
// `percent` shows "Top X%" (global ranking); otherwise "de N" (small rankings, like friends).
export default function MyPositionCard({ ranking, label = 'Tu posición', percent = true }) {
  const { me, totalPlayers, nextPosition, xpToNextPosition } = ranking
  if (!me) return null
  const topPercent = totalPlayers > 0 ? Math.max(1, Math.ceil((me.position / totalPlayers) * 100)) : 100
  const progress = xpToNextPosition == null
    ? 100
    : Math.round((me.xpTotal / (me.xpTotal + xpToNextPosition)) * 100)

  return (
    <section className="social-me-card" aria-label={label}>
      <p className="social-me-label">{label}</p>
      <div className="social-me-position">
        <strong>#{me.position}</strong>
        <span>{percent ? `Top ${topPercent}%` : `de ${totalPlayers}`}</span>
      </div>
      <hr />
      <p className="social-me-name">{me.player.playerName}</p>
      <p className="social-me-detail">Nivel {me.player.level} · {formatXp(me.xpTotal)} XP</p>
      <div className="social-me-bar" aria-hidden="true">
        <div style={{ width: `${progress}%` }} />
      </div>
      <p className="social-me-detail">
        {xpToNextPosition == null
          ? '¡Vas en cabeza!'
          : `${formatXp(xpToNextPosition)} XP para subir al puesto #${nextPosition}`}
      </p>
    </section>
  )
}
