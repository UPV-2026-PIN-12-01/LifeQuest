import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { heather } from '../utils/heather.js'
import '../styles/xek-live.css'
import atras from '../assets/xek/ranking/atras.svg'
import ellipse31 from '../assets/xek/ranking/ellipse31.png'
import ellipse32 from '../assets/xek/ranking/ellipse32.png'
import ellipse33 from '../assets/xek/ranking/ellipse33.png'
import ellipse34 from '../assets/xek/ranking/ellipse34.png'
import fotoArquera from '../assets/xek/ranking/foto-arquera.png'
import fotoGuerrero from '../assets/xek/ranking/foto-guerrero.png'
import fotoMago from '../assets/xek/ranking/foto-mago.png'
import pradera from '../assets/xek/ranking/pradera.svg'
import '../styles/xek-ranking.css'

const ROWS = [
  { rank: 1, name: 'LunaArcana', detail: 'Nivel 28 · Desconectado', pts: '18.420 pts', avatar: ellipse31 },
  { rank: 2, name: 'KaelSto', detail: 'Nivel 27 ·  En línea', pts: '17.980 pts', avatar: ellipse32 },
  { rank: 3, name: 'Kealstar', detail: 'Nivel 26 · Desconectado', pts: '16.840 pts', avatar: ellipse33 },
  { rank: 4, name: 'AresPrime', detail: 'Nivel 24 · En línea', pts: '15.320 pts', avatar: ellipse34 },
  { rank: 5, name: 'MiraSol', detail: 'Nivel 22 · En línea', pts: '14.760 pts', avatar: ellipse32 },
]

export default function RankingPage() {
  const navigate = useNavigate()
  const { player } = useOutletContext()
  const h = heather(player)
  const [query, setQuery] = useState('')
  const rows = ROWS.filter((row) => row.name.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="xek-ranking">
      <div className="xek-ranking-scale">
        <div className="xek-ranking-art">
          <img className="xek-ranking-pradera" alt="" src={pradera} />
          <button
            type="button"
            className="xek-ranking-back"
            aria-label="Atrás"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/home'))}
          >
            <img alt="" src={atras} />
          </button>
          <div className="xek-ranking-filtro" role="tablist" aria-label="Ranking o amigos">
            <button type="button" role="tab" aria-selected className="is-active">
              Ranking
            </button>
            <Link to="/friends" role="tab" aria-selected={false}>
              Amigos
            </Link>
          </div>
          <div className="xek-ranking-season">
            <p>Temporada actual</p>
            <p>Quedan 12 días</p>
          </div>
          <div className="xek-podium xek-podium-2">
            <img alt="" src={fotoMago} />
            <p className="xek-podium-place">#2</p>
            <p className="xek-podium-name">KaelSto</p>
            <p className="xek-podium-level">Nivel 27</p>
            <p className="xek-podium-pts">17.980 pts</p>
          </div>
          <div className="xek-podium xek-podium-1">
            <img alt="" src={fotoArquera} />
            <p className="xek-podium-place">#1</p>
            <p className="xek-podium-name">LunaArcana</p>
            <p className="xek-podium-level">Nivel 27</p>
            <p className="xek-podium-pts">18.420 pts</p>
          </div>
          <div className="xek-podium xek-podium-3">
            <img alt="" src={fotoGuerrero} />
            <p className="xek-podium-place">#3</p>
            <p className="xek-podium-name">Kealstar</p>
            <p className="xek-podium-level">Nivel 27</p>
            <p className="xek-podium-pts">16.840 pts</p>
          </div>
          <div className="xek-ranking-you">
            <p className="xek-ranking-you-name">{h.name}</p>
            <p className="xek-ranking-you-meta">Nivel {h.level} · 4.820 pts </p>
            <p className="xek-ranking-you-top">Top 12%</p>
            <div className="xek-ranking-you-bar" aria-hidden="true">
              <span />
            </div>
            <p className="xek-ranking-you-hint">180 pts para subir 5 posiciones</p>
            <p className="xek-ranking-you-label">Tu posición</p>
            <p className="xek-ranking-you-rank">#87</p>
          </div>
          <input
            className="xek-ranking-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar jugador"
            aria-label="Buscar jugador"
          />
          <div className="xek-ranking-found">
            <p>Aventureros</p>
            <p>{rows.length} jugadores encontrados</p>
          </div>
          <ul className="xek-ranking-list">
            {rows.map((row) => (
              <li key={row.rank}>
                <span className="xek-ranking-list-rank">#{row.rank}</span>
                <img alt="" src={row.avatar} />
                <span className="xek-ranking-list-copy">
                  <span className="xek-ranking-list-name">{row.name}</span>
                  <span className="xek-ranking-list-detail">{row.detail}</span>
                </span>
                <span className="xek-ranking-list-pts">{row.pts}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
