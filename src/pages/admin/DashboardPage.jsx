import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMovies } from '../../store/movies.js'
import { addSampleBookings, FEE_PER_SEAT, getBookings, removeSampleBookings } from '../../utils/bookings.js'
import { sampleBookings } from '../../data/sampleBookings.js'
import { rupees } from '../../utils/format.js'
import BookingTable from './BookingTable.jsx'

export default function DashboardPage() {
  const movies = useMovies()
  const [bookings, setBookings] = useState(getBookings)
  const [error, setError] = useState('')
  useEffect(() => { document.title = 'Admin | CINEMAX' }, [])

  const update = (ok) => {
    setError(ok ? '' : 'The browser blocked saving, so nothing changed.')
    setBookings(getBookings())
  }
  const tickets = bookings.reduce((n, b) => n + b.seats.length, 0)
  const sold = new Map()
  bookings.forEach((b) => sold.set(b.movieId, (sold.get(b.movieId) ?? 0) + b.seats.length))
  const popular = [...movies].sort((a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0) || b.popularity - a.popularity).slice(0, 5)
  const most = Math.max(1, ...popular.map((m) => sold.get(m.id) ?? 0))
  const recent = [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)

  const stats = [
    ['Sample movies', movies.length],
    ['Demo bookings', bookings.length],
    ['Demo tickets', tickets],
    ['Simulated revenue', rupees(bookings.reduce((sum, b) => sum + b.total, 0))],
  ]

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-lg border border-line bg-card p-4">
            <dt className="text-sm text-mute">{label}</dt>
            <dd data-stat={label} className="mt-1 break-words text-3xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        {bookings.some((b) => b.sample)
          ? <button className="btn btn-ghost !py-2" onClick={() => update(removeSampleBookings())}>Remove sample bookings</button>
          : <button className="btn btn-ghost !py-2" onClick={() => update(addSampleBookings(sampleBookings(movies, FEE_PER_SEAT)))}>Add sample bookings</button>}
        {error && <p role="alert" className="self-center text-sm text-red">{error}</p>}
      </div>

      <section aria-labelledby="popular-title">
        <h2 id="popular-title" className="section-title">Popular movies</h2>
        <p className="mt-1 text-sm text-mute">By demo tickets sold, then by sample popularity.</p>
        <ol className="mt-4 space-y-3">
          {popular.map((m) => (
            <li key={m.id} className="grid grid-cols-[minmax(7rem,14rem)_1fr_5rem] items-center gap-3 text-sm">
              <Link to={`/movie/${m.id}`} className="truncate font-semibold hover:text-red">{m.title}</Link>
              <span className="h-2 rounded bg-paper/10"><span className="block h-2 rounded bg-red" style={{ width: `${((sold.get(m.id) ?? 0) / most) * 100}%` }} /></span>
              <span className="text-right text-mute">{sold.get(m.id) ?? 0} tickets</span>
            </li>
          ))}
          {!popular.length && <li className="text-mute">No movies in the catalogue.</li>}
        </ol>
      </section>

      <section aria-labelledby="recent-title">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 id="recent-title" className="section-title">Recent bookings</h2>
          <Link to="/admin/bookings" className="text-sm font-semibold hover:text-red">See all</Link>
        </div>
        {recent.length ? <BookingTable bookings={recent} /> : <p className="rounded-lg border border-dashed border-line p-8 text-center text-mute">No bookings yet. Make one on the site, or add sample bookings.</p>}
      </section>
    </div>
  )
}
