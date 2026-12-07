import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import imgDots from '../assets/xek/focus/dots.svg'
import imgPause from '../assets/xek/focus/pause.svg'
import imgRing from '../assets/xek/focus/ring.svg'
import imgPlus from '../assets/xek/focus/plus.svg'
import imgFlecha from '../assets/xek/focus/flecha.svg'
import imgNavIcons from '../assets/xek/focus/nav-icons.svg'
import '../styles/xek-focus.css'

const START_SECONDS = 11 * 60 + 35

const MODES = [
  { id: 'focus', label: 'Focus', seconds: 25 * 60, pill: { left: 85, width: 89 } },
  { id: 'corto', label: 'Corto', seconds: 5 * 60, pill: { left: 174, width: 82 } },
  { id: 'largo', label: 'Largo', seconds: 15 * 60, pill: { left: 246, width: 80 } },
]

const ROUTINES = [
  { id: 'estudio', label: 'Estudio', ratio: '25/5', seconds: 25 * 60 },
  { id: 'super', label: 'Súper focus', ratio: '90/15', seconds: 90 * 60, hot: true },
]

function formatTime(total) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function FocusPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('focus')
  const [routine, setRoutine] = useState('super')
  const [title, setTitle] = useState('Estudio')
  const [range, setRange] = useState('hoy')
  const [remaining, setRemaining] = useState(START_SECONDS)
  const [running, setRunning] = useState(false)
  const duration = MODES.find((item) => item.id === mode)?.seconds ?? 25 * 60

  useEffect(() => {
    if (!running) return undefined
    const id = window.setInterval(() => {
      setRemaining((current) => (current <= 1 ? 0 : current - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  function pickMode(next) {
    const seconds = MODES.find((item) => item.id === next)?.seconds ?? 25 * 60
    setMode(next)
    setRunning(false)
    setRemaining(seconds)
  }

  function pickRoutine(next) {
    const found = ROUTINES.find((item) => item.id === next)
    setRoutine(next)
    setTitle(found?.label ?? 'Estudio')
    setRunning(false)
    setRemaining(found?.seconds ?? duration)
  }

  function handleStart() {
    if (remaining === 0) setRemaining(duration)
    setRunning(true)
  }

  function handleReset() {
    setRunning(false)
    setRemaining(START_SECONDS)
  }

  function handleFinish() {
    setRunning(false)
    setRemaining(0)
  }

  const pill = MODES.find((item) => item.id === mode)?.pill ?? MODES[0].pill

  return (
    <div className="xek-focus">
      <div className="xek-focus-scale">
        <div className="xek-focus-art" data-node-id="450:4130" data-name="Concentración">
          <div className="-translate-x-1/2 absolute contents left-1/2 top-[136px]" data-node-id="450:4132" data-name="Timer">
            <div className="-translate-x-1/2 absolute bg-[#060071] content-stretch flex h-[525px] items-start left-1/2 pb-[47px] pl-[22px] pr-[23px] pt-[19px] rounded-[45px] top-[136px] w-[378px]" data-node-id="450:4140">
              <div className="content-stretch flex flex-col gap-[8px] h-[422px] items-end relative shrink-0 w-[313.197px]" data-node-id="450:4141">
                <p className="-translate-x-full [word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[325.2px] text-[24px] text-right text-white top-0 w-[313.197px]" data-node-id="450:4142" style={{ fontVariationSettings: '"wdth" 100' }}>
                  {title}
                </p>
                <div className="absolute contents left-[11px] top-[29px]" data-node-id="450:4143">
                  <div className="absolute left-[103px] top-[342px] h-[109px] w-[137px]" data-node-id="450:4144">
                    <p className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium leading-[normal] left-0 text-[64px] text-white top-0 whitespace-nowrap" data-node-id="450:4145" style={{ fontVariationSettings: '"wdth" 100' }}>
                      {formatTime(remaining)}
                    </p>
                    <div className="absolute h-[15px] left-[23px] top-[94px] w-[84px]" data-node-id="450:4146">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgDots} />
                    </div>
                  </div>
                  <div className="absolute contents left-[11px] top-[29px]" data-node-id="450:4151">
                    {running ? null : (
                      <div className="absolute h-[28px] left-[147px] top-[143px] w-[16.5px]" data-node-id="450:4152">
                        <div className="absolute inset-[-17.86%_-30.3%]">
                          <img alt="" className="block max-w-none size-full" src={imgPause} />
                        </div>
                      </div>
                    )}
                    <div className="absolute left-0 size-[313.197px] top-0" data-node-id="450:4155">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgRing} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="-translate-x-1/2 absolute contents left-1/2 top-[1150px]" data-node-id="450:4160" data-name="Tiempo total enfocado">
            <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[calc(50%-189px)] text-[#152970] text-[20px] top-[1150px] w-[272px]" data-node-id="450:4161" style={{ fontVariationSettings: '"wdth" 100' }}>
              Tiempo total enfocado
            </p>
            <div className="-translate-x-1/2 absolute contents left-[calc(50%+4.5px)] top-[1198px]" data-node-id="450:4162">
              <div className="-translate-x-1/2 absolute contents left-[calc(50%+85.25px)] top-[1198px]" data-node-id="450:4163" data-name="Sección de filtros">
                <button
                  type="button"
                  onClick={() => setRange('hoy')}
                  className={`xek-focus-range -translate-x-1/2 absolute left-[calc(50%+7.11px)] top-[1198px] h-[25.375px] w-[50.219px] ${range === 'hoy' ? 'is-on' : 'is-off'}`}
                  data-node-id="450:4164"
                  data-name="hoy"
                >
                  Hoy
                </button>
                <button
                  type="button"
                  onClick={() => setRange('semana')}
                  className={`xek-focus-range -translate-x-1/2 absolute left-[calc(50%+80.79px)] top-[1198px] h-[25.375px] w-[81.306px] ${range === 'semana' ? 'is-on' : 'is-off'}`}
                  data-node-id="450:4167"
                  data-name="semana"
                >
                  Semana
                </button>
                <button
                  type="button"
                  onClick={() => setRange('mes')}
                  className={`xek-focus-range -translate-x-1/2 absolute left-[calc(50%+160.51px)] top-[1198px] h-[25px] w-[56px] ${range === 'mes' ? 'is-on' : 'is-off'}`}
                  data-node-id="450:4170"
                  data-name="mes"
                >
                  Mes
                </button>
              </div>
              <div className="-translate-x-1/2 [word-break:break-word] absolute contents font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[calc(50%+4.5px)] top-[1256.17px]" data-node-id="450:4173" data-name="estadísticas">
                <div className="-translate-x-1/2 absolute contents left-[calc(50%+4.5px)] top-[1256.17px]" data-node-id="450:4174" data-name="20 mins">
                  <p className="absolute left-[calc(50%+123.69px)] text-[#ff9924] text-[36px] top-[1256.17px] w-[65.309px]" data-node-id="450:4175" style={{ fontVariationSettings: '"wdth" 100' }}>
                    min
                  </p>
                  <p className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] absolute left-[calc(50%-177px)] text-[#152970] text-[36px] top-[1372px] w-[247px]" data-node-id="450:4176" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Enfocado
                  </p>
                  <p className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] absolute left-[calc(50%-180px)] text-[#ff9924] text-[128px] top-[1263px] w-[223px]" data-node-id="450:4177" style={{ fontVariationSettings: '"wdth" 100' }}>
                    20
                  </p>
                </div>
                <div className="-translate-x-1/2 absolute contents left-[calc(50%+4.95px)] top-[1449px]" data-node-id="450:4178" data-name="5 mins">
                  <p className="absolute left-[calc(50%+122.7px)] text-[#ff9924] text-[36px] top-[1449px] w-[65.309px]" data-node-id="450:4179" style={{ fontVariationSettings: '"wdth" 100' }}>
                    min
                  </p>
                  <p className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] absolute left-[calc(50%-175px)] text-[#152970] text-[36px] top-[1560px] w-[279px]" data-node-id="450:4180" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Descansando
                  </p>
                  <p className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both] absolute left-[calc(50%-178.12px)] text-[#ff9924] text-[128px] top-[1454px] w-[74.215px]" data-node-id="450:4181" style={{ fontVariationSettings: '"wdth" 100' }}>
                    5
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="-translate-x-1/2 absolute contents left-1/2 top-[904px]" data-node-id="450:4182" data-name="rutinas">
            <div className="-translate-x-1/2 absolute contents left-1/2 top-[952px]" data-node-id="450:4183" data-name="ejemplos">
              <button
                type="button"
                onClick={() => pickRoutine('super')}
                className={`xek-focus-routine -translate-x-1/2 absolute left-1/2 top-[1028px] cursor-pointer ${routine === 'super' ? 'is-on' : 'is-off'}`}
                data-node-id="450:4184"
              >
                <p data-node-id="450:4187">90/15</p>
                <p data-node-id="450:4188">Súper focus</p>
              </button>
              <button
                type="button"
                onClick={() => pickRoutine('estudio')}
                className={`xek-focus-routine -translate-x-1/2 absolute left-1/2 top-[952px] cursor-pointer ${routine === 'estudio' ? 'is-on' : 'is-off'}`}
                data-node-id="450:4189"
                data-name="rutinicas"
              >
                <p data-node-id="450:4191">25/5</p>
                <p data-node-id="450:4192">Estudio</p>
              </button>
            </div>
            <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[calc(50%-189px)] text-[#060071] text-[20px] top-[904px] whitespace-nowrap" data-node-id="450:4193" style={{ fontVariationSettings: '"wdth" 100' }}>
              Tus rutinas
            </p>
          </div>
          <div className="absolute contents left-[307px] top-[865px]" data-node-id="450:4194" data-name="+">
            <div className="absolute left-[307px] size-[65px] top-[865px]" data-node-id="450:4195">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPlus} />
            </div>
            <p className="[word-break:break-word] absolute font-['Instrument_Sans:Medium'] font-medium leading-[normal] left-[329px] text-[40px] text-white top-[873px] whitespace-nowrap" data-node-id="450:4196" style={{ fontVariationSettings: '"wdth" 100' }}>
              +
            </p>
          </div>
          <div className="absolute contents left-[47px] top-[72px]" data-node-id="479:3924" data-name="Sección de filtros">
            <div className="absolute contents left-[78px] top-[72px]" data-node-id="479:3923" data-name="Filtros">
              <div className="absolute bg-[#bad3ff] h-[48px] left-[78px] rounded-[30px] top-[72px] w-[257px]" data-node-id="450:4221" />
              <div className="absolute bg-[#060071] h-[33px] rounded-[30px] top-[80px]" style={{ left: pill.left, width: pill.width }} data-node-id="450:4222" />
              {MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === item.id}
                  onClick={() => pickMode(item.id)}
                  className="absolute border-0 bg-transparent p-0 cursor-pointer font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] text-[16px] top-[86px] whitespace-nowrap"
                  style={{
                    left: item.id === 'focus' ? 107 : item.id === 'corto' ? 191 : 267,
                    color: mode === item.id ? '#fff' : '#060071',
                    fontVariationSettings: '"wdth" 100',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/home'))}
              aria-label="Atrás"
              className="absolute flex h-[21px] items-center justify-center left-[47px] top-[86px] w-[11px] border-0 bg-transparent p-0 cursor-pointer"
              data-node-id="450:4225"
            >
              <div className="flex-none rotate-180">
                <div className="h-[21px] relative w-[11px]" data-name="Flecha">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFlecha} />
                </div>
              </div>
            </button>
          </div>
          <div className="-translate-x-1/2 absolute contents left-[calc(50%+0.5px)] top-[691px]" data-node-id="454:4229" data-name="botones de acción">
            <button type="button" onClick={handleStart} className="-translate-x-1/2 absolute content-stretch flex h-[52px] items-center justify-center left-[calc(50%-91px)] pl-[45px] pr-[44px] py-[14px] rounded-[97px] top-[691px] w-[178px] border-0 cursor-pointer" data-node-id="454:4230" data-name="defender" style={{ background: '#fff38c' }}>
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#ff9924] text-[20px] whitespace-nowrap" data-node-id="454:4231" style={{ fontVariationSettings: '"wdth" 100' }}>
                Start
              </p>
            </button>
            <button type="button" onClick={handleReset} className="-translate-x-1/2 absolute content-stretch flex h-[52px] items-center justify-center left-[calc(50%+91.5px)] pl-[62px] pr-[61px] py-[14px] rounded-[97px] top-[691px] w-[177px] border-0 cursor-pointer" data-node-id="454:4232" data-name="Curar" style={{ background: '#bad3ff' }}>
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="454:4233" style={{ fontVariationSettings: '"wdth" 100' }}>
                Reset
              </p>
            </button>
            <button type="button" onClick={handleFinish} className="xek-focus-finish -translate-x-1/2 absolute content-stretch flex h-[80px] items-center justify-center left-[calc(50%+0.5px)] rounded-[48px] top-[759px] w-[361px] border-0 cursor-pointer" data-node-id="454:4234" data-name="atacar" style={{ background: '#ff9924' }}>
              <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#ffe177] text-[24px] whitespace-nowrap" data-node-id="454:4235" style={{ fontVariationSettings: '"wdth" 100' }}>
                Finish
              </p>
            </button>
          </div>
          <nav className="-translate-x-1/2 absolute h-[62px] left-[calc(50%-0.5px)] top-[768px] w-[341px]" data-node-id="450:4197" data-name="Barra de navegación" aria-label="Navegación principal">
            <div className="absolute bg-[#060071] inset-0 rounded-[61px]" data-node-id="450:4198" />
            <div className="absolute bg-white inset-[16.22%_76.83%_16.22%_4.63%] rounded-bl-[74px] rounded-br-[44px] rounded-tl-[74px] rounded-tr-[44px]" data-node-id="450:4199" />
            <div className="absolute inset-[25.31%_8.78%_28.31%_10.37%]" data-node-id="450:4200">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgNavIcons} />
            </div>
            <div className="xek-focus-nav-hits">
              <NavLink to="/focus" aria-label="Focus" />
              <NavLink to="/battle" aria-label="Combate" />
              <NavLink to="/home" aria-label="Home" />
              <NavLink to="/chat" aria-label="Chat" />
              <NavLink to="/character" aria-label="Perfil" />
            </div>
          </nav>
        </div>
      </div>
    </div>
  )
}
