import { requestJson } from './http.js'

export async function awardPomodoroXp(completedRounds) {
  return requestJson('/api/character/pomodoro-xp', {
    method: 'POST',
    body: { completedRounds },
  })
}
