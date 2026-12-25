import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { cinemas } from '../data/cinemas.js'
import { getDates, getShows } from '../data/showtimes.js'
import { formatTime } from '../utils/format.js'

// Where a film is playing, with the next day's times at each cinema.
export default function Availability({ movie }) {
  const [dates] = useState(() => getDates())
  const playing = cinemas.filter((c) => movie.cinemaIds.includes(c.id))
  const day = movie.status === 'now' && dates.find((d) => getShows(movie, d).some((c) => c.screens.some((s) => s.shows.length)))
  const times = new Map(day ? getShows(movie, day).map(({ cinema, screens }) => [cinema.id, screens.flatMap((s) => s.shows.map((x) => x.time)).sort()]) : [])
  return (
    <section aria-labelledby="where-title" className="shell mt-14">
      <h2 id="where-title" className="section-title">Cinemas and showtimes</h2>
      {day && <p className="mt-1 text-sm text-mute">{day === dates[0] ? 'Today’s' : 'Tomorrow’s'} sample times</p>}
      {!playing.length && <p className="mt-4 text-mute">Not listed at any cinema yet.</p>}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {playing.map((c) => (
          <li key={c.id} className="rounded-lg border border-line bg-card p-4">
            <h3 className="text-xl font-extrabold">{c.name}</h3>
            <p className="flex items-center gap-1.5 text-sm text-mute"><MapPin size={14} /> {c.area}</p>
            <p className="mt-3 text-sm">{movie.status === 'soon' ? 'Showtimes open closer to release.' : (times.get(c.id) ?? []).map(formatTime).join(', ') || 'No more shows that day.'}</p>
          </li>
        ))}
      </ul>
      {movie.status === 'now' && playing.length > 0 && <Link to={`/movie/${movie.id}/showtimes`} className="btn btn-primary mt-4">Choose a showtime</Link>}
    </section>
  )
}
