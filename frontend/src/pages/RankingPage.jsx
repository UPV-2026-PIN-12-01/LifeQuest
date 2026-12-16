import { useEffect, useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { heather } from '../utils/heather.js'
import { playerAvatar } from '../utils/playerClasses.js'
import { cachedGlobalRanking, getFriendsRanking, getGlobalRanking } from '../services/rankings.js'
import { formatXp } from '../components/social/format.js'
import XekRankingRow from '../components/social/XekRankingRow.jsx'
import '../styles/xek-live.css'
import atras from '../assets/xek/ranking/atras.svg'
import pradera from '../assets/xek/ranking/pradera.svg'
import '../styles/xek-ranking.css'

// Figma px: where the list starts and how tall each row (75) plus gap (16) is.
const LIST_TOP = 894
const ROW_STEP = 91
// Room under the last row so the floating tab bar never covers it.
const LIST_BOTTOM_ROOM = 120
const SKELETON_ROWS = 5

function PodiumColumn({ entry, place, loading }) {
  if (!entry) {
    return loading ? <div className={`xek-podium xek-podium-${place} is-skeleton`} aria-hidden="true" /> : null
  }
  return (
    <div className={`xek-podium xek-podium-${place}`}>
      <img alt="" src={playerAvatar(entry.player)} />
      <p className="xek-podium-place">#{entry.position}</p>
      <p className="xek-podium-name" title={entry.player.playerName}>{entry.player.playerName}</p>
      <p className="xek-podium-level">Nivel {entry.player.level}</p>
      <p className="xek-podium-pts">{formatXp(entry.xpTotal)} XP</p>
    </div>
  )
}

export default function RankingPage() {
  const navigate = useNavigate()
  const { player } = useOutletContext()
  const h = heather(player)
  // Last copy first (instant), then the fresh one from the server replaces it.
  const [ranking, setRanking] = useState(cachedGlobalRanking)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let cancelled = false
    getGlobalRanking()
      .then((data) => {
        if (!cancelled) setRanking(data)
      })
      .catch(() => {
        if (!cancelled) setError('No se pudo cargar el ranking.')
      })
    // The Amigos tab is one tap away: have it ready.
    getFriendsRanking().catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const entries = ranking?.entries ?? []
  const text = query.trim().toLowerCase()
  const rows = entries.filter((entry) => entry.player.playerName.toLowerCase().includes(text))
  const [first, second, third] = entries
  const me = ranking?.me
  const totalPlayers = ranking?.totalPlayers ?? 0
  const topPercent = me && totalPlayers > 0 ? Math.max(1, Math.ceil((me.position / totalPlayers) * 100)) : null
  const xpToNext = ranking?.xpToNextPosition
  const progress = !me ? 0 : xpToNext == null ? 100 : Math.round((me.xpTotal / (me.xpTotal + xpToNext)) * 100)

  let foundLabel = 'Cargando…'
  if (error) foundLabel = error
  else if (ranking) foundLabel = `${rows.length} ${rows.length === 1 ? 'jugador encontrado' : 'jugadores encontrados'}`

  const loading = !ranking && !error
  const artHeight = LIST_TOP + Math.max(loading ? SKELETON_ROWS : 1, rows.length) * ROW_STEP + LIST_BOTTOM_ROOM

  return (
    <div className="xek-ranking">
      <div className="xek-ranking-scale" style={{ '--art-h': artHeight }}>
        <div className="xek-ranking-art">
          <img className="xek-ranking-pradera" alt="" src={pradera} />
          <button
            type="button"
            className="xek-ranking-back"
            aria-label="Atrás"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/home'))}
          >
            <img alt="" src={atras} />
          </button>
          <div className="xek-ranking-filtro" role="tablist" aria-label="Ranking o amigos">
            <button type="button" role="tab" aria-selected className="is-active">
              Ranking
            </button>
            <Link to="/friends" role="tab" aria-selected={false}>
              Amigos
            </Link>
          </div>
          <div className="xek-ranking-season">
            <p>Ranking global</p>
            <p>{ranking ? `${formatXp(totalPlayers)} aventureros` : 'Por XP total'}</p>
          </div>
          <PodiumColumn entry={second} place={2} loading={loading} />
          <PodiumColumn entry={first} place={1} loading={loading} />
          <PodiumColumn entry={third} place={3} loading={loading} />
          <div className="xek-ranking-you">
            <p className="xek-ranking-you-name">{me?.player.playerName ?? h.name}</p>
            <p className="xek-ranking-you-meta">
              Nivel {me?.player.level ?? h.level}
              {me ? ` · ${formatXp(me.xpTotal)} XP` : ''}
            </p>
            {topPercent != null ? <p className="xek-ranking-you-top">Top {topPercent}%</p> : null}
            <div className="xek-ranking-you-bar" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="xek-ranking-you-hint">
              {!me
                ? ' '
                : xpToNext == null
                  ? '¡Vas en cabeza!'
                  : `${formatXp(xpToNext)} XP para subir al puesto #${ranking.nextPosition}`}
            </p>
            <p className="xek-ranking-you-label">Tu posición</p>
            <p className="xek-ranking-you-rank">{me ? `#${me.position}` : '–'}</p>
          </div>
          <input
            className="xek-ranking-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar jugador"
            aria-label="Buscar jugador"
          />
          <div className="xek-ranking-found">
            <p>Aventureros</p>
            <p>{foundLabel}</p>
          </div>
          <ul className="xek-ranking-list">
            {loading
              ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                  <li key={`skeleton-${index}`} className="is-skeleton" aria-hidden="true" />
                ))
              : null}
            {rows.map((entry) => (
              <li key={entry.player.userId} className={entry.me ? 'is-me' : undefined}>
                <XekRankingRow entry={entry} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
