import PosterImage from './PosterImage.jsx'
import { Link } from 'react-router-dom'
import Rating from './Rating.jsx'

export default function PopularList({ movies }) {
  return (
    <ol className="grid gap-x-10 md:grid-flow-col md:grid-cols-2 md:grid-rows-3">
      {movies.map((m, i) => (
        <li key={m.id}>
          <Link to={`/movie/${m.id}`} className="group flex items-center gap-4 border-b border-line py-4">
            <span className="w-10 text-center font-display text-5xl font-black text-red group-hover:text-paper">{i + 1}</span>
            <PosterImage src={m.poster} alt="" loading="lazy" className="aspect-[2/3] w-16 rounded object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-2xl font-extrabold leading-tight group-hover:text-red">{m.title}</span>
              <span className="block text-sm text-mute">{m.genres.join(', ')}</span>
              <span className="mt-1 block text-sm"><Rating movie={m} /></span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
