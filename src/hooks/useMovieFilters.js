import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

// Search and filters live in the URL, so they survive Back and can be shared.
export function useMovieFilters() {
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const filters = {
    q: params.get('q') ?? '',
    genre: params.get('genre') ?? '',
    language: params.get('language') ?? '',
    status: params.get('status') ?? '',
  }

  const setFilter = (key, value) => {
    const next = new URLSearchParams(pathname === '/' ? params : undefined)
    value ? next.set(key, value) : next.delete(key)
    navigate(
      { pathname: '/', search: next.toString() },
      { replace: pathname === '/', preventScrollReset: pathname === '/', flushSync: true },
    )
  }

  const clear = () => navigate('/', { replace: true, preventScrollReset: true, flushSync: true })

  return { filters, setFilter, clear, isFiltering: Object.values(filters).some(Boolean) }
}
