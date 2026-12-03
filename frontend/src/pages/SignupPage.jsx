import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, signup } from '../services/auth.js'
import { preloadSessionData } from '../services/player.js'
import { saveSession } from '../services/session.js'
import { classById, DEFAULT_PLAYER_CLASS, PLAYER_CLASSES } from '../utils/playerClasses.js'
import { signupErrorFields } from '../utils/signupErrors.js'
import { validateAccount } from '../utils/validation.js'
import PhoneShell from '../components/PhoneShell.jsx'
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

  return (
    <PhoneShell>
      <XekSignup
        step={signupStep}
        username={username}
        email={email}
        password={password}
        playerName={playerName}
        playerClass={playerClass}
        errors={errors}
        submitting={submitting}
        onFieldChange={handleFieldChange}
        onPlayerNameChange={handlePlayerNameChange}
        onClassChange={setPlayerClass}
        onAccountNext={handleAccountNext}
        onBackToAccount={() => setSignupStep('account')}
        onSubmit={handleSignupSubmit}
        onLogin={showLogin}
      />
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

function XekSignup({
  step,
  username,
  email,
  password,
  playerName,
  playerClass,
  errors,
  submitting,
  onFieldChange,
  onPlayerNameChange,
  onClassChange,
  onAccountNext,
  onBackToAccount,
  onSubmit,
  onLogin,
}) {
  const usernameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const nameId = useId()
  const accountAlert = errors.form || errors.username || errors.email || errors.password
  const characterAlert = errors.form || errors.playerName

  return (
    <div className="xek-login">
      <form
        className="xek-login-art"
        onSubmit={step === 'account' ? onAccountNext : onSubmit}
        noValidate
      >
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
        {step === 'account' ? (
          <>
            <label htmlFor={usernameId} className="xek-signup-label xek-signup-label-1">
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
              className="xek-signup-input xek-signup-input-1"
            />
            <label htmlFor={emailId} className="xek-signup-label xek-signup-label-2">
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
              className="xek-signup-input xek-signup-input-2"
            />
            <label htmlFor={passwordId} className="xek-signup-label xek-signup-label-3">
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
              className="xek-signup-input xek-signup-input-3"
            />
            {accountAlert ? (
              <p className="xek-signup-error" role="alert">
                {accountAlert}
              </p>
            ) : null}
            <button type="submit" disabled={submitting} className="xek-login-submit">
              <span>Siguiente</span>
            </button>
          </>
        ) : (
          <>
            <p id="signup-class-label" className="xek-signup-class-label">
              Elige tu clase
            </p>
            <div className="xek-signup-classes" role="radiogroup" aria-labelledby="signup-class-label">
              {PLAYER_CLASSES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={item.id === playerClass}
                  className={item.id === playerClass ? 'is-active' : ''}
                  onClick={() => onClassChange(item.id)}
                  disabled={submitting}
                >
                  <img src={item.portrait} alt="" />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
            <label htmlFor={nameId} className="xek-signup-label xek-signup-label-name">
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
              className="xek-signup-input xek-signup-input-name"
            />
            {characterAlert ? (
              <p className="xek-signup-error" role="alert">
                {characterAlert}
              </p>
            ) : null}
            <button type="button" className="xek-signup-back" onClick={onBackToAccount}>
              Volver
            </button>
            <button type="submit" disabled={submitting} className="xek-login-submit">
              <span>{submitting ? 'Creando…' : 'Registrarte'}</span>
            </button>
          </>
        )}
      </form>
    </div>
  )
}
