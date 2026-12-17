import { useState } from "react"
import "../../styles/market.css"
import { RARITY_META } from "../../data"

const CATEGORY_FILTERS = [
  "Todos",
  "Arma",
  "Armadura",
  "Casco",
  "Botas",
  "Accesorio",
  "Poción",
]

function RarityBadge({ rarity }) {
  const meta = RARITY_META[rarity] ?? RARITY_META.Common
  return (
    <span
      className="character-rarity-badge text-xs px-2 py-0.5 rounded-full font-semibold"
      style={{
        "--character-rarity-color": meta.color,
        "--character-rarity-bg": meta.bg,
      }}
    >
      Tier {rarity || "Common"}
    </span>
  )
}

function getItemClassLabel(itemClass) {
  return !itemClass || itemClass.toLowerCase() === "none"
    ? "Todas"
    : itemClass
}

// Why the shop cannot sell this item now; null when it can.
function getBuyBlocker(item, gold, level) {
  if (level < item.level) return "Nivel insuficiente"
  if (gold < item.buyPrice) return "Oro insuficiente"
  return null
}

// Why this item cannot be upgraded now; null when it can.
function getUpgradeBlocker(item, gold, level) {
  if (item.upgradeCost == null) return "Nivel máximo"
  if (item.level >= level) return "Nivel insuficiente"
  if (gold < item.upgradeCost) return "Oro insuficiente"
  return null
}

function getCategory(category) {
  switch (category) {
    case "Espada":
      return "Arma"
    case "Arco":
      return "Arma"
    case "Vara":
      return "Arma"
    case "Hacha":
      return "Arma"
    case "Bastón":
      return "Arma"
    case "Ballesta":
      return "Arma"
    case "Escudo":
      return "Armadura"
    case "Casco":
      return "Casco"
    case "Botas":
      return "Botas"
    case "Anillo":
      return "Accesorio"
    case "Poción":
      return "Poción"
    default:
      return category
  }
}

