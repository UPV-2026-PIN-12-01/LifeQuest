import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AvatarDisplay from '../components/AvatarDisplay.jsx'
import {
  acceptFriendRequest,
  deleteFriendRequest,
  getFriends,
  searchPlayers,
  sendFriendRequest,
} from '../services/friends.js'
import { acceptDuel, challengeFriend, deleteDuel, getDuels } from '../services/duels.js'
import { playerAvatar } from '../utils/playerClasses.js'
import FriendsInboxSheet from '../components/social/FriendsInboxSheet.jsx'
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

const NO_DUELS = { incoming: [], outgoing: [], active: [], recent: [] }

function friendDetail(player) {
  return `Nivel ${player.level} · ${player.playerClass}`
}

export default function FriendsPage() {
  const navigate = useNavigate()
  const [overview, setOverview] = useState({ friends: [], incoming: [], outgoing: [] })
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState([])
  // null, 'duels' or 'requests': which tab of the bottom sheet is open. ?panel=duels opens it (duel alerts link here).
  const [searchParams] = useSearchParams()
  const [sheetTab, setSheetTab] = useState(() =>
    ['duels', 'requests'].includes(searchParams.get('panel')) ? searchParams.get('panel') : null)
  const [duels, setDuels] = useState(NO_DUELS)
  const [duelBusyId, setDuelBusyId] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  // Duels load on their own so a duel error never hides the friends list.
  function reloadDuels() {
    return getDuels().then(setDuels).catch(() => setDuels(NO_DUELS))
  }

  useEffect(() => {
    reloadDuels()
  }, [])

  async function challenge(friend) {
    setDuelBusyId(`friend-${friend.userId}`)
    setError('')
    setNotice('')
    try {
      await challengeFriend(friend.userId)
      setNotice(`Has retado a ${friend.playerName}. El duelo empieza cuando acepte.`)
    } catch (requestError) {
      setError(requestError.status === 409
        ? `Ya tienes un duelo pendiente o en curso con ${friend.playerName}.`
        : 'No se pudo enviar el reto.')
    } finally {
      setDuelBusyId(null)
      reloadDuels()
    }
  }

  async function answerDuel(duelId, action) {
    setDuelBusyId(duelId)
    setError('')
    try {
      if (action === 'accept') {
        await acceptDuel(duelId)
        navigate(`/duels/${duelId}`)
        return
      }
      await deleteDuel(duelId)
    } catch {
      setError('Ese reto ya no está disponible.')
    } finally {
      setDuelBusyId(null)
      reloadDuels()
    }
  }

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

  async function answerRequest(id, accept) {
    setDuelBusyId(`req-${id}`)
    try {
      await (accept ? acceptFriendRequest(id) : deleteFriendRequest(id))
      await reload()
    } catch {
      setError('Esa solicitud ya no está disponible.')
    } finally {
      setDuelBusyId(null)
    }
  }

  // Friends with a pending or running duel cannot be challenged again until it ends.
  const openDuelRivals = new Set(
    [...duels.incoming, ...duels.outgoing, ...duels.active].map((duel) => duel.rival?.userId),
  )
  const pendingDuels = duels.incoming.length + duels.active.length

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
          friend,
        }))
      : BOARD_FRIENDS

  const listRows = showingHits ? hits.length : boardRows.length
  // Artboard height in Figma px: just tall enough for the list, so the dock
  // below never leaves an empty gap or hides the last friend.
  const artHeight = Math.max(560, 212 + listRows * 91 + 8)

  return (
    <div className="xek-friends">
      <div className="xek-friends-scale" style={{ '--art-h': artHeight }}>
        <div className="xek-friends-art">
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
          {!error && notice ? <p className="xek-friends-error is-notice" role="status">{notice}</p> : null}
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
                const inDuel = row.friend && openDuelRivals.has(row.userId)
                return (
                  <li key={row.userId}>
                    {row.href ? <Link to={row.href}>{body}</Link> : body}
                    {row.friend ? (
                      <button
                        type="button"
                        className="xek-friends-add xek-friends-duel"
                        disabled={inDuel || duelBusyId === `friend-${row.userId}`}
                        title={inDuel ? 'Ya tenéis un duelo pendiente o en curso' : `Retar a ${row.playerName} a un duelo`}
                        onClick={() => challenge(row.friend)}
                      >
                        {inDuel ? '⚔️ En duelo' : '⚔️ Retar'}
                      </button>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
          {sheetTab ? (
            <FriendsInboxSheet
              tab={sheetTab}
              onTab={setSheetTab}
              onClose={() => setSheetTab(null)}
              duels={duels}
              requests={{ incoming, outgoing: overview.outgoing }}
              busyId={duelBusyId}
              onDuel={answerDuel}
              onRequest={answerRequest}
            />
          ) : null}
        </div>
      </div>
      <div className="xek-friends-dock">
        <div className="xek-friends-tiles">
          <button type="button" className="xek-friends-tile" onClick={() => setSheetTab('duels')}>
            <span className="xek-friends-tile-icon" aria-hidden="true">⚔️</span>
            <span className="xek-friends-tile-title">Duelos</span>
            <span className="xek-friends-tile-sub">
              {pendingDuels > 0 ? `${pendingDuels} por jugar` : 'Reta a un amigo'}
            </span>
            {pendingDuels > 0 ? <span className="xek-friends-tile-badge">{pendingDuels}</span> : null}
          </button>
          <button type="button" className="xek-friends-tile" onClick={() => setSheetTab('requests')}>
            <span className="xek-friends-tile-icon" aria-hidden="true">✉️</span>
            <span className="xek-friends-tile-title">Solicitudes</span>
            <span className="xek-friends-tile-sub">
              {incoming.length} {incoming.length === 1 ? 'pendiente' : 'pendientes'}
            </span>
            {incoming.length > 0 ? <span className="xek-friends-tile-badge">{incoming.length}</span> : null}
          </button>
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
