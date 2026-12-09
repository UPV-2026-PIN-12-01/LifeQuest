import imgPotionBody from '../../assets/xek/inventario/group1.svg'
import imgPotionLiquid from '../../assets/xek/inventario/group2.svg'
import imgBow from '../../assets/xek/inventario/arco.svg'
import imgSword from '../../assets/xek/inventario/espada.svg'
import imgArmor from '../../assets/xek/inventario/armadura.svg'
import imgAxe from '../../assets/xek/tienda/image35.svg'
import imgShopStaminaCap from '../../assets/xek/tienda/group3.svg'
import imgShopStaminaBody from '../../assets/xek/tienda/polygon1.svg'
import imgShopStaminaFill from '../../assets/xek/tienda/polygon2.svg'

const KIND = {
  'health-potion': 'potion',
  'greater-health-potion': 'potion',
  'stamina-potion': 'stamina',
  axe: 'axe',
  sword: 'sword',
  bow: 'bow',
  armor: 'armor',
  helm: 'helm',
  boots: 'boots',
  amulet: 'amulet',
}

function kindFor(item) {
  const id = String(item?.catalogId || '').toLowerCase()
  const category = String(item?.category || '').trim().toLowerCase()
  if (KIND[id]) return KIND[id]
  if (id.includes('potion') || category.includes('poc')) return 'potion'
  if (id.startsWith('axe') || ['axe', 'hacha'].includes(category)) return 'axe'
  if (
    id.startsWith('bow') ||
    ['bow', 'arco', 'crossbow', 'ballesta'].includes(category)
  ) {
    return 'bow'
  }
  if (
    id.startsWith('sword') ||
    ['sword', 'espada', 'arma', 'armas'].includes(category)
  ) {
    return 'sword'
  }
  if (
    ['armor', 'armadura', 'body_armor', 'helmet', 'helm', 'casco', 'boots', 'botas'].includes(category)
  ) {
    return 'armor'
  }
  return item?.icon ? 'fallback' : 'sword'
}

export default function FigmaItemArt({ item, size = 'inventory' }) {
  const kind = kindFor(item)
  const className = `character-figma-art is-${size} is-${kind}`

  if (kind === 'potion') {
    return (
      <span className={className} aria-hidden="true">
        <img className="character-figma-art-body" alt="" src={imgPotionBody} />
        <img className="character-figma-art-liquid" alt="" src={imgPotionLiquid} />
      </span>
    )
  }

  if (kind === 'stamina') {
    return (
      <span className={className} aria-hidden="true">
        <img className="character-figma-art-stamina-cap" alt="" src={imgShopStaminaCap} />
        <img className="character-figma-art-stamina-body" alt="" src={imgShopStaminaBody} />
        <img className="character-figma-art-stamina-fill" alt="" src={imgShopStaminaFill} />
      </span>
    )
  }

  if (kind === 'bow') {
    return (
      <span className={className} aria-hidden="true">
        <img alt="" src={imgBow} />
      </span>
    )
  }

  if (kind === 'axe') {
    return (
      <span className={className} aria-hidden="true">
        <img alt="" src={imgAxe} />
      </span>
    )
  }

  if (kind === 'sword') {
    return (
      <span className={className} aria-hidden="true">
        <img alt="" src={imgSword} />
      </span>
    )
  }

  if (kind === 'armor' || kind === 'helm' || kind === 'boots') {
    return (
      <span className={className} aria-hidden="true">
        <img alt="" src={imgArmor} />
      </span>
    )
  }

  return (
    <span className={`${className} is-fallback`} aria-hidden="true">
      {item?.icon || '•'}
    </span>
  )
}
