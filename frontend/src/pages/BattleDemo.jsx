import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { getJson } from '../services/http.js'
import { heather } from '../utils/heather.js'
import imgEllipse27 from '../assets/xek/battle/ellipse27.png'
import imgUsers from '../assets/xek/battle/users.svg'
import imgCastleTurret from '../assets/xek/battle/castle-turret.svg'
import imgBannerCombate from '../assets/xek/battle/banner-combate.svg'
import imgArqueraDibujo from '../assets/xek/battle/arquera-dibujo.svg'
import imgHeart from '../assets/xek/battle/heart.svg'
import imgGroup122 from '../assets/xek/battle/group122.svg'
import imgHeart1 from '../assets/xek/battle/heart1.svg'
import imgGroup183 from '../assets/xek/battle/group183.svg'
import imgHeart2 from '../assets/xek/battle/heart2.svg'
import imgImage41Vectorized from '../assets/xek/battle/image41.svg'
import imgHeart3 from '../assets/xek/battle/heart3.svg'
import imgGoblin from '../assets/xek/battle/goblin.svg'
import imgIlustracion from '../assets/xek/battle/ilustracion.svg'
import imgIlustracion1 from '../assets/xek/battle/ilustracion1.svg'
import imgImage39Vectorized from '../assets/xek/battle/image39.svg'
import imgFireSimple from '../assets/xek/battle/fire-simple.svg'
import imgGroup68 from '../assets/xek/battle/group68.svg'
import imgEllipse33 from '../assets/xek/battle/ajustes.svg'
import imgVector from '../assets/xek/battle/vector.svg'
import imgImage60 from '../assets/xek/battle/image60.png'
import imgPradera from '../assets/xek/battle/pradera.svg'
import imgSombrica from '../assets/xek/battle/sombrica.svg'
import imgIlustracionEsqueleto from '../assets/xek/battle/esqueleto.svg'
import imgFlecha from '../assets/xek/battle/flecha.svg'
import imgGroup266 from '../assets/xek/battle/group266.svg'
import '../styles/xek-battle.css'

export default function BattleDemo() {
  const { player } = useOutletContext()
  const [fight, setFight] = useState(false)
  const [stats, setStats] = useState({ hp: 0, wisdom: 0, speed: 0, strength: 0, stamina: 0 })
  useEffect(() => {
    getJson('/api/character/stats')
      .then(setStats)
      .catch(() => {})
  }, [])
  const h = heather(player)
  return fight ? (
    <CombateFight onBack={() => setFight(false)} name={h.name} level={h.level} stamina={stats.stamina} />
  ) : (
    <CombateLobby onFight={() => setFight(true)} h={h} stats={stats} />
  )
}

