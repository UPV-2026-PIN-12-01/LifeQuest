import { useId } from 'react'
import { classById, PLAYER_CLASSES } from '../../utils/playerClasses.js'
import atras from '../../assets/xek/ranking/atras.svg'
import '../../styles/xek-login.css'
import '../../styles/xek-signup.css'

export default function XekCharacterStep({
  playerName,
  playerClass,
  errors,
  submitting,
  onPlayerNameChange,
  onClassChange,
  onBackToAccount,
}) {
  const nameId = useId()
  const selected = classById(playerClass)
  const characterAlert = errors.form || errors.playerName

  return (
    <div className="xek-character-band">
      <button
        type="button"
        className="xek-character-back"
        aria-label="Volver"
        onClick={onBackToAccount}
        disabled={submitting}
      >
        <img alt="" src={atras} />
      </button>
      <p className="xek-character-title">Crea tu personaje</p>
      <p id="signup-class-label" className="xek-character-kicker">
        Elige tu clase
      </p>
      <div
        className="xek-character-classes"
        role="radiogroup"
        aria-labelledby="signup-class-label"
      >
        {PLAYER_CLASSES.map((item) => {
          const active = item.id === playerClass
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              className={active ? 'is-active' : ''}
              onClick={() => onClassChange(item.id)}
              disabled={submitting}
            >
              <img src={item.portrait} alt="" />
              <span>{item.name}</span>
            </button>
          )
        })}
      </div>
      <p className="xek-character-stats">{selected.stats}</p>
      <label htmlFor={nameId} className="xek-character-name-label">
        Personaje
      </label>
      <input
        id={nameId}
        name="playerName"
        type="text"
        placeholder="nombre en el juego"
        value={playerName}
        onChange={(event) => onPlayerNameChange(event.target.value)}
        disabled={submitting}
        aria-invalid={Boolean(errors.playerName)}
        className="xek-character-name-input"
      />
      {characterAlert ? (
        <p className="xek-character-error" role="alert">
          {characterAlert}
        </p>
      ) : null}
      <button
        type="button"
        className="xek-character-back-cta"
        aria-label="Atrás"
        onClick={onBackToAccount}
        disabled={submitting}
      >
        <img alt="" src={atras} />
      </button>
      <button type="submit" disabled={submitting} className="xek-login-submit">
        <span>{submitting ? 'Creando…' : 'Registrarte'}</span>
      </button>
    </div>
  )
}
