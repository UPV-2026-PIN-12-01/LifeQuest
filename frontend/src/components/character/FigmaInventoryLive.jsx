import { useState } from 'react'
import imgStatArrow from '../../assets/xek/inventario/group194.svg'
import imgUpgrade from '../../assets/xek/inventario/upgrade.svg'
import FigmaItemArt from './FigmaItemArt.jsx'

const FILTERS = [
  { id: 'Todo', width: 56 },
  { id: 'Pociones', width: 89 },
  { id: 'Armas', width: 82 },
  { id: 'Armadura', width: 97 },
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

function matchesFilter(item, filter) {
  if (filter === 'Todo') return true
  if (filter === 'Pociones') return family(item) === 'potion'
  if (filter === 'Armas') return family(item) === 'weapon'
  return family(item) === 'armor'
}

function StatLines({ stats }) {
  const lines = (stats ?? []).slice(0, 2)
  if (!lines.length) return null
  return (
    <div className="character-figma-stats">
      {lines.map((line) => (
        <p key={line}>
          <img alt="" src={imgStatArrow} />
          {line}
        </p>
      ))}
    </div>
  )
}

export default function FigmaInventoryLive({
  market,
  marketLoading,
  gold,
  level,
  onSell,
  onToggleEquip,
  onUpgrade,
  busy,
}) {
  const [filter, setFilter] = useState('Todo')
  const [editing, setEditing] = useState(false)
  const [confirmSell, setConfirmSell] = useState(null)

  const items = market?.inventory ?? []
  const equipped = items.filter((item) => item.equipped).slice(0, 3)
  const equippedSlots = [0, 1, 2].map((index) => equipped[index] ?? null)
  const bag = items.filter((item) => matchesFilter(item, filter))

  function handleCardClick(item) {
    if (!editing || !item) return
    if (isPotion(item)) return
    onToggleEquip(item.id)
  }

  function handleUpgradeClick() {
    const target = items.find((item) => item.equipped && item.upgradeCost != null && gold >= item.upgradeCost && level > item.level)
      ?? items.find((item) => item.upgradeCost != null)
    if (target) onUpgrade(target.id)
  }

  return (
    <div className="character-figma-inventory">
      <div className="character-figma-equipped-head">
        <p>Equipado</p>
        <button type="button" onClick={() => setEditing((value) => !value)}>
          {editing ? 'listo' : 'editar'}
        </button>
      </div>
      <div className="character-figma-equipped">
        {equippedSlots.map((item, index) => (
          <button
            key={item?.id ?? `empty-${index}`}
            type="button"
            className={`character-figma-slot is-equipped${item ? '' : ' is-empty'}`}
            onClick={() => handleCardClick(item)}
            disabled={busy || !item}
            aria-label={item ? item.name : 'Hueco de equipo'}
          >
            {item ? <FigmaItemArt item={item} size="equipped" /> : null}
          </button>
        ))}
      </div>

      <div className="character-figma-bag-head">
        <p>Inventario</p>
        <button type="button" className="character-figma-upgrade" onClick={handleUpgradeClick} disabled={busy} aria-label="Mejorar">
          <img alt="" src={imgUpgrade} />
        </button>
      </div>
      <div className="character-figma-filters" role="tablist" aria-label="Filtro de inventario">
        {FILTERS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            role="tab"
            aria-selected={filter === chip.id}
            className={`character-figma-chip${filter === chip.id ? ' is-active' : ''}`}
            style={{ width: chip.width }}
            onClick={() => setFilter(chip.id)}
          >
            {chip.id === 'Todo' ? 'Todo' : chip.id}
          </button>
        ))}
      </div>

      {marketLoading ? <p className="character-figma-empty">Cargando inventario…</p> : null}
      <div className="character-figma-bag">
        {bag.length === 0 && !marketLoading
          ? [0, 1, 2, 3].map((index) => (
              <div key={`empty-bag-${index}`} className="character-figma-slot is-bag is-empty" />
            ))
          : null}
        {bag.map((item) => {
          const rarity = RARITY_LABEL[item.rarity] ?? item.rarity
          const metadata = [
            item.level != null ? `Nivel ${item.level}` : null,
            rarity,
            item.quantity > 1 ? `x${item.quantity}` : null,
          ].filter(Boolean)

          return (
            <article
              key={item.id}
              className={`character-figma-slot is-bag${!isPotion(item) || editing ? ' has-actions' : ''}`}
            >
              <button
                type="button"
                className="character-figma-slot-hit"
                onClick={() => handleCardClick(item)}
                disabled={busy}
                aria-label={[item.name, ...metadata].join(', ')}
              >
                <div className="character-figma-item-info" aria-hidden="true">
                  <p>{item.name}</p>
                  <div className="character-figma-item-meta">
                    {metadata.map((value) => <span key={value}>{value}</span>)}
                  </div>
                </div>
                <FigmaItemArt item={item} size="inventory" />
                <StatLines stats={item.stats} />
              </button>
              {!isPotion(item) || editing ? (
                <div className="character-figma-slot-actions">
                  {!isPotion(item) ? (
                    <button
                      type="button"
                      aria-pressed={item.equipped}
                      disabled={busy}
                      onClick={() => onToggleEquip(item.id)}
                    >
                      {item.equipped ? 'Quitar' : 'Equipar'}
                    </button>
                  ) : null}
                  {editing ? (
                    <button type="button" disabled={busy || item.equipped} onClick={() => setConfirmSell(item)}>
                      Vender
                    </button>
                  ) : null}
                </div>
              ) : null}
            </article>
          )
        })}
      </div>

      {confirmSell ? (
        <div className="character-figma-modal" role="dialog" aria-label={`Vender ${confirmSell.name}`}>
          <p>¿Vender {confirmSell.name} por {Math.floor(confirmSell.buyPrice * 0.7)} oro?</p>
          <button
            type="button"
            onClick={() => {
              onSell(confirmSell.id)
              setConfirmSell(null)
            }}
            disabled={busy}
          >
            Confirmar
          </button>
          <button type="button" onClick={() => setConfirmSell(null)}>Cancelar</button>
        </div>
      ) : null}
    </div>
  )
}
