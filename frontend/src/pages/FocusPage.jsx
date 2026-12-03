import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import imgDots from '../assets/xek/focus/dots.svg'
import imgPause from '../assets/xek/focus/pause.svg'
import imgRing from '../assets/xek/focus/ring.svg'
import imgPlus from '../assets/xek/focus/plus.svg'
import imgFlecha from '../assets/xek/focus/flecha.svg'
import '../styles/xek-focus.css'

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
  const [routine, setRoutine] = useState('estudio')
  const [range, setRange] = useState('hoy')
  const [remaining, setRemaining] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [concentrado, setConcentrado] = useState(false)
  const duration = MODES.find((item) => item.id === mode)?.seconds ?? 25 * 60
  const title = ROUTINES.find((item) => item.id === routine)?.label ?? 'Estudio'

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
    setRunning(false)
    setRemaining(found?.seconds ?? duration)
  }

  function handleStart() {
    if (remaining === 0) setRemaining(duration)
    setRunning(true)
    setConcentrado(true)
  }

  function handleReset() {
    setRunning(false)
    setRemaining(duration)
    setConcentrado(false)
  }

  function handleFinish() {
    setRunning(false)
    setRemaining(0)
    setConcentrado(false)
  }

  function leaveConcentrado() {
    setRunning(false)
    setConcentrado(false)
  }

  const props = {
    title,
    remaining,
    running,
    mode,
    routine,
    range,
    onBack: concentrado ? leaveConcentrado : () => (window.history.length > 1 ? navigate(-1) : navigate('/home')),
    onStart: handleStart,
    onReset: handleReset,
    onFinish: handleFinish,
    onMode: pickMode,
    onRoutine: pickRoutine,
    onRange: setRange,
  }

  return concentrado ? <ConcentradoArt {...props} /> : <ConcentracionArt {...props} />
}

function ConcentracionArt(props) {
  return (
    <div className="xek-focus">
      <div className="xek-focus-scale">
        <div className="xek-focus-art" data-node-id="450:4130" data-name="Concentración">
          <DumpBody {...props} />
        </div>
      </div>
    </div>
  )
}

function ConcentradoArt(props) {
  return (
    <div className="xek-focus-run">
      <div className="xek-focus-run-scale">
        <div className="xek-focus-run-art" data-name="Concentrado">
          <DumpBody {...props} compact />
        </div>
      </div>
    </div>
  )
}

