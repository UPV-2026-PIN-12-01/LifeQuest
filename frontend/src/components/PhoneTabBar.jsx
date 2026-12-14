import { Link, useLocation } from 'react-router-dom'

const TABS = [
  { to: '/focus', label: 'Concentración', icon: HourglassIcon, isActive: isFocusTab },
  { to: '/battle', label: 'Combate', icon: ShieldIcon, isActive: isBattleTab },
  { to: '/home', label: 'Home', icon: HomeIcon, isActive: isHomeTab },
  { to: '/chat', label: 'Chat', icon: ChatBubbleIcon, isActive: isChatTab, extraClass: 'is-chat' },
  { to: '/character', label: 'Perfil', icon: PersonIcon, isActive: isProfileTab },
]

function isFocusTab(pathname) {
  return pathname.startsWith('/focus')
}

function isBattleTab(pathname) {
  return pathname.startsWith('/battle') || pathname.startsWith('/duels')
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
    || pathname.startsWith('/social')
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
          {TABS.map(({ to, label, icon: Icon, isActive, extraClass }) => {
            const active = isActive(pathname)
            const className = [
              'phone-tab',
              extraClass,
              active ? 'is-active' : '',
            ].filter(Boolean).join(' ')
            return (
              <Link
                key={to}
                to={to}
                className={className}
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
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.2 2.3h11.6A1.7 1.7 0 0 1 19.5 4v1.4c0 3.05-3.35 5.15-5.35 6.1v1c2 0.95 5.35 3.05 5.35 6.1V20a1.7 1.7 0 0 1-1.7 1.7H6.2A1.7 1.7 0 0 1 4.5 20v-1.4c0-3.05 3.35-5.15 5.35-6.1v-1C7.85 10.55 4.5 8.45 4.5 5.4V4A1.7 1.7 0 0 1 6.2 2.3z" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11.95 0.9 17 2.72l3.83.82.63.77-.32 8.87-1.04 3.19-1.82 2.59-3.6 2.96-1.91 1.09h-1.22L9.41 21.92 6.5 19.69 4.58 17.5 3.22 14.77 2.54 10.64 2.58 3.95l.59-.41 5.01-1.18L11.91.95z" />
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1.14 13.14 1.47 21.96 9.44 23.1 10.91 22.72 12.14 21.68 12.43 21.25 12.9v8.68l-.43.71-.8.57h-4.7l-.62-.38-.19-.38V16.7l-.38-.81-.9-.57h-2.57l-.99.62-.38 1.47v4.65l-.57.71H3.94L2.8 22.01 2.61 13.14 2.28 12.38 1.33 12.28 0.9 11.86v-1.28L10.86 1.52 11.95 1.18z" />
    </svg>
  )
}

function ChatBubbleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.45 2.2h9.1A6.65 6.5 0 0 1 23.2 8.7v2.05A6.65 6.5 0 0 1 16.55 17.3h-6.05c-1.35 0-2.45.75-3.85 2.95.15-1.85-.05-2.75-.8-3.4A6.65 6.5 0 0 1 .8 10.75V8.7A6.65 6.5 0 0 1 7.45 2.2z" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="7.15" r="5.15" />
      <path d="M3.55 21.85c.5-3.55 3.55-6.2 8.45-6.2s7.95 2.65 8.45 6.2z" />
    </svg>
  )
}
