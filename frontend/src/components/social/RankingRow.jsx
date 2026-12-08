import { Link } from 'react-router-dom'
import AvatarDisplay from '../AvatarDisplay.jsx'
import { formatXp } from './format.js'

// One player of a ranking: position, avatar, name and level, total XP and, on the right, `action`.
// Friends' rows open their profile (anyone else's profile answers 404).
export default function RankingRow({ entry, action }) {
  const { player } = entry
  const name = entry.relation === 'FRIEND'
    ? <Link to={`/friends/${player.userId}`} className="ranking-name is-link">{player.playerName}</Link>
    : <span className="ranking-name">{player.playerName}</span>
  return (
    <div className={`ranking-row${entry.me ? ' is-me' : ''}`}>
      <span className="ranking-position" aria-label={`Posición ${entry.position}`}>#{entry.position}</span>
      <div className="friend-summary">
        <AvatarDisplay avatar={player.profileUrl || player.userIcon || '⚔️'} size={44} />
        <div>
          <strong>{name}</strong>
          <span className="friends-muted">{player.playerClass} · Nivel {player.level}</span>
        </div>
      </div>
      <span className="ranking-xp">{formatXp(entry.xpTotal)} XP</span>
      <div className="ranking-action">{action}</div>
    </div>
  )
}
