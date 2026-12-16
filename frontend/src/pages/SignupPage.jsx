import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, signup } from '../services/auth.js'
import { preloadSessionData } from '../services/player.js'
import { saveSession } from '../services/session.js'
import { classById, DEFAULT_PLAYER_CLASS } from '../utils/playerClasses.js'
import { signupErrorFields } from '../utils/signupErrors.js'
import { validateAccount } from '../utils/validation.js'
import PhoneShell from '../components/PhoneShell.jsx'
import XekCharacterStep from '../components/signup/XekCharacterStep.jsx'
import logo from '../assets/xek/logo.svg'
import montanas from '../assets/xek/montanas.svg'
import pradera from '../assets/xek/pradera.svg'
import '../styles/xek-login.css'
import '../styles/xek-signup.css'

async function portraitPhoto(playerClass) {
  const portrait = classById(playerClass).portrait
  const response = await fetch(portrait)
  if (!response.ok) return null
  const blob = await response.blob()
  return new File([blob], `${playerClass}.png`, { type: blob.type || 'image/png' })
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [playerClass, setPlayerClass] = useState(DEFAULT_PLAYER_CLASS)
  const [playerName, setPlayerName] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [signupStep, setSignupStep] = useState('account')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginSubmitting, setLoginSubmitting] = useState(false)

  function showLogin() {
    setTab('login')
    setLoginError('')
  }

  function showSignup() {
    setTab('signup')
    setSignupStep('account')
    setErrors({})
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

  function handleAccountNext(event) {
    event.preventDefault()
    const nextErrors = validateAccount({ username, email, password })
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})
    setSignupStep('character')
  }

  async function handleSignupSubmit(event) {
    event.preventDefault()
    if (submitting) return
    const nextErrors = validateAccount({ username, email, password })
    if (!playerName.trim()) {
      nextErrors.playerName = 'El nombre del personaje es obligatorio'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      if (nextErrors.username || nextErrors.email || nextErrors.password) {
        setSignupStep('account')
      }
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
      formData.append('userIcon', classById(playerClass).icon)
      const photo = await portraitPhoto(playerClass)
      if (photo) formData.append('photo', photo)
      await signup(formData)
    } catch (error) {
      setErrors(signupErrorFields(error.status, error.payload))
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

  if (signupStep === 'character') {
    return (
      <PhoneShell>
        <div className="xek-login xek-login--character">
          <form className="xek-login-art" onSubmit={handleSignupSubmit} noValidate>
            <XekLoginLandscape />
            <XekCharacterStep
              playerName={playerName}
              playerClass={playerClass}
              errors={errors}
              submitting={submitting}
              onPlayerNameChange={handlePlayerNameChange}
              onClassChange={setPlayerClass}
              onBackToAccount={() => setSignupStep('account')}
            />
          </form>
        </div>
      </PhoneShell>
    )
  }

  return (
    <PhoneShell>
      <XekSignup
        username={username}
        email={email}
        password={password}
        errors={errors}
        submitting={submitting}
        onFieldChange={handleFieldChange}
        onLogin={showLogin}
        onSubmit={handleAccountNext}
      />
    </PhoneShell>
  )
}

function XekLoginLandscape() {
  return (
    <>
      <div className="xek-login-sky" aria-hidden="true" />
      <div className="xek-login-montanas" aria-hidden="true">
        <img alt="" src={montanas} />
      </div>
      <div className="xek-login-pradera" aria-hidden="true">
        <img alt="" src={pradera} />
      </div>
      <div className="xek-login-logo">
        <img alt="xek." src={logo} />
      </div>
    </>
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
        <XekLoginLandscape />
        <div className="xek-login-form">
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
          <div className="xek-login-field">
            <label htmlFor={emailId} className="xek-login-label">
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
              className="xek-field"
            />
          </div>
          <div className="xek-login-field">
            <label htmlFor={passwordId} className="xek-login-label">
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
              className="xek-field"
            />
          </div>
          {error && (
            <p className="xek-login-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" disabled={submitting} className="xek-login-submit">
            <span>{submitting ? 'Entrando…' : 'Siguiente'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

function XekSignup({
  username,
  email,
  password,
  errors,
  submitting,
  onFieldChange,
  onLogin,
  onSubmit,
}) {
  const usernameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const accountAlert = errors.form || errors.username || errors.email || errors.password

  return (
    <form className="xek-signup" onSubmit={onSubmit} noValidate>
      <div className="xek-signup-hero">
        <div className="xek-signup-montanas" aria-hidden="true">
          <img alt="" src={montanas} />
        </div>
        <div className="xek-signup-logo">
          <img alt="xek." src={logo} />
        </div>
      </div>
      <div className="xek-signup-sheet">
          <div className="xek-login-filtro" role="tablist" aria-label="Acceso">
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="xek-login-filtro-tab"
              onClick={onLogin}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected
              className="xek-login-filtro-tab is-active"
            >
              Registrarte
            </button>
          </div>
          <h2 className="xek-signup-title">Crea tu cuenta</h2>
          <div className="xek-signup-field">
            <label htmlFor={usernameId} className="xek-login-label">
              Usuario
            </label>
            <input
              id={usernameId}
              name="username"
              type="text"
              autoComplete="username"
              placeholder="tu nombre de cuenta"
              value={username}
              onChange={(event) => onFieldChange('username', event.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.username)}
              className="xek-field"
            />
          </div>
          <div className="xek-signup-field">
            <label htmlFor={emailId} className="xek-login-label">
              Email
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(event) => onFieldChange('email', event.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.email)}
              className="xek-field"
            />
          </div>
          <div className="xek-signup-field">
            <label htmlFor={passwordId} className="xek-login-label">
              Contraseña
            </label>
            <input
              id={passwordId}
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="·······"
              value={password}
              onChange={(event) => onFieldChange('password', event.target.value)}
              disabled={submitting}
              aria-invalid={Boolean(errors.password)}
              className="xek-field"
            />
          </div>
          <p className="xek-signup-help">Mín. 8 caracteres</p>
          {accountAlert ? (
            <p className="xek-signup-error" role="alert">
              {accountAlert}
            </p>
          ) : null}
          <button type="submit" disabled={submitting} className="xek-login-submit">
            <span>Siguiente</span>
          </button>
        <p className="xek-signup-foot">
          ¿Ya tienes cuenta?{' '}
          <button type="button" onClick={onLogin}>
            Inicia sesión
          </button>
        </p>
      </div>
    </form>
  )
}
