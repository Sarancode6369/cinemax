export function filterMovies(movies, { q, genre, language, status }) {
  const needle = q.trim().toLowerCase()
  return movies.filter(
    (m) =>
      (!needle || [m.title, m.language, ...m.genres].join(' ').toLowerCase().includes(needle)) &&
      (!genre || m.genres.includes(genre)) &&
      (!language || m.language === language) &&
      (!status || m.status === status),
  )
}
