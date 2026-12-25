import { Search, X } from 'lucide-react'
import { useMovieFilters } from '../hooks/useMovieFilters.js'

export default function SearchBar({ className = '' }) {
  const { filters, setFilter } = useMovieFilters()
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className={`relative ${className}`}>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
      <input
        type="text"
        value={filters.q}
        onChange={(e) => setFilter('q', e.target.value)}
        placeholder="Search movies"
        aria-label="Search movies"
        className="w-full rounded-full border border-line bg-black/40 py-2.5 pl-9 pr-9 text-sm placeholder:text-mute focus:border-red focus:outline-none"
      />
      {filters.q && (
        <button type="button" onClick={() => setFilter('q', '')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-paper">
          <X size={16} />
        </button>
      )}
    </form>
  )
}