function CombateLobby({ onFight, h, stats }) {
  return (
    <div className="xek-battle">
      <div className="xek-battle-scale">
        <div className="xek-battle-art" data-node-id="415:1784" data-name="Combate">
      <div className="absolute content-stretch flex items-center justify-between left-[18px] top-[448px] w-[368px]" data-node-id="428:3284" data-name="Amigos y tienda">
        <Link to="/friends" className="bg-[#bad3ff] content-stretch flex h-[46px] items-start pl-[10px] pr-[9px] py-[7px] relative rounded-[13px] shrink-0 w-[51px]" data-node-id="415:1787" aria-label="Amigos">
          <div className="relative shrink-0 size-[32px]" data-node-id="415:1788" data-name="Users">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUsers} />
          </div>
        </Link>
        <Link to="/character/shop" className="bg-[#bad3ff] content-stretch flex h-[46px] items-center justify-center pl-[10px] pr-[9px] py-[7px] relative rounded-[13px] shrink-0 w-[51px]" data-node-id="613:4447" aria-label="Tienda">
          <div className="relative shrink-0 size-[32px]" data-node-id="613:4448" data-name="CastleTurret">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCastleTurret} />
          </div>
        </Link>
      </div>
      <div className="absolute content-stretch flex flex-col gap-[56px] items-center left-0 top-[249px] w-[401.953px]" data-node-id="428:3291" data-name="Pantalla">
        <div className="h-[147px] relative shrink-0 w-[401.953px]" data-node-id="415:2010" data-name="Banner combate">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBannerCombate} />
        </div>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="428:3285" data-name="Estadísticas personaje">
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[344px] place-items-start relative row-1" data-node-id="415:1950" data-name="Stadísticas">
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-px mt-0 place-items-start relative row-1" data-node-id="415:1951">
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[20px] place-items-start relative row-1" data-node-id="415:1952">
                <div className="bg-[#bad3ff] col-1 h-[12px] ml-0 mt-0 relative rounded-[34px] row-1 w-[369px]" data-node-id="415:1953" />
                <div className="bg-[#4b6dfe] col-1 h-[12px] ml-0 mt-0 relative rounded-[34px] row-1 w-[343px]" data-node-id="415:1954" />
              </div>
              <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-0 mt-0 not-italic relative row-1 text-[#060071] text-[13px] w-[37px]" data-node-id="415:1955">
                Vida
              </p>
              <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[351px] mt-0 not-italic relative row-1 text-[#8d8989] text-[13px] w-[18px]" data-node-id="415:1956">
                {stats.hp}
              </p>
            </div>
            <div className="col-1 gap-x-[24px] gap-y-[16px] grid grid-cols-[repeat(2,minmax(0,1fr))] grid-rows-[repeat(2,minmax(0,1fr))] h-[82px] ml-0 mt-[48px] relative row-1 w-[370px]" data-node-id="415:1957">
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid justify-self-stretch place-items-start relative self-start shrink-0" data-node-id="415:1958">
                <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[24px] place-items-start relative row-1" data-node-id="415:1959">
                  <div className="bg-[#bad3ff] col-1 h-[12px] ml-[0.44px] mt-[24px] relative rounded-[34px] row-1 w-[172.558px]" data-node-id="415:1960" />
                  <div className="bg-[#4b6dfe] col-1 h-[12px] ml-0 mt-[24px] relative rounded-[34px] row-1 w-[151.295px]" data-node-id="415:1961" />
                </div>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-0 mt-0 not-italic relative row-1 text-[#060071] text-[13px] w-[81.235px]" data-node-id="415:1962">
                  Inteligencia
                </p>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[154.45px] mt-0 not-italic relative row-1 text-[#8d8989] text-[13px] w-[18.052px]" data-node-id="415:1963">
                  {stats.wisdom}
                </p>
              </div>
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid justify-self-stretch place-items-start relative self-start shrink-0" data-node-id="415:1964">
                <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[197.5px] mt-[24px] place-items-start relative row-1" data-node-id="415:1965">
                  <div className="bg-[#bad3ff] col-1 h-[12px] ml-[197.5px] mt-[24px] relative rounded-[34px] row-1 w-[172.5px]" data-node-id="415:1966" />
                  <div className="bg-[#4b6dfe] col-1 h-[12px] ml-[197.98px] mt-[24px] relative rounded-[34px] row-1 w-[122.724px]" data-node-id="415:1967" />
                </div>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[197px] mt-0 not-italic relative row-1 text-[#060071] text-[13px] w-[85px]" data-node-id="415:1968">
                  Velocidad
                </p>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[352.2px] mt-0 not-italic relative row-1 text-[#8d8989] text-[13px] w-[17.049px]" data-node-id="415:1969">
                  {stats.speed}
                </p>
              </div>
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid justify-self-stretch place-items-start relative self-start shrink-0" data-node-id="415:1970">
                <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[73px] place-items-start relative row-1" data-node-id="415:1971">
                  <div className="bg-[#bad3ff] col-1 h-[12px] ml-[0.92px] mt-[73px] relative rounded-[34px] row-1 w-[172.08px]" data-node-id="415:1972" />
                  <div className="bg-[#4b6dfe] col-1 h-[12px] ml-0 mt-[73px] relative rounded-[34px] row-1 w-[88.76px]" data-node-id="415:1973" />
                </div>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[0.92px] mt-[49px] not-italic relative row-1 text-[#060071] text-[13px] w-[56.82px]" data-node-id="415:1974">
                  Fuerza
                </p>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[151.01px] mt-[49px] not-italic relative row-1 text-[#8d8989] text-[13px] w-[21.061px]" data-node-id="415:1975">
                  {stats.strength}
                </p>
              </div>
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid justify-self-stretch place-items-start relative self-start shrink-0" data-node-id="415:1976">
                <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[197px] mt-[73px] place-items-start relative row-1" data-node-id="415:1977">
                  <div className="bg-[#bad3ff] col-1 h-[12px] ml-[197px] mt-[73px] relative rounded-[34px] row-1 w-[173px]" data-node-id="415:1978" />
                  <div className="bg-[#4b6dfe] col-1 h-[12px] ml-[197px] mt-[73px] relative rounded-[34px] row-1 w-[110.043px]" data-node-id="415:1979" />
                </div>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[197px] mt-[49px] not-italic relative row-1 text-[#060071] text-[13px] w-[57.123px]" data-node-id="415:1980">
                  Estamina
                </p>
                <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[352.41px] mt-[49px] not-italic relative row-1 text-[#8d8989] text-[13px] w-[17.049px]" data-node-id="415:1981">
                  {stats.stamina}
                </p>
              </div>
            </div>
          </div>
          <div className="col-1 h-[306px] ml-[68px] mt-0 relative row-1 w-[283px]" data-node-id="415:1982" data-name="Arquera dibujo">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArqueraDibujo} />
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[56px] items-end relative shrink-0 w-[372px]" data-node-id="428:3290">
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="415:1791" data-name="Jefes de la semana">
            <div className="col-1 h-[472px] ml-[14px] mt-[56px] relative row-1 w-[337px]" data-node-id="580:2675" data-name="Component 5">
              <div className="absolute contents inset-[5.08%_21.48%_4.92%_0]" data-node-id="I580:2675;580:2508" data-name="Tarjeta — Bichillo">
                <div className="absolute bg-[#4b6dfe] inset-[5.08%_21.48%_4.92%_0] rounded-[27px]" data-node-id="I580:2675;580:2509" />
                <div className="[word-break:break-word] absolute contents inset-[8.33%_52.2%_73.41%_5.88%] text-[#fff38c]" data-node-id="I580:2675;580:2510">
                  <p className="absolute font-['Instrument_Sans:SemiBold'] font-semibold inset-[8.33%_52.2%_84.26%_5.88%] leading-[100.00499725341797%] text-[28.8px]" data-node-id="I580:2675;580:2511" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Bichillo
                  </p>
                  <p className="absolute font-['Instrument_Sans:Regular'] font-normal inset-[23.2%_81.39%_73.41%_6.14%] leading-[normal] text-[13.5px] whitespace-nowrap" data-node-id="I580:2675;580:2512" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Nivel 5
                  </p>
                </div>
                <button type="button" onClick={onFight} className="absolute bg-[#fff38c] content-stretch flex border-0 cursor-pointer inset-[84.22%_31.63%_8.35%_9.61%] items-center justify-center pb-[8.1px] pl-[67.5px] pr-[66.6px] pt-[9px] rounded-[27px]" data-node-id="I580:2675;580:2513">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[14.4px] text-black whitespace-nowrap" data-node-id="I580:2675;580:2514" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Combate
                  </p>
                </button>
                <div className="absolute bg-[#fff38c] content-stretch flex gap-[4.5px] inset-[9.66%_26.82%_86.91%_62.23%] items-center" data-node-id="I580:2675;580:2515">
                  <div className="relative shrink-0 size-[16.2px]" data-node-id="I580:2675;580:2516" data-name="Heart">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[13.5px] text-white whitespace-nowrap" data-node-id="I580:2675;580:2518" style={{ fontVariationSettings: '"wdth" 100' }}>
                    92
                  </p>
                </div>
                <div className="absolute contents inset-[62.86%_26.82%_19.6%_6.14%]" data-node-id="I580:2675;580:2519">
                  <div className="absolute contents inset-[62.86%_26.82%_33.33%_6.14%]" data-node-id="I580:2675;580:2520">
                    <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[62.86%_26.82%_34.81%_6.14%] leading-[normal] text-[#fff38c] text-[9px]" data-node-id="I580:2675;580:2521">
                      <p className="absolute inset-[62.86%_72.05%_34.81%_6.14%]" data-node-id="I580:2675;580:2522" style={{ fontVariationSettings: '"wdth" 100' }}>
                        Inteligencia
                      </p>
                      <p className="absolute inset-[62.86%_26.82%_34.81%_69.97%]" data-node-id="I580:2675;580:2523" style={{ fontVariationSettings: '"wdth" 100' }}>
                        22
                      </p>
                    </div>
                    <div className="absolute bg-[#fff38c] inset-[65.91%_26.82%_33.33%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2524" />
                    <div className="absolute bg-[#fff38c] inset-[65.91%_75.96%_33.33%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2525" />
                  </div>
                  <div className="absolute contents inset-[67.44%_26.82%_28.75%_6.14%]" data-node-id="I580:2675;580:2526">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[67.44%_80.94%_30.23%_6.55%] leading-[normal] text-[#fff38c] text-[9px]" data-node-id="I580:2675;580:2527" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Fuerza
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[67.44%_26.82%_30.23%_69.97%] leading-[normal] text-[#fff38c] text-[9px]" data-node-id="I580:2675;580:2528" style={{ fontVariationSettings: '"wdth" 100' }}>
                      86
                    </p>
                    <div className="absolute bg-[#fff38c] inset-[70.49%_26.82%_28.75%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2529" />
                    <div className="absolute bg-[#fff38c] inset-[70.49%_36.71%_28.75%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2530" />
                  </div>
                  <div className="absolute contents inset-[72.01%_26.82%_24.17%_6.14%]" data-node-id="I580:2675;580:2531">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[72.01%_75.28%_25.66%_6.14%] leading-[normal] text-[#fff38c] text-[9px]" data-node-id="I580:2675;580:2532" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Velocidad
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[72.01%_26.82%_25.66%_69.97%] leading-[normal] text-[#fff38c] text-[9px]" data-node-id="I580:2675;580:2533" style={{ fontVariationSettings: '"wdth" 100' }}>
                      48
                    </p>
                    <div className="absolute bg-[#fff38c] inset-[75.06%_26.82%_24.17%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2534" />
                    <div className="absolute bg-[#fff38c] inset-[75.06%_63.68%_24.17%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2535" />
                  </div>
                  <div className="absolute contents inset-[76.59%_26.82%_19.6%_6.14%]" data-node-id="I580:2675;580:2536">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[76.59%_76.49%_21.08%_6.14%] leading-[normal] text-[#fff38c] text-[9px]" data-node-id="I580:2675;580:2537" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estamina
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[76.59%_26.82%_21.08%_69.7%] leading-[normal] text-[#fff38c] text-[9px]" data-node-id="I580:2675;580:2538" style={{ fontVariationSettings: '"wdth" 100' }}>
                      70
                    </p>
                    <div className="absolute bg-[#fff38c] inset-[79.64%_26.82%_19.6%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2539" />
                    <div className="absolute bg-[#fff38c] inset-[79.64%_47.66%_19.6%_6.14%] rounded-[11.7px]" data-node-id="I580:2675;580:2540" />
                  </div>
                </div>
                <div className="absolute inset-[30.25%_37.59%_40.7%_18.96%]" data-node-id="I580:2675;580:2541">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup122} />
                </div>
              </div>
              <div className="absolute contents inset-[2.97%_0_3.03%_17.99%]" data-node-id="I580:2675;580:2560" data-name="Tarjeta — Cíclope orejón">
                <div className="absolute bg-[#4b6dfe] inset-[2.97%_0_3.03%_17.99%] rounded-[28.2px]" data-node-id="I580:2675;580:2561" />
                <div className="[word-break:break-word] absolute contents inset-[6.35%_32.08%_74.51%_24.13%] text-[#fff38c]" data-node-id="I580:2675;580:2562">
                  <div className="absolute font-['Instrument_Sans:SemiBold'] font-semibold inset-[6.35%_32.08%_77.97%_24.13%] leading-[0] text-[30.08px]" data-node-id="I580:2675;580:2563" style={{ fontVariationSettings: '"wdth" 100' }}>
                    <p className="leading-[100.00499725341797%] mb-0">Cíclope</p>
                    <p className="leading-[100.00499725341797%]">orejón</p>
                  </div>
                  <p className="absolute font-['Instrument_Sans:Regular'] font-normal inset-[21.89%_62.53%_74.51%_24.41%] leading-[normal] text-[14.1px] whitespace-nowrap" data-node-id="I580:2675;580:2564" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Nivel 5
                  </p>
                </div>
                <button type="button" onClick={onFight} className="absolute bg-[#fff38c] content-stretch flex border-0 cursor-pointer inset-[85.61%_10.6%_6.62%_28.04%] items-center justify-center pb-[8.46px] pl-[70.5px] pr-[69.56px] pt-[9.4px] rounded-[28.2px]" data-node-id="I580:2675;580:2565">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[15.04px] text-black whitespace-nowrap" data-node-id="I580:2675;580:2566" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Combate
                  </p>
                </button>
                <div className="absolute bg-[#fff38c] content-stretch flex gap-[4.7px] inset-[7.75%_5.58%_88.67%_82.99%] items-center" data-node-id="I580:2675;580:2567">
                  <div className="relative shrink-0 size-[16.92px]" data-node-id="I580:2675;580:2568" data-name="Heart">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart1} />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[14.1px] text-white whitespace-nowrap" data-node-id="I580:2675;580:2570" style={{ fontVariationSettings: '"wdth" 100' }}>
                    92
                  </p>
                </div>
                <div className="absolute contents inset-[63.31%_5.58%_18.37%_24.41%]" data-node-id="I580:2675;580:2571">
                  <div className="absolute contents inset-[63.31%_5.58%_32.71%_24.41%]" data-node-id="I580:2675;580:2572">
                    <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[63.31%_5.58%_34.36%_24.41%] leading-[normal] text-[#fff38c] text-[9.4px]" data-node-id="I580:2675;580:2573">
                      <p className="absolute inset-[63.31%_52.82%_34.36%_24.41%]" data-node-id="I580:2675;580:2574" style={{ fontVariationSettings: '"wdth" 100' }}>
                        Inteligencia
                      </p>
                      <p className="absolute inset-[63.31%_5.58%_34.36%_91.07%]" data-node-id="I580:2675;580:2575" style={{ fontVariationSettings: '"wdth" 100' }}>
                        22
                      </p>
                    </div>
                    <div className="absolute bg-[#fff38c] inset-[66.5%_5.58%_32.71%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2576" />
                    <div className="absolute bg-[#fff38c] inset-[66.5%_56.9%_32.71%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2577" />
                  </div>
                  <div className="absolute contents inset-[68.09%_5.58%_27.93%_24.41%]" data-node-id="I580:2675;580:2578">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[68.09%_62.09%_29.58%_24.83%] leading-[normal] text-[#fff38c] text-[9.4px]" data-node-id="I580:2675;580:2579" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Fuerza
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[68.09%_5.58%_29.58%_91.07%] leading-[normal] text-[#fff38c] text-[9.4px]" data-node-id="I580:2675;580:2580" style={{ fontVariationSettings: '"wdth" 100' }}>
                      86
                    </p>
                    <div className="absolute bg-[#fff38c] inset-[71.28%_5.58%_27.93%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2581" />
                    <div className="absolute bg-[#fff38c] inset-[71.28%_15.9%_27.93%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2582" />
                  </div>
                  <div className="absolute contents inset-[72.87%_5.58%_23.15%_24.41%]" data-node-id="I580:2675;580:2583">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[72.87%_56.19%_24.8%_24.41%] leading-[normal] text-[#fff38c] text-[9.4px]" data-node-id="I580:2675;580:2584" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Velocidad
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[72.87%_5.58%_24.8%_91.07%] leading-[normal] text-[#fff38c] text-[9.4px]" data-node-id="I580:2675;580:2585" style={{ fontVariationSettings: '"wdth" 100' }}>
                      48
                    </p>
                    <div className="absolute bg-[#fff38c] inset-[76.06%_5.58%_23.15%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2586" />
                    <div className="absolute bg-[#fff38c] inset-[76.06%_44.07%_23.15%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2587" />
                  </div>
                  <div className="absolute contents inset-[77.65%_5.58%_18.37%_24.41%]" data-node-id="I580:2675;580:2588">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[77.65%_57.45%_20.02%_24.41%] leading-[normal] text-[#fff38c] text-[9.4px]" data-node-id="I580:2675;580:2589" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estamina
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[77.65%_5.58%_20.02%_90.8%] leading-[normal] text-[#fff38c] text-[9.4px]" data-node-id="I580:2675;580:2590" style={{ fontVariationSettings: '"wdth" 100' }}>
                      70
                    </p>
                    <div className="absolute bg-[#fff38c] inset-[80.83%_5.58%_18.37%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2591" />
                    <div className="absolute bg-[#fff38c] inset-[80.83%_27.34%_18.37%_24.41%] rounded-[12.22px]" data-node-id="I580:2675;580:2592" />
                  </div>
                </div>
                <div className="absolute inset-[27.26%_10.8%_38.67%_38.91%]" data-node-id="I580:2675;580:2593">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup183} />
                </div>
              </div>
              <div className="absolute contents inset-[0_6.82%_0_5.93%]" data-node-id="I580:2675;580:2612" data-name="Tarjeta — Mi primo">
                <div className="absolute bg-[#152970] inset-[0_6.82%_0_5.93%] rounded-[30px]" data-node-id="I580:2675;580:2613" />
                <div className="[word-break:break-word] absolute contents inset-[3.6%_28.19%_76.06%_12.46%] text-white" data-node-id="I580:2675;580:2614">
                  <div className="absolute font-['Instrument_Sans:SemiBold'] font-semibold inset-[3.6%_28.19%_81.99%_12.46%] leading-[0] text-[32px]" data-node-id="I580:2675;580:2615" style={{ fontVariationSettings: '"wdth" 100' }}>
                    <p className="leading-[34px] mb-0">Inmensa</p>
                    <p className="leading-[34px]">oscuridad</p>
                  </div>
                  <p className="absolute font-['Instrument_Sans:Regular'] font-normal inset-[20.13%_73%_76.06%_13.35%] leading-[normal] text-[15px] whitespace-nowrap" data-node-id="I580:2675;580:2616" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Nivel 7
                  </p>
                </div>
                <button type="button" onClick={onFight} className="absolute bg-[#bad3ff] content-stretch flex border-0 cursor-pointer inset-[87.92%_18.1%_3.81%_16.62%] items-center justify-center pb-[9px] pl-[75px] pr-[74px] pt-[10px] rounded-[30px]" data-node-id="I580:2675;580:2617">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[16px] text-black whitespace-nowrap" data-node-id="I580:2675;580:2618" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Combate
                  </p>
                </button>
                <div className="absolute content-stretch flex gap-[5px] inset-[5.08%_11.72%_91.1%_74.04%] items-center" data-node-id="I580:2675;580:2619">
                  <div className="relative shrink-0 size-[18px]" data-node-id="I580:2675;580:2620" data-name="Heart">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart2} />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[15px] text-white whitespace-nowrap" data-node-id="I580:2675;580:2622" style={{ fontVariationSettings: '"wdth" 100' }}>
                    120
                  </p>
                </div>
                <div className="absolute contents inset-[64.19%_12.76%_16.31%_12.76%]" data-node-id="I580:2675;580:2623">
                  <div className="absolute contents inset-[64.19%_12.76%_31.57%_12.76%]" data-node-id="I580:2675;580:2624">
                    <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[64.19%_12.76%_33.26%_12.76%] leading-[normal] text-[10px] text-white" data-node-id="I580:2675;580:2625">
                      <p className="absolute inset-[64.19%_63.01%_33.26%_12.76%]" data-node-id="I580:2675;580:2626" style={{ fontVariationSettings: '"wdth" 100' }}>
                        Inteligencia
                      </p>
                      <p className="absolute inset-[64.19%_12.76%_33.26%_83.68%]" data-node-id="I580:2675;580:2627" style={{ fontVariationSettings: '"wdth" 100' }}>
                        22
                      </p>
                    </div>
                    <div className="absolute bg-white inset-[67.58%_12.76%_31.57%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2628" />
                    <div className="absolute bg-[#4b6dfe] inset-[67.58%_67.36%_31.57%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2629" />
                  </div>
                  <div className="absolute contents inset-[69.28%_12.76%_26.48%_12.76%]" data-node-id="I580:2675;580:2630">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[69.28%_72.88%_28.18%_13.21%] leading-[normal] text-[10px] text-white" data-node-id="I580:2675;580:2631" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Fuerza
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[69.28%_12.76%_28.18%_83.68%] leading-[normal] text-[10px] text-white" data-node-id="I580:2675;580:2632" style={{ fontVariationSettings: '"wdth" 100' }}>
                      86
                    </p>
                    <div className="absolute bg-white inset-[72.67%_12.76%_26.48%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2633" />
                    <div className="absolute bg-[#4b6dfe] inset-[72.67%_23.74%_26.48%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2634" />
                  </div>
                  <div className="absolute contents inset-[74.36%_12.76%_21.4%_12.76%]" data-node-id="I580:2675;580:2635">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[74.36%_66.6%_23.09%_12.76%] leading-[normal] text-[10px] text-white" data-node-id="I580:2675;580:2636" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Velocidad
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[74.36%_12.76%_23.09%_83.68%] leading-[normal] text-[10px] text-white" data-node-id="I580:2675;580:2637" style={{ fontVariationSettings: '"wdth" 100' }}>
                      48
                    </p>
                    <div className="absolute bg-white inset-[77.75%_12.76%_21.4%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2638" />
                    <div className="absolute bg-[#4b6dfe] inset-[77.75%_53.71%_21.4%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2639" />
                  </div>
                  <div className="absolute contents inset-[79.45%_12.76%_16.31%_12.76%]" data-node-id="I580:2675;580:2640">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[79.45%_67.95%_18.01%_12.76%] leading-[normal] text-[10px] text-white" data-node-id="I580:2675;580:2641" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estamina
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[79.45%_12.76%_18.01%_83.38%] leading-[normal] text-[10px] text-white" data-node-id="I580:2675;580:2642" style={{ fontVariationSettings: '"wdth" 100' }}>
                      70
                    </p>
                    <div className="absolute bg-white inset-[82.84%_12.76%_16.31%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2643" />
                    <div className="absolute bg-[#4b6dfe] inset-[82.84%_35.91%_16.31%_12.76%] rounded-[13px]" data-node-id="I580:2675;580:2644" />
                  </div>
                </div>
                <div className="absolute h-[199.617px] left-[90px] top-[102px] w-[153px]" data-node-id="I580:2675;580:2667" data-name="image 41 [Vectorized]">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage41Vectorized} />
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="415:1792" data-name="Jefes de la semana título">
              <p className="col-1 leading-[normal] ml-0 mt-0 relative row-1" data-node-id="415:1793" style={{ fontVariationSettings: '"wdth" 100' }}>
                Jefes de la semana
              </p>
              <p className="col-1 leading-[normal] ml-[340px] mt-0 relative row-1" data-node-id="415:1794" style={{ fontVariationSettings: '"wdth" 100' }}>
                3/3
              </p>
            </div>
          </div>
          <div className="content-stretch flex flex-col gap-[32px] items-start relative shrink-0 w-full" data-node-id="415:1796" data-name="Jefes de la semana">
            <div className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0 text-[#152970] text-[20px] whitespace-nowrap" data-node-id="415:1797" data-name="Título">
              <p className="col-1 leading-[normal] ml-0 mt-0 relative row-1" data-node-id="415:1798" style={{ fontVariationSettings: '"wdth" 100' }}>
                Jefes del día
              </p>
              <p className="col-1 leading-[normal] ml-[339px] mt-0 relative row-1" data-node-id="415:1799" style={{ fontVariationSettings: '"wdth" 100' }}>
                3/3
              </p>
            </div>
            <div className="h-[651px] relative shrink-0 w-[371px]" data-node-id="580:562" data-name="Mosntruitos">
              <div className="absolute contents inset-[69.12%_0.27%_0_0]" data-node-id="I580:562;580:409" data-name="Goblin salvaje">
                <div className="absolute bg-[#4b6dfe] inset-[69.12%_0.27%_0_0] rounded-[18px]" data-node-id="I580:562;580:410" data-name="tarjeta" />
                <div className="[word-break:break-word] absolute contents inset-[71.43%_48.79%_22.58%_5.12%] leading-[normal]" data-node-id="I580:562;580:411" data-name="título">
                  <p className="absolute font-['Instrument_Sans:Bold'] font-bold inset-[71.43%_48.79%_25.5%_5.12%] text-[#152970] text-[16px]" data-node-id="I580:562;580:412" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Goblin salvaje
                  </p>
                  <p className="absolute font-['Instrument_Sans:Regular'] font-normal inset-[75.12%_84.37%_22.58%_5.39%] text-[12px] text-white whitespace-nowrap" data-node-id="I580:562;580:413" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Nivel 4
                  </p>
                </div>
                <button className="absolute bg-[#fff38c] content-stretch flex border-0 cursor-pointer inset-[71.27%_3.23%_24.58%_67.39%] items-center justify-center pb-[6px] pt-[5px] px-[26px] rounded-[42px]" data-node-id="I580:562;580:414" data-name="combate" type="button" onClick={onFight}>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="I580:562;580:415" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Combate
                  </p>
                </button>
                <div className="absolute content-stretch flex gap-[5px] inset-[72.04%_37.2%_25.19%_51.75%] items-center" data-node-id="I580:562;580:416" data-name="salud">
                  <div className="relative shrink-0 size-[18px]" data-node-id="I580:562;580:417" data-name="Heart">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart3} />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="I580:562;580:419" style={{ fontVariationSettings: '"wdth" 100' }}>
                    56
                  </p>
                </div>
                <div className="absolute contents inset-[81.72%_3.5%_4.15%_51.48%]" data-node-id="I580:562;580:420" data-name="stats">
                  <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[81.72%_4.04%_16.44%_51.48%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:421">
                    <p className="absolute inset-[81.72%_33.96%_16.44%_51.48%]" data-node-id="I580:562;580:422" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Inteligencia
                    </p>
                    <p className="absolute inset-[81.72%_4.04%_16.44%_92.99%]" data-node-id="I580:562;580:423" style={{ fontVariationSettings: '"wdth" 100' }}>
                      75
                    </p>
                  </div>
                  <div className="absolute bg-white inset-[84.18%_3.77%_15.21%_51.48%] rounded-[13px]" data-node-id="I580:562;580:424" />
                  <div className="absolute bg-white inset-[87.71%_3.77%_11.67%_51.48%] rounded-[13px]" data-node-id="I580:562;580:425" />
                  <div className="absolute bg-[#ff9924] inset-[84.18%_14.02%_15.21%_51.48%] rounded-[13px]" data-node-id="I580:562;580:426" />
                  <div className="absolute bg-[#ff9924] inset-[87.71%_4.85%_11.67%_51.48%] rounded-[13px]" data-node-id="I580:562;580:427" />
                  <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[85.41%_3.77%_12.75%_51.48%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:428">
                    <p className="absolute inset-[85.41%_40.16%_12.75%_51.48%]" data-node-id="I580:562;580:429" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Fuerza
                    </p>
                    <p className="absolute inset-[85.41%_3.77%_12.75%_92.99%]" data-node-id="I580:562;580:430" style={{ fontVariationSettings: '"wdth" 100' }}>
                      97
                    </p>
                  </div>
                  <div className="absolute contents inset-[89.09%_3.5%_7.83%_51.48%]" data-node-id="I580:562;580:431">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[89.09%_36.12%_9.06%_51.48%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:432" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Velocidad
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[89.09%_3.5%_9.06%_92.99%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:433" style={{ fontVariationSettings: '"wdth" 100' }}>
                      50
                    </p>
                    <div className="absolute bg-white inset-[91.55%_3.77%_7.83%_51.48%] rounded-[13px]" data-node-id="I580:562;580:434" />
                    <div className="absolute bg-[#ff9924] inset-[91.55%_25.61%_7.83%_51.48%] rounded-[13px]" data-node-id="I580:562;580:435" />
                  </div>
                  <div className="absolute contents inset-[92.78%_3.77%_4.15%_51.48%]" data-node-id="I580:562;580:436">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[92.78%_36.93%_5.38%_51.48%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:437" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estamina
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[92.78%_4.04%_5.38%_91.64%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:438" style={{ fontVariationSettings: '"wdth" 100' }}>
                      170
                    </p>
                    <div className="absolute bg-[#9a9999] inset-[95.24%_3.77%_4.15%_51.48%] rounded-[13px]" data-node-id="I580:562;580:439" />
                    <div className="absolute bg-[#ff9924] inset-[95.24%_3.77%_4.15%_51.48%] rounded-[13px]" data-node-id="I580:562;580:440" />
                  </div>
                </div>
                <div className="absolute inset-[80.18%_56.87%_3.73%_13.21%]" data-node-id="I580:562;580:441" data-name="goblin">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGoblin} />
                </div>
              </div>
              <div className="absolute contents inset-[34.56%_0_34.56%_0.27%]" data-node-id="I580:562;580:460" data-name="Guardián esqueleto">
                <div className="absolute bg-[#4b6dfe] inset-[34.56%_0_34.56%_0.27%] rounded-[18px]" data-node-id="I580:562;580:461" data-name="Tarjeta´" />
                <div className="[word-break:break-word] absolute contents inset-[36.87%_48.52%_57.14%_5.39%] leading-[normal]" data-node-id="I580:562;580:462" data-name="Títuo">
                  <p className="absolute font-['Instrument_Sans:Bold'] font-bold inset-[36.87%_48.52%_60.06%_5.39%] text-[#152970] text-[16px]" data-node-id="I580:562;580:463" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Guardián esqueleto
                  </p>
                  <p className="absolute font-['Instrument_Sans:Regular'] font-normal inset-[40.55%_84.1%_57.14%_5.66%] text-[12px] text-white whitespace-nowrap" data-node-id="I580:562;580:464" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Nivel 4
                  </p>
                </div>
                <button className="absolute bg-[#fff38c] content-stretch flex border-0 cursor-pointer inset-[36.71%_2.96%_59.14%_67.65%] items-center justify-center pb-[6px] pt-[5px] px-[26px] rounded-[42px]" data-node-id="I580:562;580:465" data-name="combate" type="button" onClick={onFight}>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="I580:562;580:466" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Combate
                  </p>
                </button>
                <div className="absolute content-stretch flex gap-[5px] inset-[37.48%_36.39%_59.75%_52.02%] items-center" data-node-id="I580:562;580:467" data-name="salud">
                  <div className="relative shrink-0 size-[18px]" data-node-id="I580:562;580:468" data-name="Heart">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart3} />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="I580:562;580:470" style={{ fontVariationSettings: '"wdth" 100' }}>
                    115
                  </p>
                </div>
                <div className="absolute contents inset-[47.16%_2.96%_38.71%_51.75%]" data-node-id="I580:562;580:471" data-name="estadísticas">
                  <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[47.16%_3.23%_51%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:472">
                    <p className="absolute inset-[47.16%_33.69%_51%_51.75%]" data-node-id="I580:562;580:473" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Inteligencia
                    </p>
                    <p className="absolute inset-[47.16%_3.23%_51%_93.26%]" data-node-id="I580:562;580:474" style={{ fontVariationSettings: '"wdth" 100' }}>
                      80
                    </p>
                  </div>
                  <div className="absolute bg-white inset-[49.62%_3.5%_49.77%_51.75%] rounded-[13px]" data-node-id="I580:562;580:475" />
                  <div className="absolute bg-[#9a9999] inset-[53.15%_3.5%_46.24%_51.75%] rounded-[13px]" data-node-id="I580:562;580:476" />
                  <div className="absolute bg-[#ff9924] inset-[49.62%_11.32%_49.77%_51.75%] rounded-[13px]" data-node-id="I580:562;580:477" />
                  <div className="absolute bg-[#ff9924] inset-[53.15%_2.96%_46.24%_51.75%] rounded-[13px]" data-node-id="I580:562;580:478" />
                  <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[50.84%_3.5%_47.31%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:479">
                    <p className="absolute inset-[50.84%_39.89%_47.31%_51.75%]" data-node-id="I580:562;580:480" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Fuerza
                    </p>
                    <p className="absolute inset-[50.84%_3.5%_47.31%_91.91%]" data-node-id="I580:562;580:481" style={{ fontVariationSettings: '"wdth" 100' }}>
                      150
                    </p>
                  </div>
                  <div className="absolute contents inset-[54.53%_3.23%_42.4%_51.75%]" data-node-id="I580:562;580:482">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[54.53%_35.85%_43.63%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:483" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Velocidad
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[54.53%_3.23%_43.63%_93.26%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:484" style={{ fontVariationSettings: '"wdth" 100' }}>
                      68
                    </p>
                    <div className="absolute bg-white inset-[56.99%_3.5%_42.4%_51.75%] rounded-[13px]" data-node-id="I580:562;580:485" />
                    <div className="absolute bg-[#ff9924] inset-[56.99%_22.91%_42.4%_51.75%] rounded-[13px]" data-node-id="I580:562;580:486" />
                  </div>
                  <div className="absolute contents inset-[58.22%_3.23%_38.71%_51.75%]" data-node-id="I580:562;580:487">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[58.22%_36.66%_39.94%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:488" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estamina
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[58.22%_3.23%_39.94%_91.91%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:489" style={{ fontVariationSettings: '"wdth" 100' }}>
                      100
                    </p>
                    <div className="absolute bg-[#9a9999] inset-[60.68%_3.5%_38.71%_51.75%] rounded-[13px]" data-node-id="I580:562;580:490" />
                    <div className="absolute bg-[#ff9924] inset-[60.68%_3.5%_38.71%_51.75%] rounded-[13px]" data-node-id="I580:562;580:491" />
                  </div>
                </div>
                <div className="absolute inset-[44.55%_55.76%_38.79%_15.36%]" data-node-id="I580:562;580:492" data-name="ilustración">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIlustracion} />
                </div>
              </div>
              <div className="absolute contents inset-[0_0_69.12%_0.27%]" data-node-id="I580:562;580:510" data-name="Dragon carmesí">
                <div className="absolute bg-[#4b6dfe] inset-[0_0_69.12%_0.27%] rounded-[18px]" data-node-id="I580:562;580:511" data-name="tarjeta" />
                <div className="[word-break:break-word] absolute contents inset-[2.3%_48.52%_91.71%_5.39%] leading-[normal]" data-node-id="I580:562;580:512" data-name="Título">
                  <p className="absolute font-['Instrument_Sans:Bold'] font-bold inset-[2.3%_48.52%_94.62%_5.39%] text-[#152970] text-[16px]" data-node-id="I580:562;580:513" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Dragón carmesí
                  </p>
                  <p className="absolute font-['Instrument_Sans:Regular'] font-normal inset-[5.99%_84.37%_91.71%_5.66%] text-[12px] text-white whitespace-nowrap" data-node-id="I580:562;580:514" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Nivel 5
                  </p>
                </div>
                <button className="absolute bg-[#fff38c] content-stretch flex border-0 cursor-pointer inset-[2.15%_2.96%_93.7%_67.65%] items-center justify-center pb-[6px] pt-[5px] px-[26px] rounded-[42px]" data-node-id="I580:562;580:515" data-name="Combate" type="button" onClick={onFight}>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="I580:562;580:516" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Combate
                  </p>
                </button>
                <div className="absolute content-stretch flex gap-[5px] inset-[2.92%_33.96%_94.32%_52.02%] items-center" data-node-id="I580:562;580:517" data-name="salud">
                  <div className="relative shrink-0 size-[18px]" data-node-id="I580:562;580:518" data-name="Heart">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart3} />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="I580:562;580:520" style={{ fontVariationSettings: '"wdth" 100' }}>
                    360
                  </p>
                </div>
                <div className="absolute contents inset-[12.6%_3.5%_73.27%_51.75%]" data-node-id="I580:562;580:521" data-name="estadísticas">
                  <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[12.6%_3.5%_85.56%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:522">
                    <p className="absolute inset-[12.6%_33.69%_85.56%_51.75%]" data-node-id="I580:562;580:523" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Inteligencia
                    </p>
                    <p className="absolute inset-[12.6%_3.5%_85.56%_93.26%]" data-node-id="I580:562;580:524" style={{ fontVariationSettings: '"wdth" 100' }}>
                      95
                    </p>
                  </div>
                  <div className="absolute bg-[#bad3ff] inset-[15.05%_3.5%_84.33%_51.75%] rounded-[13px]" data-node-id="I580:562;580:525" />
                  <div className="absolute bg-white inset-[18.59%_3.5%_80.8%_51.75%] rounded-[13px]" data-node-id="I580:562;580:526" />
                  <div className="absolute bg-[#ff9924] inset-[15.05%_7.28%_84.33%_51.75%] rounded-[13px]" data-node-id="I580:562;580:527" />
                  <div className="absolute bg-[#ff9924] inset-[18.59%_4.58%_80.8%_51.75%] rounded-[13px]" data-node-id="I580:562;580:528" />
                  <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:Regular'] font-normal inset-[16.28%_3.5%_81.87%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:529">
                    <p className="absolute inset-[16.28%_39.89%_81.87%_51.75%]" data-node-id="I580:562;580:530" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Fuerza
                    </p>
                    <p className="absolute inset-[16.28%_3.5%_81.87%_91.91%]" data-node-id="I580:562;580:531" style={{ fontVariationSettings: '"wdth" 100' }}>
                      108
                    </p>
                  </div>
                  <div className="absolute contents inset-[19.97%_3.5%_76.96%_51.75%]" data-node-id="I580:562;580:532">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[19.97%_35.85%_78.19%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:533" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Velocidad
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[19.97%_3.5%_78.19%_93.26%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:534" style={{ fontVariationSettings: '"wdth" 100' }}>
                      76
                    </p>
                    <div className="absolute bg-white inset-[22.43%_3.5%_76.96%_51.75%] rounded-[13px]" data-node-id="I580:562;580:535" />
                    <div className="absolute bg-[#ff9924] inset-[22.43%_14.02%_76.96%_51.75%] rounded-[13px]" data-node-id="I580:562;580:536" />
                  </div>
                  <div className="absolute contents inset-[23.66%_3.5%_73.27%_51.75%]" data-node-id="I580:562;580:537">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[23.66%_36.66%_74.5%_51.75%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:538" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estamina
                    </p>
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal inset-[23.66%_3.5%_74.5%_91.91%] leading-[normal] text-[10px] text-white whitespace-nowrap" data-node-id="I580:562;580:539" style={{ fontVariationSettings: '"wdth" 100' }}>
                      190
                    </p>
                    <div className="absolute bg-[#9a9999] inset-[26.11%_3.5%_73.27%_51.75%] rounded-[13px]" data-node-id="I580:562;580:540" />
                    <div className="absolute bg-[#ff9924] inset-[26.11%_3.5%_73.27%_51.75%] rounded-[13px]" data-node-id="I580:562;580:541" />
                  </div>
                </div>
                <div className="absolute inset-[11.21%_55.8%_72.53%_13.75%]" data-node-id="I580:562;580:542" data-name="ilustración">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIlustracion1} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute h-[133px] left-[17px] top-[64px] w-[370px]" data-node-id="415:1785" data-name="heather">
        <div className="[word-break:break-word] absolute content-stretch flex flex-col inset-[11.28%_58.11%_55.64%_25.95%] items-start leading-[normal]" data-node-id="I415:1785;217:779">
          <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="I415:1785;217:780" style={{ fontVariationSettings: '"wdth" 100' }}>
            {h.name}
          </p>
          <p className="font-['Instrument_Sans:Regular'] font-normal min-w-full relative shrink-0 text-[#8c8383] text-[16px] w-[min-content] whitespace-pre-wrap" data-node-id="I415:1785;217:781" style={{ fontVariationSettings: '"wdth" 100' }}>{h.levelLabel}</p>
        </div>
        <div className="absolute contents inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:1785;426:1888">
          <div className="absolute inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:1785;426:1889" data-name="image 39 [Vectorized]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage39Vectorized} />
          </div>
        </div>
        <div className="absolute inset-[0_78.65%_40.6%_0]" data-node-id="I415:1785;217:782">
          <img alt="" className="absolute block inset-0 max-w-none size-full" height="79" src={imgEllipse27} width="79" />
        </div>
        <div className="absolute content-stretch flex gap-[16px] inset-[47.37%_0.15%_35.76%_72.16%] items-center" data-node-id="I415:1785;217:783">
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:1785;217:784">
            <div className="h-[22px] relative shrink-0 w-[18px]" data-node-id="I415:1785;217:785" data-name="FireSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFireSimple} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] relative shrink-0 text-[13px] text-black w-[14px]" data-node-id="I415:1785;217:787" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.streak}
            </p>
          </div>
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:1785;217:788">
            <div className="relative shrink-0 size-[22.44px]" data-node-id="I415:1785;217:789">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[16px] leading-[normal] relative shrink-0 text-[13px] text-black w-[24px]" data-node-id="I415:1785;217:792" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.gold}
            </p>
          </div>
        </div>
        <div className="absolute contents inset-[86.47%_0_-10.53%_0]" data-node-id="I415:1785;217:793" data-name="heather">
          <div className="absolute contents inset-[101.5%_0_-10.53%_0]" data-node-id="I415:1785;217:794">
            <div className="absolute bg-[#bad3ff] inset-[101.5%_0_-10.53%_0] rounded-[34px]" data-node-id="I415:1785;217:795" />
            <div className="absolute bg-[#4b6dfe] inset-[101.5%_36.39%_-10.53%_0] rounded-[34px]" data-node-id="I415:1785;217:796" />
          </div>
          <div className="[word-break:break-word] absolute content-stretch flex font-['Inter:Regular'] font-normal inset-[86.47%_0_1.5%_0] items-center justify-between leading-[normal] not-italic text-[13px] whitespace-nowrap" data-node-id="I415:1785;217:797">
            <p className="relative shrink-0 text-[#060071]" data-node-id="I415:1785;217:798">
              Barra de experiencia
            </p>
            <p className="relative shrink-0 text-[#8d8989]" data-node-id="I415:1785;217:799">
              {h.xpLabel}
            </p>
          </div>
        </div>
        <Link to="/settings" className="absolute inset-[6.77%_1.35%_62.41%_87.57%]" data-node-id="I415:1785;217:800" aria-label="Ajustes">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse33} />
          <img alt="" className="absolute left-[10px] top-[11px] h-[20px] w-[22px] max-w-none" src={imgVector} />
        </Link>
      </div>
        </div>
      </div>
    </div>
  )
}

function CombateFight({ onBack, name, level, stamina }) {
  return (
    <div className="xek-battle-fight">
      <div className="xek-battle-fight-scale">
        <div className="xek-battle-fight-art" data-node-id="428:3113" data-name="Combate detalle">
      <div className="absolute flex h-[298px] items-center justify-center left-[-6.5px] top-[617px] w-[428.5px]" data-node-id="428:3114">
        <div className="-scale-y-100 flex-none rotate-180">
          <div className="h-[298px] relative w-[428.5px]" data-name="pradera">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPradera} />
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute contents left-[calc(50%+0.5px)] top-[700px]" data-node-id="428:3118" data-name="botones de acción">
        <div className="-translate-x-1/2 absolute bg-[#fff38c] content-stretch flex h-[52px] items-center justify-center left-[calc(50%-91px)] pl-[45px] pr-[44px] py-[14px] rounded-[97px] top-[700px] w-[178px]" data-node-id="428:3119" data-name="defender">
          <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#ff9924] text-[20px] whitespace-nowrap" data-node-id="428:3120" style={{ fontVariationSettings: '"wdth" 100' }}>
            Defender
          </p>
        </div>
        <div className="-translate-x-1/2 absolute bg-[#bad3ff] content-stretch flex h-[52px] items-center justify-center left-[calc(50%+91.5px)] pl-[62px] pr-[61px] py-[14px] rounded-[97px] top-[700px] w-[177px]" data-node-id="428:3121" data-name="Curar">
          <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="428:3122" style={{ fontVariationSettings: '"wdth" 100' }}>
            Curar x3
          </p>
        </div>
        <div className="-translate-x-1/2 absolute bg-[#ff9924] content-stretch flex h-[80px] items-center justify-center left-[calc(50%+0.5px)] pb-[26px] pl-[137px] pr-[149px] pt-[25px] rounded-[48px] top-[768px] w-[361px]" data-node-id="428:3123" data-name="atacar">
          <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#ffe177] text-[24px] whitespace-nowrap" data-node-id="428:3124" style={{ fontVariationSettings: '"wdth" 100' }}>
            Atacar
          </p>
        </div>
      </div>
      <div className="absolute contents left-[-51px] top-[416px]" data-node-id="428:3294" data-name="Tú">
        <div className="absolute contents left-[-51px] top-[416px]" data-node-id="442:1370" data-name="Arquera ilustración">
          <div className="absolute left-[-51px] size-[273px] top-[416px]" data-node-id="442:1367" data-name="image 60">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage60} />
          </div>
          <div className="absolute bg-[#060071] h-[9px] left-[48px] top-[593px] w-[63px]" data-node-id="442:1369" />
        </div>
        <div className="absolute contents left-[185px] top-[446px]" data-node-id="428:3175" data-name="stats paquito">
          <div className="absolute contents left-[185px] top-[446px]" data-node-id="428:3176">
            <div className="absolute flex h-[96px] items-center justify-center left-[185px] top-[446px] w-[259px]" data-node-id="428:3177">
              <div className="-scale-y-100 flex-none rotate-180">
                <div className="bg-[#4b6dfe] h-[96px] relative rounded-br-[50px] rounded-tr-[50px] w-[259px]" />
              </div>
            </div>
            <div className="absolute contents left-[222px] top-[462px]" data-node-id="428:3178">
              <div className="absolute contents left-[222px] top-[462px]" data-node-id="428:3179">
                <div className="absolute contents inset-[55.28%_6.32%_44.04%_55.24%]" data-node-id="428:3180" style={{ containerType: "size" }} data-name="heather">
                  <div className="absolute contents inset-[55.28%_6.32%_44.04%_55.24%]" data-node-id="428:3181" style={{ containerType: "size" }}>
                    <div className="absolute flex inset-[55.28%_6.32%_44.08%_55.24%] items-center justify-center" data-node-id="428:3182" style={{ containerType: "size" }}>
                      <div className="-rotate-180 -scale-x-100 flex-none h-[100cqh] w-[100cqw]">
                        <div className="bg-[#bad3ff] relative rounded-[34px] size-full" />
                      </div>
                    </div>
                    <div className="absolute flex inset-[55.28%_25.06%_44.04%_55.24%] items-center justify-center" data-node-id="428:3183" style={{ containerType: "size" }}>
                      <div className="-rotate-180 -scale-x-100 flex-none h-[100cqh] w-[100cqw]">
                        <div className="bg-[#060071] relative rounded-[34px] size-full" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="[word-break:break-word] absolute content-stretch flex font-['Instrument_Sans:Medium'] font-medium items-center justify-between leading-[normal] left-[222px] text-[13px] text-white top-[462px] w-[155px] whitespace-nowrap" data-node-id="428:3295">
                  <p className="relative shrink-0" data-node-id="428:3184" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Hp
                  </p>
                  <p className="relative shrink-0" data-node-id="428:3185" style={{ fontVariationSettings: '"wdth" 100' }}>
                    80
                  </p>
                </div>
              </div>
              <div className="absolute contents left-[222px] top-[496px]" data-node-id="428:3186">
                <div className="absolute contents inset-[59.17%_6.32%_40.14%_55.24%]" data-node-id="428:3187" style={{ containerType: "size" }} data-name="heather">
                  <div className="absolute contents inset-[59.17%_6.32%_40.14%_55.24%]" data-node-id="428:3188" style={{ containerType: "size" }}>
                    <div className="absolute flex inset-[59.17%_6.32%_40.18%_55.24%] items-center justify-center" data-node-id="428:3189" style={{ containerType: "size" }}>
                      <div className="-rotate-180 -scale-x-100 flex-none h-[100cqh] w-[100cqw]">
                        <div className="bg-[#bad3ff] relative rounded-[34px] size-full" />
                      </div>
                    </div>
                    <div className="absolute flex inset-[59.17%_15.08%_40.14%_55.24%] items-center justify-center" data-node-id="428:3190" style={{ containerType: "size" }}>
                      <div className="-rotate-180 -scale-x-100 flex-none h-[100cqh] w-[100cqw]">
                        <div className="bg-[#060071] relative rounded-[34px] size-full" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="[word-break:break-word] absolute content-stretch flex font-['Instrument_Sans:Medium'] font-medium items-center justify-between leading-[normal] left-[222px] text-[13px] text-white top-[496px] w-[155px] whitespace-nowrap" data-node-id="428:3191">
                  <p className="relative shrink-0" data-node-id="428:3192" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Estamina
                  </p>
                  <p className="relative shrink-0" data-node-id="428:3193" style={{ fontVariationSettings: '"wdth" 100' }}>
                    {stamina}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="[word-break:break-word] absolute content-stretch flex flex-col items-start leading-[normal] left-[245px] text-[16px] text-right top-[558px] w-[143px]" data-node-id="428:3194">
            <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] w-full" data-node-id="428:3195" style={{ fontVariationSettings: '"wdth" 100' }}>
              {name}
            </p>
            <p className="font-['Instrument_Sans:Medium'] font-medium relative shrink-0 text-white w-full" data-node-id="428:3196" style={{ fontVariationSettings: '"wdth" 100' }}>
              Nivel {level}
            </p>
          </div>
        </div>
      </div>
      <div className="absolute contents left-[-44px] top-[189px]" data-node-id="428:3293" data-name="Contrincante">
        <div className="absolute contents left-[-44px] top-[189px]" data-node-id="428:3152" data-name="stats esqueleto">
          <div className="absolute contents left-[-44px] top-[189px]" data-node-id="428:3153">
            <div className="absolute bg-[#4b6dfe] h-[96px] left-[-44px] rounded-br-[50px] rounded-tr-[50px] top-[189px] w-[259px]" data-node-id="428:3154" />
            <div className="absolute content-stretch flex flex-col gap-[8px] items-start leading-[0] left-[21px] top-[206px] w-[158px]" data-node-id="428:3155">
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="428:3156">
                <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[20px] place-items-start relative row-1" data-node-id="428:3157" data-name="heather">
                  <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="428:3158">
                    <div className="col-1 flex h-[5.643px] items-center justify-center ml-0 mt-[0.36px] relative row-1 w-[158px]" data-node-id="428:3159">
                      <div className="-scale-y-100 flex-none">
                        <div className="bg-[#bad3ff] h-[5.643px] relative rounded-[34px] w-[158px]" />
                      </div>
                    </div>
                    <div className="col-1 flex h-[6px] items-center justify-center ml-0 mt-0 relative row-1 w-[81px]" data-node-id="428:3160">
                      <div className="-scale-y-100 flex-none">
                        <div className="bg-[#060071] h-[6px] relative rounded-[34px] w-[81px]" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="[word-break:break-word] col-1 content-stretch flex font-['Instrument_Sans:Medium'] font-medium items-center justify-between leading-[normal] ml-0 mt-0 relative row-1 text-[13px] text-white w-[158px] whitespace-nowrap" data-node-id="428:3161">
                  <p className="relative shrink-0" data-node-id="428:3162" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Hp
                  </p>
                  <p className="relative shrink-0" data-node-id="428:3163" style={{ fontVariationSettings: '"wdth" 100' }}>
                    50
                  </p>
                </div>
              </div>
              <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="428:3164">
                <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[20px] place-items-start relative row-1" data-node-id="428:3165" data-name="heather">
                  <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="428:3166">
                    <div className="col-1 flex h-[5.643px] items-center justify-center ml-0 mt-[0.36px] relative row-1 w-[158px]" data-node-id="428:3167">
                      <div className="-scale-y-100 flex-none">
                        <div className="bg-[#bad3ff] h-[5.643px] relative rounded-[34px] w-[158px]" />
                      </div>
                    </div>
                    <div className="col-1 flex h-[6px] items-center justify-center ml-0 mt-0 relative row-1 w-[122px]" data-node-id="428:3168">
                      <div className="-scale-y-100 flex-none">
                        <div className="bg-[#060071] h-[6px] relative rounded-[34px] w-[122px]" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="[word-break:break-word] col-1 content-stretch flex font-['Instrument_Sans:Medium'] font-medium items-center justify-between leading-[normal] ml-0 mt-0 relative row-1 text-[13px] text-white w-[157px] whitespace-nowrap" data-node-id="428:3169">
                  <p className="relative shrink-0" data-node-id="428:3170" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Estamina
                  </p>
                  <p className="relative shrink-0" data-node-id="428:3171" style={{ fontVariationSettings: '"wdth" 100' }}>
                    70
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="[word-break:break-word] absolute content-stretch flex flex-col items-start leading-[normal] left-[11px] text-[16px] top-[301px] w-[143px]" data-node-id="428:3172">
            <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] w-[155px]" data-node-id="428:3173" style={{ fontVariationSettings: '"wdth" 100' }}>
              Guardián esqueleto
            </p>
            <p className="font-['Instrument_Sans:Medium'] font-medium min-w-full relative shrink-0 text-white w-[min-content]" data-node-id="428:3174" style={{ fontVariationSettings: '"wdth" 100' }}>
              Nivel 8
            </p>
          </div>
        </div>
        <div className="absolute h-[52px] left-[203px] top-[359px] w-[186px]" data-node-id="428:3115" data-name="sombrica">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgSombrica} />
        </div>
        <div className="absolute h-[154px] left-[236px] top-[226px] w-[152.061px]" data-node-id="428:3197" data-name="Ilustración esqueleto">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgIlustracionEsqueleto} />
        </div>
      </div>
      <div className="absolute content-stretch flex items-start justify-between left-[16px] top-[125px] w-[372px]" data-node-id="428:3216" data-name="Tu turno">
        <button type="button" className="flex items-center justify-center relative shrink-0 border-0 bg-transparent p-0 cursor-pointer" data-node-id="428:3217" aria-label="Atrás" onClick={onBack}>
          <div className="flex-none rotate-180">
            <div className="h-[21px] relative w-[11px]" data-name="Flecha">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFlecha} />
            </div>
          </div>
        </button>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="428:3218">
          <div className="bg-[#fff38c] col-1 content-stretch flex h-[40px] items-center justify-center ml-0 mt-0 pl-[34px] pr-[33px] py-[9px] relative rounded-[100px] row-1 w-[169px]" data-node-id="428:3219">
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#060071] text-[16px] whitespace-nowrap" data-node-id="428:3220" style={{ fontVariationSettings: '"wdth" 100' }}>
              Tu turno, {name}
            </p>
          </div>
        </div>
      </div>
      <div className="absolute contents left-[-17.61px] top-[-48px]" data-node-id="428:3292" data-name="Banner combate">
        <div className="absolute contents inset-[-0.57%_0_89.56%_-4.38%]" data-node-id="428:3221" data-name="Mask group" />
        <div className="absolute h-[157px] left-0 overflow-clip top-[-48px] w-[441.345px]" data-node-id="428:3223" data-name="Banner combate">
          <div className="absolute inset-[0_-20.76%_-117.3%_0]" data-node-id="428:3224">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup266} />
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  )
}
