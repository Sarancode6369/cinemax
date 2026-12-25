import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Play, Ticket } from 'lucide-react'
import { useMovie, useMovies } from '../store/movies.js'
import { useTrailer } from '../context/TrailerContext.jsx'
import { formatDate, formatDuration } from '../utils/format.js'
import Rating from '../components/Rating.jsx'
import TiltPoster from '../components/TiltPoster.jsx'
import Section from '../components/Section.jsx'
import MovieGrid from '../components/MovieGrid.jsx'
import TrailerPreview from '../components/TrailerPreview.jsx'
import PosterImage from '../components/PosterImage.jsx'
import NotFoundPage from './NotFoundPage.jsx'
import Availability from '../components/Availability.jsx'

export default function MovieDetailsPage() {
  const { id } = useParams()
  const movies = useMovies()
  const movie = useMovie(id)
  const playTrailer = useTrailer()

  useEffect(() => { if (movie) document.title = `${movie.title} | CINEMAX` }, [movie])
  if (!movie) return <NotFoundPage />

  const related = movies.filter((m) => m.id !== id && m.genres.some((g) => movie.genres.includes(g))).slice(0, 4)
  const facts = [
    ['Audio', movie.language],
    ['Subtitles', movie.subtitles.join(', ') || 'None'],
    ['Duration', formatDuration(movie.duration)],
    ['Genre', movie.genres.join(' / ')],
    ['Certification', movie.certificate],
    [movie.status === 'now' ? 'Released' : 'Releases', formatDate(movie.releaseDate)],
  ]

  return (
    <>
      <div className="relative overflow-hidden bg-surface">
        <PosterImage src={movie.poster} className="absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-3xl grayscale" />
        <div className="shell relative py-8 lg:py-12">
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm hover:text-red"><ArrowLeft size={16} /> All movies</Link>
          <div className="grid gap-10 md:grid-cols-[18rem_1fr] md:items-center">
            <TiltPoster movie={movie} />
            <div>
              <h1 className="text-6xl font-black leading-[0.9] lg:text-8xl">{movie.title}</h1>
              <span className="mt-4 inline-block rounded border border-red/70 px-2 py-0.5 text-sm font-semibold">{movie.language}</span>
              <div className="mt-4"><Rating movie={movie} /></div>
              <p className="mt-6 max-w-xl text-lg leading-8">{movie.description}</p>
              <dl className="mt-6 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6">
                {facts.map(([k, v]) => (
                  <div key={k}><dt className="text-sm text-mute">{k}</dt><dd className="font-semibold">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => playTrailer(movie)} className="btn btn-primary"><Play size={18} /> Watch trailer</button>
                {movie.status === 'now' ? (
                  <Link to={`/movie/${movie.id}/showtimes`} className="btn btn-ghost"><Ticket size={18} /> Book tickets</Link>
                ) : (
                  <button disabled className="btn btn-ghost"><Ticket size={18} /> Book tickets</button>
                )}
              </div>
              {movie.status === 'soon' && <p className="mt-3 text-sm text-mute">Booking opens closer to release.</p>}
            </div>
          </div>
        </div>
      </div>
      <Availability movie={movie} />
      <div className="shell mt-14 grid gap-10 lg:grid-cols-[1fr_28rem]">
        <section aria-labelledby="cast-title">
          <h2 id="cast-title" className="section-title mb-5">Cast</h2>
          {!movie.cast?.length && <p className="text-mute">Cast not announced yet.</p>}
          <ul className="grid gap-4 sm:grid-cols-2">
            {(movie.cast ?? []).map(([actor, role]) => (
              <li key={actor} className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-surface font-display text-xl font-extrabold text-red ring-1 ring-red/30">
                  {actor.split(' ').map((w) => w[0]).join('')}
                </span>
                <span><span className="block font-semibold">{actor}</span><span className="block text-sm text-mute">{role}</span></span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="trailer-title">
          <h2 id="trailer-title" className="section-title mb-5">Trailer preview</h2>
          <TrailerPreview movie={movie} />
        </section>
      </div>
      {related.length > 0 && <Section id="related" title="More like this"><MovieGrid movies={related} /></Section>}
    </>
  )
}
