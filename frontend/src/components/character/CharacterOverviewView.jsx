import AvatarDisplay from "../AvatarDisplay"

const STAT_META = [
  { key: "hp", label: "Vida", icon: "❤️", color: "#ef4444" },
  { key: "strength", label: "Fuerza", icon: "💪", color: "#f59e0b" },
  { key: "knowledge", label: "Conocimiento", icon: "🧠", color: "#6366f1" },
  { key: "speed", label: "Velocidad", icon: "⚡", color: "#0ea5e9" },
  { key: "stamina", label: "Estamina", icon: "🌿", color: "#10b981" },
]

export default function CharacterOverviewView({
  stats,
  objectStats,
  avatar,
  displayName,
  playerClass,
  passive,
  passiveDescription
}) {
  const xpPct = Math.round((stats.xp / stats.xpToNext) * 100)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-fade-up">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 flex flex-col items-center">
        <div className="character-avatar-frame w-40 h-40 rounded-3xl overflow-hidden flex items-center justify-center mb-4">
          {avatar?.startsWith("data:") ? (
            <AvatarDisplay avatar={avatar} size={160} className="rounded-3xl" />
          ) : (
            <img
              src={playerClass.image}
              alt={playerClass.name}
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-contain drop-shadow-2xl"
            />
          )}
        </div>
        <h2 className="text-xl font-bold text-slate-800">{displayName}</h2>
        <p className="text-sm text-slate-500 mb-4">
          {playerClass.name} · Nivel {stats.level}
        </p>
        <div className="w-full">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>XP actual</span>
            <span>
              {stats.xp} / {stats.xpToNext}
            </span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="character-xp-bar h-full rounded-full xp-bar-fill"
              style={{ "--character-xp-progress": `${xpPct}%` }}
            />
          </div>
        </div>
          <div className="w-full mt-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl p-3 bg-amber-50 border border-amber-100 text-center">
                <p className="font-bold text-base text-amber-600">💰 {stats.gold}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-amber-500 mt-0.5">
                  Oro
                </p>
              </div>

              <div className="rounded-xl p-3 bg-indigo-50 border border-indigo-100 text-center">
                <p className="font-bold text-base text-indigo-600">Nv. {stats.level}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-400 mt-0.5">
                  Nivel
                </p>
              </div>
            </div>

            <div className="rounded-xl p-3.5 bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-100/80 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600">
                  Pasiva
                </span>
              </div>
              <p className="font-bold text-sm text-indigo-900 mt-1.5">
                {passive}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed mt-1">
                {passiveDescription}
              </p>
            </div>
          </div>
      </div>
      <div className="lg:col-span-2 grid sm:grid-cols-2 gap-3">
        {STAT_META.map(({ key, label, icon, color }) => {
          const baseValue = Number(stats[key] ?? 0)
          const bonus = Number(objectStats[key] ?? 0)
          const total = baseValue + bonus
          return (
            <div
              key={key}
              className="bg-white rounded-2xl p-4 border border-slate-100 flex items-center gap-4"
            >
              <div
                className="character-stat-icon w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                style={{ "--character-stat-color": color }}
              >
                {icon}
              </div>
              <div className="flex-1">
                <div className="flex justify-between mb-1.5">
                  <p className="text-sm font-semibold text-slate-700">{label}</p>
                  <p
                    className="character-stat-value text-sm font-bold"
                    style={{ "--character-stat-color": color }}
                  >
                    {baseValue}
                    {bonus > 0 ? ` (+${bonus})` : ""}
                  </p>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="character-stat-bar h-full rounded-full"
                    style={{
                      "--character-stat-progress": `${Math.min(total, 100)}%`,
                      "--character-stat-color": color,
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
