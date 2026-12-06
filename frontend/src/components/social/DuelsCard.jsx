import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { acceptDuel, deleteDuel } from '../../services/duels.js'
import PlayerSummary from './PlayerSummary.jsx'

const OUTCOME = {
  WON: { label: 'Victoria', className: 'is-won' },
  LOST: { label: 'Derrota', className: 'is-lost' },
  DRAW: { label: 'Empate', className: 'is-draw' },
}

// Challenges received and sent, duels being played and the last results. `onChange` reloads the tab.
export default function DuelsCard({ duels, onChange }) {
  const navigate = useNavigate()
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState(null)

  async function run(duelId, action) {
    setBusyId(duelId)
    setError(null)
    try {
      if (action === 'accept') {
        await acceptDuel(duelId)
        navigate(`/duels/${duelId}`)
        return
      }
      await deleteDuel(duelId)
      await onChange()
    } catch {
      setError('No se pudo completar la acción. Actualiza e inténtalo de nuevo.')
      await onChange()
    } finally {
      setBusyId(null)
    }
  }

  const { incoming, outgoing, active, recent } = duels
  const empty = incoming.length + outgoing.length + active.length + recent.length === 0

  return (
    <section className="social-card social-requests duel-card" aria-labelledby="duels-title">
      <header className="social-card-header">
        <div>
          <h2 id="duels-title">⚔️ Duelos</h2>
          <p>Sin apuestas: nadie pierde oro ni objetos.</p>
        </div>
      </header>

      {error && <p className="challenges-error social-card-message" role="alert">{error}</p>}

      {empty && (
        <p className="friends-muted social-card-message">
          Reta a un amigo con el botón ⚔️ de su fila. Cuando acepte, combatiréis por turnos con vuestras estadísticas actuales.
        </p>
      )}

      {incoming.length > 0 && (
        <DuelGroup title="Te han retado">
          {incoming.map((duel) => (
            <li key={duel.id}>
              <PlayerSummary player={duel.rival} />
              <div className="social-request-actions">
                <button type="button" className="challenges-primary-button" disabled={busyId === duel.id} onClick={() => run(duel.id, 'accept')}>
                  Aceptar
                </button>
                <button type="button" className="friends-secondary-button" disabled={busyId === duel.id} onClick={() => run(duel.id, 'delete')}>
                  Rechazar
                </button>
              </div>
            </li>
          ))}
        </DuelGroup>
      )}

      {active.length > 0 && (
        <DuelGroup title="En curso">
          {active.map((duel) => (
            <li key={duel.id}>
              <PlayerSummary player={duel.rival} />
              <div className="social-request-actions">
                <Link to={`/duels/${duel.id}`} className="challenges-primary-button duel-link-button">
                  Combatir · turno {duel.turn + 1}
                </Link>
              </div>
            </li>
          ))}
        </DuelGroup>
      )}

      {outgoing.length > 0 && (
        <DuelGroup title="Retos enviados">
          {outgoing.map((duel) => (
            <li key={duel.id}>
              <PlayerSummary player={duel.rival} />
              <div className="social-request-actions">
                <span className="friends-muted">Esperando respuesta</span>
                <button type="button" className="friends-secondary-button" disabled={busyId === duel.id} onClick={() => run(duel.id, 'delete')}>
                  Cancelar
                </button>
              </div>
            </li>
          ))}
        </DuelGroup>
      )}

      {recent.length > 0 && (
        <DuelGroup title="Últimos resultados">
          {recent.map((duel) => {
            const outcome = OUTCOME[duel.outcome] ?? OUTCOME.DRAW
            return (
              <li key={duel.id}>
                <PlayerSummary player={duel.rival} />
                <div className="social-request-actions">
                  <span className={`duel-outcome ${outcome.className}`}>{outcome.label}</span>
                  <Link to={`/duels/${duel.id}`} className="friends-secondary-button duel-link-button">
                    Ver combate
                  </Link>
                </div>
              </li>
            )
          })}
        </DuelGroup>
      )}
    </section>
  )
}

function DuelGroup({ title, children }) {
  return (
    <div className="duel-group">
      <h3>{title}</h3>
      <ul className="social-request-list">{children}</ul>
    </div>
  )
}
