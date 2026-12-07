import { createPortal } from 'react-dom'
import imgDashboard from '../../assets/xek/inventario/union.svg'
import imgLogros from '../../assets/xek/inventario/union1.svg'
import imgInventario from '../../assets/xek/perfil/union.svg'
import imgFlecha from '../../assets/xek/perfil/flecha.svg'
import imgPraderaLogros from '../../assets/xek/perfil/pradera-logros.svg'
import imgDashboardStack from '../../assets/xek/perfil/union1.svg'
import '../../styles/xek-inventario.css'

export default function CharacterPeekRow({
  variant = 'art',
  onInventario,
  onDashboard,
  onLogros,
}) {
  const isStack = variant === 'stack'
  const isDashboard = variant === 'dashboard'
  const row = (
    <div className={`xek-character-peeks is-${variant}`}>
      <div className="xek-character-peeks-art">
        {isStack || isDashboard ? (
          <button
            type="button"
            className="xek-character-peeks-inventario"
            aria-label="Inventario"
            onClick={onInventario}
          >
            <img alt="" src={imgInventario} />
            <span>Inventario</span>
            <img className="xek-character-peeks-inventario-arrow" alt="" src={imgFlecha} />
          </button>
        ) : null}
        {isDashboard ? null : (
          <button
            type="button"
            className="xek-character-peeks-dashboard"
            aria-label="Dashboard"
            onClick={onDashboard}
          >
            <img alt="" src={isStack ? imgDashboardStack : imgDashboard} />
            <span>Dashboard</span>
          </button>
        )}
        {isDashboard ? null : (
          <button
            type="button"
            className="xek-character-peeks-logros"
            aria-label="Logros"
            onClick={onLogros}
          >
            <img alt="" src={isStack ? imgPraderaLogros : imgLogros} />
            <span>Logros</span>
          </button>
        )}
      </div>
    </div>
  )

  if (!isStack && !isDashboard) return row
  const host = document.querySelector('.phone-app')
  return host ? createPortal(row, host) : row
}
