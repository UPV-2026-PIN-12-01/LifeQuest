import '../styles/duel-toasts.css'

// In-app alerts for duels (new challenge, your turn), stacked at the top of the phone frame.
export default function DuelToasts({ toasts, onOpen, onDismiss }) {
  if (toasts.length === 0) return null
  return (
    <div className="duel-toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.key} className="duel-toast">
          <button type="button" className="duel-toast-main" onClick={() => onOpen(toast)}>
            <strong>{toast.title}</strong>
            <span>{toast.body}</span>
          </button>
          <button type="button" className="duel-toast-close" aria-label="Cerrar aviso" onClick={() => onDismiss(toast.key)}>
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
