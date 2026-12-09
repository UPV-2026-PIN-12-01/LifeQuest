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
import { playerAvatar } from '../utils/playerClasses.js'
import atras from '../assets/xek/ranking/atras.svg'
import ellipse31 from '../assets/xek/ranking/ellipse31.png'
import ellipse32 from '../assets/xek/ranking/ellipse32.png'
import ellipse33 from '../assets/xek/ranking/ellipse33.png'
import ellipse34 from '../assets/xek/ranking/ellipse34.png'
import '../styles/xek-friends.css'

const BOARD_FRIENDS = [
  {
    userId: 'board-kaelstorm',
    playerName: 'Kaelstorm',
    detail: 'Nivel 27 · Desconectado',
    pts: '18.420 pts',
    avatar: ellipse31,
    online: false,
  },
  {
    userId: 'board-elara',
    playerName: 'Elara',
    detail: 'Nivel 20 · En combate',
    pts: '12.370 pts',
    avatar: ellipse32,
    online: true,
  },
  {
    userId: 'board-iris',
    playerName: 'IrisRune',
    detail: 'Nivel 16 · En tareas',
    pts: '12.370 pts',
    avatar: ellipse33,
    online: true,
  },
  {
    userId: 'board-atlas',
    playerName: 'Atlas',
    detail: 'Nivel 13 · Ayer',
    pts: '12.370 pts',
    avatar: ellipse34,
    online: true,
  },
]

function friendDetail(player) {
  return `Nivel ${player.level} · ${player.playerClass}`
}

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
  const showingHits = hits.length > 0
  const boardRows =
    friends.length > 0
      ? friends.map((friend) => ({
          userId: friend.userId,
          playerName: friend.playerName,
          detail: friendDetail(friend),
          pts: '',
          avatar: playerAvatar(friend),
          online: false,
          href: `/friends/${friend.userId}`,
        }))
      : BOARD_FRIENDS

  return (
    <div className="xek-friends">
      <div className="xek-friends-scale">
        <div className="xek-friends-art">
          <div className="xek-friends-wave" aria-hidden="true" />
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
          {error ? <p className="xek-friends-error">{error}</p> : null}
          <div className="xek-friends-heading">
            <p>Amigos</p>
            <p>
              {friends.length > 0
                ? `${friends.length} en tu lista`
                : '2 de 4 en línea'}
            </p>
          </div>
          {showingHits ? (
            <ul className="xek-friends-list">
              {hits.map((hit) => {
                const player = hit.player ?? hit
                return (
                  <li key={player.userId}>
                    <img alt="" src={playerAvatar(player)} />
                    <span className="xek-friends-dot" />
                    <span className="xek-friends-copy">
                      <span className="xek-friends-name">{player.playerName}</span>
                      <span className="xek-friends-detail">{friendDetail(player)}</span>
                    </span>
                    <button
                      type="button"
                      className="xek-friends-add"
                      onClick={() => addFriend(player.playerName)}
                    >
                      Añadir
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <ul className="xek-friends-list">
              {boardRows.map((row) => {
                const body = (
                  <>
                    <img alt="" src={row.avatar} />
                    <span className={`xek-friends-dot${row.online ? ' is-on' : ''}`} />
                    <span className="xek-friends-copy">
                      <span className="xek-friends-name">{row.playerName}</span>
                      <span className="xek-friends-detail">{row.detail}</span>
                    </span>
                    {row.pts ? <span className="xek-friends-pts">{row.pts}</span> : null}
                  </>
                )
                return (
                  <li key={row.userId}>
                    {row.href ? <Link to={row.href}>{body}</Link> : body}
                  </li>
                )
              })}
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
      <AvatarDisplay avatar={playerAvatar(player)} size={44} />
      <div>
        <strong>{player.playerName}</strong>
        <span className="friends-muted">
          {player.playerClass} · Nivel {player.level}
        </span>
      </div>
    </div>
  )
}
