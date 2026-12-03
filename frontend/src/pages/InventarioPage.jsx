import { Link, useOutletContext } from 'react-router-dom'
import CharacterInventoryView from '../components/character/CharacterInventoryView.jsx'
import { useMarketBoard } from '../hooks/useMarketBoard.js'
import { heather } from '../utils/heather.js'
import '../styles/character.css'
import '../styles/xek-live.css'
import imgImage39Vectorized from '../assets/xek/inventario/image39.svg'
import imgFireSimple from '../assets/xek/inventario/fire-simple.svg'
import imgGroup68 from '../assets/xek/inventario/group68.svg'
import imgEllipse33 from '../assets/xek/inventario/ellipse33.svg'
import imgVector from '../assets/xek/inventario/vector.svg'
import imgPraderaInventario from '../assets/xek/inventario/pradera-inventario.svg'
import imgUpgrade from '../assets/xek/inventario/upgrade.svg'
import imgGroup1 from '../assets/xek/inventario/group1.svg'
import imgGroup2 from '../assets/xek/inventario/group2.svg'
import imgGroup194 from '../assets/xek/inventario/group194.svg'
import imgArco from '../assets/xek/inventario/arco.svg'
import imgMachete from '../assets/xek/inventario/machete.svg'
import imgArmadura from '../assets/xek/inventario/armadura.svg'
import imgGroup3 from '../assets/xek/inventario/group3.svg'
import imgGroup4 from '../assets/xek/inventario/group4.svg'
import imgEspada from '../assets/xek/inventario/espada.svg'
import imgArmadura1 from '../assets/xek/inventario/armadura1.svg'
import imgUnion from '../assets/xek/inventario/union.svg'
import imgUnion1 from '../assets/xek/inventario/union1.svg'
import '../styles/xek-inventario.css'

