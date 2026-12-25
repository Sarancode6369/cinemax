import PosterImage from '../components/PosterImage.jsx'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin } from 'lucide-react'
import { useMovie } from '../store/movies.js'
import { getDates, getShows, hasStarted } from '../data/showtimes.js'
import { useBooking } from '../context/BookingContext.jsx'
import { formatDuration, formatTime } from '../utils/format.js'
import BookingSteps from '../components/BookingSteps.jsx'
import Rating from '../components/Rating.jsx'
import NotFoundPage from './NotFoundPage.jsx'

const part = (iso, options) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', options)

export default function ShowtimesPage() {
  const { id } = useParams()
  const found = useMovie(id)
  const movie = found?.status === 'now' ? found : undefined
  const { show, selectShow } = useBooking()
  const navigate = useNavigate()
  const [dates] = useState(() => getDates())
  // Open on the chosen show's date, else the first day with a show left.
  const [date, setDate] = useState(() =>
    (show?.movieId === id && dates.includes(show.date) && show.date) ||
    dates.find((d) => movie && getShows(movie, d).some((c) => c.screens.some((s) => s.shows.length))) || dates[0])

  useEffect(() => { if (movie) document.title = `Showtimes: ${movie.title} | CINEMAX` }, [movie])
  if (!movie) return <NotFoundPage />

  const choose = (next) => {
    if (hasStarted(next.date, next.time)) return setDate(dates.find((d) => d > next.date) ?? date)
    selectShow(next)
    navigate(`/book/${movie.id}`)
  }

  return (
    <div className="shell py-6">
      <BookingSteps current="Showtime" />
      <div className="mt-5 flex items-center gap-4">
        <PosterImage src={movie.poster} alt="" className="aspect-[2/3] w-20 rounded-md object-cover" />
        <div>
          <h1 className="text-4xl font-black leading-none">{movie.title}</h1>
          <p className="mt-1 text-sm text-mute">{movie.genres.join(', ')}. {formatDuration(movie.duration)}. Audio: {movie.language}. Subtitles: {movie.subtitles.join(', ') || 'none'}</p>
          <div className="mt-1 text-sm"><Rating movie={movie} /></div>
          <Link to={`/movie/${movie.id}`} className="mt-1 inline-flex items-center gap-1.5 text-sm hover:text-red"><ArrowLeft size={14} /> Film details</Link>
        </div>
      </div>

      <h2 className="section-title mt-8">Choose a date</h2>
      <div role="group" aria-label="Show date" className="no-scrollbar mt-3 flex gap-2 overflow-x-auto p-1">
        {dates.map((d) => (
          <button key={d} data-date={d} aria-pressed={d === date} onClick={() => setDate(d)}
            className="min-w-20 rounded-lg border border-line px-3 py-2 text-center hover:border-red aria-pressed:border-red aria-pressed:bg-red aria-pressed:text-white">
            <span className="block text-xs">{d === dates[0] ? 'Today' : part(d, { weekday: 'short' })}</span>
            <span className="block text-2xl font-bold">{part(d, { day: 'numeric' })}</span>
            <span className="block text-xs">{part(d, { month: 'short' })}</span>
          </button>
        ))}
      </div>

      <h2 className="section-title mt-8">Choose a showtime</h2>
      <ul className="mt-4 space-y-4 pb-10">
        {getShows(movie, date).map(({ cinema, screens }) => (
          <li key={cinema.id} className="grid gap-4 rounded-lg border border-line bg-card p-4 md:grid-cols-[16rem_1fr]">
            <div>
              <h3 className="text-2xl font-extrabold">{cinema.name}</h3>
              <p className="flex items-center gap-1.5 text-sm text-mute"><MapPin size={14} /> {cinema.area}</p>
            </div>
            <div className="space-y-3">
              {screens.map(({ screen, shows }) => (
                <div key={screen} className="flex flex-wrap items-center gap-3">
                  <span className="w-20 text-sm font-semibold">Screen {screen}</span>
                  {shows.map((s) => (
                    <button key={s.id} onClick={() => choose(s)} aria-pressed={show?.id === s.id}
                      aria-label={`${formatTime(s.time)}, ${cinema.name}, screen ${screen}`}
                      className="rounded-md border border-line px-4 py-2 text-sm font-bold text-paper hover:border-red aria-pressed:border-red aria-pressed:bg-red aria-pressed:text-white">
                      {formatTime(s.time)}
                    </button>
                  ))}
                  {!shows.length && <span className="text-sm text-mute">No more shows on this date</span>}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
