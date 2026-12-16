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
  displayName,
  playerClass,
  passive,
  passiveDescription,
  variant = "default",
}) {
  if (variant === "arena") {
    return (
      <ArenaCharacterOverview
        stats={stats}
        objectStats={objectStats}
        displayName={displayName}
        playerClass={playerClass}
        passive={passive}
        passiveDescription={passiveDescription}
      />
    )
  }

  const xp = Number(stats.xp ?? 0)
  const xpToNext = Math.max(1, Number(stats.xpToNext ?? 1))
  const xpPct = Math.min(100, Math.round((xp / xpToNext) * 100))


  return (
    <div className="space-y-4 animate-fade-up">
      <section className="bg-white rounded-3xl border border-slate-100 p-5 flex flex-col items-center">
        <h2 className="text-xl font-bold text-slate-800">{displayName}</h2>
        <p className="text-sm text-slate-500 mb-4">
          {playerClass.name} · Nivel {stats.level}
        </p>
        {playerClass.description ? (
          <p className="w-full mb-4 text-center text-sm leading-relaxed text-slate-600">
            {playerClass.description}
          </p>
        ) : null}
        {playerClass.stats ? (
          <p className="w-full mb-4 text-center text-xs font-medium text-indigo-600">
            Enfoque: {playerClass.stats}
          </p>
        ) : null}
        <div className="w-full">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>XP actual</span>
            <span>{xp} / {xpToNext}</span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="character-xp-bar h-full rounded-full xp-bar-fill"
              style={{ "--character-xp-progress": `${xpPct}%` }}
            />
          </div>
        </div>

        <div className="w-full mt-4 space-y-3">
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
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600">
              Pasiva de clase
            </span>
            {passive ? (
              <p className="font-bold text-sm text-indigo-900 mt-1.5">{passive}</p>
            ) : null}
            {passiveDescription ? (
              <p className="text-xs text-slate-600 leading-relaxed mt-1">
                {passiveDescription}
              </p>
            ) : null}
            {!passive && !passiveDescription ? (
              <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
                Esta clase no tiene una pasiva configurada.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        aria-label="Estadísticas del personaje"
      >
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
                    {total}
                    {bonus !== 0
                      ? ` (${baseValue}${bonus > 0 ? "+" : ""}${bonus})`
                      : ""}
                  </p>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="character-stat-bar h-full rounded-full"
                    style={{
                      "--character-stat-progress": `${Math.min(Math.max(total, 0), 100)}%`,
                      "--character-stat-color": color,
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}

function ArenaCharacterOverview({
  stats,
  objectStats,
  displayName,
  playerClass,
  passive,
  passiveDescription,
}) {
  const xp = Number(stats.xp ?? 0)
  const xpToNext = Math.max(1, Number(stats.xpToNext ?? 1))
  const xpPct = Math.min(100, Math.round((xp / xpToNext) * 100))
  const statMax = Math.max(
    1,
    ...STAT_META.map(({ key }) => Number(stats[key] ?? 0) + Number(objectStats[key] ?? 0)),
  )

  return (
    <div className="character-overview--arena animate-fade-up">
      <section className="character-overview-hero">
        <h2>{displayName}</h2>
        <p className="character-overview-class">
          {playerClass.name} · Nivel {stats.level}
        </p>
        {playerClass.description ? (
          <p className="character-overview-class-description">{playerClass.description}</p>
        ) : null}
        {playerClass.stats ? (
          <p className="character-overview-focus">Enfoque: {playerClass.stats}</p>
        ) : null}

        <div className="character-overview-xp">
          <div className="xek-arena-xp-label">
            <span>XP actual</span>
            <span>{xp} / {xpToNext}</span>
          </div>
          <div className="xek-arena-xp-track">
            <span style={{ width: `${xpPct}%` }} />
          </div>
        </div>

        <div className="character-overview-resources">
          <div>
            <span>Oro</span>
            <strong>{stats.gold}</strong>
          </div>
          <div>
            <span>Nivel</span>
            <strong>{stats.level}</strong>
          </div>
        </div>

        <section className="character-overview-passive" aria-label="Pasiva de clase">
          <span className="character-overview-passive-label">Pasiva de clase</span>
          {passive ? <strong>{passive}</strong> : null}
          <p>
            {passiveDescription ||
              (passive
                ? "No hay una descripción disponible."
                : "Esta clase no tiene una pasiva configurada.")}
          </p>
        </section>
      </section>

      <section
        className="xek-arena-stats character-overview-stats"
        aria-label="Estadísticas del personaje"
      >
        {STAT_META.map(({ key, label }) => {
          const baseValue = Number(stats[key] ?? 0)
          const bonus = Number(objectStats[key] ?? 0)
          const total = baseValue + bonus
          const value = bonus !== 0
            ? `${total} (${baseValue}${bonus > 0 ? "+" : ""}${bonus})`
            : String(total)
          const percent = Math.max(
            4,
            Math.min(100, Math.round((total / statMax) * 100)),
          )

          return (
            <div key={key} className={`xek-arena-stat${key === "hp" ? " is-wide" : ""}`}>
              <div className="xek-arena-stat-label">
                <span>{label}</span>
                <span>{value}</span>
              </div>
              <div className="xek-arena-stat-track">
                <span style={{ width: `${percent}%` }} />
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}
