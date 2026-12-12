import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import SheetOverlay from '../components/xek/SheetOverlay.jsx'
import { acceptDuel, challengeFriend, deleteDuel, getDuel, sendDuelAction } from '../services/duels.js'
import { classBody } from '../utils/playerClasses.js'
import '../styles/xek-duel.css'

// The duel API speaks in battle-engine class ids; the art is keyed by the Spanish class names.
const CLASS_NAMES = { knight: 'Guerrero', archer: 'Arquero', magician: 'Mago' }
const POLL_MS = 2000
const ACTION_NAMES = { ATTACK: 'atacar', DEFEND: 'defender', HEAL: 'curarte' }

const RESULT = {
  WON: { icon: '🏆', title: '¡Has ganado!', text: 'Buen combate. Sigue completando tareas para mantener la ventaja.' },
  LOST: { icon: '🤝', title: 'Ha ganado {rival}', text: 'No has perdido nada: estudia, sube de nivel y pide la revancha.' },
  DRAW: { icon: '⚖️', title: '¡Empate!', text: 'Ninguno se rindió. ¿Desempate?' },
}

// Where the face sits inside each full-body picture (fractions of width and height).
const FACE_POINT = { Arquero: [0.37, 0.31], Mago: [0.64, 0.37], Guerrero: [0.65, 0.33] }

function bodyOf(fighter) {
  return classBody(CLASS_NAMES[fighter?.playerClass] ?? fighter?.playerClass)
}

