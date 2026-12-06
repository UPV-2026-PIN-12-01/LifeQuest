import { Link, useLocation } from 'react-router-dom'

const TABS = [
  { to: '/focus', label: 'Focus', icon: HourglassIcon, isActive: isFocusTab },
  { to: '/battle', label: 'Combate', icon: ShieldIcon, isActive: isBattleTab },
  { to: '/home', label: 'Home', icon: HomeIcon, isActive: isHomeTab },
  { to: '/chat', label: 'Chat', icon: DiamondIcon, isActive: isChatTab },
  { to: '/character', label: 'Perfil', icon: PersonIcon, isActive: isProfileTab },
]

function isFocusTab(pathname) {
  return pathname.startsWith('/focus')
}

function isBattleTab(pathname) {
  return pathname.startsWith('/battle')
}

function isHomeTab(pathname) {
  return pathname === '/home' || pathname === '/challenges' || pathname === '/goals'
}

function isChatTab(pathname) {
  return pathname === '/chat' || pathname === '/guide'
}

function isProfileTab(pathname) {
  return (
    pathname.startsWith('/character')
    || pathname.startsWith('/friends')
    || pathname.startsWith('/ranking')
    || pathname.startsWith('/dashboard')
    || pathname.startsWith('/achievements')
    || pathname.startsWith('/settings')
  )
}

export default function PhoneTabBar() {
  const { pathname } = useLocation()

  return (
    <nav className="phone-tab-bar" aria-label="Navegación principal">
      <div className="phone-tab-bar-inner">
        <div className="phone-tab-icons">
          {TABS.map(({ to, label, icon: Icon, isActive }) => {
            const active = isActive(pathname)
            return (
              <Link
                key={to}
                to={to}
                className={active ? 'phone-tab is-active' : 'phone-tab'}
                aria-current={active ? 'page' : undefined}
              >
                <Icon />
                <span className="phone-tab-label">{label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}

function HourglassIcon() {
  return (
    <svg viewBox="0 0 24 27" aria-hidden="true">
      <path d="M22.67 23.1c.3.3.5.69.58 1.11.08.42.04.85-.12 1.25-.16.4-.43.73-.78.97-.35.24-.76.36-1.18.36H2.12c-.42 0-.83-.13-1.18-.36-.35-.24-.62-.58-.78-.97-.16-.4-.2-.83-.12-1.25.08-.42.28-.81.58-1.11L10.11 13.81.64 4.53C.33 4.21.12 3.83.04 3.41c-.08-.42-.04-.85.12-1.25.16-.4.43-.73.78-.97C1.29.95 1.7.82 2.12.82H21.17c.42 0 .83.13 1.18.36.35.24.62.58.78.97.16.4.2.83.12 1.25-.08.42-.28.81-.58 1.11L13.17 13.81 22.65 23.08z" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 25 26" aria-hidden="true">
      <path d="M24.95 2.08v7.27c0 6.85-3.32 11-6.1 13.27-3 2.45-5.98 3.28-6.11 3.32-.18.05-.37.05-.54 0-.13-.03-3.11-.86-6.11-3.32-2.77-2.27-6.09-6.42-6.09-13.27V2.08c0-.55.22-1.08.61-1.47.39-.39.92-.61 1.47-.61H23.87c.55 0 1.08.22 1.47.61.39.39.61.92.61 1.47z" />
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 25 26" aria-hidden="true">
      <path d="M24.12 12.19v12.19c0 .27-.11.53-.3.72-.19.19-.44.3-.71.3H2.05c-.27 0-.52-.11-.71-.3-.19-.19-.3-.45-.3-.72V12.19c0-.27.05-.53.15-.78.1-.25.25-.47.44-.66L11.68.9c.38-.38.89-.59 1.42-.59s1.04.21 1.42.59l10.05 10.16c.19.19.34.41.44.66.1.25.16.51.15.78z" />
    </svg>
  )
}

function DiamondIcon() {
  return (
    <svg viewBox="0 0 27 27" aria-hidden="true">
      <path d="M26.62 13.31c0 .25-.05.5-.14.73-.1.23-.24.44-.41.61L14.65 26.06c-.36.35-.84.55-1.34.55s-.98-.2-1.34-.55L.55 14.65C.2 14.29 0 13.81 0 13.31s.2-.98.55-1.34L12 .55C12.32.2 12.8 0 13.31 0s.98.2 1.34.55l11.42 11.41c.17.18.32.39.41.61.09.23.14.48.14.73z" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="13.72" />
    </svg>
  )
}
