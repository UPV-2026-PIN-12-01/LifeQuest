import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import TaskFormModal from '../components/home/TaskFormModal.jsx'
import LogrosSheet from '../components/xek/LogrosSheet.jsx'
import { useWeekTasks } from '../hooks/useWeekTasks.js'
import { heather } from '../utils/heather.js'
import { getChallenges } from '../services/challenges.js'
import { weekRangeLabel } from '../utils/week.js'
import '../styles/xek-live.css'
import imgImage39Vectorized from '../assets/xek/dashboard/image39.svg'
import imgFireSimple from '../assets/xek/dashboard/fire-simple.svg'
import imgGroup68 from '../assets/xek/dashboard/group68.svg'
import imgEllipse33 from '../assets/xek/dashboard/ellipse33.svg'
import imgVector from '../assets/xek/dashboard/vector.svg'
import imgPraderaDashboard from '../assets/xek/dashboard/pradera-dashboard.svg'
import imgUnion from '../assets/xek/dashboard/union.svg'
import '../styles/home.css'
import '../styles/xek-dashboard.css'

const DIFFICULTY_LABEL = { high: 'Difícil', medium: 'Media', low: 'Fácil' }
const CHART_BAR_MAX = 129
const CHART_BAR_BASE = 1431.29
const CHART_BAR_LEFT = [-99.94, -59.44, -17.94, 23.06, 64.56, 105.06, 147.06]
const CHART_BAR_WIDTH = [35, 34, 35, 35, 34, 35, 35]

function chartBars(xpByDay) {
  const peak = Math.max(5, ...xpByDay.map((day) => day.count))
  return xpByDay.map((day, index) => {
    const height = Math.round((day.count / peak) * CHART_BAR_MAX)
    return {
      key: day.iso,
      height,
      width: CHART_BAR_WIDTH[index],
      left: CHART_BAR_LEFT[index],
      top: CHART_BAR_BASE - height,
    }
  })
}

