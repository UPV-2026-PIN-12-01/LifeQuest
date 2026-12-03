import { Link, useOutletContext } from 'react-router-dom'
import CharacterInventoryView from '../components/character/CharacterInventoryView.jsx'
import { useMarketBoard } from '../hooks/useMarketBoard.js'
import { heather } from '../utils/heather.js'
import '../styles/character.css'
import '../styles/xek-live.css'
import imgImage39Vectorized from '../assets/xek/tienda/image39.svg'
import imgImage39Vectorized1 from '../assets/xek/tienda/image392.svg'
import imgFireSimple from '../assets/xek/tienda/fire-simple.svg'
import imgGroup68 from '../assets/xek/tienda/group68.svg'
import imgEllipse33 from '../assets/xek/tienda/ellipse33.svg'
import imgVector from '../assets/xek/tienda/vector.svg'
import imgUsers from '../assets/xek/tienda/users.svg'
import imgHeart from '../assets/xek/tienda/heart.svg'
import imgImage35Vectorized from '../assets/xek/tienda/image35.svg'
import imgGroup69 from '../assets/xek/tienda/group69.svg'
import imgGroup194 from '../assets/xek/tienda/group194.svg'
import imgGroup195 from '../assets/xek/tienda/group195.svg'
import imgImage33Vectorized from '../assets/xek/tienda/image33.svg'
import imgGroup1 from '../assets/xek/tienda/group1.svg'
import imgGroup2 from '../assets/xek/tienda/group2.svg'
import imgGroup70 from '../assets/xek/tienda/group70.svg'
import imgGroup3 from '../assets/xek/tienda/group3.svg'
import imgPolygon1 from '../assets/xek/tienda/polygon1.svg'
import imgPolygon2 from '../assets/xek/tienda/polygon2.svg'
import imgGroup71 from '../assets/xek/tienda/group71.svg'
import imgImage42Vectorized from '../assets/xek/tienda/image42.svg'
import imgGroup196 from '../assets/xek/tienda/group196.svg'
import imgCastleTurret from '../assets/xek/tienda/castle-turret.svg'
import '../styles/xek-tienda.css'

