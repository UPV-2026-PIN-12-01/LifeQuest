import { useEffect } from 'react'
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import InventarioSheet from '../components/character/InventarioSheet.jsx'
import ShopSheet from '../components/character/ShopSheet.jsx'
import LogrosSheet from '../components/xek/LogrosSheet.jsx'
import DashboardPage from './DashboardPage.jsx'
import { useShopOverlay } from '../hooks/useShopOverlay.js'
import { heather } from '../utils/heather.js'
import '../styles/xek-live.css'
import imgUnion from '../assets/xek/perfil/union.svg'
import imgFlecha from '../assets/xek/perfil/flecha.svg'
import imgUnion1 from '../assets/xek/perfil/union1.svg'
import imgPraderaLogros from '../assets/xek/perfil/pradera-logros.svg'
import imgArqueraIlustracion from '../assets/xek/perfil/arquera-ilustracion.svg'
import imgStorefront from '../assets/xek/perfil/storefront.svg'
import imgUsers from '../assets/xek/perfil/users.svg'
import imgImage39Vectorized from '../assets/xek/perfil/image39.svg'
import imgFireSimple from '../assets/xek/perfil/fire-simple.svg'
import imgGroup68 from '../assets/xek/perfil/group68.svg'
import imgEllipse33 from '../assets/xek/perfil/ellipse33.svg'
import imgVector from '../assets/xek/perfil/vector.svg'
import '../styles/xek-perfil.css'

function sheetFromParams(params) {
  const value = params.get('sheet') || (params.get('logros') === '1' ? 'logros' : '')
  return value === 'inventory' || value === 'dashboard' || value === 'logros' ? value : 'base'
}

