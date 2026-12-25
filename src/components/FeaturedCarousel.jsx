import PosterImage from './PosterImage.jsx'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { useTrailer } from '../context/TrailerContext.jsx'
import { formatDuration } from '../utils/format.js'
import Rating from './Rating.jsx'

export default function FeaturedCarousel({ movies }) {
  const track = useRef(null)
  const playTrailer = useTrailer()

  const step = (dir) => {
    const el = track.current
    const width = el.firstElementChild.offsetWidth + 20
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 5
    if (dir > 0 && atEnd) el.scrollTo({ left: 0 })
    else if (dir < 0 && el.scrollLeft < 5) el.scrollTo({ left: el.scrollWidth })
    else el.scrollBy({ left: dir * width })
  }

  return (
    <section aria-labelledby="featured-title" className="shell mt-14 xl:px-14">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="featured-title" className="section-title">Featured films</h2>
        <div className="flex gap-2">
          <button onClick={() => step(-1)} aria-label="Previous films" className="btn btn-ghost !p-2"><ChevronLeft size={20} /></button>
          <button onClick={() => step(1)} aria-label="Next films" className="btn btn-ghost !p-2"><ChevronRight size={20} /></button>
        </div>
      </div>
      <div ref={track} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth motion-reduce:scroll-auto">
        {movies.map((m) => (
          // Each slide is a ticket: artwork, a perforation, then the details.
          <article key={m.id} className="flex w-[88%] shrink-0 snap-start overflow-hidden rounded-xl bg-surface sm:w-[34rem]">
            <Link to={`/movie/${m.id}`} className="w-2/5 shrink-0" tabIndex={-1} aria-hidden="true">
              <PosterImage src={m.poster} alt="" loading="lazy" className="aspect-[2/3] h-full w-full object-cover" />
            </Link>
            <div className="relative flex min-w-0 flex-1 flex-col border-l-2 border-dashed border-line p-4 sm:p-5">
              <span className="absolute -left-3 -top-3 size-6 rounded-full bg-ink" />
              <span className="absolute -bottom-3 -left-3 size-6 rounded-full bg-ink" />
              <h3 className="text-2xl font-extrabold leading-none sm:text-3xl">
                <Link to={`/movie/${m.id}`} className="hover:text-red">{m.title}</Link>
              </h3>
              <p className="mt-2 text-sm text-mute">{m.genres.join(', ')}. {formatDuration(m.duration)}, {m.language}</p>
              <div className="mt-2 text-sm"><Rating movie={m} /></div>
              <p className="mt-3 line-clamp-3 text-sm leading-6">{m.description}</p>
              <button onClick={() => playTrailer(m)} className="mt-auto flex items-center gap-2 pt-3 text-sm font-semibold text-paper hover:text-red">
                <Play size={15} fill="currentColor" /> Watch trailer
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
