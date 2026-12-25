import { Link } from 'react-router-dom'
import { formatShowDate, formatTime, rupees } from '../../utils/format.js'

export default function BookingTable({ bookings }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[46rem] text-left text-sm">
        <thead className="bg-card text-mute">
          <tr>{['Reference', 'Film and show', 'Selected seats', 'Amount', 'Demo payment'].map((h) => <th key={h} scope="col" className="p-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.reference} className="border-t border-line align-top">
              <th scope="row" className="p-3">
                <Link to={`/ticket/${b.reference}`} className="font-bold text-soft hover:underline">{b.reference}</Link>
                {b.sample && <span className="ml-2 rounded bg-paper/10 px-1.5 text-xs font-normal">sample</span>}
              </th>
              <td className="p-3">
                <span className="block font-semibold">{b.movieTitle}</span>
                <span className="text-mute">{b.cinemaName}, Screen {b.show.screen}. {formatShowDate(b.show.date)}, {formatTime(b.show.time)}</span>
              </td>
              <td className="max-w-56 p-3">{b.seats.map((s) => s.id).join(', ')}</td>
              <td className="p-3 font-semibold tabular-nums">{rupees(b.total)}</td>
              <td className="p-3"><span className="whitespace-nowrap rounded-full bg-[#2fd579]/15 px-2 py-1 text-xs font-semibold text-[#5fe79a]">{b.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
