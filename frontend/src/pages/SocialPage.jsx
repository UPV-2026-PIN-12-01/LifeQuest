import { useSearchParams } from 'react-router-dom'
import ActivityFeed from '../components/social/ActivityFeed.jsx'
import FriendsTab from '../components/social/FriendsTab.jsx'
import GlobalRankingTab from '../components/social/GlobalRankingTab.jsx'
import '../styles/challenges.css'
import '../styles/friends.css'
import '../styles/ranking.css'
import '../styles/social.css'

const TABS = [
  { id: 'global', icon: '🏆', label: 'Ranking global' },
  { id: 'friends', icon: '👥', label: 'Amigos' },
  { id: 'activity', icon: '📰', label: 'Actividad' },
]

// Social: global XP ranking (default tab), friends and their recent activity. ?tab=friends|activity.
export default function SocialPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = TABS.some(({ id }) => id === searchParams.get('tab')) ? searchParams.get('tab') : 'global'
  const showTab = (id) => setSearchParams(id === 'global' ? {} : { tab: id }, { replace: true })

  return (
    <main className="challenges-page social-page">
      <header className="challenges-header">
        <div>
          <h1>Social</h1>
          <p>Compite por XP, progresa y conecta con otros aventureros.</p>
        </div>
      </header>

      <div className="challenges-tabs" role="tablist" aria-label="Social">
        {TABS.map(({ id, icon, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`challenges-tab${tab === id ? ' is-active' : ''}`}
            onClick={() => showTab(id)}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {tab === 'global' && <GlobalRankingTab onShowFriends={() => showTab('friends')} />}
      {tab === 'friends' && <FriendsTab />}
      {tab === 'activity' && <ActivityFeed />}
    </main>
  )
}
