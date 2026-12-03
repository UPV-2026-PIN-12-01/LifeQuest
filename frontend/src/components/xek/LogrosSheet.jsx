import { useEffect, useState } from 'react'
import { claimAchievement, getAchievements } from '../../services/achievements.js'

export default function LogrosSheet() {
  const [achievements, setAchievements] = useState([])
  const [error, setError] = useState(null)
  const [selected, setSelected] = useState(null)
  const [claiming, setClaiming] = useState(false)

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
    <div className="xek-logros">
      <p className="xek-logros-count">
        {achievements.length ? `${unlocked} / ${achievements.length}` : 'Logros'}
      </p>
      {error ? <p className="xek-live-error">No se pudieron cargar los logros.</p> : null}
      <ul>
        {achievements.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => setSelected(item)}>
              <span>{item.unlocked ? item.icon : '🔒'}</span>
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
