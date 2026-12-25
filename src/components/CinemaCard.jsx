import { Star } from 'lucide-react'

export default function CinemaCard({ cinema }) {
  return (
    <article className="overflow-hidden rounded-md bg-card ring-1 ring-line">
      <img src={cinema.image} alt={`${cinema.name} entrance, illustration`} loading="lazy" className="aspect-video w-full object-cover" />
      <div className="flex items-start justify-between gap-3 p-3">
        <div>
          <h3 className="font-sans text-sm font-bold">{cinema.name}</h3>
          <p className="text-xs text-mute">{cinema.area}, {cinema.screens} screens</p>
        </div>
        <span className="flex items-center gap-1 text-xs font-semibold">{cinema.score} <Star size={12} fill="currentColor" className="text-red" /></span>
      </div>
    </article>
  )
}
