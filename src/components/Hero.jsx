import { lazy, Suspense, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { useTrailer } from '../context/TrailerContext.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { formatDuration } from '../utils/format.js'
import SceneBoundary from './SceneBoundary.jsx'
import PosterImage from './PosterImage.jsx'
import { useOnScreen } from '../hooks/useOnScreen.js'

const PosterStage = lazy(() => import('../three/PosterStage.jsx'))
const arrow = 'absolute top-40 z-10 rounded border border-line bg-raised/70 p-2 backdrop-blur transition-colors hover:border-red hover:bg-red hover:text-white sm:top-52 lg:top-1/2 lg:-translate-y-1/2'

export default function Hero({ movies }) {
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const playTrailer = useTrailer()
  const still = useReducedMotion()
  const section = useRef(null)
  const onScreen = useOnScreen(section)
  const movie = movies[active] ?? movies[0]
  const move = (d) => setActive((a) => (a + d + movies.length) % movies.length)
  const flat = <PosterImage src={movie.art} className="mx-auto h-full object-contain py-6" />

  return (
    <section ref={section} aria-label="Top films this week" className="relative overflow-hidden bg-ink">
      <PosterImage src={movie.art} className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl grayscale" />
      <div className="ambient-red absolute inset-0" />
      <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-t from-ink to-transparent" />

      {/* 3D stage: full width on small screens, right-hand two thirds on desktop */}
      <div className="relative h-80 sm:h-[28rem] lg:absolute lg:bottom-24 lg:right-0 lg:top-2 lg:h-auto lg:w-[66%]">
        <SceneBoundary fallback={flat}>
          <Suspense fallback={flat}>
            <PosterStage paused={!onScreen} movies={movies} active={movies[active] ? active : 0} still={still} onSelect={setActive} onOpen={(m) => navigate(`/movie/${m.id}`)} />
          </Suspense>
        </SceneBoundary>
      </div>

      <button onClick={() => move(-1)} aria-label="Previous film" className={`${arrow} left-3`}><ChevronLeft /></button>
      <button onClick={() => move(1)} aria-label="Next film" className={`${arrow} right-3`}><ChevronRight /></button>

      <div className="shell relative flex flex-col justify-end pb-8 lg:min-h-[41rem] lg:pointer-events-none">
        <div className="max-w-md lg:pointer-events-auto lg:mb-28 lg:pl-8" aria-live="polite">
          <h1 className="text-6xl font-black uppercase leading-[0.88] sm:text-7xl">{movie.title}</h1>
          <p className="mt-4 flex flex-wrap gap-x-5 text-sm font-semibold">
            <span>{movie.releaseDate.slice(0, 4)}</span>
            <span>{formatDuration(movie.duration)}</span>
            <span className="rounded border border-red/70 px-2">{movie.language}</span>
            {movie.score != null && <span className="text-red">{movie.score.toFixed(1)} / 10</span>}
          </p>
          <p className="mt-4 leading-7 text-soft lg:min-h-28">{movie.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <Link to={`/movie/${movie.id}/showtimes`} className="btn-ticket">Book a ticket</Link>
            <button onClick={() => playTrailer(movie)} className="inline-flex items-center gap-2 text-sm font-semibold hover:text-red">
              <Play size={16} fill="currentColor" /> Watch trailer
            </button>
          </div>
        </div>
      </div>

      <div className="relative pb-10 lg:absolute lg:bottom-6 lg:right-16 lg:pb-0">
        <div className="no-scrollbar flex justify-center gap-2 px-4 sm:gap-3">
          {movies.map((m, i) => (
            <button key={m.id} onClick={() => setActive(i)} aria-label={`Show ${m.title}`} aria-current={i === active}
              className="w-12 shrink-0 overflow-hidden rounded-sm border-2 border-transparent opacity-55 transition aria-[current=true]:border-red aria-[current=true]:opacity-100 sm:w-16">
              <PosterImage src={m.art} className="aspect-[2/3] w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-line" />
    </section>
  )
}