export default function TiendaPage() {
  const { player } = useOutletContext()
  const board = useMarketBoard()
  const h = heather(player)
  return (
    <div className="xek-tienda">
      <div className="xek-tienda-scale">
        <div className="xek-tienda-art" data-node-id="415:2677" data-name="Tienda">
<div className="absolute contents left-[12px] top-[65px]" data-node-id="415:2678">
        <div className="absolute h-[306px] left-[91px] top-[236px] w-[283px]" data-node-id="430:2579" data-name="image 39 [Vectorized]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage39Vectorized} />
        </div>
        <div className="absolute h-[133px] left-[12px] top-[65px] w-[370px]" data-node-id="415:2680" data-name="heather">
          <Link to="/character" className="xek-heather-profile" aria-label="Perfil" />
          <div className="[word-break:break-word] absolute content-stretch flex flex-col inset-[11.28%_58.11%_55.64%_25.95%] items-start leading-[normal]" data-node-id="I415:2680;217:779">
            <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="I415:2680;217:780" style={{ fontVariationSettings: '"wdth" 100' }}>
              {player?.username || 'Paquito'}
            </p>
            <p className="font-['Instrument_Sans:Regular'] font-normal min-w-full relative shrink-0 text-[#8c8383] text-[16px] w-[min-content] whitespace-pre-wrap" data-node-id="I415:2680;217:781" style={{ fontVariationSettings: '"wdth" 100' }}>{h.levelLabel}</p>
          </div>
          <div className="absolute contents inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:2680;426:1888">
            <div className="absolute inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:2680;426:1889" data-name="image 39 [Vectorized]">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage39Vectorized1} />
            </div>
          </div>
          <div className="absolute inset-[0_78.65%_40.6%_0]" data-node-id="I415:2680;217:782">
            <img alt="" className="absolute block inset-0 max-w-none size-full" height="79" src={h.face} width="79" />
          </div>
          <div className="absolute content-stretch flex gap-[16px] inset-[47.37%_0.15%_35.76%_72.16%] items-center" data-node-id="I415:2680;217:783">
            <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:2680;217:784">
              <div className="h-[22px] relative shrink-0 w-[18px]" data-node-id="I415:2680;217:785" data-name="FireSimple">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFireSimple} />
              </div>
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] relative shrink-0 text-[#060071] text-[13px] w-[14px]" data-node-id="I415:2680;217:787" style={{ fontVariationSettings: '"wdth" 100' }}>
                {h.streak}
              </p>
            </div>
            <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:2680;217:788">
              <div className="relative shrink-0 size-[22.44px]" data-node-id="I415:2680;217:789">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
              </div>
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[16px] leading-[normal] relative shrink-0 text-[#060071] text-[13px] w-[24px]" data-node-id="I415:2680;217:792" style={{ fontVariationSettings: '"wdth" 100' }}>
                {board.currentStats.gold}
              </p>
            </div>
          </div>
          <div className="absolute contents inset-[86.47%_0_-10.53%_0]" data-node-id="I415:2680;217:793" data-name="heather">
            <div className="absolute contents inset-[101.5%_0_-10.53%_0]" data-node-id="I415:2680;217:794">
              <div className="absolute bg-[#bad3ff] inset-[101.5%_0_-10.53%_0] rounded-[34px]" data-node-id="I415:2680;217:795" />
              <div className="absolute bg-[#4b6dfe] inset-[101.5%_36.39%_-10.53%_0] rounded-[34px]" data-node-id="I415:2680;217:796" />
            </div>
            <div className="[word-break:break-word] absolute content-stretch flex font-['Inter:Regular'] font-normal inset-[86.47%_0_1.5%_0] items-center justify-between leading-[normal] not-italic text-[13px] whitespace-nowrap" data-node-id="I415:2680;217:797">
              <p className="relative shrink-0 text-[#060071]" data-node-id="I415:2680;217:798">
                Barra de experiencia
              </p>
              <p className="relative shrink-0 text-[#8d8989]" data-node-id="I415:2680;217:799">
                {h.xpLabel}
              </p>
            </div>
          </div>
          <Link to="/settings" className="absolute inset-[6.77%_1.35%_62.41%_87.57%]" data-node-id="I415:2680;217:800" aria-label="Ajustes">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse33} />
            <img alt="" className="absolute left-[10px] top-[11px] h-[20px] w-[22px] max-w-none" src={imgVector} />
          </Link>
        </div>
      </div>
      <Link to="/friends" className="absolute bg-[#bad3ff] content-stretch flex h-[46px] items-start left-[16px] pl-[10px] pr-[9px] py-[7px] rounded-[13px] top-[233px] w-[51px]" data-node-id="415:2900" data-name="amigos" aria-label="Amigos">
        <div className="relative shrink-0 size-[32px]" data-node-id="415:2901" data-name="Users">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUsers} />
        </div>
      </Link>
      <div className="absolute bg-[#4b6dfe] h-[1605px] left-0 rounded-[26px] top-[297px] w-[393px]" data-node-id="415:2685" data-name="tienda tarjeta" />
      <div className="-translate-x-1/2 absolute content-stretch flex flex-col gap-[24px] items-start left-[calc(50%-0.5px)] top-[700.38px] w-[332px]" data-node-id="415:2687" data-name="Armas">
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[normal] min-w-full not-italic relative shrink-0 text-[20px] text-white w-[min-content]" data-node-id="415:2688">
          Armas
        </p>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="415:2689">
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:2690">
            <p className="[word-break:break-word] col-1 font-['Inter:Semi_Bold'] font-semibold leading-[normal] ml-[36px] mt-[27px] not-italic relative row-1 text-[36px] text-white w-[157px]" data-node-id="415:2691">
              Lobo sombrío
            </p>
            <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[36px] mt-[121px] not-italic relative row-1 text-[15px] text-white whitespace-nowrap" data-node-id="415:2692">
              Nivel 5
            </p>
            <div className="col-1 ml-[247px] mt-[35px] relative row-1 size-[18px]" data-node-id="415:2693" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
            </div>
            <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[270px] mt-[36px] not-italic relative row-1 text-[15px] text-white whitespace-nowrap" data-node-id="415:2695">
              92
            </p>
            <div className="col-1 flex h-[156px] items-center justify-center ml-0 mt-0 relative row-1 w-[330px]" data-node-id="415:2696">
              <div className="-scale-y-100 flex-none rotate-180">
                <div className="bg-[#bad3ff] h-[156px] relative rounded-[18px] w-[330px]" />
              </div>
            </div>
            <div className="col-1 flex h-[133.274px] items-center justify-center ml-[7.1px] mt-[35px] relative row-1 w-[142.666px]" data-node-id="415:2697">
              <div className="flex-none rotate-[59.59deg]">
                <div className="h-[113.991px] relative w-[87.633px]" data-name="image 35 [Vectorized]">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage35Vectorized} />
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[17px] mt-[11px] place-items-start relative row-1" data-node-id="415:2711">
              <p className="col-1 font-['Instrument_Sans:Bold'] font-bold h-[17.612px] leading-[normal] ml-0 mt-0 relative row-1 text-[#060071] text-[16px] w-[152.514px]" data-node-id="415:2712" style={{ fontVariationSettings: '"wdth" 100' }}>
                Hacha salvaje
              </p>
              <p className="col-1 font-['Instrument_Sans:Regular'] font-normal h-[27px] leading-[normal] ml-px mt-[21px] relative row-1 text-[13px] text-white w-[44px]" data-node-id="415:2713" style={{ fontVariationSettings: '"wdth" 100' }}>
                Nivel 4
              </p>
            </div>
            <div className="bg-[#ff9924] col-1 content-stretch flex h-[23.776px] items-center justify-center ml-[221px] mt-[121px] pb-[6px] pt-[5px] px-[26px] relative rounded-[42px] row-1 w-[97.216px]" data-node-id="415:2714">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:2715" style={{ fontVariationSettings: '"wdth" 100' }}>
                Comprar
              </p>
            </div>
            <div className="bg-[#060071] col-1 content-stretch flex h-[20px] items-center justify-center ml-[272px] mt-[15px] pb-[6px] pt-[5px] px-[8px] relative rounded-[42px] row-1 w-[44px]" data-node-id="415:2716">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:2717" style={{ fontVariationSettings: '"wdth" 100' }}>
                Epic
              </p>
            </div>
            <div className="col-1 content-stretch flex gap-[5px] h-[15.851px] items-center ml-[160px] mt-[125px] relative row-1 w-[36.568px]" data-node-id="415:2718">
              <div className="relative shrink-0 size-[15.851px]" data-node-id="415:2719">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup69} />
              </div>
              <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#060071] text-[15px] whitespace-nowrap" data-node-id="415:2722" style={{ fontVariationSettings: '"wdth" 100' }}>
                480
              </p>
            </div>
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[164px] mt-[76px] place-items-start relative row-1" data-node-id="415:2723">
              <div className="[word-break:break-word] col-1 font-['Instrument_Sans:Medium'] font-medium ml-[11.79px] mt-0 relative row-1 text-[#4b6dfe] text-[13px] whitespace-nowrap" data-node-id="415:2724" style={{ fontVariationSettings: '"wdth" 100' }}>
                <p className="leading-[normal] mb-0">Fuerza +11</p>
                <p className="leading-[normal]">Velocidad +6</p>
              </div>
              <div className="col-1 ml-0 mt-[4.21px] relative row-1 size-[8.425px]" data-node-id="415:2725">
                <div className="absolute inset-[-5.94%_0]">
                  <img alt="" className="block max-w-none size-full" src={imgGroup194} />
                </div>
              </div>
              <div className="col-1 ml-0 mt-[20.21px] relative row-1 size-[8.425px]" data-node-id="415:2728">
                <div className="absolute inset-[-5.94%_0]">
                  <img alt="" className="block max-w-none size-full" src={imgGroup195} />
                </div>
              </div>
            </div>
          </div>
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-px mt-[176.33px] place-items-start relative row-1" data-node-id="415:2731">
            <p className="[word-break:break-word] col-1 font-['Inter:Semi_Bold'] font-semibold leading-[normal] ml-[36px] mt-[27px] not-italic relative row-1 text-[36px] text-white w-[157px]" data-node-id="415:2732">
              Lobo sombrío
            </p>
            <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[36px] mt-[121px] not-italic relative row-1 text-[15px] text-white whitespace-nowrap" data-node-id="415:2733">
              Nivel 5
            </p>
            <div className="col-1 ml-[247px] mt-[35px] relative row-1 size-[18px]" data-node-id="415:2734" data-name="Heart">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgHeart} />
            </div>
            <p className="[word-break:break-word] col-1 font-['Inter:Regular'] font-normal leading-[normal] ml-[270px] mt-[36px] not-italic relative row-1 text-[15px] text-white whitespace-nowrap" data-node-id="415:2736">
              92
            </p>
            <div className="col-1 flex h-[156px] items-center justify-center ml-0 mt-0 relative row-1 w-[330px]" data-node-id="415:2737">
              <div className="-scale-y-100 flex-none rotate-180">
                <div className="bg-[#bad3ff] h-[156px] relative rounded-[18px] w-[330px]" />
              </div>
            </div>
            <div className="col-1 flex h-[121.48px] items-center justify-center ml-[18.11px] mt-[37.67px] relative row-1 w-[127.094px]" data-node-id="415:2738">
              <div className="-scale-y-100 flex-none rotate-[-177.37deg]">
                <div className="h-[116px] relative w-[121.891px]" data-name="image 33 [Vectorized]">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage33Vectorized} />
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[17px] mt-[11px] place-items-start relative row-1" data-node-id="415:2752">
              <p className="col-1 font-['Instrument_Sans:Bold'] font-bold h-[17.612px] leading-[normal] ml-0 mt-0 relative row-1 text-[#060071] text-[16px] w-[152.514px]" data-node-id="415:2753" style={{ fontVariationSettings: '"wdth" 100' }}>
                Espada del alba
              </p>
              <p className="col-1 font-['Instrument_Sans:Regular'] font-normal h-[27px] leading-[normal] ml-px mt-[21px] relative row-1 text-[13px] text-white w-[44px]" data-node-id="415:2754" style={{ fontVariationSettings: '"wdth" 100' }}>
                Nivel 3
              </p>
            </div>
            <div className="bg-[#ff9924] col-1 content-stretch flex h-[23.776px] items-center justify-center ml-[221px] mt-[121px] pb-[6px] pt-[5px] px-[26px] relative rounded-[42px] row-1 w-[97.216px]" data-node-id="415:2755">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:2756" style={{ fontVariationSettings: '"wdth" 100' }}>
                Comprar
              </p>
            </div>
            <div className="bg-[#060071] col-1 content-stretch flex h-[20px] items-center justify-center ml-[272px] mt-[15px] pb-[6px] pt-[5px] px-[8px] relative rounded-[42px] row-1 w-[44px]" data-node-id="415:2757">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:2758" style={{ fontVariationSettings: '"wdth" 100' }}>
                Raro
              </p>
            </div>
            <div className="col-1 content-stretch flex gap-[5px] h-[15.851px] items-center ml-[160px] mt-[125px] relative row-1 w-[36.568px]" data-node-id="415:2759">
              <div className="relative shrink-0 size-[15.851px]" data-node-id="415:2760">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup69} />
              </div>
              <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#060071] text-[15px] whitespace-nowrap" data-node-id="415:2763" style={{ fontVariationSettings: '"wdth" 100' }}>
                260
              </p>
            </div>
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[164px] mt-[76px] place-items-start relative row-1" data-node-id="415:2764">
              <div className="[word-break:break-word] col-1 font-['Instrument_Sans:Medium'] font-medium ml-[11.79px] mt-0 relative row-1 text-[#4b6dfe] text-[13px] whitespace-nowrap" data-node-id="415:2765" style={{ fontVariationSettings: '"wdth" 100' }}>
                <p className="leading-[normal] mb-0">Fuerza +8</p>
                <p className="leading-[normal]">Velocidad +2</p>
              </div>
              <div className="col-1 ml-0 mt-[4.21px] relative row-1 size-[8.425px]" data-node-id="415:2766">
                <div className="absolute inset-[-5.94%_0]">
                  <img alt="" className="block max-w-none size-full" src={imgGroup195} />
                </div>
              </div>
              <div className="col-1 ml-0 mt-[20.21px] relative row-1 size-[8.425px]" data-node-id="415:2769">
                <div className="absolute inset-[-5.94%_0]">
                  <img alt="" className="block max-w-none size-full" src={imgGroup195} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute content-stretch flex flex-col gap-[24px] items-start left-1/2 top-[378.38px] w-[333px]" data-node-id="415:2772" data-name="Pociones">
        <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[20px] text-white w-full" data-node-id="415:2773" style={{ fontVariationSettings: '"wdth" 100' }}>
          Pociones
        </p>
        <div className="content-stretch flex flex-col gap-[16px] items-end leading-[0] relative shrink-0 w-full" data-node-id="415:2774">
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2775">
            <div className="bg-[#bad3ff] col-1 h-[62px] ml-0 mt-0 relative rounded-[18px] row-1 w-[332px]" data-node-id="415:2776" />
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] h-[54.805px] inline-grid ml-[6px] mt-[3px] place-items-start relative row-1 w-[50.926px]" data-node-id="415:2777">
              <div className="col-1 flex h-[54.805px] items-center justify-center ml-0 mt-0 relative row-1 w-[50.926px]" data-node-id="415:2778">
                <div className="flex-none rotate-[34.56deg]">
                  <div className="h-[45.577px] relative w-[30.445px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup1} />
                  </div>
                </div>
              </div>
              <div className="col-1 flex h-[23.389px] items-center justify-center ml-[3.55px] mt-[30.89px] relative row-1 w-[26.346px]" data-node-id="415:2782">
                <div className="flex-none rotate-[34.56deg]">
                  <div className="h-[12.114px] relative w-[23.647px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2} />
                  </div>
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] col-1 content-stretch flex flex-col font-['Instrument_Sans:Medium'] font-medium items-start leading-[normal] ml-[63px] mt-[12px] relative row-1 w-[130px]" data-node-id="415:2784">
              <p className="relative shrink-0 text-[#060071] text-[16px] w-full" data-node-id="415:2785" style={{ fontVariationSettings: '"wdth" 100' }}>
                Poción de vida
              </p>
              <p className="relative shrink-0 text-[#4b6dfe] text-[13px] w-full" data-node-id="415:2786" style={{ fontVariationSettings: '"wdth" 100' }}>
                Recupera 35 de vida
              </p>
            </div>
            <div className="bg-[#ff9924] col-1 content-stretch flex h-[25px] items-center justify-center ml-[243px] mt-[30px] pb-[6px] pl-[12px] pr-[8px] pt-[3px] relative rounded-[12px] row-1 w-[77.108px]" data-node-id="415:2787">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:2788" style={{ fontVariationSettings: '"wdth" 100' }}>
                Comprar
              </p>
            </div>
            <div className="col-1 content-stretch flex gap-[5px] h-[16px] items-center ml-[276px] mt-[7px] relative row-1 w-[44px]" data-node-id="415:2789">
              <div className="relative shrink-0 size-[14.238px]" data-node-id="415:2790">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup70} />
              </div>
              <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#060071] text-[13px] whitespace-nowrap" data-node-id="415:2793" style={{ fontVariationSettings: '"wdth" 100' }}>
                480
              </p>
            </div>
          </div>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2794">
            <div className="bg-[#bad3ff] col-1 h-[62px] ml-0 mt-0 relative rounded-[18px] row-1 w-[332px]" data-node-id="415:2795" />
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] h-[59.249px] inline-grid ml-[2px] mt-[2.63px] place-items-start relative row-1 w-[54.24px]" data-node-id="415:2796">
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] h-[30.995px] inline-grid ml-[10.76px] mt-0 place-items-start relative row-1 w-[25.519px]" data-node-id="415:2797">
                <div className="col-1 flex h-[30.995px] items-center justify-center ml-0 mt-0 relative row-1 w-[25.519px]" data-node-id="415:2798">
                  <div className="-scale-y-100 flex-none rotate-[-149.23deg]">
                    <div className="h-[28.49px] relative w-[12.736px]">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup3} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-1 flex h-[48.498px] items-center justify-center ml-0 mt-[12.51px] relative row-1 w-[47.837px]" data-node-id="415:2801">
                <div className="-scale-y-100 flex-none rotate-[30.77deg]">
                  <div className="h-[36.087px] relative w-[34.188px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPolygon1} />
                  </div>
                </div>
              </div>
              <div className="col-1 flex h-[28.952px] items-center justify-center ml-[4.75px] mt-[23.91px] relative row-1 w-[30.932px]" data-node-id="415:2802">
                <div className="-scale-y-100 flex-none rotate-[30.77deg]">
                  <div className="h-[18.993px] relative w-[24.691px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPolygon2} />
                  </div>
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] col-1 content-stretch flex flex-col font-['Instrument_Sans:Medium'] font-medium items-start leading-[normal] ml-[63px] mt-[12px] relative row-1 w-[130px]" data-node-id="415:2803">
              <p className="relative shrink-0 text-[#060071] text-[16px] w-full" data-node-id="415:2804" style={{ fontVariationSettings: '"wdth" 100' }}>
                Poción de vida
              </p>
              <p className="relative shrink-0 text-[#4b6dfe] text-[13px] w-full" data-node-id="415:2805" style={{ fontVariationSettings: '"wdth" 100' }}>
                Recupera 35 de vida
              </p>
            </div>
            <div className="bg-[#ff9924] col-1 content-stretch flex h-[25px] items-center justify-center ml-[243px] mt-[30px] pb-[6px] pl-[12px] pr-[8px] pt-[3px] relative rounded-[12px] row-1 w-[77.108px]" data-node-id="415:2806">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:2807" style={{ fontVariationSettings: '"wdth" 100' }}>
                Comprar
              </p>
            </div>
            <div className="col-1 content-stretch flex gap-[5px] h-[16px] items-center ml-[276px] mt-[7px] relative row-1 w-[44px]" data-node-id="415:2808">
              <div className="relative shrink-0 size-[14.238px]" data-node-id="415:2809">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup70} />
              </div>
              <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#060071] text-[13px] whitespace-nowrap" data-node-id="415:2812" style={{ fontVariationSettings: '"wdth" 100' }}>
                480
              </p>
            </div>
          </div>
          <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2813">
            <div className="bg-[#bad3ff] col-1 h-[62px] ml-0 mt-0 relative rounded-[18px] row-1 w-[332px]" data-node-id="415:2814" />
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] h-[54.805px] inline-grid ml-[6px] mt-[3px] place-items-start relative row-1 w-[50.926px]" data-node-id="415:2815">
              <div className="col-1 flex h-[54.805px] items-center justify-center ml-0 mt-0 relative row-1 w-[50.926px]" data-node-id="415:2816">
                <div className="flex-none rotate-[34.56deg]">
                  <div className="h-[45.577px] relative w-[30.445px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup1} />
                  </div>
                </div>
              </div>
              <div className="col-1 flex h-[23.389px] items-center justify-center ml-[3.55px] mt-[30.89px] relative row-1 w-[26.346px]" data-node-id="415:2820">
                <div className="flex-none rotate-[34.56deg]">
                  <div className="h-[12.114px] relative w-[23.647px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup2} />
                  </div>
                </div>
              </div>
            </div>
            <div className="[word-break:break-word] col-1 content-stretch flex flex-col font-['Instrument_Sans:Medium'] font-medium items-start leading-[normal] ml-[63px] mt-[12px] relative row-1 w-[130px]" data-node-id="415:2822">
              <p className="relative shrink-0 text-[#060071] text-[16px] w-full" data-node-id="415:2823" style={{ fontVariationSettings: '"wdth" 100' }}>
                Poción de vida
              </p>
              <p className="relative shrink-0 text-[#4b6dfe] text-[13px] w-full" data-node-id="415:2824" style={{ fontVariationSettings: '"wdth" 100' }}>
                Recupera 35 de vida
              </p>
            </div>
            <div className="bg-[#ff9924] col-1 content-stretch flex h-[25px] items-center justify-center ml-[243px] mt-[30px] pb-[6px] pl-[12px] pr-[8px] pt-[3px] relative rounded-[12px] row-1 w-[77.108px]" data-node-id="415:2825">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:2826" style={{ fontVariationSettings: '"wdth" 100' }}>
                Comprar
              </p>
            </div>
            <div className="col-1 content-stretch flex gap-[5px] h-[16px] items-center ml-[276px] mt-[7px] relative row-1 w-[44px]" data-node-id="415:2827">
              <div className="relative shrink-0 size-[14.238px]" data-node-id="415:2828">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup70} />
              </div>
              <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#060071] text-[13px] whitespace-nowrap" data-node-id="415:2831" style={{ fontVariationSettings: '"wdth" 100' }}>
                480
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="-translate-x-1/2 absolute content-stretch flex flex-col gap-[24px] items-center left-1/2 top-[1139.86px] w-[337px]" data-node-id="415:2832" data-name="Armaduras">
        <p className="[word-break:break-word] font-['Inter:Semi_Bold'] font-semibold leading-[normal] min-w-full not-italic relative shrink-0 text-[20px] text-white w-[min-content]" data-node-id="415:2833">
          Armaduras
        </p>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="415:2834">
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:2835">
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:2836">
              <div className="bg-[#bad3ff] col-1 h-[450px] ml-[43px] mt-[9px] relative rounded-[30px] row-1 w-[294px]" data-node-id="415:2837" />
              <div className="bg-[#bad3ff] col-1 h-[450px] ml-0 mt-[11px] relative rounded-[30px] row-1 w-[294px]" data-node-id="415:2838" />
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[20px] mt-0 place-items-start relative row-1" data-node-id="415:2839">
                <div className="bg-[#060071] col-1 h-[472px] ml-0 mt-0 relative rounded-[30px] row-1 w-[294px]" data-node-id="415:2840" />
                <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[18px] mt-[17px] place-items-start relative row-1 text-white" data-node-id="415:2841">
                  <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[100.00499725341797%] ml-0 mt-0 relative row-1 text-[32px] w-[171px]" data-node-id="415:2842" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Coraza del Guardián
                  </p>
                  <p className="col-1 font-['Instrument_Sans:Regular'] font-normal leading-[normal] ml-px mt-[78px] relative row-1 text-[15px] whitespace-nowrap" data-node-id="415:2843" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Nivel 4
                  </p>
                </div>
                <div className="bg-[#fff38c] col-1 content-stretch flex h-[39px] items-center justify-center ml-[118px] mt-[415px] pb-[9px] pl-[75px] pr-[74px] pt-[10px] relative rounded-[30px] row-1 w-[154px]" data-node-id="415:2844">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[16px] text-black whitespace-nowrap" data-node-id="415:2845" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Comprar
                  </p>
                </div>
                <div className="col-1 content-stretch flex gap-[5px] h-[15.851px] items-center ml-[28px] mt-[429px] relative row-1 w-[36.568px]" data-node-id="415:2846">
                  <div className="relative shrink-0 size-[19.851px]" data-node-id="415:2847">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup71} />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[16px] text-white whitespace-nowrap" data-node-id="415:2850" style={{ fontVariationSettings: '"wdth" 100' }}>
                    340
                  </p>
                </div>
                <div className="col-1 h-[230px] ml-[25px] mt-[120.14px] relative row-1 w-[247px]" data-node-id="415:2851" data-name="image 42 [Vectorized]">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage42Vectorized} />
                </div>
              </div>
            </div>
            <div className="bg-white col-1 content-stretch flex h-[20px] items-center justify-center ml-[235px] mt-[28px] pb-[6px] pt-[5px] px-[8px] relative rounded-[42px] row-1 w-[57px]" data-node-id="415:2877">
              <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[#060071] text-[13px] whitespace-nowrap" data-node-id="415:2878" style={{ fontVariationSettings: '"wdth" 100' }}>
                Epic
              </p>
            </div>
          </div>
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[167px] mt-[363px] place-items-start relative row-1" data-node-id="415:2879">
            <div className="[word-break:break-word] col-1 font-['Instrument_Sans:Medium'] font-medium ml-[11.79px] mt-0 relative row-1 text-[13px] text-white whitespace-nowrap" data-node-id="415:2880" style={{ fontVariationSettings: '"wdth" 100' }}>
              <p className="leading-[normal] mb-0">Vida +18</p>
              <p className="leading-[normal]">Estamina +5</p>
            </div>
            <div className="col-1 ml-0 mt-[4.21px] relative row-1 size-[8.425px]" data-node-id="415:2881">
              <div className="absolute inset-[-5.94%_0]">
                <img alt="" className="block max-w-none size-full" src={imgGroup196} />
              </div>
            </div>
            <div className="col-1 ml-0 mt-[20.21px] relative row-1 size-[8.425px]" data-node-id="415:2884">
              <div className="absolute inset-[-5.94%_0]">
                <img alt="" className="block max-w-none size-full" src={imgGroup196} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute content-stretch flex gap-[8px] items-center leading-[0] left-[27px] top-[311px]" data-node-id="415:2887" data-name="Sección de filtros">
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2888">
          <div className="bg-[#bad3ff] col-1 content-stretch flex h-[25px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[49px]" data-node-id="415:2889">
            <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#4b6dfe] text-[16px] whitespace-nowrap" data-node-id="415:2890" style={{ fontVariationSettings: '"wdth" 100' }}>
              Todo
            </p>
          </div>
        </div>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2891">
          <div className="border border-[#bad3ff] border-solid col-1 content-stretch flex h-[25px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[89px]" data-node-id="415:2892">
            <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#bad3ff] text-[16px] whitespace-nowrap" data-node-id="415:2893" style={{ fontVariationSettings: '"wdth" 100' }}>
              Pociones
            </p>
          </div>
        </div>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2894">
          <div className="border border-[#bad3ff] border-solid col-1 content-stretch flex h-[25.375px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[82.167px]" data-node-id="415:2895">
            <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#bad3ff] text-[16px] whitespace-nowrap" data-node-id="415:2896" style={{ fontVariationSettings: '"wdth" 100' }}>
              Armas
            </p>
          </div>
        </div>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:2897">
          <div className="border border-[#bad3ff] border-solid col-1 content-stretch flex h-[25px] items-center justify-center ml-0 mt-0 p-[8px] relative rounded-[30px] row-1 w-[97px]" data-node-id="415:2898">
            <p className="[word-break:break-word] font-['Instrument_Sans:Regular'] font-normal leading-[normal] relative shrink-0 text-[#bad3ff] text-[16px] whitespace-nowrap" data-node-id="415:2899" style={{ fontVariationSettings: '"wdth" 100' }}>
              Armadura
            </p>
          </div>
        </div>
      </div>
      <div className="absolute bg-[#4b6dfe] content-stretch flex h-[46px] items-center justify-center left-[324px] pl-[10px] pr-[9px] py-[7px] rounded-[13px] top-[233px] w-[51px]" data-node-id="613:4465">
        <div className="relative shrink-0 size-[32px]" data-node-id="613:4466" data-name="CastleTurret">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgCastleTurret} />
        </div>
      </div>
      {board.feedback ? <p className="xek-live-feedback">{board.feedback}</p> : null}
      <div className="xek-live-panel">
        <p className="xek-live-gold">{board.currentStats.gold} oro</p>
        {board.marketError ? <p className="xek-live-error" role="alert">{board.marketError}</p> : null}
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
      </div>
    </div>
  )
}
