import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/focus', label: 'Focus', icon: HourglassIcon },
  { to: '/battle', label: 'Combate', icon: ShieldIcon },
  { to: '/home', label: 'Home', icon: HomeIcon },
  { to: '/chat', label: 'Chat', icon: DiamondIcon },
  { to: '/character', label: 'Perfil', icon: PersonIcon },
]

export default function PhoneTabBar() {
  return (
    <nav className="phone-tab-bar" aria-label="Navegación principal">
      <div className="phone-tab-bar-inner">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => (isActive ? 'phone-tab is-active' : 'phone-tab')}
          >
            <Icon />
            <span className="phone-tab-label">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

function HourglassIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h12v3.2c0 2.2-1.4 4.1-3.4 4.8L14 12l.6.9c2 .7 3.4 2.6 3.4 4.9V21H6v-3.2c0-2.3 1.4-4.2 3.4-4.9L10 12l-.6-1.1C7.4 10.2 6 8.3 6 6.2V3zm2 2v1.2c0 1.3.8 2.4 2 2.9L12 11l2-1.9c1.2-.5 2-1.6 2-2.9V5H8zm0 14h8v-1.2c0-1.3-.8-2.4-2-2.9L12 13l-2 1.9c-1.2.5-2 1.6-2 2.9V19z" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2 4 5v6.5c0 5 3.4 9.4 8 10.5 4.6-1.1 8-5.5 8-10.5V5l-8-3zm0 2.2 6 2.2v5.1c0 3.9-2.6 7.4-6 8.4-3.4-1-6-4.5-6-8.4V6.4l6-2.2z" />
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.2 3 11h2v9h6v-6h2v6h6v-9h2L12 3.2z" />
    </svg>
  )
}

function DiamondIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5 21.5 12 12 21.5 2.5 12 12 2.5zm0 3.4L5.9 12 12 18.1 18.1 12 12 5.9z" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2c.6-3.2 3.2-5.2 6.5-5.2s5.9 2 6.5 5.2H5.5z" />
    </svg>
  )
}
