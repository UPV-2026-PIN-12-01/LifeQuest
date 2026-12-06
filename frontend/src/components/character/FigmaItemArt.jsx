import imgPotionBody from '../../assets/xek/inventario/group1.svg'
import imgPotionLiquid from '../../assets/xek/inventario/group2.svg'
import imgPotionSmallBody from '../../assets/xek/inventario/group3.svg'
import imgPotionSmallLiquid from '../../assets/xek/inventario/group4.svg'
import imgBow from '../../assets/xek/inventario/arco.svg'
import imgMachete from '../../assets/xek/inventario/machete.svg'
import imgSword from '../../assets/xek/inventario/espada.svg'
import imgArmor from '../../assets/xek/inventario/armadura.svg'
import imgArmorSmall from '../../assets/xek/inventario/armadura1.svg'
import imgShopAxe from '../../assets/xek/tienda/image35.svg'
import imgShopSword from '../../assets/xek/tienda/image33.svg'
import imgShopArmor from '../../assets/xek/tienda/image42.svg'
import imgShopPotionBody from '../../assets/xek/tienda/group1.svg'
import imgShopPotionLiquid from '../../assets/xek/tienda/group2.svg'
import imgShopStaminaCap from '../../assets/xek/tienda/group3.svg'
import imgShopStaminaBody from '../../assets/xek/tienda/polygon1.svg'
import imgShopStaminaFill from '../../assets/xek/tienda/polygon2.svg'

const KIND = {
  'health-potion': 'potion',
  'greater-health-potion': 'potion',
  'stamina-potion': 'stamina',
  sword: 'sword',
  bow: 'bow',
  armor: 'armor',
  helm: 'helm',
  boots: 'boots',
  amulet: 'amulet',
}

function kindFor(item) {
  const id = String(item?.catalogId || '')
  if (KIND[id]) return KIND[id]
  if (id.includes('potion') || String(item?.category || '').includes('Poc')) return 'potion'
  if (id.startsWith('bow') || item?.category === 'bow') return 'bow'
  if (id.startsWith('sword') || id.startsWith('axe') || item?.category === 'sword' || item?.category === 'Arma') return 'sword'
  if (item?.category === 'Armadura' || item?.category === 'body_armor' || item?.category === 'helmet' || item?.category === 'Casco' || item?.category === 'Botas') return 'armor'
  return 'sword'
}

export default function FigmaItemArt({ item, size = 'inventory' }) {
  const kind = kindFor(item)
  const className = `character-figma-art is-${size} is-${kind}`

  if (kind === 'potion') {
    const body = size === 'shop-potion' ? imgShopPotionBody : size === 'equipped' ? imgPotionSmallBody : imgPotionBody
    const liquid = size === 'shop-potion' ? imgShopPotionLiquid : size === 'equipped' ? imgPotionSmallLiquid : imgPotionLiquid
    return (
      <span className={className} aria-hidden="true">
        <img className="character-figma-art-body" alt="" src={body} />
        <img className="character-figma-art-liquid" alt="" src={liquid} />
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
    const src = size.startsWith('shop') ? imgShopAxe : imgBow
    return (
      <span className={className} aria-hidden="true">
        <img alt="" src={src} />
      </span>
    )
  }

  if (kind === 'sword') {
    const src = size.startsWith('shop') ? imgShopSword : size === 'equipped' ? imgSword : imgMachete
    return (
      <span className={className} aria-hidden="true">
        <img alt="" src={src} />
      </span>
    )
  }

  if (kind === 'armor' || kind === 'helm' || kind === 'boots') {
    const src = size.startsWith('shop') ? imgShopArmor : size === 'equipped' ? imgArmorSmall : imgArmor
    return (
      <span className={className} aria-hidden="true">
        <img alt="" src={src} />
      </span>
    )
  }

  return (
    <span className={`${className} is-fallback`} aria-hidden="true">
      {item?.icon || '•'}
    </span>
  )
}
