import { Star } from 'lucide-react'

export default function Rating({ movie }) {
  return (
    <span className="inline-flex items-center gap-2">
      {movie.score != null && (
        <span className="inline-flex items-center gap-1 font-semibold text-red">
          <Star size={14} fill="currentColor" aria-hidden="true" />
          {movie.score.toFixed(1)}<span className="sr-only"> out of 10</span>
        </span>
      )}
      <span className="rounded border border-paper/30 px-1.5 text-xs leading-5">{movie.certificate}</span>
    </span>
  )
}
