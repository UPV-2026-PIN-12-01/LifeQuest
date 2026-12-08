import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import '../../styles/xek-sheet.css'

export default function SheetOverlay({ titleId, sheetClassName = '', onClose, children }) {
  const host = document.querySelector('.phone-app')
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    const app = document.querySelector('.phone-app')
    app?.classList.add('has-sheet')
    function onKey(event) {
      if (event.key === 'Escape') onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      app?.classList.remove('has-sheet')
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const node = (
    <div className="xek-sheet-scrim" onClick={onClose}>
      <div
        className={`xek-sheet${sheetClassName ? ` ${sheetClassName}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="xek-sheet-handle" aria-hidden="true" />
        {children}
      </div>
    </div>
  )

  return host ? createPortal(node, host) : node
}

export function sheetDate(iso) {
  if (!iso) return '—'
  const [year, month, day] = String(iso).split('-')
  return `${day}/${month}/${String(year).slice(2)}`
}

export function sheetTime(value) {
  return String(value || '').slice(0, 5)
}

export function sheetDateTime(value) {
  if (!value) return '—'
  const [date, time] = String(value).split('T')
  return `${sheetDate(date)} · ${sheetTime(time)}`
}
