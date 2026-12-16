import { useCallback, useEffect } from 'react'
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import CharacterOverviewView from '../components/character/CharacterOverviewView.jsx'
import InventarioSheet from '../components/character/InventarioSheet.jsx'
import ShopSheet from '../components/character/ShopSheet.jsx'
import LogrosSheet from '../components/xek/LogrosSheet.jsx'
import DashboardPage from './DashboardPage.jsx'
import { useMarketBoard } from '../hooks/useMarketBoard.js'
import { useShopOverlay } from '../hooks/useShopOverlay.js'
import ClassBodyArt from '../components/character/ClassBodyArt.jsx'
import XekHeather from '../components/xek/XekHeather.jsx'
import { heather } from '../utils/heather.js'
import { classById } from '../utils/playerClasses.js'
import { prefetchSocial } from '../services/rankings.js'
import '../styles/xek-live.css'
import '../styles/character.css'
import imgInventoryCurve from '../assets/xek/perfil/union.svg'
import imgDashboardCurve from '../assets/xek/perfil/union1.svg'
import imgAchievementsCurve from '../assets/xek/perfil/pradera-logros.svg'
import imgCurveArrow from '../assets/xek/perfil/flecha.svg'
import imgStorefront from '../assets/xek/perfil/storefront.svg'
import imgUsers from '../assets/xek/perfil/users.svg'
import '../styles/xek-perfil.css'

function sheetFromParams(params) {
  const value = params.get('sheet') || (params.get('logros') === '1' ? 'logros' : '')
  return value === 'overview' || value === 'inventory' || value === 'dashboard' || value === 'logros'
    ? value
    : 'base'
}

function getOverviewClass(stats, player) {
  const classId = String(stats?.playerClass ?? player?.playerClass ?? 'knight').toLowerCase()
  const displayId = {
    knight: 'Guerrero',
    archer: 'Arquero',
    magician: 'Mago',
  }[classId] ?? classId
  const playerClass = classById(displayId)

  return {
    name: stats?.playerClassLabel || playerClass.name,
    image: playerClass.portrait,
    description: playerClass.description,
    stats: playerClass.stats,
  }
}

