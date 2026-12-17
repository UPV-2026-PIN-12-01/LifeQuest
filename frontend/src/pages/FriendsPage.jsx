import { isDemo } from '../services/demoMode.js'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AvatarDisplay from '../components/AvatarDisplay.jsx'
import {
  acceptFriendRequest,
  deleteFriendRequest,
  cachedFriends,
  getFriends,
  searchPlayers,
  sendFriendRequest,
} from '../services/friends.js'
import { acceptDuel, challengeFriend, deleteDuel, getDuels } from '../services/duels.js'
import { cachedFriendsRanking, getFriendsRanking, getGlobalRanking } from '../services/rankings.js'
import XekRankingRow from '../components/social/XekRankingRow.jsx'
import { playerAvatar } from '../utils/playerClasses.js'
import FriendsInboxSheet from '../components/social/FriendsInboxSheet.jsx'
import atras from '../assets/xek/ranking/atras.svg'
import '../styles/xek-ranking.css'
import '../styles/xek-friends.css'

// Search results you can't send a request to again, by relation.
const HIT_LABELS = { FRIEND: 'Amigo', OUTGOING: 'Enviada', INCOMING: 'Te invitó', ME: 'Tú' }

const NO_DUELS = { incoming: [], outgoing: [], active: [], recent: [] }
const SKELETON_ROWS = 4

function toOverview(data) {
  return {
    friends: data?.friends ?? [],
    incoming: data?.incoming ?? [],
    outgoing: data?.outgoing ?? [],
  }
}

function friendDetail(player) {
  return `Nivel ${player.level} · ${player.playerClass}`
}

export default function FriendsPage() {
  const navigate = useNavigate()
  // Both start from the last saved copy (if any) so the list shows at once; fresh data replaces it.
  const [overview, setOverview] = useState(() => toOverview(cachedFriends()))
  const [overviewLoaded, setOverviewLoaded] = useState(() => cachedFriends() != null)
  // Friends + the user ordered by total XP, like the global ranking.
  const [board, setBoard] = useState(cachedFriendsRanking)
  const [boardFailed, setBoardFailed] = useState(false)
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
    if (!isDemo) reloadDuels()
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

  function reloadBoard() {
    return getFriendsRanking()
      .then((data) => {
        setBoard(data)
        setBoardFailed(false)
      })
      .catch(() => setBoardFailed(true))
  }

  useEffect(() => {
    reloadBoard()
    // The Ranking tab is one tap away: have it ready.
    getGlobalRanking().catch(() => {})
  }, [])

  async function reload() {
    reloadBoard()
    const data = await getFriends()
    setOverview(toOverview(data))
  }

  useEffect(() => {
    let cancelled = false
    getFriends()
      .then((data) => {
        if (cancelled) return
        setOverview(toOverview(data))
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || 'No se pudo cargar amigos.')
      })
      .finally(() => {
        if (!cancelled) setOverviewLoaded(true)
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
  // Ordered by total XP from the friends ranking (it includes the user); if that call
  // fails, by level. null while nothing is loaded yet: placeholders, never sample data.
  let boardRows = null
  if (board?.entries) {
    boardRows = board.entries
  } else if (boardFailed && overviewLoaded) {
    boardRows = [...friends]
      .sort((a, b) => b.level - a.level)
      .map((friend, index) => ({ position: index + 1, player: friend, xpTotal: null, me: false, relation: 'FRIEND' }))
  }
  const loadingBoard = boardRows == null
  const friendCount = board?.entries
    ? board.entries.filter((entry) => entry.relation === 'FRIEND').length
    : friends.length
  const myPosition = friendCount > 0 ? board?.me?.position : null
  const listRows = showingHits ? hits.length : loadingBoard ? SKELETON_ROWS : boardRows.length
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
              onChange={(event) => {
                setQuery(event.target.value)
                if (!event.target.value.trim()) setHits([])
              }}
              type="search"
              enterKeyHint="search"
              placeholder={isDemo ? 'Prueba con Alba o Nico' : 'Buscar jugador'}
              aria-label="Buscar jugador"
            />
            <button type="submit">Buscar</button>
          </form>
          {error ? <p className="xek-friends-error">{error}</p> : null}
          {!error && notice ? <p className="xek-friends-error is-notice" role="status">{notice}</p> : null}
          <div className="xek-friends-heading">
            <p>{showingHits ? 'Resultados' : 'Amigos'}</p>
            <p>
              {showingHits
                ? `${hits.length} ${hits.length === 1 ? 'jugador' : 'jugadores'}`
                : loadingBoard
                ? 'Cargando…'
                : friendCount > 0
                ? `${friendCount} en tu lista${myPosition ? ` · vas #${myPosition}` : ''}`
                : 'Busca y añade amigos'}
            </p>
          </div>
          {showingHits ? (
            <ul className="xek-friends-list">
              {hits.map((hit) => {
                const player = hit.player ?? hit
                const taken = HIT_LABELS[hit.relation]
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
                      disabled={Boolean(taken)}
                      onClick={() => addFriend(player.playerName)}
                    >
                      {taken ?? 'Añadir'}
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <ul className="xek-ranking-list xek-friends-board">
              {loadingBoard
                ? Array.from({ length: SKELETON_ROWS }, (_, index) => (
                    <li key={`skeleton-${index}`} className="is-skeleton" aria-hidden="true" />
                  ))
                : null}
              {(boardRows ?? []).map((entry) => {
                const friend = entry.relation === 'FRIEND' ? entry.player : null
                const inDuel = friend && openDuelRivals.has(friend.userId)
                const body = <XekRankingRow entry={entry} />
                const classes = [entry.me ? 'is-me' : '', friend && !isDemo ? 'has-duel' : ''].filter(Boolean).join(' ')
                return (
                  <li key={entry.player.userId} className={classes || undefined}>
                    {friend ? <Link to={`/friends/${friend.userId}`}>{body}</Link> : body}
                    {friend && !isDemo ? (
                      <button
                        type="button"
                        className="xek-friends-duel"
                        disabled={inDuel || duelBusyId === `friend-${friend.userId}`}
                        title={inDuel ? 'Ya tenéis un duelo pendiente o en curso' : `Retar a ${friend.playerName} a un duelo`}
                        onClick={() => challenge(friend)}
                      >
                        {inDuel ? 'En duelo' : '⚔️ Retar'}
                      </button>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
          {sheetTab ? (
            <FriendsInboxSheet
              tab={isDemo ? 'requests' : sheetTab}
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
          <button type="button" className="xek-friends-tile" disabled={isDemo} onClick={() => setSheetTab('duels')}>
            <span className="xek-friends-tile-icon" aria-hidden="true">⚔️</span>
            <span className="xek-friends-tile-title">Duelos</span>
            <span className="xek-friends-tile-sub">
              {isDemo ? 'Requiere cuenta' : pendingDuels > 0 ? `${pendingDuels} por jugar` : 'Reta a un amigo'}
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
