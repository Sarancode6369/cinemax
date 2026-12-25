import { STATUS } from '../../data/seats.js'
import { SEAT_COLOURS } from '../../data/seatColours.js'

export default function SeatLegend({ look }) {
  // In the velvet look booked and unavailable seats are red like the rest.
  const names = look === 'velvet' ? ['available', 'selected'] : ['available', 'booked', 'selected', 'unavailable']
  return (
    <ul aria-label="Seat colours" className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {names.map((name) => (
        <li key={name} className="flex items-center gap-2">
          <span className="size-3.5 rounded-t-md ring-1 ring-mute" style={{ background: SEAT_COLOURS[look][name] }} />
          {STATUS[name]}
        </li>
      ))}
      {look === 'status' && (
        <li className="flex items-center gap-2">
          <span className="size-3.5 rounded-t-md border-2 border-b-0 border-soft" />
          Premium (silver outline)
        </li>
      )}
    </ul>
  )
}
