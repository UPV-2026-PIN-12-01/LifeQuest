import { isDemo } from '../../services/demoMode.js'
import { useCallback, useEffect, useState } from 'react'
import PlayerSearchInput from '../PlayerSearchInput.jsx'
import {
  acceptFriendRequest,
  deleteFriendRequest,
  getFriends,
  sendFriendRequest,
} from '../../services/friends.js'
import { challengeFriend, getDuels } from '../../services/duels.js'
import { getFriendsRanking } from '../../services/rankings.js'
import DuelsCard from './DuelsCard.jsx'
import MyPositionCard from './MyPositionCard.jsx'
import PlayerSummary from './PlayerSummary.jsx'
import RankingRow from './RankingRow.jsx'

const NO_DUELS = { incoming: [], outgoing: [], active: [], recent: [] }

const SEND_ERRORS = {
  404: 'No existe ningún jugador con ese nombre.',
  400: 'No puedes añadirte a ti mismo.',
  409: 'Ya sois amigos o la solicitud ya está enviada.',
}

// You and your friends by total XP (each friend with a duel button), the "add friend" box, duels and pending requests.
export default function FriendsTab() {
  const [ranking, setRanking] = useState(null)
  const [requests, setRequests] = useState({ incoming: [], outgoing: [] })
  const [loadError, setLoadError] = useState(null)
  const [playerName, setPlayerName] = useState('')
  const [sendState, setSendState] = useState({ busy: false, message: null, error: false })
  const [busyRequestId, setBusyRequestId] = useState(null)
  const [duels, setDuels] = useState(NO_DUELS)
  const [challengingId, setChallengingId] = useState(null)
  const [duelMessage, setDuelMessage] = useState(null)

  const load = useCallback(() => {
    // Duels load on their own so a duel error never hides the friends list.
    if (!isDemo) getDuels().then(setDuels).catch(() => setDuels(NO_DUELS))
    return Promise.all([getFriendsRanking(), getFriends()])
      .then(([friendsRanking, overview]) => {
        setRanking(friendsRanking)
        setRequests({ incoming: overview.incoming, outgoing: overview.outgoing })
        setLoadError(null)
      })
      .catch(setLoadError)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function submit(event) {
    event.preventDefault()
    const name = playerName.trim()
    if (!name) return
    setSendState({ busy: true, message: null, error: false })
    try {
      const request = await sendFriendRequest(name)
      setPlayerName('')
      setSendState({
        busy: false,
        error: false,
        message: request?.incoming === false && request?.player
          ? `Solicitud enviada a ${request.player.playerName}.`
          : 'Solicitud enviada.',
      })
      await load()
    } catch (error) {
      setSendState({
        busy: false,
        error: true,
        message: SEND_ERRORS[error.status] ?? 'No se pudo enviar la solicitud.',
      })
    }
  }

  async function answer(requestId, accept) {
    setBusyRequestId(requestId)
    try {
      await (accept ? acceptFriendRequest(requestId) : deleteFriendRequest(requestId))
      await load()
    } catch (error) {
      setLoadError(error)
    } finally {
      setBusyRequestId(null)
    }
  }

  async function challenge(player) {
    setChallengingId(player.userId)
    setDuelMessage(null)
    try {
      await challengeFriend(player.userId)
      setDuelMessage({ error: false, text: `Has retado a ${player.playerName}. El duelo empieza cuando acepte.` })
    } catch (error) {
      setDuelMessage({
        error: true,
        text: error.status === 409
          ? `Ya tienes un duelo pendiente o en curso con ${player.playerName}.`
          : 'No se pudo enviar el reto. Inténtalo de nuevo.',
      })
    } finally {
      setChallengingId(null)
      getDuels().then(setDuels).catch(() => {})
    }
  }

  // Friends with a pending or running duel cannot be challenged again until it ends.
  const openDuelRivals = new Set(
    [...duels.incoming, ...duels.outgoing, ...duels.active].map((duel) => duel.rival?.userId),
  )

  function duelButton(entry) {
    if (entry.me) return <span className="ranking-you">Tú</span>
    if (entry.relation !== 'FRIEND') return null
    const busy = openDuelRivals.has(entry.player.userId)
    return (
      <button
        type="button"
        className="ranking-add-button duel-challenge-button"
        disabled={busy || challengingId === entry.player.userId}
        title={busy ? 'Ya tenéis un duelo pendiente o en curso' : `Retar a ${entry.player.playerName} a un duelo`}
        onClick={() => challenge(entry.player)}
      >
        {busy ? '⚔️ En duelo' : '⚔️ Retar'}
      </button>
    )
  }

  const friendCount = ranking ? ranking.entries.filter((entry) => !entry.me).length : 0

  return (
    <div className="social-layout">
      <div className="social-main">
        <section className="social-card" aria-labelledby="friends-ranking-title">
          <header className="social-card-header">
            <div>
              <h2 id="friends-ranking-title">Mis amigos</h2>
              <p>
                {friendCount} {friendCount === 1 ? 'amigo' : 'amigos'}
                {ranking?.me && friendCount > 0 && ` · vas #${ranking.me.position} de ${ranking.entries.length}`}
              </p>
            </div>
          </header>

          <form className="social-add" onSubmit={submit} noValidate>
            <label htmlFor="friend-player-name">Añadir amigo por nombre de jugador</label>
            <div className="friends-add-row">
              <PlayerSearchInput
                id="friend-player-name"
                value={playerName}
                onChange={setPlayerName}
                placeholder="Escribe al menos 2 letras del personaje"
                maxLength={80}
              />
              <button type="submit" className="challenges-primary-button" disabled={sendState.busy || !playerName.trim()}>
                {sendState.busy ? 'Enviando…' : 'Enviar solicitud'}
              </button>
            </div>
            {sendState.message && (
              <p className={sendState.error ? 'challenges-error' : 'friends-success'} role={sendState.error ? 'alert' : 'status'}>
                {sendState.message}
              </p>
            )}
          </form>

          {duelMessage && (
            <p className={`${duelMessage.error ? 'challenges-error' : 'friends-success'} social-card-message`} role={duelMessage.error ? 'alert' : 'status'}>
              {duelMessage.text}
            </p>
          )}

          {loadError && (
            <p className="challenges-error social-card-message" role="alert">No se pudieron cargar tus amigos. Inténtalo de nuevo.</p>
          )}

          {ranking === null ? (
            !loadError && <p className="friends-muted social-card-message">Cargando…</p>
          ) : (
            <>
              {friendCount === 0 && (
                <p className="friends-muted social-card-message">
                  Aún no tienes amigos. Escribe el nombre del personaje de un compañero para enviarle una solicitud.
                </p>
              )}
              <ol className="ranking-list">
                {ranking.entries.map((entry) => (
                  <li key={entry.player.userId}>
                    <RankingRow entry={entry} action={isDemo ? null : duelButton(entry)} />
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>

      <aside className="social-aside">
        {ranking && friendCount > 0 && <MyPositionCard ranking={ranking} label="Tu posición entre amigos" percent={false} />}

        {!isDemo && <DuelsCard duels={duels} onChange={load} />}

        <section className="social-card social-requests" aria-labelledby="friends-incoming-title">
          <header className="social-card-header">
            <div>
              <h2 id="friends-incoming-title">Solicitudes de amistad</h2>
              <p>{requests.incoming.length} {requests.incoming.length === 1 ? 'pendiente' : 'pendientes'}</p>
            </div>
          </header>
          {requests.incoming.length === 0 ? (
            <p className="friends-muted social-card-message">No tienes solicitudes pendientes.</p>
          ) : (
            <ul className="social-request-list">
              {requests.incoming.map((request) => (
                <li key={request.id}>
                  <PlayerSummary player={request.player} />
                  <div className="social-request-actions">
                    <button type="button" className="challenges-primary-button" disabled={busyRequestId === request.id} onClick={() => answer(request.id, true)}>
                      Aceptar
                    </button>
                    <button type="button" className="friends-secondary-button" disabled={busyRequestId === request.id} onClick={() => answer(request.id, false)}>
                      Rechazar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {requests.outgoing.length > 0 && (
          <section className="social-card social-requests" aria-labelledby="friends-outgoing-title">
            <header className="social-card-header">
              <div>
                <h2 id="friends-outgoing-title">Solicitudes enviadas</h2>
                <p>{requests.outgoing.length} sin responder</p>
              </div>
            </header>
            <ul className="social-request-list">
              {requests.outgoing.map((request) => (
                <li key={request.id}>
                  <PlayerSummary player={request.player} />
                  <div className="social-request-actions">
                    <button type="button" className="friends-secondary-button" disabled={busyRequestId === request.id} onClick={() => answer(request.id, false)}>
                      Cancelar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  )
}
