import { Link, useOutletContext } from 'react-router-dom'
import XekHeather from '../xek/XekHeather.jsx'
import '../../styles/profile-panel.css'

const sections = { inventory: 'Inventario', dashboard: 'Dashboard', logros: 'Logros' }

export default function ProfilePanel({ section, children, action }) {
  const { player } = useOutletContext()
  return (
    <main className={`profile-panel panel-${section}`}>
      <div className="panel-player">
        <div>
          <XekHeather player={player} profileTo="/character?sheet=overview" profileLabel="Estadísticas del personaje" />
        </div>
      </div>
      <nav aria-label="Secciones del perfil">
        {Object.entries(sections).filter(([key]) => key !== section).map(([key, label]) => (
          <Link key={key} className={`panel-${key}`} to={`/character?sheet=${key}`}>
            {label}
          </Link>
        ))}
        {action}
      </nav>
      <header>
        <h1>{sections[section]}</h1>
        <Link to="/character" aria-label="Volver al personaje" />
      </header>
      <div className="panel-body">{children}</div>
    </main>
  )
}