export default function InventarioPage() {
  const { player } = useOutletContext()
  const board = useMarketBoard()
  const h = heather(player)
  return (
    <div className="xek-inventario">
      <div className="xek-inventario-scale">
        <div className="xek-inventario-art" data-node-id="415:2358" data-name="Perfil - inventario">
<div className="absolute h-[133px] left-[16px] top-[67px] w-[370px]" data-node-id="415:2392" data-name="heather">
        <Link to="/character" className="xek-heather-profile" aria-label="Perfil" />
        <div className="[word-break:break-word] absolute content-stretch flex flex-col inset-[11.28%_58.11%_55.64%_25.95%] items-start leading-[normal]" data-node-id="I415:2392;217:779">
          <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="I415:2392;217:780" style={{ fontVariationSettings: '"wdth" 100' }}>
            {player?.username || 'Paquito'}
          </p>
          <p className="font-['Instrument_Sans:Regular'] font-normal min-w-full relative shrink-0 text-[#8c8383] text-[16px] w-[min-content] whitespace-pre-wrap" data-node-id="I415:2392;217:781" style={{ fontVariationSettings: '"wdth" 100' }}>{h.levelLabel}</p>
        </div>
        <div className="absolute contents inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:2392;426:1888">
          <div className="absolute inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:2392;426:1889" data-name="image 39 [Vectorized]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage39Vectorized} />
          </div>
        </div>
        <div className="absolute inset-[0_78.65%_40.6%_0]" data-node-id="I415:2392;217:782">
          <img alt="" className="absolute block inset-0 max-w-none size-full" height="79" src={h.face} width="79" />
        </div>
        <div className="absolute content-stretch flex gap-[16px] inset-[47.37%_0.15%_35.76%_72.16%] items-center" data-node-id="I415:2392;217:783">
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:2392;217:784">
            <div className="h-[22px] relative shrink-0 w-[18px]" data-node-id="I415:2392;217:785" data-name="FireSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFireSimple} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] relative shrink-0 text-[13px] text-black w-[14px]" data-node-id="I415:2392;217:787" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.streak}
            </p>
          </div>
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:2392;217:788">
            <div className="relative shrink-0 size-[22.44px]" data-node-id="I415:2392;217:789">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[16px] leading-[normal] relative shrink-0 text-[13px] text-black w-[24px]" data-node-id="I415:2392;217:792" style={{ fontVariationSettings: '"wdth" 100' }}>
              {board.currentStats.gold}
            </p>
          </div>
        </div>
        <div className="absolute contents inset-[86.47%_0_-10.53%_0]" data-node-id="I415:2392;217:793" data-name="heather">
          <div className="absolute contents inset-[101.5%_0_-10.53%_0]" data-node-id="I415:2392;217:794">
            <div className="absolute bg-[#9d9d9d] inset-[101.5%_0_-10.53%_0] rounded-[34px]" data-node-id="I415:2392;217:795" />
            <div className="absolute bg-black inset-[101.5%_36.39%_-10.53%_0] rounded-[34px]" data-node-id="I415:2392;217:796" />
          </div>
          <div className="[word-break:break-word] absolute content-stretch flex font-['Inter:Regular'] font-normal inset-[86.47%_0_1.5%_0] items-center justify-between leading-[normal] not-italic text-[13px] whitespace-nowrap" data-node-id="I415:2392;217:797">
            <p className="relative shrink-0 text-black" data-node-id="I415:2392;217:798">
              Barra de experiencia
            </p>
            <p className="relative shrink-0 text-[#8d8989]" data-node-id="I415:2392;217:799">
              {h.xpLabel}
            </p>
          </div>
        </div>
        <Link to="/settings" className="absolute inset-[6.77%_1.35%_62.41%_87.57%]" data-node-id="I415:2392;217:800" aria-label="Ajustes">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse33} />
          <img alt="" className="absolute left-[10px] top-[11px] h-[20px] w-[22px] max-w-none" src={imgVector} />
        </Link>
      </div>
      <div className="absolute contents left-0 top-[123.5px]" data-node-id="415:2396" data-name="Inventario">
        <div className="absolute h-[1418px] left-0 top-[123.5px] w-[402px]" data-node-id="415:2397" data-name="Pradera inventario">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPraderaInventario} />
        </div>
        <div className="absolute contents left-[29px] top-[196px]" data-node-id="415:2400" data-name="Inventario">
          <div className="xek-dump-items absolute contents left-[29px] top-[512px]" data-node-id="415:2405" data-name="inventario items">
            <div className="absolute contents left-[31px] top-[512px]" data-node-id="415:2406" data-name="Inventario">
              <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[31px] text-[20px] text-white top-[512px] whitespace-nowrap" data-node-id="415:2407" style={{ fontVariationSettings: '"wdth" 100' }}>
                Inventario
              </p>
              <div className="absolute left-[336px] size-[36px] top-[514px]" data-node-id="415:2408" data-name="Upgrade">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUpgrade} />
              </div>
            </div>
            <div className="absolute content-stretch flex gap-[24px] items-center left-[29px] top-[631.38px] w-[343px]" data-node-id="415:2410" data-name="Items">
              <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-[158px]" data-node-id="415:2411" data-name="Poción y arco">
                <div className="bg-white border-8 border-[#bad3ff] border-solid h-[147px] relative rounded-[21px] shrink-0 w-full" data-node-id="415:2412" />
                <div className="bg-white border-8 border-[#bad3ff] border-solid h-[147px] relative rounded-[21px] shrink-0 w-full" data-node-id="415:2413" />
                <div className="absolute contents h-[95.314px] left-[36px] top-[14.63px] w-[85.97px]" data-node-id="415:2414" data-name="Poción">
                  <div className="absolute flex h-[95.314px] items-center justify-center left-[36px] top-[14.62px] w-[85.97px]" data-node-id="415:2415">
                    <div className="flex-none rotate-[29.62deg]">
                      <div className="h-[78.93px] relative w-[54.019px]">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup1} />
                      </div>
                    </div>
                  </div>
                  <div className="absolute flex h-[38.973px] items-center justify-center left-[43.67px] top-[64.24px] w-[46.842px]" data-node-id="415:2419">
                    <div className="flex-none rotate-[29.62deg]">
                      <div className="h-[20.978px] relative w-[41.956px]">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute contents left-[44px] top-[111.63px]" data-node-id="415:2472" data-name="logro poción">
                  <div className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium h-[13px] leading-[0] left-[56px] text-[#898181] text-[13px] top-[111.63px] w-[58px]" data-node-id="415:2473" style={{ fontVariationSettings: '"wdth" 100' }}>
                    <p className="leading-[normal] mb-0">Fuerza +9</p>
                    <p className="leading-[normal]">​</p>
                  </div>
                  <div className="absolute left-[44px] size-[8.425px] top-[115.84px]" data-node-id="415:2474">
                    <div className="absolute inset-[-5.94%_0]">
                      <img alt="" className="block max-w-none size-full" src={imgGroup194} />
                    </div>
                  </div>
                </div>
                <div className="absolute contents left-[24px] top-[179.63px]" data-node-id="428:3849" data-name="arco">
                  <div className="absolute contents left-[43px] top-[272.63px]" data-node-id="415:2457" data-name="logros">
                    <div className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium h-[13px] leading-[0] left-[12px] text-[#898181] text-[13px] top-0 w-[67px]" data-node-id="415:2458" style={{ fontVariationSettings: '"wdth" 100' }}>
                      <p className="leading-[normal] mb-0">Fuerza +19</p>
                      <p className="leading-[normal]">​</p>
                    </div>
                    <div className="absolute left-0 size-[8.425px] top-[4.21px]" data-node-id="415:2459">
                      <div className="absolute inset-[-5.94%_0]">
                        <img alt="" className="block max-w-none size-full" src={imgGroup194} />
                      </div>
                    </div>
                  </div>
                  <div className="absolute inset-[57.94%_23.42%_11.55%_15.19%]" data-node-id="428:3844" data-name="Arco">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArco} />
                  </div>
                </div>
              </div>
              <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-[161px]" data-node-id="415:2421" data-name="machete y armadura">
                <div className="bg-white border-8 border-[#bad3ff] border-solid h-[147px] relative rounded-[21px] shrink-0 w-full" data-node-id="415:2422" />
                <div className="bg-white border-8 border-[#bad3ff] border-solid h-[147px] relative rounded-[21px] shrink-0 w-full" data-node-id="415:2423" />
                <div className="absolute contents left-[33px] top-[13px]" data-node-id="428:3847" data-name="Machete">
                  <div className="absolute contents left-[44px] top-[109px]" data-node-id="415:2467">
                    <div className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium h-[13px] leading-[0] left-[12px] text-[#898181] text-[13px] top-0 w-[58px]" data-node-id="415:2468" style={{ fontVariationSettings: '"wdth" 100' }}>
                      <p className="leading-[normal] mb-0">Fuerza +5</p>
                      <p className="leading-[normal]">​</p>
                    </div>
                    <div className="absolute left-0 size-[8.425px] top-[4.21px]" data-node-id="415:2469">
                      <div className="absolute inset-[-5.94%_0]">
                        <img alt="" className="block max-w-none size-full" src={imgGroup194} />
                      </div>
                    </div>
                  </div>
                  <div className="absolute inset-[4.19%_15.87%_66.04%_20.5%]" data-node-id="428:3846" data-name="machete">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgMachete} />
                  </div>
                </div>
                <div className="absolute contents left-[32px] top-[175px]" data-node-id="428:3848" data-name="Armadura">
                  <div className="absolute contents left-[48px] top-[274px]" data-node-id="415:2462" data-name="logros">
                    <div className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium h-[13px] leading-[0] left-[12px] text-[#898181] text-[13px] top-0 w-[58px]" data-node-id="415:2463" style={{ fontVariationSettings: '"wdth" 100' }}>
                      <p className="leading-[normal] mb-0">Vida +12</p>
                      <p className="leading-[normal]">​</p>
                    </div>
                    <div className="absolute left-0 size-[8.425px] top-[4.21px]" data-node-id="415:2464">
                      <div className="absolute inset-[-5.94%_0]">
                        <img alt="" className="block max-w-none size-full" src={imgGroup194} />
                      </div>
                    </div>
                  </div>
                  <div className="absolute h-[95px] left-[32px] top-[175px] w-[103px]" data-node-id="415:2515" data-name="Armadura">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArmadura} />
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute content-stretch flex gap-[8px] items-center leading-[0] left-[37px] top-[574px]" data-node-id="415:2424" data-name="Sección de filtros">
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2425">
                <div className="bg-white col-1 content-stretch flex h-[25px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[56px]" data-node-id="415:2426">
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#060071] text-[16px] whitespace-nowrap" data-node-id="415:2427" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Todo
                  </p>
                </div>
              </div>
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2428">
                <div className="border border-solid border-white col-1 content-stretch flex h-[25px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[89px]" data-node-id="415:2429">
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[16px] text-white whitespace-nowrap" data-node-id="415:2430" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Pociones
                  </p>
                </div>
              </div>
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2431">
                <div className="border border-solid border-white col-1 content-stretch flex h-[25.375px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[82.167px]" data-node-id="415:2432">
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[16px] text-white whitespace-nowrap" data-node-id="415:2433" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Armas
                  </p>
                </div>
              </div>
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2434">
                <div className="border border-solid border-white col-1 content-stretch flex h-[25px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[97px]" data-node-id="415:2435">
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[16px] text-white whitespace-nowrap" data-node-id="415:2436" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Armadura
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute contents left-[29px] top-[307px]" data-node-id="415:2444" data-name="items equipados">
            <div className="absolute content-stretch flex gap-[8px] items-center left-[29px] top-[355px]" data-node-id="415:2445" data-name="items equipados">
              <div className="bg-white border-8 border-[#bad3ff] border-solid h-[101px] relative rounded-[21px] shrink-0 w-[109px]" data-node-id="415:2446" />
              <div className="absolute contents h-[68.487px] left-[22px] top-[17px] w-[65.951px]" data-node-id="415:2450">
                <div className="absolute contents h-[68.487px] left-[22px] top-[17px] w-[65.951px]" data-node-id="428:3851" data-name="poción">
                  <div className="absolute flex h-[68.487px] items-center justify-center left-0 top-0 w-[65.951px]" data-node-id="415:2451">
                    <div className="flex-none rotate-[39.25deg]">
                      <div className="h-[56.723px] relative w-[38.82px]">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup3} />
                      </div>
                    </div>
                  </div>
                  <div className="absolute flex h-[30.752px] items-center justify-center left-[4.52px] top-[38.44px] w-[32.887px]" data-node-id="415:2455">
                    <div className="flex-none rotate-[39.25deg]">
                      <div className="h-[15.076px] relative w-[30.152px]">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup4} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white border-8 border-[#bad3ff] border-solid h-[101px] relative rounded-[21px] shrink-0 w-[109px]" data-node-id="415:2447" />
              <div className="absolute inset-[21.78%_40.63%_21.78%_40.82%]" data-node-id="428:3845" data-name="espada">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEspada} />
              </div>
              <div className="bg-white border-8 border-[#bad3ff] border-solid h-[101px] relative rounded-[21px] shrink-0 w-[109px]" data-node-id="415:2448" />
              <div className="absolute h-[74px] left-[251px] top-[14px] w-[80px]" data-node-id="415:2477" data-name="armadura">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArmadura1} />
              </div>
            </div>
            <div className="[word-break:break-word] absolute content-stretch flex items-end justify-between leading-[normal] left-[31px] text-white top-[307px] w-[341px] whitespace-nowrap" data-node-id="428:3853" data-name="Equipado">
              <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[20px]" data-node-id="415:2402" style={{ fontVariationSettings: '"wdth" 100' }}>
                Equipado
              </p>
              <p className="font-['Instrument_Sans:Regular'] font-normal relative shrink-0 text-[16px]" data-node-id="415:2403" style={{ fontVariationSettings: '"wdth" 100' }}>
                editar
              </p>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[249px] text-[24px] text-white top-[196px] whitespace-nowrap" data-node-id="415:2404" style={{ fontVariationSettings: '"wdth" 100' }}>
            Inventario
          </p>
        </div>
      </div>
      <Link to="/dashboard" className="xek-sheet-hit left-0 top-[1016px] h-[140px] w-[402px]" aria-label="Dashboard" />
      <Link to="/dashboard" className="absolute contents left-0 top-[1016px]" data-node-id="428:3855" data-name="Dashboard">
        <div className="absolute h-[310.999px] left-0 top-[1016px] w-[403px]" data-node-id="415:2438" data-name="Union">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUnion} />
        </div>
        <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[234.5px] text-[24px] text-white top-[1107px] whitespace-nowrap" data-node-id="415:2440" style={{ fontVariationSettings: '"wdth" 100' }}>
          Dashboard
        </p>
      </Link>
      <div className="absolute contents left-0 top-[1196px]" data-node-id="428:3854" data-name="Logros">
        <div className="absolute h-[312.5px] left-0 top-[1196px] w-[403px]" data-node-id="415:2441" data-name="Union">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUnion1} />
        </div>
        <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[281.5px] text-[#060071] text-[24px] top-[1251px] whitespace-nowrap" data-node-id="415:2443" style={{ fontVariationSettings: '"wdth" 100' }}>
          Logros
        </p>
      </div>
      {board.feedback ? <p className="xek-live-feedback">{board.feedback}</p> : null}
      <div className="xek-live-panel">
        <p className="xek-live-gold">{board.currentStats.gold} oro</p>
        {board.marketError ? <p className="xek-live-error" role="alert">{board.marketError}</p> : null}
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
        </div>
      </div>
    </div>
  )
}
