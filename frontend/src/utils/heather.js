import { playerAvatar } from './playerClasses.js'

export function heather(player) {
  const level = Number(player?.level) || 1
  const xp = Number(player?.xp) || 0
  const xpGoal = Math.max(1, Number(player?.xpForNextLevel) || 1)
  const gold = Number(player?.gold) || 0
  const streak = Number(player?.dayStreak ?? player?.streakDays) || 0
  return {
    name: player?.username || 'Aventurero',
    level,
    levelLabel: `Nivel  ${level}`,
    gold,
    streak,
    xpLabel: `${xp}/${xpGoal} XP`,
    xpPercent: Math.min(100, Math.round((xp / xpGoal) * 100)),
    face: playerAvatar(player),
  }
}
