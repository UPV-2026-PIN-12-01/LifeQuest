import { isDemo, demoKey } from '../../services/demoMode.js'
import { useState } from 'react'
import imgAjustes from '../../assets/xek/home/ajustes.svg'
import imgInbox from '../../assets/xek/home/inbox.svg'
import SheetOverlay from './SheetOverlay.jsx'
import '../../styles/xek-friends-inbox.css'
import '../../styles/xek-inbox.css'

const FAKE_INBOX_EVENTS = [
  {
    id: 'duel-mira',
    unread: true,
    icon: '⚔️',
    title: 'Mira te ha retado',
    detail: 'Duelo por turnos, sin apuestas',
    time: 'hace 2 min',
  },
  {
    id: 'friend-kai',
    unread: true,
    icon: '👥',
    title: 'Kai quiere ser tu amigo',
    detail: 'Solicitud de amistad',
    time: 'hace 1 h',
  },
  {
    id: 'ach-streak',
    unread: true,
    icon: '🏆',
    title: 'Logro desbloqueado',
    detail: 'Primera racha de 7 días',
    time: 'ayer',
  },
  {
    id: 'tasks-today',
    unread: false,
    icon: '📋',
    title: 'Tareas pendientes',
    detail: 'Te quedan 3 para hoy',
    time: 'hoy',
  },
  {
    id: 'shop-sword',
    unread: false,
    icon: '🏪',
    title: 'Nueva arma en la tienda',
    detail: 'Espada de entrenamiento',
    time: 'lun',
  },
]

function loadDismissed(storageKey) {
  try {
    const dismissed = JSON.parse(storage().getItem(storageKey))
    if (Array.isArray(dismissed)) return dismissed
  } catch {
    // Storage may be disabled or contain invalid data.
  }
  return []
}

export default function InboxButton({ userId }) {
  const storageKey = isDemo ? demoKey + '.inbox' : 'lifequest.demoInbox.dismissed.' + (userId ?? 'guest')
  const [dismissed, setDismissed] = useState(() => loadDismissed(storageKey))
  const [inboxOpen, setInboxOpen] = useState(false)
  const events = FAKE_INBOX_EVENTS.filter((event) => !dismissed.includes(event.id))
  const unread = events.filter((event) => event.unread).length

  function dismiss(ids) {
    const next = [...dismissed, ...ids]
    setDismissed(next)
    try {
      storage().setItem(storageKey, JSON.stringify(next))
    } catch {
      // Keep dismissal available in memory when storage is disabled.
    }
  }

  return (
    <>
      <button
        type="button"
        className="xek-heather-inbox absolute inset-[6.77%_14.32%_62.41%_74.59%]"
        aria-label="Notificaciones"
        onClick={() => setInboxOpen(true)}
      >
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAjustes} />
        <img alt="" className="absolute left-[10px] top-[13px] h-[16px] w-[22px] max-w-none" src={imgInbox} />
        {unread > 0 ? (
          <span className="xek-heather-inbox-badge">{unread}</span>
        ) : null}
      </button>
      {inboxOpen && (
        <InboxSheet events={events} onDismiss={dismiss} onClose={() => setInboxOpen(false)} />
      )}
    </>
  )
}

function InboxSheet({ events, onDismiss, onClose }) {
  return (
    <SheetOverlay titleId="inbox-title" sheetClassName="is-inbox" onClose={onClose}>
      <header className="xek-sheet-head">
        <div>
          <h2 id="inbox-title">Notificaciones</h2>
          <p className="xek-sheet-sub">Bandeja de eventos (demo)</p>
        </div>
        <button type="button" className="xek-sheet-close" onClick={onClose} aria-label="Cerrar">×</button>
      </header>

      <div className="xek-inbox-body">
        {events.length === 0 ? (
          <p role="status" className="xek-inbox-empty">No tienes notificaciones.</p>
        ) : (
          <button type="button" className="xek-inbox-secondary xek-inbox-clear"
            onClick={() => onDismiss(events.map((event) => event.id))}>
            Borrar todas
          </button>
        )}
        <ul>
          {events.map((event) => (
            <li key={event.id} className={`xek-inbox-card${event.unread ? ' is-highlight' : ''}`}>
              <span className="xek-inbox-ico" aria-hidden="true">{event.icon}</span>
              <div className="xek-inbox-copy">
                <strong>{event.title}</strong>
                <span>{event.detail}</span>
                <small className="xek-inbox-time">{event.time}</small>
              </div>
              <button
                type="button"
                className="xek-inbox-dismiss"
                aria-label={`Descartar ${event.title}`}
                onClick={() => onDismiss([event.id])}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </SheetOverlay>
  )
}

function storage() {
  return isDemo ? sessionStorage : localStorage
}
