import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getFriendsRanking, getGlobalRanking } from '../services/rankings.js'
import { PlayerSummary } from './FriendsPage.jsx'
import '../styles/challenges.css'
import '../styles/friends.css'
import '../styles/ranking.css'

const TABS = {
  global: { label: 'Top 20', load: getGlobalRanking },
  friends: { label: 'Amigos', load: getFriendsRanking },
}

const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' }

export default function RankingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') === 'friends' ? 'friends' : 'global'

  return (
    <main className="challenges-page">
      <header className="challenges-header">
        <div>
          <h1>Ranking</h1>
          <p>Los jugadores con más XP total acumulada.</p>
        </div>
      </header>

      <div className="challenges-tabs" role="tablist" aria-label="Ranking">
        {Object.entries(TABS).map(([id, { label }]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`challenges-tab${tab === id ? ' is-active' : ''}`}
            onClick={() => setSearchParams(id === 'global' ? {} : { tab: id }, { replace: true })}
          >
            {label}
          </button>
        ))}
      </div>

      <RankingList key={tab} tab={tab} />
    </main>
  )
}

function RankingList({ tab }) {
  const [ranking, setRanking] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    TABS[tab].load()
      .then((data) => !cancelled && setRanking(data))
      .catch((err) => !cancelled && setError(err))
    return () => {
      cancelled = true
    }
  }, [tab])

  if (error) return <p className="challenges-error" role="alert">No se pudo cargar el ranking. Inténtalo de nuevo.</p>
  if (ranking === null) return <p className="friends-section friends-muted">Cargando…</p>

  const { entries, me } = ranking
  const meInList = entries.some((entry) => entry.me)

  return (
    <section className="friends-section" aria-label={TABS[tab].label}>
      {tab === 'friends' && entries.length <= 1 && (
        <div className="challenges-empty-state ranking-empty">
          <h2>Aún no tienes amigos</h2>
          <p>Añade amigos desde la página <Link to="/friends">Amigos</Link> para competir con ellos.</p>
        </div>
      )}
      <ol className="friends-list">
        {entries.map((entry) => (
          <li key={entry.player.userId}>
            <RankingRow entry={entry} />
          </li>
        ))}
      </ol>
      {!meInList && me && (
        <>
          <p className="ranking-gap" aria-hidden="true">⋯</p>
          <ol className="friends-list">
            <li><RankingRow entry={me} /></li>
          </ol>
        </>
      )}
    </section>
  )
}

function RankingRow({ entry }) {
  const content = (
    <>
      <div className="ranking-player">
        <span className={`ranking-position${entry.position <= 3 ? ' is-podium' : ''}`} aria-label={`Posición ${entry.position}`}>
          {MEDALS[entry.position] ?? entry.position}
        </span>
        <PlayerSummary player={entry.player} />
        {entry.me && <span className="ranking-you">Tú</span>}
      </div>
      <span className="ranking-xp">{entry.xpTotal.toLocaleString('es-ES')} XP</span>
    </>
  )
  const className = `friend-row${entry.me ? ' is-me' : ''}`
  // Only friends' profiles can be opened; anyone else answers 404.
  if (entry.friend) {
    return <Link to={`/friends/${entry.player.userId}`} className={`${className} is-link`}>{content}</Link>
  }
  return <div className={className}>{content}</div>
}
