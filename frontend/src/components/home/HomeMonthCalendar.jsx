import imgEllipse12 from '../../assets/xek/home/ellipse12.svg'
import { addDays, startOfWeek, toIsoDate } from '../../utils/week.js'

export default function HomeMonthCalendar({ selectedIso, markedIsos = [], onSelect }) {
  const cells = monthCells(selectedIso)
  const marked = new Set(markedIsos)

  return (
    <div className="xek-home-month" role="grid" aria-label="Calendario del mes">
      {chunk(cells, 7).map((row) => (
        <div key={row[0].iso} className="xek-home-month-row" role="row">
          {row.map((cell) => {
            const selected = cell.iso === selectedIso
            return (
              <button
                key={cell.iso}
                type="button"
                role="gridcell"
                aria-selected={selected}
                aria-current={cell.today ? 'date' : undefined}
                className={`xek-home-month-day${cell.outside ? ' is-outside' : ''}${selected ? ' is-selected' : ''}${marked.has(cell.iso) ? ' has-task' : ''}`}
                onClick={() => onSelect(cell.iso)}
              >
                {selected ? <img alt="" src={imgEllipse12} /> : null}
                <span>{cell.day}</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function monthCells(iso) {
  const selected = parseIso(iso)
  const todayIso = toIsoDate(new Date())
  const first = new Date(selected.getFullYear(), selected.getMonth(), 1)
  const start = startOfWeek(first)
  const cells = []
  for (let index = 0; index < 42; index += 1) {
    const date = addDays(start, index)
    cells.push({
      iso: toIsoDate(date),
      day: date.getDate(),
      outside: date.getMonth() !== selected.getMonth(),
      today: toIsoDate(date) === todayIso,
    })
  }
  if (cells.slice(35).every((cell) => cell.outside)) cells.length = 35
  return cells
}

function parseIso(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function chunk(list, size) {
  const rows = []
  for (let index = 0; index < list.length; index += size) {
    rows.push(list.slice(index, index + size))
  }
  return rows
}
