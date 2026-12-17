import { Link } from 'react-router-dom'
import { heather } from '../../utils/heather.js'
import InboxButton from './InboxSheet.jsx'
import imgFireSimple from '../../assets/xek/home/fire-simple.svg'
import imgGroup68 from '../../assets/xek/home/group68.svg'
import imgAjustes from '../../assets/xek/home/ajustes.svg'
import imgVector2 from '../../assets/xek/home/vector2.svg'

export default function XekHeather({
  player,
  profileTo = '/character',
  profileLabel = 'Perfil',
  layout = 'pin',
}) {
  const h = heather(player)
  const xpGap = Math.max(0, 100 - h.xpPercent)

  return (
    <div className={`xek-heather${layout === 'flow' ? ' xek-heather--flow' : ''}`} data-name="heather">
      <Link to={profileTo} className="xek-heather-profile" aria-label={profileLabel} />
      <div className="[word-break:break-word] absolute content-stretch flex flex-col inset-[11.28%_26%_55.64%_25.95%] items-start leading-[normal]">
        <p className="font-['Instrument_Sans'] font-semibold relative shrink-0 text-[#060071] max-w-full truncate text-[20px]" style={{ fontVariationSettings: '"wdth" 100', fontSize: h.name.length > 15 ? 'clamp(14px, 4.2vw, 17px)' : undefined }}>
          {h.name}
        </p>
        <p className="font-['Instrument_Sans'] font-normal min-w-full relative shrink-0 text-[#8c8383] text-[16px] w-[min-content] whitespace-pre-wrap" style={{ fontVariationSettings: '"wdth" 100' }}>
          {h.levelLabel}
        </p>
      </div>
      <div className="absolute inset-[0_78.65%_40.6%_0]">
        <img alt="" className="absolute block inset-0 max-w-none size-full" height="79" src={h.face} width="79" />
      </div>
      <div className="absolute content-stretch flex gap-[16px] inset-[47.37%_0.15%_35.76%_72.16%] items-center">
        <div className="content-stretch flex gap-[4px] items-center relative shrink-0">
          <div className="h-[22px] relative shrink-0 w-[18px]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFireSimple} />
          </div>
          <p className="[word-break:break-word] font-['Instrument_Sans'] font-semibold h-[18px] leading-[normal] relative shrink-0 text-[#152970] text-[13px] w-[14px]" style={{ fontVariationSettings: '"wdth" 100' }}>
            {h.streak}
          </p>
        </div>
        <div className="content-stretch flex gap-[4px] items-center relative shrink-0">
          <div className="relative shrink-0 size-[22.44px]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
          </div>
          <p className="[word-break:break-word] font-['Instrument_Sans'] font-semibold h-[16px] leading-[normal] relative shrink-0 text-[#152970] text-[13px] w-[24px]" style={{ fontVariationSettings: '"wdth" 100' }}>
            {h.gold}
          </p>
        </div>
      </div>
      <div className="absolute contents inset-[86.47%_0_-10.53%_0]">
        <div className="absolute contents inset-[101.5%_0_-10.53%_0]">
          <div className="absolute bg-[#bad3ff] inset-[101.5%_0_-10.53%_0] rounded-[34px]" />
          <div className="absolute bg-[#4b6dfe] rounded-[34px]" style={{ inset: `101.5% ${xpGap}% -10.53% 0` }} />
        </div>
        <div className="[word-break:break-word] absolute content-stretch flex font-['Instrument_Sans'] font-normal inset-[86.47%_0_1.5%_0] items-center justify-between leading-[normal] not-italic text-[13px] whitespace-nowrap">
          <p className="relative shrink-0 text-[#152970]">Barra de experiencia</p>
          <p className="relative shrink-0 text-[#8d8989]">{h.xpLabel}</p>
        </div>
      </div>
      <InboxButton key={player?.userId} userId={player?.userId} />
      <Link to="/settings" className="absolute inset-[6.77%_1.35%_62.41%_87.57%]" aria-label="Ajustes">
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAjustes} />
        <img alt="" className="absolute left-[10px] top-[11px] h-[20px] w-[22px] max-w-none" src={imgVector2} />
      </Link>
    </div>
  )
}
