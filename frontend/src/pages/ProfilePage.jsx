import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { getJson, patchForm, patchJson } from '../services/http.js'
import UserIconPicker from '../components/UserIconPicker.jsx'
import { classById, classPortrait } from '../utils/playerClasses.js'
import { validatePhoto, validateProfile } from '../utils/validation.js'
import atras from '../assets/xek/ranking/atras.svg'
import '../styles/profile.css'

const PREFS_KEY = 'lifequest.settingsPrefs'
const LATER_ROWS = [
  { id: 'privacy', label: 'Privacidad' },
  { id: 'theme', label: 'Tema visual' },
]

function readLocalPrefs() {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null')
    if (!stored || typeof stored !== 'object') {
      return { notifications: true, language: 'es' }
    }
    return {
      notifications: stored.notifications !== false,
      language: stored.language === 'en' ? 'en' : 'es',
    }
  } catch {
    return { notifications: true, language: 'es' }
  }
}

function writeLocalPrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // Storage can be blocked.
  }
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const { player, refreshPlayer, onLogout } = useOutletContext()
  const photoId = useId()
  const nameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const confirmId = useId()
  const passwordHintId = useId()
  const previewRef = useRef('')

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [name, setName] = useState('')
  const [accountName, setAccountName] = useState('')
  const [playerClass, setPlayerClass] = useState('')
  const [streakDays, setStreakDays] = useState(0)
  const [taskStreak, setTaskStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const [xpAccBoost, setXpAccBoost] = useState(1)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [profileUrl, setProfileUrl] = useState('')
  const [userIcon, setUserIcon] = useState('⚔️')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [prefs, setPrefs] = useState(readLocalPrefs)

  useEffect(() => {
    if (loadError?.status === 401) navigate('/login', { replace: true })
  }, [loadError, navigate])

  useEffect(() => {
    let cancelled = false
    getJson('/api/users/me')
      .then((account) => {
        if (cancelled) return
        const user = account?.user
        if (!user) {
          setLoadError({ status: 404 })
          return
        }
        setName(user.playerName ?? '')
        setAccountName(user.username ?? '')
        setPlayerClass(user.playerClass ?? '')
        setStreakDays(Number(user.dayStreak ?? user.streakDays) || 0)
        setTaskStreak(Number(user.taskStreak) || 0)
        setXpAccBoost(Number(user.xpAccBoost) || 1)
        setMaxStreak(Number(user.maxDayStreak) || 0)
        setEmail(user.email ?? '')
        setProfileUrl(user.profileUrl ?? '')
        setUserIcon(user.userIcon || '⚔️')
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    }
  }, [])

  function forgetSaved() {
    setSaved(false)
    setFormError(null)
  }

  function clearError(field) {
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const photoError = validatePhoto(file)
    forgetSaved()
    if (photoError) {
      setErrors((current) => ({ ...current, photo: photoError }))
      return
    }
    const nextUrl = URL.createObjectURL(file)
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = nextUrl
    setPhotoFile(file)
    setPhotoPreview(nextUrl)
    clearError('photo')
  }

  function updatePrefs(patch) {
    setPrefs((current) => {
      const next = { ...current, ...patch }
      writeLocalPrefs(next)
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateProfile({ name, email, password, confirmPassword })
    if (errors.photo) nextErrors.photo = errors.photo
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFormError(null)
      setSaved(false)
      requestAnimationFrame(() => {
        document.querySelector('.settings-form [aria-invalid="true"]')?.focus()
      })
      return
    }
    const body = {
      playerName: name.trim(),
      userIcon,
      email: email.trim().toLowerCase(),
    }
    if (password) body.password = password
    setSaving(true)
    setSaved(false)
    setFormError(null)
    try {
      const payload = await patchJson('/api/users/me', body)
      setName(payload.user?.playerName ?? body.playerName)
      setEmail(payload.user?.email ?? body.email)
      setProfileUrl(payload.user?.profileUrl ?? '')
      setUserIcon(payload.user?.userIcon || userIcon)
      setPassword('')
      setConfirmPassword('')
      if (photoFile) {
        const formData = new FormData()
        formData.append('photo', photoFile)
        try {
          const photoPayload = await patchForm('/api/users/me/photo', formData)
          setProfileUrl(photoPayload.user?.profileUrl ?? '')
          setPhotoFile(null)
          if (previewRef.current) URL.revokeObjectURL(previewRef.current)
          previewRef.current = ''
          setPhotoPreview('')
        } catch (error) {
          if (error.status === 401) {
            navigate('/login', { replace: true })
            return
          }
          setErrors({ photo: photoErrorFromSave(error) })
          setSaved(false)
          requestAnimationFrame(() => {
            document.querySelector('.settings-form [aria-invalid="true"]')?.focus()
          })
          return
        }
      }
      setErrors({})
      setSaved(true)
      await refreshPlayer()
    } catch (error) {
      if (error.status === 401) {
        navigate('/login', { replace: true })
        return
      }
      const fieldErrors = fieldErrorsFromSave(error)
      if (fieldErrors) {
        setErrors(fieldErrors)
        requestAnimationFrame(() => {
          document.querySelector('.settings-form [aria-invalid="true"]')?.focus()
        })
      } else {
        setFormError(saveErrorMessage(error))
      }
    } finally {
      setSaving(false)
    }
  }

  const classIcon = userIcon || classById(playerClass).icon
  const faceUrl = profileUrl || photoPreview || classPortrait(playerClass)
  const level = Number(player?.level) || 1
  const xpBoost = Math.max(0, Math.round((xpAccBoost - 1) * 100))

  return (
    <main className="settings-page">
      <div className="settings-body">
        <header className="settings-topbar">
          <button
            type="button"
            className="settings-back"
            aria-label="Atrás"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/character'))}
          >
            <img alt="" src={atras} />
          </button>
          <h1 className="settings-title">Ajustes</h1>
        </header>

        {loading ? (
          <section className="settings-card" aria-busy="true">
            <p className="settings-hint">Cargando…</p>
          </section>
        ) : loadError ? (
          <section className="settings-card">
            <p className="settings-error" role="alert">
              {loadErrorMessage(loadError)}
            </p>
          </section>
        ) : (
          <>
            <form className="settings-form" onSubmit={handleSubmit} noValidate>
              <section className="settings-hero">
                <div className="settings-hero-body">
                  <div className="settings-photo">
                    <div className="settings-photo-face">
                      {faceUrl ? (
                        <img src={faceUrl} alt="Foto del personaje" />
                      ) : (
                        <span className="settings-photo-emoji" aria-hidden="true">
                          {classIcon}
                        </span>
                      )}
                    </div>
                    <label className="settings-pencil" htmlFor={photoId}>
                      <span className="visually-hidden">Cambiar foto</span>
                      ✎
                    </label>
                  </div>
                  <div className="settings-hero-copy">
                    <label className="settings-label" htmlFor={nameId}>
                      Nombre del personaje
                    </label>
                    <input
                      id={nameId}
                      name="playerName"
                      type="text"
                      autoComplete="nickname"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value)
                        forgetSaved()
                        clearError('name')
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? `${nameId}-error` : undefined}
                    />
                    {playerClass && (
                      <p className="settings-class">
                        {playerClass} · Nivel {level} · Racha {streakDays}d
                      </p>
                    )}
                  </div>
                </div>
                {errors.name && (
                  <p className="settings-error" id={`${nameId}-error`} role="alert">
                    {errors.name}
                  </p>
                )}
                <p className="settings-meta">
                  Tareas seguidas {taskStreak} · Máx. {maxStreak}d · +{xpBoost}% XP
                </p>
                <details className="settings-icons">
                  <summary>Icono del perfil {userIcon}</summary>
                  <UserIconPicker
                    value={userIcon}
                    disabled={saving}
                    onChange={(icon) => {
                      setUserIcon(icon)
                      forgetSaved()
                    }}
                  />
                </details>
                <input
                  id={photoId}
                  className="settings-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                  onChange={handlePhotoChange}
                  aria-invalid={Boolean(errors.photo)}
                  aria-describedby={errors.photo ? `${photoId}-error` : undefined}
                />
                {errors.photo && (
                  <p className="settings-error" id={`${photoId}-error`} role="alert">
                    {errors.photo}
                  </p>
                )}
              </section>

              <h2 className="settings-heading">Cuenta</h2>
              <section className="settings-account">
                <div className="settings-pill">
                  <span className="settings-label">Usuario</span>
                  <p className="settings-static">{accountName}</p>
                </div>
                <div className="settings-pill is-field">
                  <label className="settings-label" htmlFor={emailId}>
                    Correo
                  </label>
                  <input
                    id={emailId}
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value)
                      forgetSaved()
                      clearError('email')
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? `${emailId}-error` : undefined}
                  />
                  {errors.email && (
                    <p className="settings-error" id={`${emailId}-error`} role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
                <div className="settings-pill is-field settings-password">
                  <span className="settings-label">Contraseña</span>
                  <p className="settings-hint" id={passwordHintId}>
                    Déjala en blanco si no quieres cambiarla.
                  </p>
                  <label className="settings-sublabel" htmlFor={passwordId}>
                    Nueva contraseña
                  </label>
                  <input
                    id={passwordId}
                    name="new-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      forgetSaved()
                      clearError('password')
                    }}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? `${passwordId}-error ${passwordHintId}` : passwordHintId
                    }
                  />
                  {errors.password && (
                    <p className="settings-error" id={`${passwordId}-error`} role="alert">
                      {errors.password}
                    </p>
                  )}
                  <label className="settings-sublabel" htmlFor={confirmId}>
                    Repetir contraseña
                  </label>
                  <input
                    id={confirmId}
                    name="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value)
                      forgetSaved()
                      clearError('confirmPassword')
                    }}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword ? `${confirmId}-error` : undefined
                    }
                  />
                  {errors.confirmPassword && (
                    <p className="settings-error" id={`${confirmId}-error`} role="alert">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

                <button className="settings-save" type="submit" disabled={saving}>
                  {saving ? 'Guardando…' : 'Guardar cambios'}
                </button>
                {formError && (
                  <p className="settings-error" role="alert">
                    {formError}
                  </p>
                )}
                {saved && (
                  <p className="settings-saved" role="status">
                    Cambios guardados.
                  </p>
                )}
              </section>
            </form>

            <h2 className="settings-heading">Preferencias</h2>
            <ul className="settings-rows">
              <li>
                <span>Notificaciones</span>
                <button
                  type="button"
                  className={`settings-toggle${prefs.notifications ? ' is-on' : ''}`}
                  aria-pressed={prefs.notifications}
                  onClick={() => updatePrefs({ notifications: !prefs.notifications })}
                >
                  <span className="visually-hidden">
                    {prefs.notifications ? 'Desactivar notificaciones' : 'Activar notificaciones'}
                  </span>
                </button>
              </li>
              <li>
                <span>Idioma</span>
                <div className="settings-segment" role="group" aria-label="Idioma">
                  <button
                    type="button"
                    className={prefs.language === 'es' ? 'is-active' : ''}
                    aria-pressed={prefs.language === 'es'}
                    onClick={() => updatePrefs({ language: 'es' })}
                  >
                    ES
                  </button>
                  <button
                    type="button"
                    className={prefs.language === 'en' ? 'is-active' : ''}
                    aria-pressed={prefs.language === 'en'}
                    onClick={() => updatePrefs({ language: 'en' })}
                  >
                    EN
                  </button>
                </div>
              </li>
              {LATER_ROWS.map((row) => (
                <li key={row.id}>
                  <span>{row.label}</span>
                  <span className="settings-soon">Pronto</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <button type="button" className="settings-logout" onClick={onLogout}>
          Cerrar sesión
        </button>
      </div>

      <footer className="settings-footer">
        <p className="settings-footer-copy">Tu aventura, tus reglas</p>
      </footer>
    </main>
  )
}

function photoErrorFromSave(error) {
  if (error.message === 'Photo must be jpeg, png, webp, or gif and 2MB or smaller') {
    return 'La foto debe ser jpeg, png, webp o gif y pesar 2 MB o menos'
  }
  if (error.message === 'Photo is required' || error.message === 'Invalid photo') {
    return 'La foto no es válida'
  }
  return 'No se pudo guardar la foto.'
}

function fieldErrorsFromSave(error) {
  if (error.message === 'Player name already exists') {
    return { name: 'El nombre del personaje ya existe' }
  }
  if (error.message === 'Player name is required') return { name: 'El nombre es obligatorio' }
  if (error.message === 'Email already exists') return { email: 'El correo ya existe' }
  if (error.message === 'Invalid email' || error.message === 'Email is required') {
    return { email: 'El correo no es válido' }
  }
  if (error.message === 'Password must be at least 6 characters') {
    return { password: 'La contraseña debe tener al menos 6 caracteres' }
  }
  return null
}

function saveErrorMessage(error) {
  if (error.status === 0) return 'No se pudo conectar con el servidor.'
  if (error.status >= 500) return 'No se pudieron guardar los cambios. Inténtalo de nuevo.'
  return 'No se pudieron guardar los cambios.'
}

function loadErrorMessage(error) {
  if (error.status === 401) return 'Tu sesión ha caducado. Vuelve a iniciar sesión.'
  if (error.status === 404) return 'No encontramos tu usuario.'
  if (error.status === 0) return 'No se pudo conectar con el servidor.'
  return 'No se pudo cargar tu perfil. Inténtalo de nuevo más tarde.'
}
