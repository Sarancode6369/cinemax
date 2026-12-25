import { useEffect, useMemo } from 'react'
import Hero from '../components/Hero.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FeaturedCarousel from '../components/FeaturedCarousel.jsx'
import Section from '../components/Section.jsx'
import MovieGrid from '../components/MovieGrid.jsx'
import PopularList from '../components/PopularList.jsx'
import MovieCard from '../components/MovieCard.jsx'
import Rail from '../components/Rail.jsx'
import CinemaCard from '../components/CinemaCard.jsx'
import ShareBand from '../components/ShareBand.jsx'
import { cinemas } from '../data/cinemas.js'
import { useSearchParams } from 'react-router-dom'
import { featuredIds } from '../data/movies.js'
import { useMovies } from '../store/movies.js'
import { useMovieFilters } from '../hooks/useMovieFilters.js'
import { filterMovies } from '../utils/filterMovies.js'

function catalogue(movies) {
  const byPopularity = [...movies].sort((a, b) => b.popularity - a.popularity)
  const nowShowing = movies.filter((m) => m.status === 'now')
  const comingSoon = movies.filter((m) => m.status === 'soon').sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
  const heroFilms = byPopularity.filter((m) => m.status === 'now').slice(0, 5)
  const picked = featuredIds.map((id) => movies.find((m) => m.id === id)).filter(Boolean)
  const featured = picked.length ? picked : byPopularity.slice(0, 5)
  return { nowShowing, comingSoon, heroFilms, featured, popular: byPopularity.slice(0, 6) }
}

const quarter = 'w-[46%] sm:w-[31.5%] lg:w-[calc(25%-0.75rem)]'
const rail = (label, list) => !list.length ? <p className="py-8 text-center text-mute">No films here yet.</p> : (
  <Rail label={label} itemClass={quarter}>
    {list.map((m) => <MovieCard key={m.id} movie={m} />)}
  </Rail>
)

export default function HomePage() {
  const { filters, clear, isFiltering } = useMovieFilters()
  const [params] = useSearchParams()
  const movies = useMovies()
  const { nowShowing, comingSoon, heroFilms, featured, popular } = useMemo(() => catalogue(movies), [movies])
  const browsing = isFiltering || params.get('view') === 'all'
  const results = filterMovies(movies, filters)
  const searching = Boolean(filters.q)

  useEffect(() => { document.title = 'CINEMAX' }, [])
  // Start search results at the top of the page.
  useEffect(() => { if (searching) window.scrollTo({ top: 0, behavior: 'instant' }) }, [searching])

  if (browsing) {
    return (
      <div className="pb-16">
        <FilterBar />
        <Section id="results" title={searching ? 'Search results' : 'Movies'} note={`${results.length} ${results.length === 1 ? 'film' : 'films'}`}>
          {results.length ? (
            <MovieGrid movies={results} />
          ) : (
            <div className="py-12 text-center">
              <p className="text-mute">No films match. Try a different title, or clear the filters.</p>
              <button onClick={clear} className="btn btn-primary mt-4">Show all films</button>
            </div>
          )}
        </Section>
      </div>
    )
  }

  return (
    <>
      {heroFilms.length > 0 && <Hero movies={heroFilms} />}
      <Section id="now-showing" title="Now in the cinemas" seeAll="/?status=now">{rail('now showing', nowShowing)}</Section>
      <div className="seats mt-10 h-7" aria-hidden="true" />
      <Section id="coming-soon" title="Upcoming movies" seeAll="/?status=soon">{rail('upcoming', comingSoon)}</Section>
      {featured.length > 0 && <FeaturedCarousel movies={featured} />}
      <Section id="popular" title="Popular movies" note="Ranked by audience interest (sample data)">{popular.length ? <PopularList movies={popular} /> : <p className="text-center text-mute">The catalogue is empty.</p>}</Section>
      <Section id="cinemas" title="Our top cinemas">
        <Rail label="cinemas" itemClass="w-[80%] sm:w-[48%] lg:w-[calc(33.333%-0.7rem)]">
          {cinemas.map((c) => <CinemaCard key={c.id} cinema={c} />)}
        </Rail>
      </Section>
      <ShareBand />
    </>
  )
}