// A duel between two friends, played on the server. While it is running this page polls it; the server plays
// a turn as soon as both have chosen or when the 15 seconds run out (whoever did not choose attacks).
// Each player sees themselves bottom-left and their friend top-right, drawn with their own class art.
export default function DuelPage() {
  const { duelId } = useParams()
  const navigate = useNavigate()
  const [duel, setDuel] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [clockOffset, setClockOffset] = useState(0)
  const [logOpen, setLogOpen] = useState(false)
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
    // Keep the newest turn in view inside the log sheet.
    if (logEnd.current) logEnd.current.scrollTop = logEnd.current.scrollHeight
  }, [turnCount, logOpen])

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

  const rivalName = duel?.rival?.playerName ?? duel?.rivalFighter?.name ?? 'tu rival'

  if (!duel) {
    return (
      <main className="xek-duel is-plain">
        <Link to="/friends" className="xek-duel-back" aria-label="Volver a amigos">‹</Link>
        <p className="xek-duel-note" role={loadError ? 'alert' : undefined}>
          {loadError
            ? loadError.status === 404 ? 'Este duelo no existe o no es tuyo.' : 'No se pudo cargar el duelo.'
            : 'Cargando duelo…'}
        </p>
      </main>
    )
  }

  if (duel.status === 'PENDING' || !duel.me || !duel.rivalFighter) {
    return (
      <main className="xek-duel is-plain">
        <Link to="/friends" className="xek-duel-back" aria-label="Volver a amigos">‹</Link>
        <section className="xek-duel-pending">
          <span className="xek-duel-pending-icon" aria-hidden="true">⚔️</span>
          <h1>{duel.incoming ? `${rivalName} te ha retado` : `Reto enviado a ${rivalName}`}</h1>
          <p>
            {duel.incoming
              ? 'Se usarán vuestras estadísticas y equipo de este momento. Cada uno tiene 3 pociones de duelo y no se apuesta nada.'
              : 'Cuando acepte, empezará el duelo. No hace falta que estés conectado: verás el resultado y los turnos al volver.'}
          </p>
          {actionError && <p className="xek-duel-error" role="alert">{actionError}</p>}
          <div className="xek-duel-pending-actions">
            {duel.incoming && (
              <button type="button" className="xek-duel-btn is-attack" disabled={busy} onClick={() => answer(true)}>
                Aceptar duelo
              </button>
            )}
            <button type="button" className="xek-duel-btn is-heal" disabled={busy} onClick={() => answer(false)}>
              {duel.incoming ? 'Rechazar' : 'Cancelar reto'}
            </button>
          </div>
        </section>
      </main>
    )
  }

  const me = duel.me
  const rival = duel.rivalFighter
  const active = duel.status === 'ACTIVE'
  const left = active ? Math.max(0, Math.ceil((Date.parse(duel.turnDeadline) - (now + clockOffset)) / 1000)) : 0
  const chosen = duel.myAction != null
  const lastTurn = duel.turns[duel.turns.length - 1]
  const tired = me.stamina < me.attackStaminaCost

  let chip = `Tu turno, ${me.name}`
  if (!active) chip = 'Duelo terminado'
  else if (chosen) chip = rival.actionChosen ? 'Resolviendo turno…' : `Esperando a ${rivalName}`

  return (
    <main className="xek-duel">
      <header className="xek-duel-banner" aria-hidden="true">
        <BannerHead fighter={me} side="me" />
        <BannerHead fighter={rival} side="rival" />
        <span className="xek-duel-banner-stripe" />
      </header>

      <div className="xek-duel-topbar">
        <Link to="/friends" className="xek-duel-back" aria-label="Volver a amigos">‹</Link>
        <span className="xek-duel-turnno">Turno {Math.min(duel.turn + (active ? 1 : 0), duel.maxTurns)}/{duel.maxTurns}</span>
        <span className={`xek-duel-chip${!active ? ' is-done' : chosen ? ' is-waiting' : ''}`}>
          {chip}
          {active && <b className={left <= 5 ? 'is-urgent' : ''}> · {left}s</b>}
        </span>
      </div>

      <section className="xek-duel-arena">
        <StatCard fighter={rival} side="rival" />
        <Sprite fighter={rival} side="rival" />
        <Sprite fighter={me} side="me" />
        <StatCard fighter={me} side="me" />
        <div className="xek-duel-hill" aria-hidden="true" />
      </section>

      <section className="xek-duel-controls">
        {actionError && <p className="xek-duel-error" role="alert">{actionError}</p>}
        {lastTurn && (
          <button type="button" className="xek-duel-last" onClick={() => setLogOpen(true)}>
            <b>Turno {lastTurn.turn}</b>
            <span className="xek-duel-last-line">{lastTurn.lines[0]}</span>
            <span className="xek-duel-last-more">Registro ›</span>
          </button>
        )}
        {active ? (
          <>
            <div className="xek-duel-row">
              <button
                type="button"
                className={`xek-duel-btn is-defend${duel.myAction === 'DEFEND' ? ' is-chosen' : ''}`}
                disabled={busy || chosen}
                onClick={() => act('DEFEND')}
              >
                Defender
              </button>
              <button
                type="button"
                className={`xek-duel-btn is-heal${duel.myAction === 'HEAL' ? ' is-chosen' : ''}`}
                disabled={busy || chosen || me.potionsLeft < 1}
                onClick={() => act('HEAL')}
              >
                Curar x{me.potionsLeft}
              </button>
            </div>
            <button
              type="button"
              className={`xek-duel-btn is-attack${duel.myAction === 'ATTACK' ? ' is-chosen' : ''}`}
              disabled={busy || chosen}
              onClick={() => act('ATTACK')}
              title={tired ? 'Estamina insuficiente: el ataque fallará' : undefined}
            >
              Atacar{tired ? ' ⚠️' : ''}
            </button>
            <p className="xek-duel-hint">
              {chosen
                ? `Has elegido ${ACTION_NAMES[duel.myAction]}.`
                : `Si no eliges en ${left}s, atacarás automáticamente.`}
            </p>
          </>
        ) : (
          <div className="xek-duel-result">
            <span className="xek-duel-result-icon" aria-hidden="true">{RESULT[duel.outcome]?.icon}</span>
            <div>
              <h2>{RESULT[duel.outcome]?.title.replace('{rival}', rivalName)}</h2>
              <p>{RESULT[duel.outcome]?.text}</p>
            </div>
            <div className="xek-duel-row">
              <button type="button" className="xek-duel-btn is-heal" onClick={() => setLogOpen(true)}>
                Ver registro
              </button>
              {duel.rival && (
                <button type="button" className="xek-duel-btn is-defend" disabled={busy} onClick={rematch}>
                  {duel.outcome === 'LOST' ? 'Revancha' : 'Volver a retar'}
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {logOpen && (
        <SheetOverlay titleId="duel-log-title" sheetClassName="is-duel-log" onClose={() => setLogOpen(false)}>
          <header className="xek-sheet-head">
            <div>
              <h2 id="duel-log-title">Registro de turnos</h2>
              <p className="xek-sheet-sub">{me.name} contra {rival.name}</p>
            </div>
            <button type="button" className="xek-sheet-close" onClick={() => setLogOpen(false)} aria-label="Cerrar">×</button>
          </header>
          {duel.turns.length === 0 ? (
            <p className="xek-duel-note">Aún no se ha jugado ningún turno.</p>
          ) : (
            <ol className="xek-duel-log" ref={logEnd}>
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
        </SheetOverlay>
      )}
    </main>
  )
}

function BannerHead({ fighter, side }) {
  const body = bodyOf(fighter)
  const [fx, fy] = FACE_POINT[body.name] ?? [0.5, 0.3]
  return (
    <span className={`xek-duel-banner-head is-${side}`}>
      <img src={body.src} alt="" style={{ '--fx': side === 'rival' ? 1 - fx : fx, '--fy': fy }} />
    </span>
  )
}

function Sprite({ fighter, side }) {
  const body = bodyOf(fighter)
  return (
    <div className={`xek-duel-sprite is-${side}${fighter.hp <= 0 ? ' is-down' : ''}${fighter.actionChosen && side === 'rival' ? ' is-ready' : ''}`}>
      <span className="xek-duel-shadow" aria-hidden="true" />
      <img src={body.src} alt={`${fighter.name}, ${body.name}`} />
      {side === 'rival' && fighter.actionChosen && <span className="xek-duel-ready">¡Listo!</span>}
    </div>
  )
}

function Bar({ label, value, max, low }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className="xek-duel-bar">
      <span>{label}</span>
      <span>{Math.max(0, value)}</span>
      <div className="xek-duel-track">
        <div className={`xek-duel-fill${low && percent <= 30 ? ' is-low' : ''}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

function StatCard({ fighter, side }) {
  return (
    <div className={`xek-duel-stats is-${side}`}>
      <div className="xek-duel-card" title={`${fighter.passive}: ${fighter.passiveDescription}`}>
        <Bar label="Hp" value={fighter.hp} max={fighter.maxHp} low />
        <Bar label="Estamina" value={fighter.stamina} max={fighter.maxStamina} />
      </div>
      <p className="xek-duel-name">
        <b>{fighter.name}</b>
        <span>Nivel {fighter.level} · 🧪 {fighter.potionsLeft}</span>
      </p>
    </div>
  )
}
