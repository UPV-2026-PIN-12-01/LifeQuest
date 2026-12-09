import { useMemo, useState } from 'react'
import imgGold from '../../assets/xek/tienda/group69.svg'
import imgGoldSmall from '../../assets/xek/tienda/group70.svg'
import imgGoldArmor from '../../assets/xek/tienda/group71.svg'
import imgStatBlue from '../../assets/xek/tienda/group194.svg'
import imgStatWhite from '../../assets/xek/tienda/group196.svg'
import FigmaItemArt from './FigmaItemArt.jsx'

const FILTERS = [
  { id: 'Todo', width: 49 },
  { id: 'Pociones', width: 89 },
  { id: 'Armas', width: 82 },
  { id: 'Armadura', width: 97 },
]

const FIGMA_CATALOG = [
  'health-potion',
  'stamina-potion',
  'greater-health-potion',
  'bow',
  'sword',
  'armor',
  'helm',
  'boots',
  'amulet',
]

const RARITY_LABEL = {
  Common: 'Común',
  Rare: 'Raro',
  Epic: 'Épico',
  Mythic: 'Mítico',
  Legendary: 'Legendario',
  Celestial: 'Celestial',
}

function family(item) {
  const category = String(item.category || '').toLowerCase()
  const id = String(item.catalogId || '')
  if (category.includes('poc') || category.includes('potion') || id.includes('potion')) return 'potion'
  if (
    ['arma', 'armas', 'weapon', 'weapons'].includes(category) ||
    [
      'sword',
      'espada',
      'bow',
      'arco',
      'wand',
      'vara',
      'axe',
      'hacha',
      'crossbow',
      'ballesta',
      'staff',
      'bastón',
      'baston',
      'báculo',
      'baculo',
    ].includes(category) ||
    /^(sword|bow|axe|wand|crossbow|staff)/.test(id)
  ) {
    return 'weapon'
  }
  return 'armor'
}

function isPotion(item) {
  return family(item) === 'potion'
}

function isWeapon(item) {
  return family(item) === 'weapon'
}

function isArmor(item) {
  return family(item) === 'armor'
}

function buyBlocker(item, gold, level) {
  if (level < item.level) return 'Nivel insuficiente'
  if (gold < item.buyPrice) return 'Oro insuficiente'
  return null
}

function confirmBuy(item, onBuy) {
  if (!window.confirm(`¿Confirmas la compra de ${item.name} por ${item.buyPrice} oro?`)) return
  return onBuy(item)
}

function StatLines({ stats, tone = 'blue' }) {
  const lines = (stats ?? []).filter((line) => !line.startsWith('Recupera')).slice(0, 2)
  const arrow = tone === 'white' ? imgStatWhite : imgStatBlue
  if (!lines.length) return null
  return (
    <div className={`character-figma-shop-stats is-${tone}`}>
      {lines.map((line) => (
        <p key={line}>
          <img alt="" src={arrow} />
          {line}
        </p>
      ))}
    </div>
  )
}

export default function FigmaShopLive({
  market,
  marketLoading,
  gold,
  level,
  onBuy,
  busy,
}) {
  const [filter, setFilter] = useState('Todo')
  const items = useMemo(() => {
    const raw = market?.shopItems ?? []
    return [...raw].sort((a, b) => {
      const aRank = FIGMA_CATALOG.indexOf(a.catalogId)
      const bRank = FIGMA_CATALOG.indexOf(b.catalogId)
      return (aRank === -1 ? 100 : aRank) - (bRank === -1 ? 100 : bRank)
    })
  }, [market])

  const potions = useMemo(() => items.filter(isPotion), [items])
  const weapons = useMemo(() => items.filter(isWeapon), [items])
  const armors = useMemo(() => items.filter(isArmor), [items])

  const showPotions = filter === 'Todo' || filter === 'Pociones'
  const showWeapons = filter === 'Todo' || filter === 'Armas'
  const showArmor = filter === 'Todo' || filter === 'Armadura'

  return (
    <div className="character-figma-shop">
      <div className="character-figma-shop-filters" role="tablist" aria-label="Filtro de tienda">
        {FILTERS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            role="tab"
            aria-selected={filter === chip.id}
            className={`character-figma-shop-chip${filter === chip.id ? ' is-active' : ''}`}
            style={{ width: chip.width }}
            onClick={() => setFilter(chip.id)}
          >
            {chip.id}
          </button>
        ))}
      </div>

      {marketLoading ? <p className="character-figma-empty">Cargando tienda…</p> : null}

      {showPotions ? (
        <section className="character-figma-shop-section">
          <h2>Pociones</h2>
          <div className="character-figma-shop-potions">
            {potions.map((item) => {
              const blocked = buyBlocker(item, gold, level)
              const effect = (item.stats ?? []).find((line) => line.startsWith('Recupera')) || item.stats?.[0] || ''
              return (
                <article key={item.id} className="character-figma-potion">
                  <FigmaItemArt item={item} size="shop-potion" />
                  <div className="character-figma-potion-copy">
                    <p>{item.name}</p>
                    <span>{effect}</span>
                  </div>
                  <div className="character-figma-potion-buy">
                    <p className="character-figma-price">
                      <img alt="" src={imgGoldSmall} />
                      {item.buyPrice}
                    </p>
                    <button type="button" disabled={busy || blocked} title={blocked || undefined} onClick={() => confirmBuy(item, onBuy)}>
                      Comprar
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      {showWeapons ? (
        <section className="character-figma-shop-section">
          <h2>Armas</h2>
          <div className="character-figma-shop-weapons">
            {weapons.map((item) => {
              const blocked = buyBlocker(item, gold, level)
              return (
                <article key={item.id} className="character-figma-weapon">
                  <FigmaItemArt item={item} size="shop-weapon" />
                  <div className="character-figma-weapon-copy">
                    <p className="character-figma-weapon-name">{item.name}</p>
                    <p className="character-figma-weapon-level">Nivel {item.level}</p>
                    <span className="character-figma-rarity">{RARITY_LABEL[item.rarity] ?? item.rarity}</span>
                    <StatLines stats={item.stats} tone="blue" />
                    <p className="character-figma-price is-on-card">
                      <img alt="" src={imgGold} />
                      {item.buyPrice}
                    </p>
                    <button type="button" className="character-figma-buy-pill" disabled={busy || blocked} title={blocked || undefined} onClick={() => confirmBuy(item, onBuy)}>
                      Comprar
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}

      {showArmor ? (
        <section className="character-figma-shop-section">
          <h2>Armaduras</h2>
          <div className="character-figma-shop-armors">
            {armors.map((item) => {
              const blocked = buyBlocker(item, gold, level)
              return (
                <article key={item.id} className="character-figma-armor">
                  <span className="character-figma-rarity is-light">{RARITY_LABEL[item.rarity] ?? item.rarity}</span>
                  <h3>{item.name}</h3>
                  <p className="character-figma-weapon-level">Nivel {item.level}</p>
                  <FigmaItemArt item={item} size="shop-armor" />
                  <StatLines stats={item.stats} tone="white" />
                  <div className="character-figma-armor-buy">
                    <p className="character-figma-price is-light">
                      <img alt="" src={imgGoldArmor} />
                      {item.buyPrice}
                    </p>
                    <button type="button" disabled={busy || blocked} title={blocked || undefined} onClick={() => confirmBuy(item, onBuy)}>
                      Comprar
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ) : null}
    </div>
  )
}
