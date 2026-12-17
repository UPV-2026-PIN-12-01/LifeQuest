// Fixed for this page load. Enter and leave the demo through full-page navigation.
export const isDemo = /^\/demo(?:\/|$)/i.test(globalThis.location?.pathname ?? '')
export const demoKey = 'lifequest.demo.v1'
export const demoCacheKey = demoKey + '.cache'

export function resetDemo() {
  for (const key of Object.keys(sessionStorage)) {
    if (key === demoKey || key.startsWith(demoKey + '.')) sessionStorage.removeItem(key)
  }
}
