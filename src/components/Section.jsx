import { Link } from 'react-router-dom'

export default function Section({ id, title, note, seeAll, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="shell anchor mt-14 xl:px-14">
      <div className="relative mb-7 text-center">
        <h2 id={`${id}-title`} className="section-title px-16">{title}</h2>
        <span className="mx-auto mt-3 block h-0.5 w-12 rounded bg-red" />
        {seeAll && <Link to={seeAll} aria-label={`See all: ${title}`} className="absolute right-0 top-1 text-sm font-semibold transition-colors hover:text-red">See all</Link>}
        {note && <p className="mt-2 text-sm text-mute">{note}</p>}
      </div>
      {children}
    </section>
  )
}
