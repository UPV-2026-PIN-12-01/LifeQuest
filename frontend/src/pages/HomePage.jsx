import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import HomeLiveAgenda from '../components/xek/HomeLiveAgenda.jsx'
import HomeMonthCalendar from '../components/home/HomeMonthCalendar.jsx'
import HomeWeekCalendar from '../components/home/HomeWeekCalendar.jsx'
import { useWeekTasks } from '../hooks/useWeekTasks.js'
import { heather } from '../utils/heather.js'
import { addDays, startOfWeek, toIsoDate } from '../utils/week.js'
import '../styles/xek-live.css'
import imgPradera from '../assets/xek/home/pradera.svg'
import imgVector20 from '../assets/xek/home/vector20.svg'
import imgGroup91 from '../assets/xek/home/group91.svg'
import imgVector from '../assets/xek/home/vector.svg'
import imgArrowUpRight from '../assets/xek/home/arrow-up-right.svg'
import imgVector1 from '../assets/xek/home/vector1.svg'
import imgGroup92 from '../assets/xek/home/group92.svg'
import imgVector21 from '../assets/xek/home/vector21.svg'
import imgUnion from '../assets/xek/home/union.svg'
import imgFrame112 from '../assets/xek/home/frame112.svg'
import imgArrow1 from '../assets/xek/home/arrow1.svg'
import imgImage53Vectorized from '../assets/xek/home/image53.svg'
import imgEllipse12 from '../assets/xek/home/ellipse12.svg'
import imgVector18 from '../assets/xek/home/vector18.svg'
import imgVector19 from '../assets/xek/home/vector19.svg'
import imgBanner from '../assets/xek/home/banner.svg'
import imgImage39Vectorized from '../assets/xek/home/image39.svg'
import imgFireSimple from '../assets/xek/home/fire-simple.svg'
import imgGroup68 from '../assets/xek/home/group68.svg'
import imgAjustes from '../assets/xek/home/ajustes.svg'
import imgVector2 from '../assets/xek/home/vector2.svg'
import '../styles/xek-home.css'

