import { Play } from 'lucide-react'
import PosterImage from './PosterImage.jsx'
import { useTrailer } from '../context/TrailerContext.jsx'

export default function TrailerPreview({ movie }) {
  const play = useTrailer()
  return (
    <button onClick={() => play(movie)} aria-label={`Play ${movie.title} trailer preview`} className="group relative block aspect-video w-full overflow-hidden rounded-xl ring-1 ring-paper/15 hover:ring-red">
      <PosterImage src={movie.art} className="h-full w-full bg-card object-contain opacity-80 transition group-hover:scale-105 group-hover:opacity-100" />
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-16 place-items-center rounded-full bg-red"><Play size={26} fill="currentColor" /></span>
      </span>
      <span className="absolute bottom-0 left-0 bg-ink/85 px-3 py-1.5 text-sm">Sample footage</span>
    </button>
  )
}
