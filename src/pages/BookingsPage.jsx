import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useMovies } from '../store/movies.js'
import PosterImage from '../components/PosterImage.jsx'
import { getBookings } from '../utils/bookings.js'
import { formatShowDate, formatTime, rupees } from '../utils/format.js'

export default function BookingsPage() {
  const movies = useMovies()
  const bookings = getBookings().filter((b) => !b.sample)
  useEffect(() => { document.title = 'My bookings | CINEMAX' }, [])

  return (
    <div className="shell py-8">
      <h1 className="text-4xl font-black">My demo bookings</h1>
      <p className="mt-1 text-sm text-mute">Saved in this browser only.</p>
      {bookings.length ? (
        <ul className="mt-6 space-y-3 pb-8">
          {bookings.map((b) => (
            <li key={b.reference}>
              <Link to={`/ticket/${b.reference}`} className="flex gap-4 rounded-lg border border-line bg-card p-3 hover:border-red">
                <PosterImage src={movies.find((m) => m.id === b.movieId)?.poster ?? b.poster} alt="" className="aspect-[2/3] w-16 self-start rounded object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl font-extrabold">{b.movieTitle}</span>
                  <span className="block text-sm text-mute">{b.cinemaName}, Screen {b.show.screen}. {formatShowDate(b.show.date)}, {formatTime(b.show.time)}</span>
                  <span className="block break-words text-sm">Seats {b.seats.map((s) => s.id).join(', ')}</span>
                  <span className="mt-1 flex flex-wrap justify-between gap-2 text-sm"><span className="font-bold text-soft">{b.reference}</span><span className="font-bold text-red">{rupees(b.total)}, DEMO</span></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-16 text-center">
          <p className="text-mute">No bookings yet. Pick a film to make your first demo booking.</p>
          <Link to="/#now-showing" className="btn btn-primary mt-5">Browse movies</Link>
        </div>
      )}
    </div>
  )
}
