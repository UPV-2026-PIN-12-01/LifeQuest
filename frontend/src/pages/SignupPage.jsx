import { useEffect, useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AccountStep from '../components/signup/AccountStep.jsx'
import CharacterStep from '../components/signup/CharacterStep.jsx'
import { CLASS_ICONS } from '../utils/playerClasses.js'
import { login, signup } from '../services/auth.js'
import { preloadSessionData } from '../services/player.js'
import { saveSession } from '../services/session.js'
import { DEFAULT_PLAYER_CLASS } from '../utils/playerClasses.js'
import { signupErrorFields } from '../utils/signupErrors.js'
import { validateAccount, validatePhoto } from '../utils/validation.js'
import PhoneShell from '../components/PhoneShell.jsx'
import logo from '../assets/xek/logo.svg'
import montanas from '../assets/xek/montanas.svg'
import pradera from '../assets/xek/pradera.svg'
import '../styles/signup.css'
import '../styles/xek-login.css'

export default function SignupPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('login')
  const [step, setStep] = useState(1)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [playerClass, setPlayerClass] = useState(DEFAULT_PLAYER_CLASS)
  const [playerName, setPlayerName] = useState('')
  const [userIcon, setUserIcon] = useState(CLASS_ICONS[0])
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginSubmitting, setLoginSubmitting] = useState(false)

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  function showLogin() {
    setTab('login')
    setLoginError('')
  }

  function showSignup() {
    setTab('signup')
    setStep(1)
  }

  function handleLoginFieldChange(setter) {
    return (event) => {
      setter(event.target.value)
      setLoginError('')
    }
  }

  async function handleLoginSubmit(event) {
    event.preventDefault()
    if (loginSubmitting) return
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Introduce tu email y contraseña')
      return
    }
    setLoginSubmitting(true)
    setLoginError('')
    try {
      const session = await login(loginEmail, loginPassword)
      saveSession(session)
      void preloadSessionData()
      navigate('/home', { replace: true })
    } catch (error) {
      if (error.status === 401) {
        setLoginError('El email o la contraseña no son correctos')
      } else if (error.status === 0) {
        setLoginError('No se pudo conectar con el servidor. Inténtalo de nuevo.')
      } else {
        setLoginError('Error del servidor. Inténtalo de nuevo.')
      }
    } finally {
      setLoginSubmitting(false)
    }
  }

  function handleFieldChange(field, value) {
    if (field === 'username') setUsername(value)
    if (field === 'email') setEmail(value)
    if (field === 'password') setPassword(value)
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handlePhotoSelect(file) {
    const photoError = validatePhoto(file)
    if (photoError) {
      setErrors((current) => ({ ...current, photo: photoError }))
      return
    }
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setErrors((current) => {
      if (!current.photo) return current
      const next = { ...current }
      delete next.photo
      return next
    })
  }

  function handleAccountNext() {
    const nextErrors = validateAccount({ username, email, password })
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      requestAnimationFrame(() => {
        document
          .querySelector(
            '.signup-account input[aria-invalid="true"]:not([type="file"])',
          )
          ?.focus()
      })
      return
    }
    setErrors({})
    setStep(2)
  }

  function handleClassChange(nextClass) {
    setPlayerClass(nextClass)
  }

  function handlePlayerNameChange(value) {
    setPlayerName(value)
    setErrors((current) => {
      if (!current.playerName && !current.form) return current
      const next = { ...current }
      delete next.playerName
      delete next.form
      return next
    })
  }

  async function handleCharacterStart() {
    if (submitting) {
      return
    }
    if (!playerName.trim()) {
      setErrors({ playerName: 'El nombre del personaje es obligatorio' })
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('username', username.trim())
      formData.append('email', email.trim())
      formData.append('password', password)
      formData.append('playerClass', playerClass)
      formData.append('playerName', playerName.trim())
      formData.append('userIcon', userIcon)
      if (photoFile) {
        formData.append('photo', photoFile)
      }
      await signup(formData)
    } catch (error) {
      const nextErrors = signupErrorFields(error.status, error.payload)
      if (nextErrors.username || nextErrors.email) {
        setStep(1)
      }
      setErrors(nextErrors)
      setSubmitting(false)
      return
    }
    // Account created: sign in with the same credentials, like the login tab.
    try {
      const session = await login(email, password)
      saveSession(session)
      void preloadSessionData()
      navigate('/home', { replace: true })
    } catch {
      setLoginEmail(email.trim())
      setLoginError('Cuenta creada. Inicia sesión para continuar.')
      setTab('login')
      setSubmitting(false)
    }
  }

  if (tab === 'login') {
    return (
      <PhoneShell>
        <XekLogin
          email={loginEmail}
          password={loginPassword}
          error={loginError}
          submitting={loginSubmitting}
          onEmailChange={handleLoginFieldChange(setLoginEmail)}
          onPasswordChange={handleLoginFieldChange(setLoginPassword)}
          onSubmit={handleLoginSubmit}
          onSignup={showSignup}
        />
      </PhoneShell>
    )
  }

  return (
    <PhoneShell>
    <div className="signup-page signup-page--in-shell">
      <section className="signup-card">
        <div className="signup-tabs" role="tablist" aria-label="Acceso">
          <button
            type="button"
            role="tab"
            aria-selected={false}
            onClick={showLogin}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected
            className="is-active"
          >
            Crear cuenta
          </button>
        </div>

        <div className="signup-panels">
          <div>
            <ol className="signup-stepper" aria-label="Pasos del registro">
              <li className={step === 1 ? 'is-current' : 'is-done'}>
                {step === 2 ? (
                  <button
                    type="button"
                    className="signup-step-jump"
                    onClick={() => setStep(1)}
                  >
                    <span className="signup-step-index" aria-hidden="true">
                      ✓
                    </span>
                    Cuenta
                  </button>
                ) : (
                  <>
                    <span className="signup-step-index" aria-hidden="true">
                      1
                    </span>
                    Cuenta
                  </>
                )}
              </li>
              <li className={step === 2 ? 'is-current' : undefined}>
                {step === 1 ? (
                  <button
                    type="button"
                    className="signup-step-jump"
                    onClick={handleAccountNext}
                  >
                    <span className="signup-step-index" aria-hidden="true">
                      2
                    </span>
                    Personaje
                  </button>
                ) : (
                  <>
                    <span className="signup-step-index" aria-hidden="true">
                      2
                    </span>
                    Personaje
                  </>
                )}
              </li>
            </ol>

            <div className="signup-step-panels">
              <div
                className={step === 1 ? undefined : 'signup-panel-inactive'}
                aria-hidden={step !== 1}
                inert={step !== 1}
              >
                <AccountStep
                  username={username}
                  email={email}
                  password={password}
                  photoPreview={photoPreview}
                  photoName={photoFile?.name}
                  errors={errors}
                  onFieldChange={handleFieldChange}
                  onPhotoSelect={handlePhotoSelect}
                  onSubmit={handleAccountNext}
                />
              </div>
              <div
                className={
                  step === 2
                    ? 'signup-character-slot'
                    : 'signup-character-slot signup-panel-inactive'
                }
                aria-hidden={step !== 2}
                inert={step !== 2}
              >
                <CharacterStep
                  playerClass={playerClass}
                  playerName={playerName}
                  userIcon={userIcon}
                  error={errors.playerName}
                  formError={errors.form}
                  submitting={submitting}
                  onClassChange={handleClassChange}
                  onPlayerNameChange={handlePlayerNameChange}
                  onUserIconChange={setUserIcon}
                  onBack={() => setStep(1)}
                  onSubmit={handleCharacterStart}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
    </PhoneShell>
  )
}

