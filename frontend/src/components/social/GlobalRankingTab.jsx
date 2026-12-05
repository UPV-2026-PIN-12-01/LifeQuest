import { useEffect, useState } from 'react'
import { getFriendsRanking, getGlobalRanking } from '../../services/rankings.js'
import { sendFriendRequest } from '../../services/friends.js'
import AvatarDisplay from '../AvatarDisplay.jsx'
import MyPositionCard from './MyPositionCard.jsx'
import RankingRow from './RankingRow.jsx'
import { formatXp } from './format.js'

const MEDALS = ['🥇', '🥈', '🥉']

// Top 20 players by total XP, with a podium, a name filter and "add friend" buttons.
export default function GlobalRankingTab({ onShowFriends }) {
  const [ranking, setRanking] = useState(null)
  const [friendsRanking, setFriendsRanking] = useState(null)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [busyUserId, setBusyUserId] = useState(null)
  const [sendError, setSendError] = useState(null)

  useEffect(() => {
    let cancelled = false
    getGlobalRanking()
      .then((data) => !cancelled && setRanking(data))
      .catch((err) => !cancelled && setError(err))
    getFriendsRanking()
      .then((data) => !cancelled && setFriendsRanking(data))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  async function addFriend(entry) {
    setBusyUserId(entry.player.userId)
    setSendError(null)
    try {
      await sendFriendRequest(entry.player.playerName)
      // Sending a request back to someone who asked you accepts theirs.
      const relation = entry.relation === 'INCOMING' ? 'FRIEND' : 'OUTGOING'
      setRanking((current) => ({
        ...current,
        entries: current.entries.map((e) => (e.player.userId === entry.player.userId ? { ...e, relation } : e)),
      }))
    } catch {
      setSendError(`No se pudo enviar la solicitud a ${entry.player.playerName}.`)
    } finally {
      setBusyUserId(null)
    }
  }

  if (error) return <p className="challenges-error" role="alert">No se pudo cargar el ranking. Inténtalo de nuevo.</p>
  if (ranking === null) return <p className="friends-section friends-muted">Cargando…</p>

  const query = search.trim().toLowerCase()
  const shown = query
    ? ranking.entries.filter((entry) => entry.player.playerName.toLowerCase().includes(query))
    : ranking.entries

  return (
    <div className="social-layout">
      <div className="social-main">
        {!query && ranking.entries.length > 0 && (
          <ol className="ranking-podium" aria-label="Podio">
            {ranking.entries.slice(0, 3).map((entry, index) => (
              <li key={entry.player.userId} className={`ranking-podium-card${index === 0 ? ' is-first' : ''}${entry.me ? ' is-me' : ''}`}>
                <span className="ranking-medal" aria-label={`Posición ${entry.position}`}>{MEDALS[entry.position - 1] ?? `#${entry.position}`}</span>
                <AvatarDisplay avatar={entry.player.profileUrl || entry.player.userIcon || '⚔️'} size={56} />
                <strong>{entry.player.playerName}</strong>
                <span className="friends-muted">Nivel {entry.player.level}</span>
                <span className="ranking-podium-xp">{formatXp(entry.xpTotal)} XP</span>
              </li>
            ))}
          </ol>
        )}

        <section className="social-card" aria-labelledby="ranking-list-title">
          <header className="social-card-header">
            <div>
              <h2 id="ranking-list-title">Aventureros</h2>
              <p>{shown.length} {shown.length === 1 ? 'jugador' : 'jugadores'} en el top {ranking.entries.length}</p>
            </div>
            <input
              type="search"
              className="social-search"
              placeholder="Buscar jugador…"
              aria-label="Buscar jugador en el ranking"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </header>
          {sendError && <p className="challenges-error social-card-message" role="alert">{sendError}</p>}
          {shown.length === 0 ? (
            <p className="friends-muted social-card-message">
              {query ? 'Ningún jugador del top coincide con la búsqueda.' : 'Aún no hay jugadores en el ranking.'}
            </p>
          ) : (
            <ol className="ranking-list">
              {shown.map((entry) => (
                <li key={entry.player.userId}>
                  <RankingRow
                    entry={entry}
                    action={<RelationAction entry={entry} busy={busyUserId === entry.player.userId} onAdd={() => addFriend(entry)} />}
                  />
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <aside className="social-aside">
        <MyPositionCard ranking={ranking} />
        {friendsRanking?.me && (
          <section className="social-card social-side-card" aria-labelledby="ranking-friends-title">
            <h2 id="ranking-friends-title">Entre tus amigos</h2>
            {friendsRanking.entries.length > 1 ? (
              <p>Vas <strong>#{friendsRanking.me.position}</strong> de {friendsRanking.entries.length}.</p>
            ) : (
              <p>Añade amigos para competir con ellos.</p>
            )}
            <button type="button" className="friends-secondary-button" onClick={onShowFriends}>
              Ver amigos
            </button>
          </section>
        )}
      </aside>
    </div>
  )
}

function RelationAction({ entry, busy, onAdd }) {
  switch (entry.relation) {
    case 'ME':
      return <span className="ranking-you">Tú</span>
    case 'FRIEND':
      return <span className="ranking-pill is-friend">Amigos</span>
    case 'OUTGOING':
      return <span className="ranking-pill">Solicitud enviada</span>
    case 'INCOMING':
      return (
        <button type="button" className="ranking-add-button" disabled={busy} onClick={onAdd}>
          Aceptar solicitud
        </button>
      )
    default:
      return (
        <button type="button" className="ranking-add-button" disabled={busy} onClick={onAdd}>
          {busy ? 'Enviando…' : 'Añadir amigo'}
        </button>
      )
  }
}
