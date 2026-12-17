// Run after reviewing the private export for text intended for public display.
import { readFileSync, writeFileSync } from 'node:fs'

const data = JSON.parse(readFileSync(process.argv[2] ?? '../backend/target/demo.json', 'utf8'))
delete data.stats.userId
delete data.history
const ids = new Map()
data.tasks.forEach((task, i) => {
  ids.set(task.id, i + 1)
  task.id = i + 1
  task.sessionStartedAt = null
  task.sessionOpen = false
  task.focusedSeconds = 0
})
data.challenges = data.challenges.filter(item => ids.has(item.taskId))
data.challenges.forEach((challenge, i) => {
  delete challenge.task
  challenge.id = i + 1
  challenge.taskId = ids.get(challenge.taskId)
})
data.goals.forEach((goal, i) => { goal.id = i + 1 })
data.market.inventory.forEach((item, i) => { item.id = String(i + 1) })
const output = JSON.stringify(data, null, 2)
if (/@|https?:|inner_id|access_token|refresh_token|password|email/i.test(output)) {
  throw new Error('Review the export for private data before publishing.')
}
writeFileSync(new URL('./src/services/demo.json', import.meta.url), output + '\n')
