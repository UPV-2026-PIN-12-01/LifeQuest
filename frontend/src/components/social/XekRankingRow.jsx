import { classById, playerAvatar } from '../../utils/playerClasses.js'
import { formatXp } from './format.js'

function playerDetail(player) {
  return `Nivel ${player.level} · ${classById(player.playerClass).name}`
}

// One yellow ranking row (styles in xek-ranking.css): position, avatar, name +
// level/class, total XP. Shared by the Ranking and Amigos screens.
export default function XekRankingRow({ entry }) {
  return (
    <>
      <span className="xek-ranking-list-rank">#{entry.position}</span>
      <img alt="" src={playerAvatar(entry.player)} />
      <span className="xek-ranking-list-copy">
        <span className="xek-ranking-list-name">{entry.me ? `${entry.player.playerName} (tú)` : entry.player.playerName}</span>
        <span className="xek-ranking-list-detail">{playerDetail(entry.player)}</span>
      </span>
      {entry.xpTotal != null ? <span className="xek-ranking-list-pts">{formatXp(entry.xpTotal)} XP</span> : null}
    </>
  )
}