export default function DashboardPage({ embedded = false, onLogros }) {
  const { player } = useOutletContext()
  const [adding, setAdding] = useState(false)
  const [logrosOpen, setLogrosOpen] = useState(false)
  const [challengeCount, setChallengeCount] = useState(0)
  const [weekOffset, setWeekOffset] = useState(0)
  const { weekStart, summary, reload } = useWeekTasks(weekOffset)
  const activityTotal = summary.work + summary.study
  const workShare = activityTotal > 0 ? summary.work / activityTotal : 0
  const bars = chartBars(summary.xpByDay)
  const h = heather(player)
  useEffect(() => {
    getChallenges(false).then((items) => setChallengeCount(items.length)).catch(() => {})
  }, [])
  return (
    <div className={`xek-dashboard${embedded ? ' is-sheet' : ''}`}>
      <div className="xek-dashboard-scale">
        <div className="xek-dashboard-art" data-node-id="415:2564" data-name="Perfil - dashboard">
      {embedded ? null : (
<div className="absolute h-[133px] left-[16px] top-[67px] w-[370px]" data-node-id="415:2598" data-name="heather">
        <Link to="/character" className="xek-heather-profile" aria-label="Perfil" />
        <div className="[word-break:break-word] absolute content-stretch flex flex-col inset-[11.28%_58.11%_55.64%_25.95%] items-start leading-[normal]" data-node-id="I415:2598;217:779">
          <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="I415:2598;217:780" style={{ fontVariationSettings: '"wdth" 100' }}>
            {h.name}
          </p>
          <p className="font-['Instrument_Sans:Regular'] font-normal min-w-full relative shrink-0 text-[#8c8383] text-[16px] w-[min-content] whitespace-pre-wrap" data-node-id="I415:2598;217:781" style={{ fontVariationSettings: '"wdth" 100' }}>{`Nivel ${h.level}`}</p>
        </div>
        <div className="absolute contents inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:2598;426:1888">
          <div className="absolute inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:2598;426:1889" data-name="image 39 [Vectorized]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage39Vectorized} />
          </div>
        </div>
        <div className="xek-dashboard-avatar" data-node-id="I415:2598;217:782">
          <img alt="" height="79" src={h.face} width="79" />
        </div>
        <div className="absolute content-stretch flex gap-[16px] inset-[47.37%_0.15%_35.76%_72.16%] items-center" data-node-id="I415:2598;217:783">
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:2598;217:784">
            <div className="h-[22px] relative shrink-0 w-[18px]" data-node-id="I415:2598;217:785" data-name="FireSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFireSimple} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] relative shrink-0 text-[13px] text-black w-[14px]" data-node-id="I415:2598;217:787" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.streak}
            </p>
          </div>
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:2598;217:788">
            <div className="relative shrink-0 size-[22.44px]" data-node-id="I415:2598;217:789">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[16px] leading-[normal] relative shrink-0 text-[13px] text-black w-[24px]" data-node-id="I415:2598;217:792" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.gold}
            </p>
          </div>
        </div>
        <div className="absolute contents inset-[86.47%_0_-10.53%_0]" data-node-id="I415:2598;217:793" data-name="heather">
          <div className="absolute contents inset-[101.5%_0_-10.53%_0]" data-node-id="I415:2598;217:794">
            <div className="absolute bg-[#9d9d9d] inset-[101.5%_0_-10.53%_0] rounded-[34px]" data-node-id="I415:2598;217:795" />
            <div
              className="xek-dashboard-xp-fill"
              data-node-id="I415:2598;217:796"
              style={{ right: `${Math.max(0, 100 - h.xpPercent)}%` }}
            />
          </div>
          <div className="[word-break:break-word] absolute content-stretch flex font-['Inter:Regular'] font-normal inset-[86.47%_0_1.5%_0] items-center justify-between leading-[normal] not-italic text-[13px] whitespace-nowrap" data-node-id="I415:2598;217:797">
            <p className="relative shrink-0 text-[#060071]" data-node-id="I415:2598;217:798">
              Barra de experiencia
            </p>
            <p className="relative shrink-0 text-[#8d8989]" data-node-id="I415:2598;217:799">
              {h.xpLabel}
            </p>
          </div>
        </div>
        <Link to="/settings" className="absolute inset-[6.77%_1.35%_62.41%_87.57%]" data-node-id="I415:2598;217:800" aria-label="Ajustes">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse33} />
          <img alt="" className="absolute left-[10px] top-[11px] h-[20px] w-[22px] max-w-none" src={imgVector} />
        </Link>
      </div>
      )}
      <div className={`absolute h-[1791.5px] left-[-65px] w-[514px] ${embedded ? 'top-0' : 'top-[123px]'}`} data-node-id="415:2602" data-name="Pradera dashboard">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPraderaDashboard} />
      </div>
      <nav className="xek-dashboard-week-nav" aria-label="Navegar por semanas">
        <div className="xek-dashboard-week-nav-row">
          <button
            type="button"
            className="xek-dashboard-week-nav-button"
            aria-label="Semana anterior"
            onClick={() => setWeekOffset((offset) => offset - 1)}
          >
            ‹
          </button>
          <p aria-live="polite">Semana: {weekRangeLabel(weekStart).replace('–', '-')}</p>
          <button
            type="button"
            className="xek-dashboard-week-nav-button"
            aria-label="Semana siguiente"
            onClick={() => setWeekOffset((offset) => offset + 1)}
          >
            ›
          </button>
        </div>
        {weekOffset !== 0 ? (
          <button
            type="button"
            className="xek-dashboard-week-current"
            onClick={() => setWeekOffset(0)}
          >
            Esta semana
          </button>
        ) : null}
      </nav>
      <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[151px] text-white top-[185px] whitespace-nowrap" data-node-id="458:3877" data-name="Títulos">
        <p className="absolute left-[250px] text-[24px] top-[185px]" data-node-id="415:2607" style={{ fontVariationSettings: '"wdth" 100' }}>
          Dashboard
        </p>
      </div>
      {embedded ? null : (
      <div className="absolute contents left-0 top-[1776px]" data-node-id="458:3879" data-name="Logros">
        <div className="absolute h-[286px] left-0 top-[1776px] w-[403px]" data-node-id="415:2608" data-name="Union">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUnion} />
        </div>
        <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[281.5px] text-[#060071] text-[24px] top-[1831px] whitespace-nowrap" data-node-id="415:2610" style={{ fontVariationSettings: '"wdth" 100' }}>
          Logros
        </p>
        <button
          type="button"
          className="xek-dashboard-logros-open"
          aria-label="Logros"
          onClick={() => (onLogros ? onLogros() : setLogrosOpen(true))}
        />
      </div>
      )}
      <div className="-translate-x-1/2 absolute contents left-[calc(50%+5.12px)] top-[240px]" data-node-id="415:2611" data-name="Dashboard">
        <div className="-translate-x-1/2 absolute contents left-[calc(50%+89px)] top-[1622.29px]" data-node-id="415:2663" data-name="No superados">
          <div className="-translate-x-1/2 absolute bg-[#ff9924] h-[113px] left-[calc(50%+89px)] rounded-[21px] top-[1622.29px] w-[188px]" data-node-id="415:2664" />
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold h-[51px] leading-[normal] left-[calc(50%+11.66px)] text-[#060071] text-[24px] top-[1629.29px] w-[154.684px]" data-node-id="415:2665" style={{ fontVariationSettings: '"wdth" 100' }}>
            No superados
          </p>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold h-[42.922px] leading-[normal] left-[calc(50%+141.35px)] text-[#060071] text-[40px] top-[1679.29px] w-[28.557px]" data-node-id="415:2666" style={{ fontVariationSettings: '"wdth" 100' }}>
            {summary.notDone}
          </p>
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%-101.5px)] top-[1497px]" data-node-id="415:2647" data-name="Desafíos creados">
          <div className="-translate-x-1/2 absolute bg-[#ff9924] h-[238px] left-[calc(50%-101.5px)] rounded-[21px] top-[1497px] w-[167px]" data-node-id="415:2648" />
          <div className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold h-[104.31px] leading-[0] left-[calc(50%-170.2px)] text-[#060071] text-[24px] top-[1513.29px] w-[124.722px]" data-node-id="415:2649" style={{ fontVariationSettings: '"wdth" 100' }}>
            <p className="leading-[normal] mb-0">Desafíos</p>
            <p className="leading-[normal]">creados</p>
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold h-[44px] leading-[normal] left-[calc(50%-62px)] text-[#060071] text-[40px] top-[1674px] w-[25px]" data-node-id="415:2650" style={{ fontVariationSettings: '"wdth" 100' }}>
            {challengeCount}
          </p>
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%+89px)] top-[1497.29px]" data-node-id="415:2659" data-name="Completos">
          <div className="-translate-x-1/2 absolute bg-[#ff9924] h-[113px] left-[calc(50%+89px)] rounded-[21px] top-[1497.29px] w-[188px]" data-node-id="415:2660" />
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold h-[51px] leading-[normal] left-[calc(50%+10.47px)] text-[#060071] text-[24px] top-[1510.29px] w-[154.684px]" data-node-id="415:2661" style={{ fontVariationSettings: '"wdth" 100' }}>
            Completos
          </p>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold h-[42.922px] leading-[normal] left-[calc(50%+130.65px)] text-[#060071] text-[40px] top-[1559.48px] w-[28.557px]" data-node-id="415:2662" style={{ fontVariationSettings: '"wdth" 100' }}>
            {summary.completed}
          </p>
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%+1px)] top-[1172.29px]" data-node-id="415:2619" data-name="Tareas completadas por día">
          <div className="-translate-x-1/2 absolute flex h-[313px] items-center justify-center left-[calc(50%+1px)] top-[1172.29px] w-[364px]" data-node-id="415:2620">
            <div className="-scale-y-100 flex-none rotate-180">
              <div className="bg-[#bad3ff] h-[313px] relative rounded-[27px] w-[364px]" />
            </div>
          </div>
          <div className="-translate-x-1/2 absolute contents left-[calc(50%-0.1px)] top-[1302.29px]" data-node-id="415:2621">
            <div className="-translate-x-1/2 absolute contents left-[calc(50%+25.06px)] top-[1302.29px]" data-node-id="415:2622">
              <div className="-translate-x-1/2 absolute contents left-[calc(50%+23.56px)] top-[1302.29px]" data-node-id="415:2623">
                {bars.map((bar) => (
                  <div
                    key={bar.key}
                    className="xek-dashboard-chart-bar"
                    style={{
                      height: bar.height,
                      width: bar.width,
                      left: `calc(50% + ${bar.left}px)`,
                      top: bar.top,
                    }}
                  />
                ))}
              </div>
              <div className="-translate-x-1/2 [word-break:break-word] absolute contents font-['Instrument_Sans:Medium'] font-medium leading-[normal] left-[calc(50%+28.56px)] text-[#060071] text-[13px] top-[1434.24px]" data-node-id="415:2631">
                <p className="absolute h-[15px] left-[calc(50%-110.44px)] top-[1434.29px] w-[24px]" data-node-id="415:2632" style={{ fontVariationSettings: '"wdth" 100' }}>
                  lun
                </p>
                <p className="absolute h-[14.137px] left-[calc(50%-69.38px)] top-[1434.24px] w-[27.332px]" data-node-id="415:2633" style={{ fontVariationSettings: '"wdth" 100' }}>
                  mar
                </p>
                <p className="absolute h-[14.137px] left-[calc(50%-26.96px)] top-[1434.24px] w-[26.389px]" data-node-id="415:2634" style={{ fontVariationSettings: '"wdth" 100' }}>
                  mie
                </p>
                <p className="absolute h-[14.137px] left-[calc(50%+15.45px)] top-[1434.24px] w-[20.734px]" data-node-id="415:2635" style={{ fontVariationSettings: '"wdth" 100' }}>
                  jue
                </p>
                <p className="absolute h-[14.137px] left-[calc(50%+56.92px)] top-[1434.24px] w-[19.792px]" data-node-id="415:2636" style={{ fontVariationSettings: '"wdth" 100' }}>
                  vie
                </p>
                <p className="absolute h-[14.137px] left-[calc(50%+93.67px)] top-[1434.24px] w-[24.504px]" data-node-id="415:2637" style={{ fontVariationSettings: '"wdth" 100' }}>
                  sab
                </p>
                <p className="absolute h-[14px] left-[calc(50%+133.56px)] top-[1434.29px] w-[34px]" data-node-id="415:2638" style={{ fontVariationSettings: '"wdth" 100' }}>
                  dom
                </p>
              </div>
            </div>
            <div className="-translate-x-1/2 [word-break:break-word] absolute contents font-['Instrument_Sans:Medium'] font-medium leading-[normal] left-[calc(50%-163.9px)] text-[#060071] text-[10px] top-[1302.29px]" data-node-id="415:2639">
              <p className="absolute left-[calc(50%-167.76px)] top-[1419.29px] w-[7.721px]" data-node-id="415:2640" style={{ fontVariationSettings: '"wdth" 100' }}>
                0
              </p>
              <p className="absolute left-[calc(50%-167.76px)] top-[1302.29px] w-[6.618px]" data-node-id="415:2641" style={{ fontVariationSettings: '"wdth" 100' }}>
                5
              </p>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[calc(50%-159px)] text-[#060071] text-[24px] top-[1197px] w-[321px]" data-node-id="415:2642" style={{ fontVariationSettings: '"wdth" 100' }}>
            Tareas completadas por día
          </p>
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%-101.5px)] top-[1048.29px]" data-node-id="415:2655" data-name="Añadir tarea">
          <div className="-translate-x-1/2 absolute bg-[#fff38c] h-[113px] left-[calc(50%-101.5px)] rounded-[21px] top-[1048.29px] w-[167px]" data-node-id="415:2656" />
          <div className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold h-[50.806px] leading-[0] left-[calc(50%-171.26px)] text-[#060071] text-[24px] top-[1061.43px] w-[124.722px]" data-node-id="415:2657" style={{ fontVariationSettings: '"wdth" 100' }}>
            <p className="leading-[normal] mb-0">Añadir</p>
            <p className="leading-[normal]">tarea</p>
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold h-[42.922px] leading-[normal] left-[calc(50%-64.51px)] text-[#060071] text-[40px] top-[1110.48px] w-[25.367px]" data-node-id="415:2658" style={{ fontVariationSettings: '"wdth" 100' }}>
            +
          </p>
          <button
            type="button"
            className="absolute left-[calc(50%-185px)] top-[1048px] z-[5] h-[113px] w-[167px] border-0 bg-transparent cursor-pointer"
            aria-label="Añadir tarea"
            onClick={() => setAdding(true)}
          />
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%+88.81px)] top-[960.29px]" data-node-id="415:2651" data-name="Dificultad frecuente">
          <div className="-translate-x-1/2 absolute bg-[#bad3ff] h-[201px] left-[calc(50%+88.81px)] rounded-[21px] top-[960.29px] w-[187.625px]" data-node-id="415:2652" />
          <div className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold h-[90.372px] leading-[0] left-[calc(50%+10.44px)] text-[#060071] text-[24px] top-[983.66px] w-[140.125px]" data-node-id="415:2653" style={{ fontVariationSettings: '"wdth" 100' }}>
            <p className="leading-[normal] mb-0">Dificultad</p>
            <p className="leading-[normal]">frecuente</p>
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold h-[52px] leading-[normal] left-[calc(50%+49px)] text-[#060071] text-[40px] top-[1101px] w-[116px]" data-node-id="415:2654" style={{ fontVariationSettings: '"wdth" 100' }}>
            {DIFFICULTY_LABEL[summary.frequent] ?? '—'}
          </p>
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%+88.5px)] top-[841.29px]" data-node-id="415:2667" data-name="Completas">
          <div className="-translate-x-1/2 absolute bg-[#bad3ff] h-[108px] left-[calc(50%+88.5px)] rounded-[21px] top-[841.29px] w-[187px]" data-node-id="415:2668" />
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold h-[24.279px] leading-[normal] left-[calc(50%+9.67px)] text-[#060071] text-[24px] top-[853.85px] w-[152.778px]" data-node-id="415:2669" style={{ fontVariationSettings: '"wdth" 100' }}>
            Completas
          </p>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold h-[41.023px] leading-[normal] left-[calc(50%+130.67px)] text-[#060071] text-[40px] top-[900.73px] w-[29.333px]" data-node-id="415:2670" style={{ fontVariationSettings: '"wdth" 100' }}>
            {summary.completed}
          </p>
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%-100.5px)] top-[841px]" data-node-id="415:2643" data-name="Sin completar">
          <div className="-translate-x-1/2 absolute bg-[#bad3ff] h-[196px] left-[calc(50%-100.5px)] rounded-[21px] top-[841px] w-[169px]" data-node-id="415:2644" />
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold h-[88.124px] leading-[normal] left-[calc(50%-171.1px)] text-[#060071] text-[24px] top-[863.79px] w-[126.215px]" data-node-id="415:2645" style={{ fontVariationSettings: '"wdth" 100' }}>
            Sin completar
          </p>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold h-[74.45px] leading-[normal] left-[calc(50%-63.06px)] text-[#060071] text-[40px] top-[948.88px] w-[25.671px]" data-node-id="415:2646" style={{ fontVariationSettings: '"wdth" 100' }}>
            {summary.pending}
          </p>
        </div>
        <div className="-translate-x-1/2 absolute contents left-[calc(50%-1.5px)] top-[704.29px]" data-node-id="415:2612" data-name="Tareas activas">
          <div className="-translate-x-1/2 absolute contents left-[calc(50%-1.5px)] top-[704.29px]" data-node-id="415:2613">
            <div className="-translate-x-1/2 absolute bg-[#bad3ff] h-[129px] left-[calc(50%-1.5px)] rounded-[21px] top-[704.29px] w-[367px]" data-node-id="415:2614" />
            <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[calc(50%-159.93px)] text-[#060071] text-[24px] top-[718.29px] w-[181.22px]" data-node-id="415:2615" style={{ fontVariationSettings: '"wdth" 100' }}>
              Tareas activas
            </p>
            <p className="[word-break:break-word] absolute font-['Instrument_Sans:Bold'] font-bold leading-[normal] left-[calc(50%+94.24px)] text-[#060071] text-[40px] top-[775.29px] w-[70.665px]" data-node-id="415:2616" style={{ fontVariationSettings: '"wdth" 100' }}>
              {summary.pending}/{summary.total || 0}
            </p>
          </div>
        </div>
        <div className="-translate-x-1/2 absolute contents h-[518.744px] left-[calc(50%+5.12px)] top-[240px] w-[491.115px]" data-node-id="415:2671" data-name="Gráfico">
          <div className="-translate-x-1/2 absolute flex items-center justify-center left-[calc(50%+0.29px)] size-[448.581px] top-[240px]" data-node-id="415:2672">
            <div className="flex-none rotate-[14.54deg]">
              <div className="relative size-[368px]" data-name="gráfico">
                <svg
                  aria-label={`Tareas completadas: Trabajo ${summary.work}, Estudio ${summary.study}`}
                  className="absolute block inset-0 size-full"
                  role="img"
                  viewBox="0 0 368 368"
                >
                  <circle
                    cx="184"
                    cy="184"
                    r="112.173"
                    fill="none"
                    stroke={activityTotal > 0 ? '#fff' : 'rgba(255, 255, 255, 0.35)'}
                    strokeWidth="60"
                  />
                  {workShare > 0 ? (
                    <circle
                      cx="184"
                      cy="184"
                      r="112.173"
                      fill="none"
                      pathLength="100"
                      stroke="#060071"
                      strokeDasharray={`${workShare * 100} ${100 - workShare * 100}`}
                      strokeWidth="60"
                      transform="rotate(-90 184 184)"
                    />
                  ) : null}
                </svg>
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium leading-[normal] left-[calc(50%-160.71px)] text-[#060071] text-[20px] top-[656.29px] whitespace-nowrap" data-node-id="415:2617" style={{ fontVariationSettings: '"wdth" 100' }}>
            Trabajo {summary.work}
          </p>
          <p className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium leading-[normal] left-[calc(50%+90px)] text-[20px] text-white top-[661px] whitespace-nowrap" data-node-id="415:2618" style={{ fontVariationSettings: '"wdth" 100' }}>
            Estudio {summary.study}
          </p>
        </div>
      </div>
      {embedded || !logrosOpen ? null : (
        <div className="xek-dashboard-logros-layer">
          <button type="button" className="xek-dashboard-logros-dismiss" onClick={() => setLogrosOpen(false)}>
            Cerrar
          </button>
          <LogrosSheet />
        </div>
      )}
      {adding ? (
        <TaskFormModal
          player={player}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            reload()
          }}
        />
      ) : null}
        </div>
      </div>
    </div>
  )
}
