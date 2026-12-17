import { isDemo } from '../../services/demoMode.js'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { askDuelNotifications, canAskDuelNotifications } from '../../hooks/useDuelNotifications.js'
import SheetOverlay from '../xek/SheetOverlay.jsx'
import { playerAvatar } from '../../utils/playerClasses.js'
import '../../styles/xek-friends-inbox.css'

const OUTCOME = {
  WON: { label: 'Victoria', className: 'is-won' },
  LOST: { label: 'Derrota', className: 'is-lost' },
  DRAW: { label: 'Empate', className: 'is-draw' },
}

// Bottom sheet of the Amigos screen with two tabs: duels (challenges, running duels, results) and friend requests.
export default function FriendsInboxSheet({ tab, onTab, onClose, duels, requests, busyId, onDuel, onRequest }) {
  const duelCount = duels.incoming.length + duels.active.length
  return (
    <SheetOverlay titleId="friends-inbox-title" sheetClassName="is-friends-inbox" onClose={onClose}>
      <header className="xek-sheet-head">
        <div>
          <h2 id="friends-inbox-title">{tab === 'duels' ? 'Duelos' : 'Solicitudes'}</h2>
          <p className="xek-sheet-sub">
            {tab === 'duels'
              ? 'Combates por turnos con tus amigos. Sin apuestas.'
              : 'Jugadores que quieren ser tus amigos.'}
          </p>
        </div>
        <button type="button" className="xek-sheet-close" onClick={onClose} aria-label="Cerrar">×</button>
      </header>

      {!isDemo && <div className="xek-inbox-tabs" role="tablist" aria-label="Duelos o solicitudes">
        <button type="button" role="tab" aria-selected={tab === 'duels'} className={tab === 'duels' ? 'is-active' : ''} onClick={() => onTab('duels')}>
          ⚔️ Duelos{duelCount > 0 && <span className="xek-inbox-badge">{duelCount}</span>}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'requests'} className={tab === 'requests' ? 'is-active' : ''} onClick={() => onTab('requests')}>
          Solicitudes{requests.incoming.length > 0 && <span className="xek-inbox-badge">{requests.incoming.length}</span>}
        </button>
      </div>}

      <div className="xek-inbox-body">
        {tab === 'duels' ? (
          <DuelsTab duels={duels} busyId={busyId} onDuel={onDuel} />
        ) : (
          <RequestsTab requests={requests} busyId={busyId} onRequest={onRequest} />
        )}
      </div>
    </SheetOverlay>
  )
}

// Offers browser notifications for duels while the player has not answered the browser's question yet.
function NotificationsOffer() {
  const [canAsk, setCanAsk] = useState(canAskDuelNotifications)
  if (!canAsk) return null
  return (
    <button
      type="button"
      className="xek-inbox-notify"
      onClick={() => askDuelNotifications().finally(() => setCanAsk(canAskDuelNotifications()))}
    >
      🔔 Avisarme en el navegador cuando me reten o me toque
    </button>
  )
}

function DuelsTab({ duels, busyId, onDuel }) {
  const { incoming, active, outgoing, recent } = duels
  if (incoming.length + active.length + outgoing.length + recent.length === 0) {
    return (
      <>
      <NotificationsOffer />
      <Empty icon="⚔️" title="Aún no tienes duelos">
        Pulsa <b>Retar</b> en la fila de un amigo. Cuando acepte, combatiréis con vuestras estadísticas actuales y nadie pierde oro ni objetos.
      </Empty>
      </>
    )
  }
  return (
    <>
      <NotificationsOffer />
      <Section title="Te han retado" items={incoming}>
        {(duel) => (
          <Card key={duel.id} player={duel.rival} detail="Te ha retado" highlight>
            <button type="button" className="xek-inbox-primary" disabled={busyId === duel.id} onClick={() => onDuel(duel.id, 'accept')}>Aceptar</button>
            <button type="button" className="xek-inbox-secondary" disabled={busyId === duel.id} onClick={() => onDuel(duel.id, 'delete')}>Rechazar</button>
          </Card>
        )}
      </Section>
      <Section title="En curso" items={active}>
        {(duel) => (
          <Card key={duel.id} player={duel.rival} detail={`En juego · turno ${duel.turn + 1}`}>
            <Link to={`/duels/${duel.id}`} className="xek-inbox-primary">Combatir</Link>
          </Card>
        )}
      </Section>
      <Section title="Retos enviados" items={outgoing}>
        {(duel) => (
          <Card key={duel.id} player={duel.rival} detail="Esperando respuesta">
            <button type="button" className="xek-inbox-secondary" disabled={busyId === duel.id} onClick={() => onDuel(duel.id, 'delete')}>Cancelar</button>
          </Card>
        )}
      </Section>
      <Section title="Últimos resultados" items={recent}>
        {(duel) => {
          const outcome = OUTCOME[duel.outcome] ?? OUTCOME.DRAW
          return (
            <Card key={duel.id} player={duel.rival} detail={`${duel.turn} ${duel.turn === 1 ? 'turno' : 'turnos'}`}>
              <span className={`xek-inbox-outcome ${outcome.className}`}>{outcome.label}</span>
              <Link to={`/duels/${duel.id}`} className="xek-inbox-secondary">Ver</Link>
            </Card>
          )
        }}
      </Section>
    </>
  )
}

function RequestsTab({ requests, busyId, onRequest }) {
  const { incoming, outgoing } = requests
  if (incoming.length + outgoing.length === 0) {
    return (
      <Empty icon="📭" title="No hay solicitudes">
        Busca a un compañero por el nombre de su personaje para enviarle una.
      </Empty>
    )
  }
  return (
    <>
      <Section title="Recibidas" items={incoming}>
        {(request) => (
          <Card key={request.id} player={request.player} highlight>
            <button type="button" className="xek-inbox-primary" disabled={busyId === `req-${request.id}`} onClick={() => onRequest(request.id, true)}>Aceptar</button>
            <button type="button" className="xek-inbox-secondary" disabled={busyId === `req-${request.id}`} onClick={() => onRequest(request.id, false)}>Rechazar</button>
          </Card>
        )}
      </Section>
      <Section title="Enviadas" items={outgoing}>
        {(request) => (
          <Card key={request.id} player={request.player} detail="Pendiente de respuesta">
            <button type="button" className="xek-inbox-secondary" disabled={busyId === `req-${request.id}`} onClick={() => onRequest(request.id, false)}>Cancelar</button>
          </Card>
        )}
      </Section>
    </>
  )
}

function Section({ title, items, children }) {
  if (items.length === 0) return null
  return (
    <section className="xek-inbox-section">
      <h3>{title} <span>{items.length}</span></h3>
      <ul>{items.map(children)}</ul>
    </section>
  )
}

function Card({ player, detail, highlight = false, children }) {
  return (
    <li className={`xek-inbox-card${highlight ? ' is-highlight' : ''}`}>
      <img alt="" src={playerAvatar(player)} />
      <div className="xek-inbox-copy">
        <strong>{player?.playerName ?? 'Jugador'}</strong>
        <span>{detail ?? (player ? `Nivel ${player.level} · ${player.playerClass}` : '')}</span>
      </div>
      <div className="xek-inbox-actions">{children}</div>
    </li>
  )
}

function Empty({ icon, title, children }) {
  return (
    <div className="xek-inbox-empty">
      <div aria-hidden="true">{icon}</div>
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  )
}