function DumpBody({
  title,
  remaining,
  running,
  mode,
  routine,
  range,
  compact,
  onBack,
  onStart,
  onReset,
  onFinish,
  onMode,
  onRoutine,
  onRange,
}) {
  const pill = MODES.find((item) => item.id === mode)?.pill ?? MODES[0].pill

  return (
    <>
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
      {compact ? null : (
        <>
          <div className="-translate-x-1/2 absolute contents left-1/2 top-[1150px]" data-node-id="450:4160" data-name="Tiempo total enfocado">
            <p className="[word-break:break-word] absolute font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] left-[calc(50%-189px)] text-[#152970] text-[20px] top-[1150px] w-[272px]" data-node-id="450:4161" style={{ fontVariationSettings: '"wdth" 100' }}>
              Tiempo total enfocado
            </p>
            <div className="-translate-x-1/2 absolute contents left-[calc(50%+4.5px)] top-[1198px]" data-node-id="450:4162">
              <div className="-translate-x-1/2 absolute contents left-[calc(50%+85.25px)] top-[1198px]" data-node-id="450:4163" data-name="Sección de filtros">
                <button type="button" onClick={() => onRange('hoy')} className="-translate-x-1/2 absolute contents left-[calc(50%+7.11px)] top-[1198px] border-0 bg-transparent p-0 cursor-pointer" data-node-id="450:4164" data-name="hoy">
                  <div className="-translate-x-1/2 absolute h-[25.375px] left-[calc(50%+7.11px)] rounded-[30px] top-[1198px] w-[50.219px]" style={{ background: range === 'hoy' ? '#bad3ff' : 'transparent', border: range === 'hoy' ? undefined : '1px solid #152970' }} data-node-id="450:4165" />
                  <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal h-[15px] leading-[normal] left-[calc(50%-6.66px)] text-[#152970] text-[16px] top-[1200.19px] w-[32.654px]" data-node-id="450:4166" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Hoy
                  </p>
                </button>
                <button type="button" onClick={() => onRange('semana')} className="-translate-x-1/2 absolute contents left-[calc(50%+82.56px)] top-[1198px] border-0 bg-transparent p-0 cursor-pointer" data-node-id="450:4167" data-name="semana">
                  <div className="-translate-x-1/2 absolute h-[25.375px] left-[calc(50%+80.79px)] rounded-[30px] top-[1198px] w-[81.306px]" style={{ background: range === 'semana' ? '#bad3ff' : 'transparent', border: range === 'semana' ? undefined : '1px solid #152970' }} data-node-id="450:4168" />
                  <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal h-[24.167px] leading-[normal] left-[calc(50%+52.05px)] text-[#152970] text-[16px] top-[1200px] w-[72.937px]" data-node-id="450:4169" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Semana
                  </p>
                </button>
                <button type="button" onClick={() => onRange('mes')} className="-translate-x-1/2 absolute contents left-[calc(50%+160.51px)] top-[1198px] border-0 bg-transparent p-0 cursor-pointer" data-node-id="450:4170" data-name="mes">
                  <div className="-translate-x-1/2 absolute h-[25px] left-[calc(50%+160.51px)] rounded-[30px] top-[1198px] w-[56px]" style={{ background: range === 'mes' ? '#bad3ff' : 'transparent', border: range === 'mes' ? undefined : '1px solid #152970' }} data-node-id="450:4171" />
                  <p className="[word-break:break-word] absolute font-['Instrument_Sans:Regular'] font-normal h-[15px] leading-[normal] left-[calc(50%+144.51px)] text-[#152970] text-[16px] top-[1200.19px] w-[32.246px]" data-node-id="450:4172" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Mes
                  </p>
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
              <button type="button" onClick={() => onRoutine('super')} className="-translate-x-1/2 absolute contents left-1/2 top-[1028px] border-0 bg-transparent p-0 cursor-pointer" data-node-id="450:4184">
                <div className="-translate-x-1/2 absolute bg-[#fff38c] content-stretch flex flex-col h-[66px] items-start left-1/2 pb-[10px] pt-[15px] px-[26px] rounded-[42px] top-[1028px] w-[378px]" data-node-id="450:4185" style={routine === 'super' ? undefined : { background: '#fff', border: '2px solid #060071' }}>
                  <div className="[word-break:break-word] content-stretch flex font-['Instrument_Sans:SemiBold'] font-semibold gap-[65px] items-center leading-[normal] relative shrink-0 text-[32px] whitespace-nowrap" data-node-id="450:4186" style={{ color: routine === 'super' ? '#ff9924' : '#060071' }}>
                    <p className="relative shrink-0" data-node-id="450:4187" style={{ fontVariationSettings: '"wdth" 100' }}>
                      90/15
                    </p>
                    <p className="relative shrink-0" data-node-id="450:4188" style={{ fontVariationSettings: '"wdth" 100' }}>
                      Súper focus
                    </p>
                  </div>
                </div>
              </button>
              <button type="button" onClick={() => onRoutine('estudio')} className="-translate-x-1/2 absolute border-2 border-[#060071] border-solid content-stretch flex flex-col h-[66px] items-start left-1/2 pb-[10px] pt-[12px] px-[16px] rounded-[42px] top-[952px] w-[378px] cursor-pointer" data-node-id="450:4189" data-name="rutinicas" style={routine === 'estudio' ? { background: '#fff38c', borderColor: '#fff38c' } : { background: 'transparent' }}>
                <div className="[word-break:break-word] content-stretch flex font-['Instrument_Sans:SemiBold'] font-semibold gap-[146px] items-center justify-center leading-[normal] relative shrink-0 text-[32px] w-full whitespace-nowrap" data-node-id="450:4190" style={{ color: routine === 'estudio' ? '#ff9924' : '#060071' }}>
                  <p className="relative shrink-0" data-node-id="450:4191" style={{ fontVariationSettings: '"wdth" 100' }}>
                    25/5
                  </p>
                  <p className="relative shrink-0" data-node-id="450:4192" style={{ fontVariationSettings: '"wdth" 100' }}>
                    Estudio
                  </p>
                </div>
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
        </>
      )}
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
              onClick={() => onMode(item.id)}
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
        <button type="button" onClick={onBack} aria-label="Atrás" className="absolute flex h-[21px] items-center justify-center left-[47px] top-[86px] w-[11px] border-0 bg-transparent p-0 cursor-pointer" data-node-id="450:4225">
          <div className="flex-none rotate-180">
            <div className="h-[21px] relative w-[11px]" data-name="Flecha">
              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFlecha} />
            </div>
          </div>
        </button>
      </div>
      <div className="-translate-x-1/2 absolute contents left-[calc(50%+0.5px)] top-[691px]" data-node-id="454:4229" data-name="botones de acción">
        <button type="button" onClick={onStart} className="-translate-x-1/2 absolute content-stretch flex h-[52px] items-center justify-center left-[calc(50%-91px)] pl-[45px] pr-[44px] py-[14px] rounded-[97px] top-[691px] w-[178px] border-0 cursor-pointer" data-node-id="454:4230" data-name="defender" style={{ background: '#fff38c' }}>
          <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#ff9924] text-[20px] whitespace-nowrap" data-node-id="454:4231" style={{ fontVariationSettings: '"wdth" 100' }}>
            Start
          </p>
        </button>
        <button type="button" onClick={onReset} className="-translate-x-1/2 absolute content-stretch flex h-[52px] items-center justify-center left-[calc(50%+91.5px)] pl-[62px] pr-[61px] py-[14px] rounded-[97px] top-[691px] w-[177px] border-0 cursor-pointer" data-node-id="454:4232" data-name="Curar" style={{ background: '#bad3ff' }}>
          <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#060071] text-[20px] whitespace-nowrap" data-node-id="454:4233" style={{ fontVariationSettings: '"wdth" 100' }}>
            Reset
          </p>
        </button>
        <button type="button" onClick={onFinish} className="-translate-x-1/2 absolute content-stretch flex h-[80px] items-center justify-center left-[calc(50%+0.5px)] pb-[26px] pl-[137px] pr-[149px] pt-[25px] rounded-[48px] top-[759px] w-[361px] border-0 cursor-pointer" data-node-id="454:4234" data-name="atacar" style={{ background: '#ff9924' }}>
          <p className="[word-break:break-word] font-['Instrument_Sans:SemiBold'] font-semibold leading-[normal] relative shrink-0 text-[#ffe177] text-[24px] whitespace-nowrap" data-node-id="454:4235" style={{ fontVariationSettings: '"wdth" 100' }}>
            Finish
          </p>
        </button>
      </div>
    </>
  )
}
