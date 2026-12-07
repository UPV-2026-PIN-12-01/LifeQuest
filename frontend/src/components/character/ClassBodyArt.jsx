import { classBody } from '../../utils/playerClasses.js'
import '../../styles/xek-class-body.css'

export default function ClassBodyArt({ playerClass }) {
  const { src, headX } = classBody(playerClass)
  return (
    <div className="xek-class-body" aria-hidden="true">
      <img alt="" src={src} style={{ '--head-x': headX }} />
    </div>
  )
}
