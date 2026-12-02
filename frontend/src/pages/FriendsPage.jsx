import { Link, useNavigate } from 'react-router-dom'
import AvatarDisplay from '../components/AvatarDisplay.jsx'
import atras from '../assets/xek/ranking/atras.svg'
import ellipse31 from '../assets/xek/ranking/ellipse31.png'
import ellipse32 from '../assets/xek/ranking/ellipse32.png'
import ellipse33 from '../assets/xek/ranking/ellipse33.png'
import ellipse34 from '../assets/xek/ranking/ellipse34.png'
import pradera from '../assets/xek/ranking/pradera.svg'
import '../styles/xek-friends.css'

const ROWS = [
  { name: 'Kaelstorm', detail: 'Nivel 27 · Desconectado', pts: '18.420 pts', avatar: ellipse32, online: false },
  { name: 'Elara', detail: 'Nivel 20 · En combate', pts: '12.370 pts', avatar: ellipse31, online: true },
  { name: 'IrisRune', detail: 'Nivel 16 · En tareas', pts: '12.370 pts', avatar: ellipse33, online: true },
  { name: 'Atlas', detail: 'Nivel 13 · Ayer', pts: '12.370 pts', avatar: ellipse34, online: false },
]

export default function FriendsPage() {
  const navigate = useNavigate()

  return (
    <div className="xek-friends">
      <div className="xek-friends-scale">
        <div className="xek-friends-art">
          <img className="xek-friends-pradera" alt="" src={pradera} />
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
          <div className="xek-friends-heading">
            <p>Amigos</p>
            <p>2 de 4 en línea</p>
          </div>
          <ul className="xek-friends-list">
            {ROWS.map((row) => (
              <li key={row.name}>
                <img alt="" src={row.avatar} />
                <span className={`xek-friends-dot${row.online ? ' is-on' : ''}`} aria-hidden="true" />
                <span className="xek-friends-copy">
                  <span className="xek-friends-name">{row.name}</span>
                  <span className="xek-friends-detail">{row.detail}</span>
                </span>
                <span className="xek-friends-pts">{row.pts}</span>
              </li>
            ))}
          </ul>
          <div className="xek-friends-requests">
            <p>Solicitudes de amistad</p>
            <p>3 pendientes</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PlayerSummary({ player }) {
  return (
    <div className="friend-summary">
      <AvatarDisplay avatar={player.profileUrl || player.userIcon || '⚔️'} size={44} />
      <div>
        <strong>{player.playerName}</strong>
        <span className="friends-muted">{player.playerClass} · Nivel {player.level}</span>
      </div>
    </div>
  )
}