function XekLogin({
  email,
  password,
  error,
  submitting,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onSignup,
}) {
  const emailId = useId()
  const passwordId = useId()

  return (
    <div className="xek-login">
      <form className="xek-login-art" onSubmit={onSubmit} noValidate>
        <div className="xek-login-montanas" aria-hidden="true">
          <img alt="" src={montanas} />
        </div>
        <div className="xek-login-pradera" aria-hidden="true">
          <img alt="" src={pradera} />
        </div>
        <div className="xek-login-logo">
          <img alt="xek." src={logo} />
        </div>
        <div className="xek-login-filtro" role="tablist" aria-label="Acceso">
          <button
            type="button"
            role="tab"
            aria-selected
            className="xek-login-filtro-tab is-active"
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={false}
            className="xek-login-filtro-tab"
            onClick={onSignup}
          >
            Registrarte
          </button>
        </div>
        <label htmlFor={emailId} className="xek-login-label-email">
          Email
        </label>
        <input
          id={emailId}
          name="login-email"
          type="email"
          autoComplete="username"
          placeholder="tu@email.com"
          value={email}
          onChange={onEmailChange}
          disabled={submitting}
          className="xek-login-input-email"
        />
        <label htmlFor={passwordId} className="xek-login-label-password">
          Contraseña
        </label>
        <input
          id={passwordId}
          name="login-password"
          type="password"
          autoComplete="current-password"
          placeholder="·······"
          value={password}
          onChange={onPasswordChange}
          disabled={submitting}
          className="xek-login-input-password"
        />
        <button type="button" className="xek-login-forgot">
          ¿Has olvidado tu contraseña?
        </button>
        {error && (
          <p className="xek-login-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={submitting} className="xek-login-submit">
          <span>{submitting ? 'Entrando…' : 'Siguiente'}</span>
        </button>
      </form>
    </div>
  )
}
