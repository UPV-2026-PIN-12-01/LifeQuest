const XP_FORMAT = new Intl.NumberFormat('es-ES', { useGrouping: 'always' })

// 4820 -> "4.820"
export function formatXp(xp) {
  return XP_FORMAT.format(Number(xp) || 0)
}
