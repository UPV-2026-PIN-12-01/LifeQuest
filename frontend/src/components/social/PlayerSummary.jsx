import AvatarDisplay from '../AvatarDisplay.jsx'

// Avatar, name, class and level of a player in a list.
export default function PlayerSummary({ player, size = 44 }) {
  return (
    <div className="friend-summary">
      <AvatarDisplay avatar={player.profileUrl || player.userIcon || '⚔️'} size={size} />
      <div>
        <strong>{player.playerName}</strong>
        <span className="friends-muted">{player.playerClass} · Nivel {player.level}</span>
      </div>
    </div>
  )
}
