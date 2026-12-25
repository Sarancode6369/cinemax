import { useMovieFilters } from '../hooks/useMovieFilters.js'
import { genresOf, languagesOf } from '../data/filters.js'
import { useMovies } from '../store/movies.js'

const select = 'rounded-md border border-line bg-card px-3 py-2 text-sm'

export default function FilterBar() {
  const { filters, setFilter, clear, isFiltering } = useMovieFilters()
  const movies = useMovies()
  const genres = genresOf(movies)
  const languages = languagesOf(movies)
  const chip = 'whitespace-nowrap rounded-full border border-line px-3.5 py-1.5 text-sm hover:border-red aria-pressed:border-red aria-pressed:bg-red aria-pressed:font-semibold aria-pressed:text-white'
  const row = (label, key, values, all) => (
    <div role="group" aria-label={label} className="no-scrollbar flex gap-2 overflow-x-auto p-1 sm:flex-wrap">
      {['', ...values].map((v) => (
        <button key={v || 'all'} onClick={() => setFilter(key, v)} aria-pressed={filters[key] === v} className={chip}>{v || all}</button>
      ))}
    </div>
  )
  return (
    <div className="border-y border-line bg-surface/50">
      <div className="shell flex flex-col gap-2 py-4">
        {row('Filter by language', 'language', languages, 'All languages')}
        {row('Filter by genre', 'genre', genres, 'All genres')}
        <div className="flex flex-wrap items-center gap-2 px-1">
          <select aria-label="Release status" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className={select}>
            <option value="">Any release</option>
            <option value="now">Now showing</option>
            <option value="soon">Coming soon</option>
          </select>
          {isFiltering && <button onClick={clear} className="px-2 text-sm text-red underline">Clear all</button>}
        </div>
      </div>
    </div>
  )
}
