import { startOfWeek, weekDays } from '../../utils/week.js'

export default function HomeWeekCalendar({ selectedIso, tasks = [] }) {
  const [year, month, day] = selectedIso.split('-').map(Number)
  const days = weekDays(startOfWeek(new Date(year, month - 1, day)))

  return (
    <table className="xek-home-week" aria-label="Tareas de la semana">
      <thead>
        <tr>
          {days.map(({ name, date, iso }) => (
            <th key={iso} scope="col" className={iso === selectedIso ? 'is-selected' : ''}>
              <span>{name}</span>
              <time dateTime={iso}>{date.getDate()}</time>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {days.map(({ iso }) => (
            <td key={iso}>
              <ul className="xek-home-week-tasks">
                {tasks
                  .filter((task) => task.date === iso)
                  .map((task) => (
                    <li key={task.id} className="xek-home-week-task">{task.title}</li>
                  ))}
              </ul>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  )
}
