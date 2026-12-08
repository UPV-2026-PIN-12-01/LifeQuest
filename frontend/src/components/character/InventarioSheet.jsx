import CharacterPeekRow from './CharacterPeekRow.jsx'
import FigmaInventoryLive from './FigmaInventoryLive.jsx'
import { useMarketBoard } from '../../hooks/useMarketBoard.js'
import imgPraderaInventario from '../../assets/xek/inventario/pradera-inventario.svg'
import '../../styles/xek-inventario.css'

export default function InventarioSheet({ onDashboard, onLogros, onClose }) {
  const board = useMarketBoard()
  return (
    <div className="xek-perfil-inventory">
      <div className="absolute contents left-0 top-[123.5px]" data-name="Inventario">
        <div className="absolute h-[1418px] left-0 top-[123.5px] w-[402px]" data-name="Pradera inventario">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPraderaInventario} />
        </div>
        <p className="absolute left-[249px] top-[196px] font-['Instrument_Sans:SemiBold'] font-semibold text-[24px] text-white whitespace-nowrap" style={{ fontVariationSettings: '"wdth" 100' }}>
          Inventario
        </p>
      </div>
      <button type="button" className="xek-perfil-inventory-collapse" aria-label="Cerrar inventario" onClick={onClose} />
      <CharacterPeekRow variant="art" onDashboard={onDashboard} onLogros={onLogros} />
      {board.feedback ? <p className="xek-live-feedback">{board.feedback}</p> : null}
      {board.marketError ? <p className="xek-live-error" role="alert">{board.marketError}</p> : null}
      <FigmaInventoryLive
        market={board.market}
        marketLoading={board.marketLoading}
        gold={board.currentStats.gold}
        level={board.currentStats.level}
        onSell={board.sell}
        onToggleEquip={board.toggleEquip}
        onUpgrade={board.upgrade}
        busy={board.pendingAction}
      />
    </div>
  )
}