function ItemCard({
  item,
  mode,
  gold,
  level,
  onBuy,
  onSell,
  onToggleEquip,
  onUpgrade,
  busy,
}) {
  const [confirmSell, setConfirmSell] = useState(false)
  // The server computes the cost (base × 1.5^(level − 1)); null at max level.
  const upgradeCost = item.upgradeCost
  const salePrice = Math.floor(item.buyPrice * 0.7)
  const isPotion = item.category === "Poción"
  const passiveDescription =
    item.passive_description ?? item.passiveDescription
  const rarityMeta = RARITY_META[item.rarity] ?? RARITY_META.Common
  const buyBlocker = mode === "shop" ? getBuyBlocker(item, gold, level) : null
  const upgradeBlocker =
    mode === "inventory" && !isPotion ? getUpgradeBlocker(item, gold, level) : null

  return (
    <div
      className="character-item-card bg-white rounded-2xl border p-4 flex flex-col"
      style={{
        "--character-item-border-color": item.equipped
          ? rarityMeta.border
          : "#e2e8f0",
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="character-item-icon w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
          style={{ "--character-item-rarity-bg": rarityMeta.bg }}
        >
          {item.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold text-sm text-slate-800 leading-tight">
              {item.name}
            </p>
            {item.quantity > 1 && (
              <span className="text-xs font-bold text-indigo-600">
                ×{item.quantity}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <RarityBadge rarity={item.rarity} />
            <span className="text-xs text-slate-400">
              Nv. {item.level} · {item.category} · Clase {getItemClassLabel(item.itemClass)}
            </span>
          </div>
        </div>
      </div>
      <div className="item-stats mt-3 rounded-xl bg-slate-50 p-2.5 min-h-12">
        {(item.stats ?? []).map((stat) => (
          <p key={stat} className="text-xs font-medium text-slate-600">
            ↑ {stat}
          </p>
        ))}
      </div>
      {item.passive || passiveDescription ? (
        <div className="mt-2 rounded-xl bg-indigo-50 p-2.5 text-xs text-indigo-900">
          {item.passive ? (
            <p className="font-semibold">Pasiva: {item.passive}</p>
          ) : null}
          {passiveDescription ? (
            <p className="mt-1 leading-relaxed">{passiveDescription}</p>
          ) : null}
        </div>
      ) : null}

      {mode === "shop" ? (
        <div className="market-price">
          <strong><span aria-hidden="true" className="market-coin" />{item.buyPrice} oro</strong>
          <button
            onClick={() => onBuy(item)}
            disabled={busy || buyBlocker !== null}
            title={
              buyBlocker === "Nivel insuficiente"
                ? `Necesitas nivel ${item.level}`
                : undefined
            }
            className="character-buy-button px-4 py-2 rounded-xl text-xs font-semibold text-black disabled:cursor-not-allowed"
          >
            {buyBlocker ?? "Comprar"}
          </button>
        </div>
      ) : (
        <>
          <div className="flex justify-between text-xs text-slate-400 mt-3">
            <span>Compra: {item.buyPrice} oro</span>
            <span>Venta: {salePrice} oro</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {!isPotion && (
              <>
                <button
                  onClick={() => onToggleEquip(item.id)}
                  disabled={busy}
                  className={`character-equip-button flex-1 px-3 py-2 rounded-xl text-xs font-semibold${item.equipped ? " is-equipped" : ""}`}
                >
                  {item.equipped ? "Desequipar" : "Equipar"}
                </button>
                <button
                  onClick={() => onUpgrade(item.id)}
                  disabled={busy || upgradeBlocker !== null}
                  title={
                    upgradeBlocker === "Nivel insuficiente"
                      ? `Tu personaje necesita nivel ${item.level + 1}`
                      : undefined
                  }
                  className="character-upgrade-button flex-1 px-3 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {upgradeBlocker === "Nivel máximo"
                    ? upgradeBlocker
                    : `${upgradeBlocker ?? "Mejorar"} · ${upgradeCost}`}
                </button>
              </>
            )}
            <button
              onClick={() => setConfirmSell(true)}
              disabled={busy || item.equipped}
              title={
                item.equipped ? "Desequipa el objeto antes de venderlo" : undefined
              }
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-600 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Vender
            </button>
          </div>
          {item.equipped && (
            <p className="text-xs text-slate-400 mt-2">
              Desequipa el objeto antes de venderlo.
            </p>
          )}
          {upgradeBlocker === "Nivel insuficiente" && (
            <p className="text-xs text-amber-600 mt-2">
              Sube tu personaje a nivel {item.level + 1} para mejorar este objeto.
            </p>
          )}
          {!isPotion && item.nextLevelStats && (
            <div className="text-xs text-slate-400 mt-2">
              <p>
                Nivel {item.level} → {item.level + 1}
              </p>
              {item.stats.map((stat, index) => {
                const next = item.nextLevelStats?.[index]
                return (
                  <p key={stat}>
                    {next && next !== stat ? `${stat} → ${next}` : stat}
                  </p>
                )
              })}
              {item.nextLevelStats
                ?.slice(item.stats.length)
                .map((stat) => (
                  <p key={stat}>Nuevo: {stat}</p>
                ))}
            </div>
          )}
        </>
      )}

      {confirmSell && (
        <div
          className="character-sell-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setConfirmSell(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-50 flex items-center justify-center text-3xl mb-4">
              💰
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              ¿Vender {item.name}?
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              {item.quantity > 1
                ? "Se venderá una unidad de este objeto."
                : "El objeto desaparecerá de tu inventario."}{" "}
              Recibirás exactamente el 70% de su valor de compra.
            </p>
            <div className="rounded-2xl bg-amber-50 text-amber-700 font-bold p-3 mt-4 text-center">
              Vender por {salePrice} oro
            </div>
            <div className="flex gap-2 mt-5">
              <button
                onClick={() => setConfirmSell(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onSell(item.id)
                  setConfirmSell(false)
                }}
                disabled={busy}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold"
              >
                Confirmar venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CharacterInventoryView({
  tab,
  market,
  marketLoading,
  gold,
  level,
  filter,
  setFilter,
  onBuy,
  onSell,
  onToggleEquip,
  onUpgrade,
  busy,
}) {
  const items = market?.inventory ?? []
  const equipment = items.filter((item) => item.category !== "Poción")
  const potions = items.filter((item) => item.category === "Poción")
  const [shopFilter, setShopFilter] = useState("Todos")
  const shopItems = (market?.shopItems ?? []).filter(
    (item) => shopFilter === "Todos" || getCategory(item.category) === shopFilter,
  ).sort((left, right) => left.buyPrice - right.buyPrice)
  const filtered = equipment.filter(
    (item) => filter === "Todos" || getCategory(item.category) === filter,
  )

  if (tab === "inventory") {
    return (
      <div className="space-y-6 animate-fade-up">
        <section>
          <div className="flex items-end justify-between mb-3">
            <div>
              <h2 className="font-bold text-lg text-slate-800">
                Equipamiento equipado
              </h2>
              <p className="text-xs text-slate-500">
                Bonificaciones activas de tu personaje
              </p>
            </div>
            <span className="text-xs font-semibold text-indigo-600">
              {equipment.filter((item) => item.equipped).length} activos
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {equipment
              .filter((item) => item.equipped)
              .map((item) => (
                <div
                  key={item.id}
                  className="bg-indigo-950 rounded-2xl p-4 text-white flex items-center gap-3"
                >
                  <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-2xl">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{item.name}</p>
                    <p className="text-xs text-indigo-200">
                      {item.category} · Nv. {item.level} · Clase. {item.itemClass}
                    </p>
                  </div>
                </div>
              ))}
            {market && equipment.every((item) => !item.equipped) && (
              <p className="text-sm text-slate-500 sm:col-span-2 lg:col-span-4">
                Aún no tienes objetos equipados. Compra equipo en la tienda y
                equípalo desde tu inventario.
              </p>
            )}
          </div>
        </section>
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="font-bold text-lg text-slate-800">Inventario</h2>
              <p className="text-xs text-slate-500">
                Equipa, mejora o vende tus objetos
              </p>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {CATEGORY_FILTERS.filter((category) => getCategory(category) !== "Poción").map(
                (category) => (
                  <button
                    key={category}
                    onClick={() => setFilter(category)}
                    className={`character-filter-button px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap${
                      filter === category ? " is-active" : ""
                    }`}
                  >
                    {category}
                  </button>
                ),
              )}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {filtered.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                mode="inventory"
                gold={gold}
                level={level}
                onBuy={onBuy}
                onSell={onSell}
                onToggleEquip={onToggleEquip}
                onUpgrade={onUpgrade}
                busy={busy}
              />
            ))}
            {market && filtered.length === 0 && (
              <p className="text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
                Aún no tienes objetos en esta categoría.
              </p>
            )}
          </div>
        </section>
        <section>
          <div className="mb-3">
            <h2 className="font-bold text-lg text-slate-800">Objetos curativos</h2>
            <p className="text-xs text-slate-500">
              Consumibles disponibles para los combates PvE
            </p>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {potions.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                mode="inventory"
                gold={gold}
                level={level}
                onBuy={onBuy}
                onSell={onSell}
                onToggleEquip={onToggleEquip}
                onUpgrade={onUpgrade}
                busy={busy}
              />
            ))}
            {market && potions.length === 0 && (
              <p className="text-sm text-slate-500 sm:col-span-2 xl:col-span-3">
                Todavía no has comprado pociones.
              </p>
            )}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="market animate-fade-up">
      <header className="market-banner">
        <div>
          <p>LifeQuest</p>
          <h2>Mercado</h2>
          <div className="market-wallet">
            <span className="market-coin" aria-hidden="true" />
            <strong>{gold}</strong> oro
          </div>
        </div>
        <svg viewBox="0 0 150 116" width="144" aria-hidden="true">
          <ellipse cx="76" cy="99" rx="57" ry="7" fill="#141054" opacity=".55" />
          <g fill="#fff5a8">
            <path d="M22 16l3 10 8 3-8 3-3 10-3-10-8-3 8-3zM124 8l2 7 6 2-6 2-2 7-2-7-6-2 6-2zM135 50l3 9 7 2-7 2-3 9-3-9-7-2 7-2z"/>
            <circle cx="45" cy="10" r="2"/><circle cx="11" cy="69" r="2"/>
          </g>
          <g transform="rotate(-8 76 60)" stroke="#251653" strokeWidth="3" strokeLinejoin="round">
            <path fill="#f69736" d="M33 53V39Q33 20 52 20H99Q118 20 118 39V53Z"/>
            <path fill="#b14b49" d="M36 55H115V90Q115 96 109 96H42Q36 96 36 90Z"/>
            <path fill="#ffce50" d="M43 53V38Q43 26 52 20H63Q54 26 54 38V53ZM96 53V38Q96 26 87 20H98Q107 26 107 38V53ZM42 59H53V95H42ZM97 59H108V95H97Z"/>
            <rect x="30" y="47" width="91" height="14" rx="4" fill="#ffda59"/>
            <path d="M35 51H116M65 26H84" stroke="#fff4af" strokeLinecap="round"/>
            <path fill="#ffb937" d="M61 46H90V68L76 78 61 68Z"/>
            <path fill="#6ffaff" d="M76 49L86 59 76 70 66 59Z"/>
          </g>
          <g fill="#ffcd38" stroke="#aa531e" strokeWidth="2">
            <ellipse cx="116" cy="95" rx="15" ry="5"/>
            <ellipse cx="116" cy="90" rx="15" ry="5"/>
            <ellipse cx="116" cy="85" rx="15" ry="5"/>
            <circle cx="98" cy="90" r="12"/>
          </g>
          <path fill="#fff6a6" d="M98 82l5 8-5 8-5-8z"/>
        </svg>
      </header>
      <div className="market-filters" role="group" aria-label="Categorías">
        {CATEGORY_FILTERS.map((category) => (
          <button
            key={category}
            aria-pressed={shopFilter === category}
            onClick={() => setShopFilter(category)}
          >
            {category}
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {shopItems.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            mode="shop"
            gold={gold}
            level={level}
            onBuy={onBuy}
            onSell={onSell}
            onToggleEquip={onToggleEquip}
            onUpgrade={onUpgrade}
            busy={busy}
          />
        ))}
        {market && !marketLoading && !shopItems.length && (
          <p className="market-status">No hay objetos en esta categoría.</p>
        )}
        {marketLoading && (
          <p className="market-status">
            Cargando mercado...
          </p>
        )}
      </div>
    </div>
  )
}