export default function PerfilPage() {
  const { player, refreshPlayer } = useOutletContext()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const marketBoard = useMarketBoard({ onMarketChange: refreshPlayer })
  const { shopOpen, toggleShop, closeShop } = useShopOverlay('/character')
  const sheet = shopOpen ? 'base' : sheetFromParams(params)
  const h = heather(player)

  // Amigos and Ranking open from here: load them now so they show up without waiting.
  useEffect(() => {
    prefetchSocial()
  }, [])
  const overviewClass = getOverviewClass(marketBoard.loadedStats, player)

  const openSheet = useCallback((name) => {
    navigate(name === 'base' ? '/character' : `/character?sheet=${name}`)
  }, [navigate])

  useEffect(() => {
    if (sheet === 'base') return undefined
    function onKey(event) {
      if (event.key === 'Escape') openSheet('base')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheet, openSheet])

  return (
    <div className={`xek-perfil${shopOpen ? ' is-shop' : ` is-${sheet}`}`}>
      <div className="xek-perfil-scale">
        <div className="xek-perfil-art" data-node-id="415:1737" data-name="Perfil - base">
      <ClassBodyArt playerClass={player.playerClass} />
      <div className="absolute contents left-[16px] top-[235px]" data-node-id="428:3837" data-name="Tienda y amigos">
        <button type="button" className={`xek-storefront absolute z-[9] content-stretch flex h-[46px] items-center justify-center left-[333px] pl-[10px] pr-[9px] py-[7px] rounded-[13px] top-[235px] w-[51px]${shopOpen ? ' bg-[#4b6dfe]' : ' bg-[#bad3ff]'}`} data-node-id="613:4451" aria-label="Tienda" aria-pressed={shopOpen} onClick={toggleShop}>
          <div className="relative shrink-0 size-[32px]" data-node-id="613:4452" data-name="Storefront">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgStorefront} />
          </div>
        </button>
        <Link to="/friends" className="xek-friends-hit absolute z-[9] bg-[#bad3ff] content-stretch flex h-[46px] items-start left-[16px] pl-[10px] pr-[9px] py-[7px] rounded-[13px] top-[235px] w-[51px]" data-node-id="415:1754" data-name="amigos" aria-label="Amigos">
          <div className="relative shrink-0 size-[32px]" data-node-id="415:1755" data-name="Users">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUsers} />
          </div>
        </Link>
      </div>
      <XekHeather
        player={player}
        profileTo="/character?sheet=overview"
        profileLabel="Estadísticas del personaje"
      />
      {shopOpen ? (
        <button type="button" className="xek-shop-dismiss" aria-label="Cerrar" onClick={closeShop} />
      ) : null}
      {sheet === 'base' || shopOpen ? null : (
        <button type="button" className="xek-perfil-dismiss" aria-label="Cerrar" onClick={() => openSheet('base')} />
      )}
      {sheet === 'base' || sheet === 'overview' ? (
        <div className="xek-perfil-content">
          <section className="xek-perfil-overview" aria-label="Estadísticas del personaje">
            {sheet === 'overview' ? (
              <div className="xek-perfil-overview-heading">
                <h1>Mi personaje</h1>
                <button type="button" onClick={() => openSheet('base')} aria-label="Cerrar estadísticas">
                  Cerrar
                </button>
              </div>
            ) : null}
            {marketBoard.statsLoading ? (
              <p className="xek-perfil-overview-status">Cargando estadísticas…</p>
            ) : null}
            {marketBoard.statsError ? (
              <p className="xek-perfil-overview-error" role="alert">{marketBoard.statsError}</p>
            ) : null}
            {marketBoard.marketError ? (
              <p className="xek-perfil-overview-error" role="alert">{marketBoard.marketError}</p>
            ) : null}
            {marketBoard.loadedStats && !marketBoard.statsLoading && !marketBoard.statsError ? (
              <div className="character-view xek-perfil-overview-content">
                <CharacterOverviewView
                  stats={marketBoard.currentStats}
                  objectStats={marketBoard.market?.objectStats ?? {}}
                  displayName={marketBoard.loadedStats.playerName || h.name}
                  playerClass={overviewClass}
                  passive={marketBoard.loadedStats.passive}
                  passiveDescription={marketBoard.loadedStats.passiveDescription}
                  variant="arena"
                />
              </div>
            ) : null}
          </section>
          {sheet === 'base' ? (
            <nav className="xek-perfil-sections" aria-label="Secciones del perfil">
              <div className="xek-perfil-sections-art" aria-hidden="true">
                <img className="is-inventory" src={imgInventoryCurve} alt="" />
                <img className="is-dashboard" src={imgDashboardCurve} alt="" />
                <img className="is-achievements" src={imgAchievementsCurve} alt="" />
              </div>
              <button type="button" className="is-inventory" onClick={() => openSheet('inventory')}>
                <span>Inventario</span>
                <img src={imgCurveArrow} alt="" />
              </button>
              <button type="button" className="is-dashboard" onClick={() => openSheet('dashboard')}>
                <span>Dashboard</span>
              </button>
              <button type="button" className="is-achievements" onClick={() => openSheet('logros')}>
                <span>Logros</span>
              </button>
            </nav>
          ) : null}
        </div>
      ) : null}
      {shopOpen ? <ShopSheet board={marketBoard} variant="character" /> : null}
      {sheet === 'inventory' ? (
        <InventarioSheet
          board={marketBoard}
          onDashboard={() => openSheet('dashboard')}
          onLogros={() => openSheet('logros')}
          onClose={() => openSheet('base')}
        />
      ) : null}
      {sheet === 'dashboard' ? (
        <div className="xek-perfil-dashboard">
          <DashboardPage onLogros={() => openSheet('logros')} />
        </div>
      ) : null}
      {sheet === 'logros' ? (
        <div className="xek-perfil-logros-sheet">
          <div className="xek-perfil-logros-hill" aria-hidden="true" />
          <p className="xek-perfil-logros-title">Logros</p>
          <LogrosSheet startOpen />
        </div>
      ) : null}
        </div>
      </div>
    </div>
  )
}
