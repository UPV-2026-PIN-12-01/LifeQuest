import ShopLiveBoard from './ShopLiveBoard.jsx'
import { useMarketBoard } from '../../hooks/useMarketBoard.js'
import '../../styles/xek-tienda.css'

export default function ShopSheet({ variant = 'character' }) {
  const board = useMarketBoard()
  return (
    <div className={`xek-shop-sheet xek-shop-art${variant === 'battle' ? ' is-battle' : ''}`}>
      <div className="xek-shop-sheet-card" aria-hidden="true" />
      <ShopLiveBoard board={board} />
    </div>
  )
}
