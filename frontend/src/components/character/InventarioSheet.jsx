import { Link } from 'react-router-dom'
import storefront from '../../assets/xek/perfil/storefront.svg'
import ProfilePanel from './ProfilePanel.jsx'
import CharacterInventoryView from './CharacterInventoryView.jsx'
import '../../styles/character.css'

export default function InventarioSheet({ board }) {
  return (
    <ProfilePanel section="inventory" action={<Link to="/character/shop" aria-label="Tienda"><img width="29" src={storefront} alt="" /></Link>}>
      <div className="profile-hero">
        <div>
          <p>Objetos equipados</p>
          <strong>{board.market?.inventory?.filter(item => item.equipped).length ?? '—'}</strong>
        </div>
        <div>
          <p>En la mochila</p>
          <strong>{board.market?.inventory?.reduce((sum, item) => sum + (item.quantity ?? 1), 0) ?? '—'}</strong>
        </div>
      </div>
      {board.feedback && <p className="profile-notice" role="status">{board.feedback}</p>}
      <div className="character-view inventory-list">
        {board.marketLoading && <p role="status">Cargando inventario…</p>}
        {board.marketError && <p role="alert">{board.marketError}</p>}
        {board.statsError && <p role="alert">{board.statsError}</p>}
        <CharacterInventoryView
          tab="inventory"
          market={board.market}
          marketLoading={board.marketLoading}
          gold={board.currentStats.gold}
          level={board.currentStats.level}
          filter={board.filter}
          setFilter={board.setFilter}
          onBuy={board.buy}
          onSell={board.sell}
          onToggleEquip={board.toggleEquip}
          onUpgrade={board.upgrade}
          busy={board.pendingAction}
        />
      </div>
    </ProfilePanel>
  )
}
