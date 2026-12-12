import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import warriorImg from '../assets/warrior1.png'
import archerImg from '../assets/archer1.png'
import magicianImg from '../assets/magician1.png'
import { acceptDuel, challengeFriend, deleteDuel, getDuel, sendDuelAction } from '../services/duels.js'
import '../styles/challenges.css'
import '../styles/friends.css'
import '../styles/duel.css'

const PLAYER_IMAGES = { knight: warriorImg, archer: archerImg, magician: magicianImg }
const POLL_MS = 2000
const ACTION_LABELS = { ATTACK: '⚔️ Atacar', DEFEND: '🛡️ Defender', HEAL: '🧪 Poción' }
const ACTION_NAMES = { ATTACK: 'atacar', DEFEND: 'defender', HEAL: 'usar una poción' }

const RESULT = {
  WON: { icon: '🏆', title: '¡Has ganado el duelo!', text: 'Buen combate. Sigue completando tareas para mantener la ventaja.' },
  LOST: { icon: '🤝', title: 'Esta vez ganó {rival}', text: 'No has perdido nada: estudia, sube de nivel y pide la revancha.' },
  DRAW: { icon: '⚖️', title: '¡Empate!', text: 'Ninguno se rindió. ¿Desempate?' },
}

// A duel between two friends, played on the server. While it is running this page polls it; the server plays
// a turn as soon as both have chosen or when the 15 seconds run out (whoever did not choose attacks).
export default function DuelPage() {
  const { duelId } = useParams()
  const navigate = useNavigate()
  const [duel, setDuel] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [clockOffset, setClockOffset] = useState(0)
  const logEnd = useRef(null)

  const receive = useCallback((result) => {
    // Server time minus ours, so the countdown follows the server's deadline.
    setClockOffset(Date.parse(result.serverTime) - Date.now())
    setDuel(result)
    setLoadError(null)
  }, [])

  const refresh = useCallback(() => getDuel(duelId).then(receive).catch(setLoadError), [duelId, receive])

  useEffect(() => {
    refresh()
  }, [refresh])

  const status = duel?.status
  useEffect(() => {
    if (status !== 'ACTIVE' && status !== 'PENDING') return undefined
    const poll = setInterval(refresh, status === 'ACTIVE' ? POLL_MS : POLL_MS * 3)
    const tick = setInterval(() => setNow(Date.now()), 250)
    return () => {
      clearInterval(poll)
      clearInterval(tick)
    }
  }, [status, refresh])

  const turnCount = duel?.turns.length ?? 0
  useEffect(() => {
    // Scroll only the log box, not the page, so the action buttons stay in view.
    if (logEnd.current) logEnd.current.scrollTop = logEnd.current.scrollHeight
  }, [turnCount])

  async function act(action) {
    setBusy(true)
    setActionError(null)
    try {
      receive(await sendDuelAction(duelId, action))
    } catch (error) {
      setActionError(error.status === 409 || error.status === 400 ? error.message : 'No se pudo enviar la acción.')
      refresh()
    } finally {
      setBusy(false)
    }
  }

  async function answer(accept) {
    setBusy(true)
    setActionError(null)
    try {
      if (accept) {
        receive(await acceptDuel(duelId))
      } else {
        await deleteDuel(duelId)
        navigate('/friends')
      }
    } catch {
      setActionError('Este reto ya no está disponible.')
      refresh()
    } finally {
      setBusy(false)
    }
  }

  async function rematch() {
    setBusy(true)
    setActionError(null)
    try {
      const created = await challengeFriend(duel.rival.userId)
      navigate(`/duels/${created.id}`)
    } catch (error) {
      setActionError(error.status === 409
        ? 'Ya tenéis otro duelo pendiente o en curso.'
        : 'No se pudo enviar la revancha.')
    } finally {
      setBusy(false)
    }
  }

  if (loadError && !duel) {
    return (
      <main className="challenges-page duel-page">
        <Link to="/friends" className="friends-back">← Amigos</Link>
        <p className="challenges-error" role="alert">
          {loadError.status === 404 ? 'Este duelo no existe o no es tuyo.' : 'No se pudo cargar el duelo.'}
        </p>
      </main>
    )
  }

  if (!duel) {
    return <main className="challenges-page duel-page"><p className="friends-muted">Cargando duelo…</p></main>
  }

  const rivalName = duel.rival?.playerName ?? 'tu rival'

  return (
    <main className="challenges-page duel-page">
      <Link to="/friends" className="friends-back">← Amigos</Link>
      <header className="challenges-header duel-header">
        <div>
          <h1>Duelo contra {rivalName}</h1>
          <p>Mismas reglas que contra monstruos · 3 pociones de duelo cada uno · sin apuestas.</p>
        </div>
      </header>

      {actionError && <p className="challenges-error duel-error" role="alert">{actionError}</p>}

      {duel.status === 'PENDING' && (
        <section className="duel-panel duel-pending">
          {duel.incoming ? (
            <>
              <p><b>{rivalName}</b> te ha retado a un duelo. Se usarán vuestras estadísticas y equipo de este momento.</p>
              <div className="duel-pending-actions">
                <button type="button" className="challenges-primary-button" disabled={busy} onClick={() => answer(true)}>Aceptar duelo</button>
                <button type="button" className="friends-secondary-button" disabled={busy} onClick={() => answer(false)}>Rechazar</button>
              </div>
            </>
          ) : (
            <>
              <p>Esperando a que <b>{rivalName}</b> acepte el reto. No hace falta que estés conectado: podrás ver el resultado y el registro de turnos cuando termine.</p>
              <div className="duel-pending-actions">
                <button type="button" className="friends-secondary-button" disabled={busy} onClick={() => answer(false)}>Cancelar reto</button>
              </div>
            </>
          )}
        </section>
      )}

      {duel.me && duel.rivalFighter && (
        <>
          <section className="duel-arena">
            <TurnBanner duel={duel} now={now} offset={clockOffset} rivalName={rivalName} />
            <div className="duel-fighters">
              <FighterCard fighter={duel.me} label="Tú" />
              <div className="duel-vs">VS</div>
              <FighterCard fighter={duel.rivalFighter} label="Rival" />
            </div>
          </section>

          <div className="duel-bottom">
            {duel.status === 'ACTIVE' && (
              <section className="duel-panel">
                <h2>Elige tu acción</h2>
                <div className="duel-actions">
                  {['ATTACK', 'DEFEND', 'HEAL'].map((action) => {
                    const noPotions = action === 'HEAL' && duel.me.potionsLeft < 1
                    const tired = action === 'ATTACK' && duel.me.stamina < duel.me.attackStaminaCost
                    return (
                      <button
                        key={action}
                        type="button"
                        className={`duel-action is-${action.toLowerCase()}${duel.myAction === action ? ' is-chosen' : ''}`}
                        disabled={busy || duel.myAction != null || noPotions}
                        onClick={() => act(action)}
                        title={tired ? 'Estamina insuficiente: el ataque fallará' : undefined}
                      >
                        {ACTION_LABELS[action]}
                        {action === 'HEAL' && <small> {duel.me.potionsLeft}/3</small>}
                        {tired && <small> ⚠️</small>}
                      </button>
                    )
                  })}
                </div>
                <p className="friends-muted duel-hint">
                  {duel.myAction
                    ? `Has elegido ${ACTION_NAMES[duel.myAction]}. ${duel.rivalFighter.actionChosen ? 'Resolviendo el turno…' : `Esperando a ${rivalName}…`}`
                    : 'Si no eliges antes de que acabe el tiempo, atacarás automáticamente.'}
                </p>
              </section>
            )}

            {duel.status === 'FINISHED' && (
              <section className="duel-panel duel-result">
                <div className="duel-result-icon">{RESULT[duel.outcome].icon}</div>
                <h2>{RESULT[duel.outcome].title.replace('{rival}', rivalName)}</h2>
                <p>{RESULT[duel.outcome].text}</p>
                <p className="friends-muted">Duelo de {duel.turn} {duel.turn === 1 ? 'turno' : 'turnos'}. No se ha apostado oro ni objetos.</p>
                {duel.rival && (
                  <button type="button" className="challenges-primary-button" disabled={busy} onClick={rematch}>
                    {duel.outcome === 'LOST' ? 'Pedir revancha' : 'Volver a retar'}
                  </button>
                )}
              </section>
            )}

            <section className="duel-panel duel-log">
              <h2>Registro de turnos</h2>
              {duel.turns.length === 0 ? (
                <p className="friends-muted">Aún no se ha jugado ningún turno.</p>
              ) : (
                <ol ref={logEnd}>
                  {duel.turns.map((turn) => (
                    <li key={turn.turn}>
                      <b>Turno {turn.turn}</b>
                      {turn.lines.map((line, index) => (
                        <p key={index}>{line}</p>
                      ))}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  )
}

function TurnBanner({ duel, now, offset, rivalName }) {
  if (duel.status === 'FINISHED') {
    return <div className="duel-turn is-finished">Duelo terminado</div>
  }
  const left = Math.max(0, Math.ceil((Date.parse(duel.turnDeadline) - (now + offset)) / 1000))
  return (
    <div className="duel-turn">
      <span>Turno {duel.turn + 1} de {duel.maxTurns}</span>
      <span className={`duel-countdown${left <= 5 ? ' is-urgent' : ''}`} aria-live="off">⏱ {left}s</span>
      <span>{duel.rivalFighter.actionChosen ? `${rivalName} ya ha elegido` : `${rivalName} está eligiendo…`}</span>
    </div>
  )
}

function Bar({ value, max, kind }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className="duel-bar">
      <div className="duel-bar-label">
        <span>{kind === 'hp' ? 'Vida' : 'Estamina'}</span>
        <span>{Math.max(0, value)} / {max}</span>
      </div>
      <div className="duel-bar-track">
        <div className={`duel-bar-fill is-${kind}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function FighterCard({ fighter, label }) {
  return (
    <div className={`duel-fighter${fighter.hp <= 0 ? ' is-down' : ''}`}>
      <div className="duel-fighter-head">
        <img src={PLAYER_IMAGES[fighter.playerClass] ?? warriorImg} alt="" />
        <div>
          <span className="duel-fighter-label">{label}</span>
          <strong>{fighter.name}</strong>
          <span className="friends-muted">Nivel {fighter.level}</span>
          <span className="duel-passive" title={fighter.passiveDescription}>✨ {fighter.passive}</span>
        </div>
      </div>
      <Bar value={fighter.hp} max={fighter.maxHp} kind="hp" />
      <Bar value={fighter.stamina} max={fighter.maxStamina} kind="stamina" />
      <div className="duel-stats">
        <span>💪 {fighter.strength}</span>
        <span>⚡ {fighter.speed}</span>
        <span>📖 {fighter.wisdom}</span>
        <span>🧪 {fighter.potionsLeft}/3</span>
      </div>
    </div>
  )
}
