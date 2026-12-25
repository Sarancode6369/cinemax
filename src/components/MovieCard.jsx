import PosterImage from './PosterImage.jsx'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { formatDate, formatDuration } from '../utils/format.js'

export default function MovieCard({ movie }) {
  const soon = movie.status === 'soon'
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg bg-card ring-1 ring-line transition duration-300 hover:shadow-[0_10px_30px_-8px_rgb(243_47_53/.45)] hover:ring-red/70 focus-within:ring-red/70">
      <Link to={`/movie/${movie.id}`} tabIndex={-1} aria-hidden="true" className="relative block overflow-hidden">
        <PosterImage src={movie.poster} alt={`${movie.title} poster`} width="600" height="900" loading="lazy" className="aspect-[2/3] w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:group-hover:scale-100" />
        {soon && <span className="absolute left-2 top-2 rounded border border-line bg-ink/85 px-2 py-1 text-xs font-bold text-paper">{formatDate(movie.releaseDate)}</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3 text-xs text-mute">
        <h3 className="font-sans text-sm font-bold leading-snug text-paper sm:text-base">
          <Link to={`/movie/${movie.id}`} className="hover:text-red">{movie.title}</Link>
        </h3>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span data-language className="rounded border border-red/70 px-2 py-0.5 font-semibold text-paper">{movie.language}</span>
          {movie.score != null && (
            <span className="flex items-center gap-1 font-semibold text-paper">
              <Star size={12} fill="currentColor" className="text-red" /> {movie.score.toFixed(1)}
            </span>
          )}
        </div>
        <p className="leading-5">{movie.genres.join(', ')}<br />{formatDuration(movie.duration)}</p>
        <div className="mt-auto grid gap-2 pt-1">
          <Link to={`/movie/${movie.id}`} className="btn btn-ghost w-full !px-2 !py-2 !text-sm">View Details</Link>
          {soon
            ? <button disabled className="btn btn-ghost w-full !px-2 !py-2 !text-sm">Opens soon</button>
            : <Link to={`/movie/${movie.id}/showtimes`} className="btn btn-primary w-full !px-2 !py-2 !text-sm">Book Ticket</Link>}
        </div>
      </div>
    </article>
  )
}
