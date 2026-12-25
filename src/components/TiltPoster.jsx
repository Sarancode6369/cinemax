import PosterImage from './PosterImage.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

export default function TiltPoster({ movie }) {
  const still = useReducedMotion()
  const tilt = (e) => {
    if (still) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    e.currentTarget.firstElementChild.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`
  }
  return (
    <div className="mx-auto w-full max-w-72 [perspective:900px]" onPointerMove={tilt}
      onPointerLeave={(e) => { e.currentTarget.firstElementChild.style.transform = '' }}>
      <PosterImage src={movie.poster} alt={`${movie.title} poster`} width="600" height="900"
        className="aspect-[2/3] w-full rounded-xl object-cover shadow-2xl shadow-black ring-1 ring-red/40 transition-transform duration-150" />
    </div>
  )
}
