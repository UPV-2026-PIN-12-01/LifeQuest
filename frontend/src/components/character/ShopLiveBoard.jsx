import FigmaShopLive from './FigmaShopLive.jsx'

export default function ShopLiveBoard({ board }) {
  return (
    <>
      {board.feedback ? <p className="xek-live-feedback">{board.feedback}</p> : null}
      {board.marketError ? <p className="xek-live-error" role="alert">{board.marketError}</p> : null}
      <FigmaShopLive
        market={board.market}
        marketLoading={board.marketLoading}
        gold={board.currentStats.gold}
        level={board.currentStats.level}
        onBuy={board.buy}
        busy={board.pendingAction}
      />
    </>
  )
}
