import MovieCard from './MovieCard.jsx'

export default function MovieGrid({ movies }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
    </div>
  )
}
