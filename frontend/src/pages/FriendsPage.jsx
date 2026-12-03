import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AvatarDisplay from '../components/AvatarDisplay.jsx'
import {
  acceptFriendRequest,
  deleteFriendRequest,
  getFriends,
  searchPlayers,
  sendFriendRequest,
} from '../services/friends.js'
import atras from '../assets/xek/ranking/atras.svg'
import ellipse32 from '../assets/xek/ranking/ellipse32.png'
import pradera from '../assets/xek/ranking/pradera.svg'
import '../styles/xek-friends.css'
import '../styles/xek-live.css'

export default function FriendsPage() {
  const navigate = useNavigate()
  const [overview, setOverview] = useState({ friends: [], incoming: [], outgoing: [] })
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState([])
  const [inboxOpen, setInboxOpen] = useState(false)
  const [error, setError] = useState('')

  async function reload() {
    const data = await getFriends()
    setOverview({
      friends: data.friends ?? [],
      incoming: data.incoming ?? [],
      outgoing: data.outgoing ?? [],
    })
  }

  useEffect(() => {
    let cancelled = false
    getFriends()
      .then((data) => {
        if (cancelled) return
        setOverview({
          friends: data.friends ?? [],
          incoming: data.incoming ?? [],
          outgoing: data.outgoing ?? [],
        })
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || 'No se pudo cargar amigos.')
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSearch(event) {
    event.preventDefault()
    const text = query.trim()
    if (text.length < 2) {
      setHits([])
      return
    }
    try {
      setHits(await searchPlayers(text))
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'No se pudo buscar.')
    }
  }

  async function addFriend(playerName) {
    try {
      await sendFriendRequest(playerName)
      setHits([])
      setQuery('')
      await reload()
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'No se pudo enviar la solicitud.')
    }
  }

  async function accept(id) {
    await acceptFriendRequest(id)
    await reload()
  }

  async function reject(id) {
    await deleteFriendRequest(id)
    await reload()
  }

  const friends = overview.friends
  const incoming = overview.incoming

  return (
    <div className="xek-friends">
      <div className="xek-friends-scale">
        <div className="xek-friends-art">
          <img className="xek-friends-pradera" alt="" src={pradera} />
          <button
            type="button"
            className="xek-friends-back"
            aria-label="Atrás"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/home'))}
          >
            <img alt="" src={atras} />
          </button>
          <div className="xek-friends-filtro" role="tablist" aria-label="Ranking o amigos">
            <Link to="/ranking" role="tab" aria-selected={false}>
              Ranking
            </Link>
            <button type="button" role="tab" aria-selected className="is-active">
              Amigos
            </button>
          </div>
          <form className="xek-friends-search" onSubmit={handleSearch}>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar jugador"
              aria-label="Buscar jugador"
            />
            <button type="submit">Buscar</button>
          </form>
          {error ? <p className="xek-live-error">{error}</p> : null}
          <div className="xek-friends-heading">
            <p>Amigos</p>
            <p>
              {friends.length === 0
                ? 'Aún no tienes amigos'
                : `${friends.length} en tu lista`}
            </p>
          </div>
          {hits.length > 0 ? (
            <ul className="xek-friends-list">
              {hits.map((hit) => {
                const player = hit.player ?? hit
                return (
                  <li key={player.userId}>
                    <img alt="" src={ellipse32} />
                    <span className="xek-friends-copy">
                      <span className="xek-friends-name">{player.playerName}</span>
                      <span className="xek-friends-detail">
                        {player.playerClass} · Nivel {player.level}
                      </span>
                    </span>
                    <button type="button" onClick={() => addFriend(player.playerName)}>
                      Añadir
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : friends.length === 0 ? (
            <p className="xek-friends-empty">Busca un jugador para enviarle solicitud.</p>
          ) : (
            <ul className="xek-friends-list">
              {friends.map((friend) => (
                <li key={friend.userId}>
                  <Link to={`/friends/${friend.userId}`}>
                    <img alt="" src={friend.profileUrl || ellipse32} />
                    <span className="xek-friends-copy">
                      <span className="xek-friends-name">{friend.playerName}</span>
                      <span className="xek-friends-detail">
                        {friend.playerClass} · Nivel {friend.level}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            className="xek-friends-requests"
            onClick={() => setInboxOpen((open) => !open)}
          >
            <p>Solicitudes de amistad</p>
            <p>
              {incoming.length} {incoming.length === 1 ? 'pendiente' : 'pendientes'}
            </p>
          </button>
          {inboxOpen ? (
            <div className="xek-friends-inbox">
              {incoming.length === 0 ? (
                <p>No hay solicitudes nuevas.</p>
              ) : (
                incoming.map((request) => (
                  <p key={request.id}>
                    {request.player?.playerName}
                    <button type="button" onClick={() => accept(request.id)}>
                      Aceptar
                    </button>
                    <button type="button" onClick={() => reject(request.id)}>
                      Rechazar
                    </button>
                  </p>
                ))
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function PlayerSummary({ player }) {
  return (
    <div className="friend-summary">
      <AvatarDisplay avatar={player.profileUrl || player.userIcon || '⚔️'} size={44} />
      <div>
        <strong>{player.playerName}</strong>
        <span className="friends-muted">
          {player.playerClass} · Nivel {player.level}
        </span>
      </div>
    </div>
  )
}
