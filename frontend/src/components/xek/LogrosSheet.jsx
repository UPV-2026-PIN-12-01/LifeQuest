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
        {achievements.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => setSelected(item)}>
              <span className="xek-logros-ico">
                <img alt="" src={imgTrophy} />
              </span>
              <strong>{item.name}</strong>
            </button>
          </li>
        ))}
      </ul>
      {selected ? (
        <div className="xek-logros-modal" role="dialog" aria-label={selected.name}>
          <p>{selected.description}</p>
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
