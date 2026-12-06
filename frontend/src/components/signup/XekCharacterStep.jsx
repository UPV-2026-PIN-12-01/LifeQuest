import { useId } from 'react'
import { classById, PLAYER_CLASSES } from '../../utils/playerClasses.js'
import logo from '../../assets/xek/logo.svg'
import montanas from '../../assets/xek/montanas.svg'
import pradera from '../../assets/xek/pradera.svg'
import atras from '../../assets/xek/ranking/atras.svg'
import '../../styles/xek-signup.css'

export default function XekCharacterStep({
  playerName,
  playerClass,
  errors,
  submitting,
  onPlayerNameChange,
  onClassChange,
  onBackToAccount,
  onSubmit,
}) {
  const nameId = useId()
  const selected = classById(playerClass)
  const characterAlert = errors.form || errors.playerName

  return (
    <div className="xek-character">
      <div className="xek-character-scale">
        <form className="xek-character-art" onSubmit={onSubmit} noValidate>
          <div className="xek-character-montanas" aria-hidden="true">
            <img alt="" src={montanas} />
          </div>
          <div className="xek-character-pradera" aria-hidden="true">
            <img alt="" src={pradera} />
          </div>
          <div className="xek-character-logo">
            <img alt="xek." src={logo} />
          </div>
          <div className="xek-character-hero" aria-hidden="true">
            <img src={selected.portrait} alt="" />
          </div>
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
          <button type="submit" disabled={submitting} className="xek-character-submit">
            <span>{submitting ? 'Creando…' : 'Registrarte'}</span>
          </button>
        </form>
      </div>
    </div>
  )
}