export default function PerfilPage() {
  const { player } = useOutletContext()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { shopOpen, toggleShop, closeShop } = useShopOverlay('/character')
  const sheet = shopOpen ? 'base' : sheetFromParams(params)
  const h = heather(player)
  const xpGap = Math.max(0, 100 - h.xpPercent)

  function openSheet(name) {
    navigate(name === 'base' ? '/character' : `/character?sheet=${name}`)
  }

  useEffect(() => {
    if (sheet === 'base') return undefined
    function onKey(event) {
      if (event.key === 'Escape') openSheet('base')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheet])

  return (
    <div className={`xek-perfil${shopOpen ? ' is-shop' : ` is-${sheet}`}`}>
      <div className="xek-perfil-scale">
        <div className="xek-perfil-art" data-node-id="415:1737" data-name="Perfil - base">
<div className="absolute contents left-[-65px] top-[605px]" data-node-id="428:3842" data-name="Deslizables">
        <button type="button" className="xek-sheet-hit left-0 top-[605px] h-[140px] w-[402px]" aria-label="Inventario" onClick={() => openSheet('inventory')} />
        <div className="absolute contents left-[-0.5px] top-[605px]" data-node-id="428:3840" data-name="Inventario">
          <div className="absolute h-[483px] left-[-0.5px] top-[605px] w-[403px]" data-node-id="415:1739" data-name="Union">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUnion} />
          </div>
          <div className="absolute contents left-[247px] top-[639.5px]" data-node-id="428:3838" data-name="Inventario">
            <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[247px] text-[24px] text-white top-[676.5px] whitespace-nowrap" data-node-id="415:1748" style={{ fontVariationSettings: '"wdth" 100' }}>
              Inventario
            </p>
            <div className="absolute inset-[55.75%_6.53%_41.41%_85.39%]" data-node-id="415:1751" data-name="flecha">
              <div className="absolute inset-[-7.69%_-3.94%]">
                <img alt="" className="block max-w-none size-full" src={imgFlecha} />
              </div>
            </div>
          </div>
        </div>
        <button type="button" className="xek-sheet-hit left-0 top-[745px] h-[140px] w-[402px]" aria-label="Dashboard" onClick={() => openSheet('dashboard')} />
        <div className="absolute contents left-[-65px] top-[731.5px]" data-node-id="428:3841" data-name="Dashboard">
          <div className="absolute h-[3154.786px] left-[-65px] top-[731.5px] w-[514px]" data-node-id="415:1742" data-name="Union">
            <div className="absolute inset-[0.83%_9.05%_85.26%_12.55%]">
              <img alt="" className="block max-w-none size-full" src={imgUnion1} />
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[246px] text-[24px] text-white top-[820.5px] whitespace-nowrap" data-node-id="415:1749" style={{ fontVariationSettings: '"wdth" 100' }}>
            Dashboard
          </p>
        </div>
        <button type="button" className="xek-sheet-hit left-0 top-[897px] h-[140px] w-[402px]" aria-label="Logros" onClick={() => openSheet('logros')} />
        <div className="absolute contents left-0 top-[897px]" data-node-id="428:3839" data-name="Logros">
          <div className="absolute h-[484.29px] left-0 top-[897px] w-[402px]" data-node-id="415:1743" data-name="pradera logros">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPraderaLogros} />
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[283px] text-[#060071] text-[24px] top-[937.5px] whitespace-nowrap" data-node-id="415:1750" style={{ fontVariationSettings: '"wdth" 100' }}>
            Logros
          </p>
        </div>
      </div>
      <div className="absolute inset-[23.98%_7.46%_49.35%_22.14%]" data-node-id="415:1757" data-name="Arquera ilustración">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArqueraIlustracion} />
      </div>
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
      <div className="absolute h-[133px] left-[16px] top-[67px] w-[370px]" data-node-id="415:1746" data-name="heather">
        <Link to="/character" className="xek-heather-profile" aria-label="Perfil" />
        <div className="[word-break:break-word] absolute content-stretch flex flex-col inset-[11.28%_58.11%_55.64%_25.95%] items-start leading-[normal]" data-node-id="I415:1746;217:779">
          <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="I415:1746;217:780" style={{ fontVariationSettings: '"wdth" 100' }}>
            {h.name}
          </p>
          <p className="font-['Instrument_Sans:Regular'] font-normal min-w-full relative shrink-0 text-[#8c8383] text-[16px] w-[min-content] whitespace-pre-wrap" data-node-id="I415:1746;217:781" style={{ fontVariationSettings: '"wdth" 100' }}>{h.levelLabel}</p>
        </div>
        <div className="absolute contents inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:1746;426:1888">
          <div className="absolute inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:1746;426:1889" data-name="image 39 [Vectorized]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage39Vectorized} />
          </div>
        </div>
        <div className="absolute inset-[0_78.65%_40.6%_0]" data-node-id="I415:1746;217:782">
          <img alt="" className="absolute block inset-0 max-w-none size-full" height="79" src={h.face} width="79" />
        </div>
        <div className="absolute content-stretch flex gap-[16px] inset-[47.37%_0.15%_35.76%_72.16%] items-center" data-node-id="I415:1746;217:783">
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:1746;217:784">
            <div className="h-[22px] relative shrink-0 w-[18px]" data-node-id="I415:1746;217:785" data-name="FireSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFireSimple} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] relative shrink-0 text-[13px] text-black w-[14px]" data-node-id="I415:1746;217:787" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.streak}
            </p>
          </div>
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:1746;217:788">
            <div className="relative shrink-0 size-[22.44px]" data-node-id="I415:1746;217:789">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[16px] leading-[normal] relative shrink-0 text-[13px] text-black w-[24px]" data-node-id="I415:1746;217:792" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.gold}
            </p>
          </div>
        </div>
        <div className="absolute contents inset-[86.47%_0_-10.53%_0]" data-node-id="I415:1746;217:793" data-name="heather">
          <div className="absolute contents inset-[101.5%_0_-10.53%_0]" data-node-id="I415:1746;217:794">
            <div className="absolute bg-[#bad3ff] inset-[101.5%_0_-10.53%_0] rounded-[34px]" data-node-id="I415:1746;217:795" />
            <div className="absolute bg-[#4b6dfe] rounded-[34px]" data-node-id="I415:1746;217:796" style={{ inset: `101.5% ${xpGap}% -10.53% 0` }} />
          </div>
          <div className="[word-break:break-word] absolute content-stretch flex font-['Inter:Regular'] font-normal inset-[86.47%_0_1.5%_0] items-center justify-between leading-[normal] not-italic text-[13px] whitespace-nowrap" data-node-id="I415:1746;217:797">
            <p className="relative shrink-0 text-[#060071]" data-node-id="I415:1746;217:798">
              Barra de experiencia
            </p>
            <p className="relative shrink-0 text-[#8d8989]" data-node-id="I415:1746;217:799">
              {h.xpLabel}
            </p>
          </div>
        </div>
        <Link to="/settings" className="xek-perfil-settings absolute inset-[6.77%_1.35%_62.41%_87.57%]" data-node-id="I415:1746;217:800" aria-label="Ajustes">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse33} />
          <img alt="" className="absolute left-[10px] top-[11px] h-[20px] w-[22px] max-w-none" src={imgVector} />
        </Link>
      </div>
      {shopOpen ? (
        <button type="button" className="xek-shop-dismiss" aria-label="Cerrar" onClick={closeShop} />
      ) : null}
      {sheet === 'base' || shopOpen ? null : (
        <button type="button" className="xek-perfil-dismiss" aria-label="Cerrar" onClick={() => openSheet('base')} />
      )}
      {shopOpen ? <ShopSheet variant="character" /> : null}
      {sheet === 'inventory' ? (
        <InventarioSheet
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