export default function HomePage() {
  const { player, refreshPlayer } = useOutletContext()
  const [form, setForm] = useState(null)
  const [fabOpen, setFabOpen] = useState(false)
  const [selectedIso, setSelectedIso] = useState(() => toIsoDate(new Date()))
  const [calendarView, setCalendarView] = useState('month')
  const [markedIsos, setMarkedIsos] = useState([])
  const selectedWeekStart = startOfWeek(parseHomeIso(selectedIso))
  const currentWeekStart = startOfWeek(new Date())
  const weekOffset = Math.round((selectedWeekStart - currentWeekStart) / (7 * 24 * 60 * 60 * 1000))
  const { tasks, replaceTask, reload } = useWeekTasks(weekOffset)
  const h = heather(player)
  const shown = parseHomeIso(selectedIso)
  const isSelectedToday = selectedIso === toIsoDate(new Date())
  const remainingDayTasks = tasks.filter(
    (task) => task.date === selectedIso && !['completed', 'not_completed'].includes(task.status),
  )
  const monthName = shown.toLocaleDateString('es-ES', { month: 'long' })
  const weekday = shown.toLocaleDateString('es-ES', { weekday: 'long' })
  const dayMonth = `${shown.getDate()}/${shown.getMonth() + 1}`
  const periodLabel = calendarView === 'day' ? 'Día' : calendarView === 'week' ? 'Semana' : 'Mes'

  function moveCalendar(amount) {
    const selected = parseHomeIso(selectedIso)
    if (calendarView === 'day') {
      setSelectedIso(toIsoDate(addDays(selected, amount)))
      return
    }
    if (calendarView === 'week') {
      setSelectedIso(toIsoDate(addDays(selected, amount * 7)))
      return
    }
    setSelectedIso(toIsoDate(addMonths(selected, amount)))
  }

  return (
    <div className="xek-home">
      <div className="xek-home-scale">
        <div className={`xek-home-art${calendarView === 'day' ? ' is-day-view' : ''}${calendarView === 'week' ? ' is-week-view' : ''}`} data-node-id="415:1353" data-name="Calendario de mes">
      <div className="absolute h-[2340.5px] left-[-22px] top-[1083px] w-[424px]" data-node-id="415:1375" data-name="pradera">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPradera} />
      </div>
      <div className="xek-home-dump-tasks absolute content-stretch flex flex-col gap-[56px] items-center leading-[0] left-[-1px] top-[1202px] w-[402px]" data-node-id="428:3274" data-name="Tareas, desafíos y objetivos">
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:1553" data-name="Tareas">
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1554">
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1555">
              <div className="bg-[#fff38c] col-1 h-[27px] ml-0 mt-0 relative rounded-[10px] row-1 w-[356px]" data-node-id="415:1556" />
              <p className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold h-[21.6px] leading-[normal] ml-[13px] mt-[5px] relative row-1 text-[#152970] text-[13px] w-[210px] whitespace-pre-wrap" data-node-id="415:1557" style={{ fontVariationSettings: '"wdth" 100' }}>{`3  tareas pendientes para este mes`}</p>
            </div>
          </div>
          <div className="col-1 content-stretch flex flex-col gap-[16px] items-end ml-[5px] mt-[46px] relative row-1 w-[351px]" data-node-id="415:1558">
            <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="415:1559">
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[16px] text-right w-[69px]" data-node-id="415:1560" style={{ fontVariationSettings: '"wdth" 100' }}>
                Hoy
              </p>
              <div className="h-[7px] relative shrink-0 w-[10px]" data-node-id="415:1561">
                <div className="absolute inset-[-14.29%_-10%_-3.99%_-10%]">
                  <img alt="" className="block max-w-none size-full" src={imgVector20} />
                </div>
              </div>
            </div>
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="415:1562">
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1563">
                <div className="col-1 h-[13px] ml-[37px] mt-px relative row-1 w-[313px]" data-node-id="415:1564">
                  <div className="absolute inset-[0_-0.32%_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgGroup91} />
                  </div>
                </div>
                <p className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1567" style={{ fontVariationSettings: '"wdth" 100' }}>
                  11:00
                </p>
              </div>
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[181px] place-items-start relative row-1" data-node-id="415:1568">
                <div className="col-1 h-[13px] ml-[38px] mt-px relative row-1 w-[313px]" data-node-id="415:1569">
                  <div className="absolute inset-[0_-0.32%_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgGroup91} />
                  </div>
                </div>
                <p className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1572" style={{ fontVariationSettings: '"wdth" 100' }}>
                  15:00
                </p>
              </div>
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[56px] mt-[22px] place-items-start relative row-1" data-node-id="415:1573" data-name="Tarea 1">
                <div className="bg-white col-1 h-[136px] ml-0 mt-0 relative rounded-[27px] row-1 w-[281px]" data-node-id="415:1574" />
                <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[21px] mt-[18px] place-items-start relative row-1 whitespace-nowrap" data-node-id="415:1575">
                  <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[24px]" data-node-id="415:1576" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Estudiar tema 1
                  </p>
                  <p className="col-1 font-['Instrument_Sans:Medium'] font-medium leading-[normal] ml-0 mt-[33px] relative row-1 text-[#697cbd] text-[16px]" data-node-id="415:1577" style={{ fontVariationSettings: '"wdth" 100' }}>
                    11:00-12:30
                  </p>
                </div>
                <div className="col-1 content-stretch flex gap-[16px] items-center ml-[24px] mt-[95px] relative row-1" data-node-id="415:1578">
                  <div className="bg-[#ff9924] content-stretch flex h-[24px] items-center justify-center pb-[5px] pt-[6px] px-[23px] relative rounded-[21px] shrink-0 w-[85px]" data-node-id="415:1579">
                    <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[11px] text-white whitespace-nowrap" data-node-id="415:1580" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estudio
                    </p>
                  </div>
                  <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="415:1581">
                    <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1582">
                      <div className="bg-[#ffe931] col-1 content-stretch flex flex-col h-[24px] items-start ml-0 mt-0 pb-[5px] pl-[10px] pr-[9px] pt-[6px] relative rounded-[21px] row-1 w-[65px]" data-node-id="415:1583">
                        <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="415:1584">
                          <div className="h-[11px] relative shrink-0 w-[6px]" data-node-id="415:1585" data-name="Vector">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
                          </div>
                          <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[#152970] text-[11px] whitespace-nowrap" data-node-id="415:1586" style={{ fontVariationSettings: '"wdth" 100' }}>
                            Media
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-[#152970] col-1 content-stretch flex items-start ml-[225px] mt-[14px] p-[10px] relative rounded-[20.5px] row-1 size-[41px]" data-node-id="415:1587">
                  <div className="relative shrink-0 size-[21px]" data-node-id="415:1588" data-name="ArrowUpRight">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArrowUpRight} />
                  </div>
                </div>
              </div>
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[56px] mt-[203px] place-items-start relative row-1" data-node-id="415:1591" data-name="Tarea 2">
                <div className="bg-white col-1 h-[136px] ml-0 mt-0 relative rounded-[27px] row-1 w-[281px]" data-node-id="415:1592" />
                <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[21px] mt-[19px] place-items-start relative row-1 whitespace-nowrap" data-node-id="415:1593">
                  <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[20px]" data-node-id="415:1594" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Ir al gimnasio
                  </p>
                  <p className="col-1 font-['Instrument_Sans:Medium'] font-medium leading-[normal] ml-0 mt-[28px] relative row-1 text-[#697cbd] text-[16px]" data-node-id="415:1595" style={{ fontVariationSettings: '"wdth" 100' }}>
                    11:00-12:30
                  </p>
                </div>
                <div className="col-1 content-stretch flex gap-[16px] items-center ml-[24px] mt-[95px] relative row-1" data-node-id="415:1596">
                  <div className="bg-[#ff9924] content-stretch flex h-[24px] items-center justify-center pb-[5px] pt-[6px] px-[23px] relative rounded-[21px] shrink-0 w-[85px]" data-node-id="415:1597">
                    <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[11px] text-white whitespace-nowrap" data-node-id="415:1598" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Diario
                    </p>
                  </div>
                  <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="415:1599">
                    <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1600">
                      <div className="bg-[#ffe931] col-1 content-stretch flex flex-col h-[24px] items-start ml-0 mt-0 pb-[5px] pl-[10px] pr-[9px] pt-[6px] relative rounded-[21px] row-1 w-[65px]" data-node-id="415:1601">
                        <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="415:1602">
                          <div className="h-[6px] relative shrink-0 w-[11px]" data-node-id="415:1603" data-name="Vector">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector1} />
                          </div>
                          <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[#152970] text-[11px] whitespace-nowrap" data-node-id="415:1604" style={{ fontVariationSettings: '"wdth" 100' }}>
                            Baja
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-[#152970] col-1 content-stretch flex items-start ml-[225px] mt-[14px] p-[10px] relative rounded-[20.5px] row-1 size-[41px]" data-node-id="415:1605">
                  <div className="relative shrink-0 size-[21px]" data-node-id="415:1606" data-name="ArrowUpRight">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArrowUpRight} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[5px] mt-[445px] place-items-start relative row-1" data-node-id="415:1609">
            <div className="col-1 content-stretch flex gap-[8px] items-center ml-[142px] mt-[44px] relative row-1" data-node-id="415:1610">
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[16px] text-right w-[191px]" data-node-id="415:1611" style={{ fontVariationSettings: '"wdth" 100' }}>
                Viernes 18- Domingo 20
              </p>
              <div className="h-[7px] relative shrink-0 w-[10px]" data-node-id="415:1612">
                <div className="absolute inset-[-14.29%_-10%_-3.99%_-10%]">
                  <img alt="" className="block max-w-none size-full" src={imgVector20} />
                </div>
              </div>
            </div>
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-[80px] place-items-start relative row-1" data-node-id="415:1613">
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1614">
                <div className="col-1 h-[13px] ml-[42.46px] mt-0 relative row-1 w-[308.541px]" data-node-id="415:1615">
                  <div className="absolute inset-[0_-0.32%_0_0]">
                    <img alt="" className="block max-w-none size-full" src={imgGroup92} />
                  </div>
                </div>
                <p className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[13px] w-[36px]" data-node-id="415:1618" style={{ fontVariationSettings: '"wdth" 100' }}>
                  17:00
                </p>
              </div>
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[61.19px] mt-[21px] place-items-start relative row-1" data-node-id="415:1619" data-name="Tarea 1">
                <div className="bg-white col-1 h-[136px] ml-0 mt-0 relative rounded-[27px] row-1 w-[276.997px]" data-node-id="415:1620" />
                <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[20.81px] mt-[19px] place-items-start relative row-1 text-[16px]" data-node-id="415:1621">
                  <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] w-[129px]" data-node-id="415:1622" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Trabajo lengua
                  </p>
                  <p className="col-1 font-['Instrument_Sans:Medium'] font-medium leading-[normal] ml-0 mt-[24px] relative row-1 text-[#697cbd] w-[144px]" data-node-id="415:1623" style={{ fontVariationSettings: '"wdth" 100' }}>
                    18/11/26-20/11/26
                  </p>
                </div>
                <div className="col-1 content-stretch flex gap-[16px] items-center ml-[23.66px] mt-[95px] relative row-1" data-node-id="415:1624">
                  <div className="bg-[#ff9924] content-stretch flex h-[24px] items-center justify-center pb-[5px] pt-[6px] px-[23px] relative rounded-[21px] shrink-0 w-[85px]" data-node-id="415:1625">
                    <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[11px] text-white whitespace-nowrap" data-node-id="415:1626" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Estudio
                    </p>
                  </div>
                  <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid leading-[0] place-items-start relative shrink-0" data-node-id="415:1627">
                    <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1628">
                      <div className="bg-[#ffe931] col-1 content-stretch flex flex-col h-[24px] items-start ml-0 mt-0 pb-[5px] pl-[10px] pr-[9px] pt-[6px] relative rounded-[21px] row-1 w-[65px]" data-node-id="415:1629">
                        <div className="content-stretch flex gap-[8px] items-center relative shrink-0" data-node-id="415:1630">
                          <div className="h-[11px] relative shrink-0 w-[6px]" data-node-id="415:1631" data-name="Vector">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
                          </div>
                          <p className="[word-break:break-word] font-['Instrument_Sans:Medium'] font-medium leading-[normal] relative shrink-0 text-[#152970] text-[11px] whitespace-nowrap" data-node-id="415:1632" style={{ fontVariationSettings: '"wdth" 100' }}>
                            Media
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-[#152970] col-1 content-stretch flex h-[41px] items-start ml-[221.79px] mt-[14px] p-[10px] relative rounded-[20.5px] row-1 w-[40.416px]" data-node-id="415:1633">
                  <div className="relative shrink-0 size-[21px]" data-node-id="415:1634" data-name="ArrowUpRight">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgArrowUpRight} />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-1 content-stretch flex gap-[8px] items-center ml-[267px] mt-0 relative row-1" data-node-id="415:1637">
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[16px] text-right w-[69px]" data-node-id="415:1638" style={{ fontVariationSettings: '"wdth" 100' }}>
                Jueves 17
              </p>
              <div className="flex h-[10px] items-center justify-center relative shrink-0 w-[7px]" data-node-id="415:1639">
                <div className="-rotate-90 flex-none">
                  <div className="h-[7px] relative w-[10px]">
                    <div className="absolute inset-[-14.29%_-10%_-3.99%_-10%]">
                      <img alt="" className="block max-w-none size-full" src={imgVector21} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="content-stretch flex flex-col gap-[24px] items-center relative shrink-0 w-full" data-node-id="415:1377" data-name="Desafíos">
          <div className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0 text-[#152970] text-[20px] whitespace-nowrap" data-node-id="415:1378">
            <p className="col-1 leading-[normal] ml-0 mt-0 relative row-1" data-node-id="415:1379" style={{ fontVariationSettings: '"wdth" 100' }}>
              Desafíos activos
            </p>
            <p className="col-1 leading-[normal] ml-[339px] mt-0 relative row-1" data-node-id="415:1380" style={{ fontVariationSettings: '"wdth" 100' }}>
              3/3
            </p>
          </div>
          <div className="content-stretch flex gap-[16px] items-start overflow-x-auto overflow-y-clip px-[17px] relative shrink-0 w-full" data-node-id="415:1381">
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:1382">
              <div className="bg-white col-1 h-[138px] ml-0 mt-0 relative rounded-[13px] row-1 w-[166px]" data-node-id="415:1383" />
              <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[10px] mt-[41px] place-items-start relative row-1" data-node-id="415:1384">
                <p className="col-1 font-['Instrument_Sans:Medium'] font-medium h-[18px] leading-[normal] ml-0 mt-[22px] relative row-1 text-[#4b6dfe] text-[13px] w-[95px] whitespace-pre-wrap" data-node-id="415:1385" style={{ fontVariationSettings: '"wdth" 100' }}>{`+ 75  XP + 15 oro`}</p>
                <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[16px] w-[147px]" data-node-id="415:1386" style={{ fontVariationSettings: '"wdth" 100' }}>
                  No coger el móvil
                </p>
              </div>
              <div className="col-1 content-stretch flex gap-[4px] items-center ml-[39px] mt-[8px] relative row-1" data-node-id="415:1387">
                <div className="bg-[#ffe931] content-stretch flex h-[17px] items-center justify-center pb-[4px] pl-[18px] pr-[17px] pt-[5px] relative rounded-[13px] shrink-0 w-[73px]" data-node-id="415:1388">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[10px] whitespace-nowrap" data-node-id="415:1389" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Muy difícil
                  </p>
                </div>
                <div className="bg-[#bad3ff] content-stretch flex h-[17px] items-center justify-center pl-[8px] pr-[7px] py-[4px] relative rounded-[13px] shrink-0 w-[41px]" data-node-id="415:1390">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[10px] whitespace-nowrap" data-node-id="415:1391" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Activo
                  </p>
                </div>
              </div>
              <div className="bg-[#152970] col-1 content-stretch flex h-[37px] items-center justify-center ml-[12px] mt-[93px] pb-[13px] pl-[43px] pr-[42px] pt-[10px] relative rounded-[32px] row-1 w-[143px]" data-node-id="415:1392">
                <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:1393" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Reclamar
                </p>
              </div>
            </div>
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:1394">
              <div className="bg-white col-1 h-[138px] ml-0 mt-0 relative rounded-[13px] row-1 w-[166px]" data-node-id="415:1395" />
              <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[10px] mt-[41px] place-items-start relative row-1" data-node-id="415:1396">
                <p className="col-1 font-['Instrument_Sans:Medium'] font-medium h-[18px] leading-[normal] ml-0 mt-[22px] relative row-1 text-[#4b6dfe] text-[13px] w-[112px] whitespace-pre-wrap" data-node-id="415:1397" style={{ fontVariationSettings: '"wdth" 100' }}>{`+ 40  XP + 15 oro`}</p>
                <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[16px] w-[147px]" data-node-id="415:1398" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Tiempo riguroso
                </p>
              </div>
              <div className="col-1 content-stretch flex gap-[4px] items-center ml-[71px] mt-[8px] relative row-1" data-node-id="415:1399">
                <div className="bg-[#ffe931] content-stretch flex h-[17px] items-center justify-center pb-[4px] pl-[18px] pr-[17px] pt-[5px] relative rounded-[13px] shrink-0 w-[41px]" data-node-id="415:1400">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[10px] whitespace-nowrap" data-node-id="415:1401" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Fácil
                  </p>
                </div>
                <div className="bg-[#bad3ff] content-stretch flex h-[17px] items-center justify-center pl-[8px] pr-[7px] py-[4px] relative rounded-[13px] shrink-0 w-[41px]" data-node-id="415:1402">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[10px] whitespace-nowrap" data-node-id="415:1403" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Activo
                  </p>
                </div>
              </div>
              <div className="bg-[#152970] col-1 content-stretch flex h-[37px] items-center justify-center ml-[12px] mt-[93px] pb-[13px] pl-[43px] pr-[42px] pt-[10px] relative rounded-[32px] row-1 w-[143px]" data-node-id="415:1404">
                <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:1405" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Reclamar
                </p>
              </div>
            </div>
            <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:1406">
              <div className="bg-white col-1 h-[138px] ml-0 mt-0 relative rounded-[13px] row-1 w-[166px]" data-node-id="415:1407" />
              <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[10px] mt-[41px] place-items-start relative row-1" data-node-id="415:1408">
                <p className="col-1 font-['Instrument_Sans:Medium'] font-medium h-[18px] leading-[normal] ml-0 mt-[22px] relative row-1 text-[#4b6dfe] text-[13px] w-[117px] whitespace-pre-wrap" data-node-id="415:1409" style={{ fontVariationSettings: '"wdth" 100' }}>{`+ 40  XP  + 15 oro`}</p>
                <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[16px] w-[147px]" data-node-id="415:1410" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Disfrutar
                </p>
              </div>
              <div className="col-1 content-stretch flex gap-[4px] items-center ml-[39px] mt-[8px] relative row-1" data-node-id="415:1411">
                <div className="bg-[#ffe931] content-stretch flex h-[17px] items-center justify-center pb-[4px] pl-[18px] pr-[17px] pt-[5px] relative rounded-[13px] shrink-0 w-[73px]" data-node-id="415:1412">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[10px] whitespace-nowrap" data-node-id="415:1413" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Muy difícil
                  </p>
                </div>
                <div className="bg-[#bad3ff] content-stretch flex h-[17px] items-center justify-center pl-[8px] pr-[7px] py-[4px] relative rounded-[13px] shrink-0 w-[41px]" data-node-id="415:1414">
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[10px] whitespace-nowrap" data-node-id="415:1415" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Activo
                  </p>
                </div>
              </div>
              <div className="bg-[#152970] col-1 content-stretch flex h-[37px] items-center justify-center ml-[12px] mt-[93px] pb-[13px] pl-[43px] pr-[42px] pt-[10px] relative rounded-[32px] row-1 w-[143px]" data-node-id="415:1416">
                <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[13px] text-white whitespace-nowrap" data-node-id="415:1417" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Reclamar
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="grid-cols-[max-content] grid-rows-[max-content] inline-grid place-items-start relative shrink-0" data-node-id="415:1418" data-name="Objetivos">
          <div className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1 text-[#152970] text-[20px] whitespace-nowrap" data-node-id="415:1419">
            <p className="col-1 leading-[normal] ml-0 mt-0 relative row-1" data-node-id="415:1420" style={{ fontVariationSettings: '"wdth" 100' }}>{`Objetivos `}</p>
            <p className="col-1 leading-[normal] ml-[343px] mt-0 relative row-1" data-node-id="415:1421" style={{ fontVariationSettings: '"wdth" 100' }}>
              1/3
            </p>
          </div>
          <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[9px] mt-[48px] place-items-start relative row-1" data-node-id="415:1422">
            <div className="bg-[#152970] col-1 content-stretch flex flex-col h-[49px] items-start ml-[6px] mt-[190px] pb-[2px] pl-[75px] pr-[72px] pt-[3px] relative rounded-[30px] row-1 w-[256.551px]" data-node-id="415:1423">
              <div className="content-stretch flex items-center justify-center p-[10px] relative shrink-0" data-node-id="415:1424">
                <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[20px] text-white whitespace-nowrap" data-node-id="415:1425" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Reclamar
                </p>
              </div>
            </div>
            <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-0 mt-0 place-items-start relative row-1" data-node-id="415:1426">
              <div className="col-1 h-[244.338px] ml-0 mt-0 relative row-1 w-[354px]" data-node-id="415:1427" data-name="Union">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgUnion} />
              </div>
              <div className="col-1 content-stretch flex items-center ml-[17px] mt-[131px] relative row-1" data-node-id="415:1430">
                <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#4b6dfe] text-[14px] w-[129px]" data-node-id="415:1431" style={{ fontVariationSettings: '"wdth" 100' }}>
                  +200 XP + 80 oro
                </p>
              </div>
              <div className="col-1 h-[46px] ml-[291px] mt-[187px] relative row-1 w-[45.742px]" data-node-id="415:1432">
                <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFrame112} />
              </div>
              <div className="col-1 content-stretch flex flex-col items-start ml-[286px] mt-[2px] p-[10px] relative row-1 w-[62.758px]" data-node-id="415:1437">
                <div className="content-stretch flex gap-[10px] h-[18px] items-center px-[6px] py-[3px] relative shrink-0 w-full" data-node-id="415:1438">
                  <div className="absolute contents left-[-5px] top-[-2px]" data-node-id="415:1439">
                    <div className="absolute bg-[#bad3ff] h-[22px] left-[-5px] rounded-[13px] top-[-2px] w-[52px]" data-node-id="415:1440" />
                  </div>
                  <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#152970] text-[10px] w-[30.826px]" data-node-id="415:1441" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Activo
                  </p>
                </div>
              </div>
              <div className="col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[14px] mt-[13px] place-items-start relative row-1" data-node-id="415:1442">
                <p className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#ff9924] text-[12px] w-[59.663px]" data-node-id="415:1443" style={{ fontVariationSettings: '"wdth" 100' }}>
                  01/09/26
                </p>
                <p className="[word-break:break-word] col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-[94.47px] mt-0 relative row-1 text-[#ff9924] text-[12px] w-[59.663px]" data-node-id="415:1444" style={{ fontVariationSettings: '"wdth" 100' }}>
                  01/09/26
                </p>
                <div className="col-1 h-0 ml-[61.06px] mt-[8px] relative row-1 w-[24.93px]" data-node-id="415:1445">
                  <div className="absolute inset-[-7.36px_-4.01%_-7.36px_0]">
                    <img alt="" className="block max-w-none size-full" src={imgArrow1} />
                  </div>
                </div>
              </div>
              <div className="[word-break:break-word] col-1 grid-cols-[max-content] grid-rows-[max-content] inline-grid ml-[16px] mt-[69px] place-items-start relative row-1" data-node-id="415:1446">
                <p className="col-1 font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] ml-0 mt-0 relative row-1 text-[#152970] text-[24px] w-[219px]" data-node-id="415:1447" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Leer 2 libros
                </p>
                <p className="col-1 font-['Instrument_Sans:Medium'] font-medium leading-[normal] ml-0 mt-[29px] relative row-1 text-[#697cbd] text-[14px] w-[305px]" data-node-id="415:1448" style={{ fontVariationSettings: '"wdth" 100' }}>
                  Quiero leer dos libros de autoayuda este mes
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute left-[298px] rounded-[32.5px] size-[65px] top-[1100px]" data-node-id="415:1640" data-name="+">
        <div className="absolute bottom-0 h-[239px] right-0 w-[171px]" data-node-id="I415:1640;357:1044">
          {fabOpen ? (
            <div className="xek-home-fab-menu">
              <button type="button" onClick={() => { setForm({ task: null }); setFabOpen(false) }}>
                Añadir tarea
              </button>
              <Link to="/goals" onClick={() => setFabOpen(false)}>Añadir objetivo</Link>
              <Link to="/challenges" onClick={() => setFabOpen(false)}>Añadir desafío</Link>
            </div>
          ) : null}
          <button type="button" onClick={() => setFabOpen((open) => !open)} aria-label="Añadir" className="absolute bg-[#152970] bottom-0 content-stretch cursor-pointer flex flex-col items-end justify-end pl-[22px] pr-[21px] py-[8px] right-0 rounded-[32.5px] size-[65px]" data-node-id="I415:1640;357:1051">
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[40px] text-left text-white whitespace-nowrap" data-node-id="I415:1640;357:1052" style={{ fontVariationSettings: '"wdth" 100' }}>
              +
            </p>
          </button>
        </div>
      </div>
      <div className="absolute contents left-[40px] top-[917px]" data-node-id="415:1641" data-name="ilustración arquera">
        <div className="absolute h-[209px] left-[40px] top-[917px] w-[160.979px]" data-node-id="415:1642" data-name="image 53 [Vectorized]">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage53Vectorized} />
        </div>
      </div>
      <div className="absolute contents left-[15px] top-[459px]" data-node-id="428:3273" data-name="Calendario">
        <div className="[word-break:break-word] absolute contents font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[15px] top-[459px]" data-node-id="415:1449" data-name="Día">
          <p className="absolute left-[16px] text-[#ff9924] text-[128px] top-[506px] w-[331px]" data-node-id="415:1450" style={{ fontVariationSettings: '"wdth" 100' }}>
            {dayMonth}
          </p>
          <p className="absolute left-[15px] text-[#060071] text-[32px] top-[487px] whitespace-nowrap" data-node-id="415:1451" style={{ fontVariationSettings: '"wdth" 100' }}>
            {weekday.charAt(0).toUpperCase() + weekday.slice(1)}
          </p>
          <div className="absolute contents left-[15px] text-[#152970] text-[16px] top-[459px] whitespace-nowrap" data-node-id="415:1452">
            <p className="absolute left-[346px] top-[459px]" data-node-id="415:1453" style={{ fontVariationSettings: '"wdth" 100' }}>
              {shown.getFullYear()}
            </p>
            <p className="absolute left-[15px] top-[459px]" data-node-id="415:1454" style={{ fontVariationSettings: '"wdth" 100' }}>
              {monthName.charAt(0).toUpperCase() + monthName.slice(1)}
            </p>
          </div>
        </div>
        <div className="absolute contents left-[28px] top-[656px]" data-node-id="415:1455" data-name="Calendario">
          <div className="absolute contents left-[28px] top-[656px]" data-node-id="415:1456" data-name="días semana">
            <div className="absolute content-stretch flex flex-col h-[35px] items-center justify-center left-[28px] p-[10.116px] top-[656px] w-[32px]" data-node-id="415:1457">
              <p className="[word-break:break-word] font-['Instrument_Sans:Bold'] font-bold leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="415:1458" style={{ fontVariationSettings: '"wdth" 100' }}>
                L
              </p>
            </div>
            <div className="absolute content-stretch flex flex-col h-[35px] items-center justify-center left-[80px] p-[10.116px] top-[656px] w-[32px]" data-node-id="415:1459">
              <p className="[word-break:break-word] font-['Instrument_Sans:Bold'] font-bold leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="415:1460" style={{ fontVariationSettings: '"wdth" 100' }}>
                M
              </p>
            </div>
            <div className="absolute content-stretch flex flex-col h-[35px] items-center justify-center left-[132px] px-[10.116px] py-[11.128px] top-[656px] w-[32px]" data-node-id="415:1461">
              <p className="[word-break:break-word] font-['Instrument_Sans:Bold'] font-bold leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="415:1462" style={{ fontVariationSettings: '"wdth" 100' }}>
                X
              </p>
            </div>
            <div className="absolute content-stretch flex flex-col h-[35px] items-center justify-center left-[184px] p-[10.116px] top-[656px] w-[32px]" data-node-id="415:1463">
              <p className="[word-break:break-word] font-['Instrument_Sans:Bold'] font-bold leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="415:1464" style={{ fontVariationSettings: '"wdth" 100' }}>
                J
              </p>
            </div>
            <div className="absolute content-stretch flex flex-col h-[35px] items-center justify-center left-[236px] p-[10.116px] top-[656px] w-[32px]" data-node-id="415:1465">
              <p className="[word-break:break-word] font-['Instrument_Sans:Bold'] font-bold leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="415:1466" style={{ fontVariationSettings: '"wdth" 100' }}>
                V
              </p>
            </div>
            <div className="absolute content-stretch flex flex-col h-[35px] items-center justify-center left-[288px] p-[10.116px] top-[656px] w-[32px]" data-node-id="415:1467">
              <p className="[word-break:break-word] font-['Instrument_Sans:Bold'] font-bold leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="415:1468" style={{ fontVariationSettings: '"wdth" 100' }}>
                S
              </p>
            </div>
            <div className="absolute content-stretch flex flex-col h-[35px] items-center justify-center left-[340px] p-[10.116px] top-[656px] w-[32px]" data-node-id="415:1469">
              <p className="[word-break:break-word] font-['Instrument_Sans:Bold'] font-bold leading-[normal] relative shrink-0 text-[#152970] text-[15px] whitespace-nowrap" data-node-id="415:1470" style={{ fontVariationSettings: '"wdth" 100' }}>
                D
              </p>
            </div>
          </div>
          <div className="absolute contents left-[28px] top-[707px]" data-node-id="415:1471" data-name="fechas">
            <div className="absolute contents left-[28px] top-[707px]" data-node-id="415:1472">
              <div className="absolute contents left-[28px] top-[707px]" data-node-id="415:1473">
                <div className="absolute content-stretch flex h-[34.394px] items-center justify-between left-[28px] top-[707px] w-[344px]" data-node-id="415:1474">
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1475">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1476">
                      31
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1477">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1478">
                      1
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1479">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1480">
                      2
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1481">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1482">
                      3
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1483">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1484">
                      4
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1485">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1486">
                      5
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1487">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1488">
                      6
                    </p>
                  </div>
                </div>
                <div className="absolute content-stretch flex h-[34.394px] items-center justify-between left-[28px] top-[742.39px] w-[344px]" data-node-id="415:1489">
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1490">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1491">
                      7
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1492">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1493">
                      8
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1494">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1495">
                      9
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1496">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1497">
                      10
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1498">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] w-full" data-node-id="415:1499">
                      11
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1500">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] w-full" data-node-id="415:1501">
                      12
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1502">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1503">
                      13
                    </p>
                  </div>
                </div>
                <div className="absolute content-stretch flex h-[34.394px] items-center justify-between left-[28px] top-[777.79px] w-[344px]" data-node-id="415:1504" data-name="3">
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1505">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1506">
                      14
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1507">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1508">
                      15
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col gap-[10.116px] items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1509">
                    <div className="absolute left-[1.8px] size-[30px] top-[2.21px]" data-node-id="415:1510">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEllipse12} />
                    </div>
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] min-w-full not-italic relative shrink-0 text-white text-[13px] w-[min-content]" data-node-id="415:1511">
                      16
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1512">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] w-full" data-node-id="415:1513">
                      17
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1514">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] w-full" data-node-id="415:1515">
                      18
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1516">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] w-full" data-node-id="415:1517">
                      19
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1518">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1519">
                      20
                    </p>
                  </div>
                </div>
                <div className="absolute content-stretch flex h-[34.394px] items-center justify-between left-[28px] top-[813.18px] w-[344px]" data-node-id="415:1520">
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1521">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1522">
                      21
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1523">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1524">
                      22
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1525">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1526">
                      23
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1527">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1528">
                      24
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1529">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1530">
                      25
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1531">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1532">
                      27
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1533">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1534">
                      28
                    </p>
                  </div>
                </div>
                <div className="absolute h-[4.046px] left-[28px] top-[848.58px] w-[149.001px]" data-node-id="415:1535" />
                <div className="absolute content-stretch flex h-[34.394px] items-center justify-between left-[28px] top-[858.62px] w-[344px]" data-node-id="415:1536">
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1537">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1538">
                      29
                    </p>
                  </div>
                  <div className="content-stretch flex items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1539">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#152970] text-[13px] whitespace-nowrap" data-node-id="415:1540">
                      30
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1541">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#aaa] text-[13px] whitespace-nowrap" data-node-id="415:1542">
                      1
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1543">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#aaa] text-[13px] whitespace-nowrap" data-node-id="415:1544">
                      2
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1545">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#aaa] text-[13px] whitespace-nowrap" data-node-id="415:1546">
                      3
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1547">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#aaa] text-[13px] whitespace-nowrap" data-node-id="415:1548">
                      4
                    </p>
                  </div>
                  <div className="content-stretch flex flex-col items-center justify-center p-[10.116px] relative shrink-0 size-[34.394px]" data-node-id="415:1549">
                    <p className="[word-break:break-word] font-['Inter:Regular'] font-normal leading-[normal] not-italic relative shrink-0 text-[#aaa] text-[13px] whitespace-nowrap" data-node-id="415:1550">
                      5
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute h-0 left-[252px] top-[807px] w-[103px]" data-node-id="415:1551">
              <div className="absolute inset-[-1.5px_-1.46%]">
                <img alt="" className="block max-w-none size-full" src={imgVector18} />
              </div>
            </div>
            <div className="absolute h-0 left-[199px] top-[807px] w-px" data-node-id="415:1552">
              <div className="absolute inset-[-1.5px_-150%]">
                <img alt="" className="block max-w-none size-full" src={imgVector19} />
              </div>
            </div>
          </div>
        </div>
      </div>
      {calendarView === 'month' ? (
        <div className="xek-home-month-layer">
          <HomeMonthCalendar selectedIso={selectedIso} markedIsos={markedIsos} onSelect={setSelectedIso} />
        </div>
      ) : null}
      {calendarView === 'week' ? (
        <div className="xek-home-week-layer">
          <HomeWeekCalendar selectedIso={selectedIso} tasks={tasks} />
        </div>
      ) : null}
      {calendarView === 'day' ? (
        <p className="xek-home-day-summary" role="status">
          {remainingDayTasks.length === 0
            ? `No te quedan tareas programadas${isSelectedToday ? '' : ' para este día'}.`
            : `${remainingDayTasks.length === 1 ? 'Te queda 1 tarea' : `Te quedan ${remainingDayTasks.length} tareas`} por hacer ${isSelectedToday ? 'hoy' : 'ese día'}.`}
        </p>
      ) : null}
      <div className="xek-home-calendar-controls">
        <button
          type="button"
          className="xek-home-calendar-nav"
          aria-label={`${periodLabel} anterior`}
          onClick={() => moveCalendar(-1)}
        >
          ‹
        </button>
        <div className="xek-home-view-filters" data-node-id="428:3256" data-name="Sección de filtros">
          <button
            type="button"
            className={`xek-home-filter${calendarView === 'day' ? ' is-active' : ''}`}
            aria-pressed={calendarView === 'day'}
            onClick={() => setCalendarView('day')}
          >
            Día
          </button>
          <button
            type="button"
            className={`xek-home-filter${calendarView === 'week' ? ' is-active' : ''}`}
            aria-pressed={calendarView === 'week'}
            onClick={() => setCalendarView('week')}
          >
            Semana
          </button>
          <button
            type="button"
            className={`xek-home-filter${calendarView === 'month' ? ' is-active' : ''}`}
            aria-pressed={calendarView === 'month'}
            onClick={() => setCalendarView('month')}
          >
            Mes
          </button>
        </div>
        <button
          type="button"
          className="xek-home-calendar-nav"
          aria-label={`${periodLabel} siguiente`}
          onClick={() => moveCalendar(1)}
        >
          ›
        </button>
      </div>
      <Link to="/battle" className="absolute z-[3] h-[136px] left-[16px] top-[246px] w-[369.75px]" data-node-id="415:1354" data-name="Banner" aria-label="Combate">
        <img alt="" className="absolute block inset-0 max-w-none size-full pointer-events-none" src={imgBanner} />
      </Link>
      <div className="absolute h-[133px] left-[16px] top-[67px] w-[370px]" data-node-id="415:1372" data-name="heather">
        <Link to="/character" className="xek-heather-profile" aria-label="Perfil" />
        <div className="[word-break:break-word] absolute content-stretch flex flex-col inset-[11.28%_58.11%_55.64%_25.95%] items-start leading-[normal]" data-node-id="I415:1372;217:779">
          <p className="font-['Instrument_Sans:SemiBold'] font-semibold relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="I415:1372;217:780" style={{ fontVariationSettings: '"wdth" 100' }}>
            {h.name}
          </p>
          <p className="font-['Instrument_Sans:Regular'] font-normal min-w-full relative shrink-0 text-[#8c8383] text-[16px] w-[min-content] whitespace-pre-wrap" data-node-id="I415:1372;217:781" style={{ fontVariationSettings: '"wdth" 100' }}>{h.levelLabel}</p>
        </div>
        <div className="absolute contents inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:1372;426:1888">
          <div className="absolute inset-[6.02%_74.51%_21.8%_1.62%]" data-node-id="I415:1372;426:1889" data-name="image 39 [Vectorized]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgImage39Vectorized} />
          </div>
        </div>
        <div className="absolute inset-[0_78.65%_40.6%_0]" data-node-id="I415:1372;217:782">
          <img alt="" className="absolute block inset-0 max-w-none size-full" height="79" src={h.face} width="79" />
        </div>
        <div className="absolute content-stretch flex gap-[16px] inset-[47.37%_0.15%_35.76%_72.16%] items-center" data-node-id="I415:1372;217:783">
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:1372;217:784">
            <div className="h-[22px] relative shrink-0 w-[18px]" data-node-id="I415:1372;217:785" data-name="FireSimple">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFireSimple} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[18px] leading-[normal] relative shrink-0 text-[#152970] text-[13px] w-[14px]" data-node-id="I415:1372;217:787" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.streak}
            </p>
          </div>
          <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="I415:1372;217:788">
            <div className="relative shrink-0 size-[22.44px]" data-node-id="I415:1372;217:789">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
            </div>
            <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold h-[16px] leading-[normal] relative shrink-0 text-[#152970] text-[13px] w-[24px]" data-node-id="I415:1372;217:792" style={{ fontVariationSettings: '"wdth" 100' }}>
              {h.gold}
            </p>
          </div>
        </div>
        <div className="absolute contents inset-[86.47%_0_-10.53%_0]" data-node-id="I415:1372;217:793" data-name="heather">
          <div className="absolute contents inset-[101.5%_0_-10.53%_0]" data-node-id="I415:1372;217:794">
            <div className="absolute bg-[#bad3ff] inset-[101.5%_0_-10.53%_0] rounded-[34px]" data-node-id="I415:1372;217:795" />
            <div className="absolute bg-[#4b6dfe] inset-[101.5%_36.39%_-10.53%_0] rounded-[34px]" data-node-id="I415:1372;217:796" style={{ inset: `101.5% ${Math.max(0, 100 - h.xpPercent)}% -10.53% 0` }} />
          </div>
          <div className="[word-break:break-word] absolute content-stretch flex font-['Inter:Regular'] font-normal inset-[86.47%_0_1.5%_0] items-center justify-between leading-[normal] not-italic text-[13px] whitespace-nowrap" data-node-id="I415:1372;217:797">
            <p className="relative shrink-0 text-[#152970]" data-node-id="I415:1372;217:798">
              Barra de experiencia
            </p>
            <p className="relative shrink-0 text-[#8d8989]" data-node-id="I415:1372;217:799">
              {h.xpLabel}
            </p>
          </div>
        </div>
        <Link to="/settings" className="absolute inset-[6.77%_1.35%_62.41%_87.57%]" data-node-id="I415:1372;217:800" aria-label="Ajustes">
          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAjustes} />
          <img alt="" className="absolute left-[10px] top-[11px] h-[20px] w-[22px] max-w-none" src={imgVector2} />
        </Link>
      </div>
        </div>
      </div>
      <HomeLiveAgenda
        player={player}
        refreshPlayer={refreshPlayer}
        tasks={tasks}
        onTaskChanged={replaceTask}
        onReload={reload}
        form={form}
        setForm={setForm}
        selectedIso={selectedIso}
        calendarView={calendarView}
        fabOpen={fabOpen}
        setFabOpen={setFabOpen}
        onMonthDates={setMarkedIsos}
      />
    </div>
  )
}

function parseHomeIso(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function addMonths(date, amount) {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), lastDay))
  return target
}
