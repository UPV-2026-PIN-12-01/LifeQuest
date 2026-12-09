import CharacterInventoryView from './CharacterInventoryView.jsx'
import '../../styles/xek-tienda.css'
import '../../styles/character.css'

export default function ShopSheet({ board, variant = 'character' }) {
  return (
    <div className={`xek-shop-sheet xek-shop-art${variant === 'battle' ? ' is-battle' : ''}`}>
      <div className="xek-shop-sheet-card" aria-hidden="true" />
      {board.feedback ? <p className="xek-live-feedback">{board.feedback}</p> : null}
      <div className="xek-perfil-market-content character-view">
        {board.marketError ? <p className="xek-live-error" role="alert">{board.marketError}</p> : null}
        {board.statsError ? <p className="xek-live-error" role="alert">{board.statsError}</p> : null}
        <CharacterInventoryView
          tab="shop"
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
    </div>
  )
}
