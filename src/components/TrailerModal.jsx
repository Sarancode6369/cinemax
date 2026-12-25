import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { youtubeId } from '../utils/format.js'

export default function TrailerModal({ movie, onClose }) {
  const ref = useRef(null)
  const videoId = youtubeId(movie.trailerUrl)
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-label={`${movie.title} trailer`}
      className="m-auto w-[min(92vw,56rem)] rounded-lg border border-line bg-card p-0 text-paper backdrop:bg-black/85"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <h2 className="text-2xl font-extrabold">{movie.title}</h2>
        <button onClick={() => ref.current.close()} aria-label="Close trailer" className="p-1 hover:text-red">
          <X />
        </button>
      </div>
      {videoId ? (
        <>
          <iframe
            className="aspect-video w-full"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={`${movie.title} trailer`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <p className="px-4 py-3 text-sm text-mute">
            Sample footage, not a real trailer.{' '}
            <a href={movie.trailerUrl} target="_blank" rel="noreferrer" className="text-soft underline">Open on YouTube</a>
          </p>
        </>
      ) : (
        <p className="px-4 py-12 text-center text-mute">No trailer has been added for this film.</p>
      )}
    </dialog>
  )
}
