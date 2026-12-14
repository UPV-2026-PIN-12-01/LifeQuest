import { useEffect, useState } from 'react'
import { claimAchievement, getAchievements } from '../../services/achievements.js'
import imgTrophy from '../../assets/xek/perfil/trophy.svg'

export default function LogrosSheet({ startOpen = false }) {
  const [achievements, setAchievements] = useState([])
  const [error, setError] = useState(null)
  const [selected, setSelected] = useState(null)
  const [claiming, setClaiming] = useState(false)
  const [expanded, setExpanded] = useState(Boolean(startOpen))

  useEffect(() => {
    let cancelled = false
    getAchievements()
      .then((items) => {
        if (!cancelled) setAchievements(items)
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function claim() {
    if (!selected) return
    setClaiming(true)
    try {
      await claimAchievement(selected.id)
      setAchievements(await getAchievements())
      setSelected(null)
    } catch (requestError) {
      setError(requestError)
    } finally {
      setClaiming(false)
    }
  }

  const unlocked = achievements.filter((item) => item.unlocked).length
  const listed = [...achievements].sort((left, right) => Number(right.unlocked) - Number(left.unlocked))

  return (
    <div className={`xek-logros${expanded ? ' is-expanded' : ''}`}>
      <button
        type="button"
        className="xek-logros-hit"
        aria-label={expanded ? 'Cerrar logros' : 'Abrir logros'}
        onClick={() => setExpanded((value) => !value)}
      />
      <p className="xek-logros-count">
        <span>Logros</span>
        <span>{achievements.length ? `${unlocked} / ${achievements.length}` : ''}</span>
      </p>
      {error ? <p className="xek-live-error">No se pudieron cargar los logros.</p> : null}
      <ul>
        {listed.map((item) => (
          <li key={item.id} className={item.unlocked ? 'is-unlocked' : 'is-locked'}>
            <button
              type="button"
              aria-label={`${item.name}, ${item.unlocked ? 'desbloqueado' : 'bloqueado'}`}
              onClick={() => setSelected(item)}
            >
              <span className="xek-logros-ico">
                <img alt="" src={imgTrophy} />
              </span>
              <span className="xek-logros-copy">
                <strong>{item.name}</strong>
                <em>{item.unlocked ? 'Desbloqueado' : 'Bloqueado'}</em>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {selected ? (
        <div className="xek-logros-modal" role="dialog" aria-label={selected.name}>
          <strong>{selected.name}</strong>
          <p>{selected.description}</p>
          <p className={`xek-logros-status ${selected.unlocked ? 'is-unlocked' : 'is-locked'}`}>
            {selected.unlocked ? 'Desbloqueado' : 'Bloqueado'}
          </p>
          {selected.target ? (
            <p className="xek-logros-progress">
              {selected.progress} / {selected.target}
            </p>
          ) : null}
          {selected.unlocked && selected.rewardClaimed ? (
            <p className="xek-logros-claimed">Recompensa reclamada</p>
          ) : null}
          {selected.unlocked && !selected.rewardClaimed ? (
            <button type="button" disabled={claiming} onClick={claim}>
              Reclamar
            </button>
          ) : null}
          <button type="button" onClick={() => setSelected(null)}>
            Cerrar
          </button>
        </div>
      ) : null}
    </div>
  )
}
