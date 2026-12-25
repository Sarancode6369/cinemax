import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useMovies } from '../store/movies.js'
import { cinemas } from '../data/cinemas.js'
import { hasStarted } from '../data/showtimes.js'

// The booking in progress: film, theatre, showtime and seats.
const BookingContext = createContext(null)
export const useBooking = () => useContext(BookingContext)

const KEY = 'cinemax3d.draft'
const empty = { show: null, seatIds: [] }

// sessionStorage lets a page refresh keep the draft.
function restore() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY))
    return draft?.show && !hasStarted(draft.show.date, draft.show.time) ? draft : empty
  } catch {
    return empty
  }
}

export function BookingProvider({ children }) {
  const [draft, setDraft] = useState(restore)
  const movies = useMovies()

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(draft))
    } catch { /* storage blocked: the draft just won't survive a refresh */ }
  }, [draft])

  // Choosing a different show starts with no seats.
  const selectShow = useCallback((show) => setDraft((d) => (d.show?.id === show.id ? d : { show, seatIds: [] })), [])
  const toggleSeat = useCallback((id) => setDraft((d) => ({
    ...d,
    seatIds: d.seatIds.includes(id) ? d.seatIds.filter((s) => s !== id) : [...d.seatIds, id],
  })), [])
  const clearSeats = useCallback(() => setDraft((d) => ({ ...d, seatIds: [] })), [])
  const reset = useCallback(() => setDraft(empty), [])

  const value = useMemo(() => ({
    ...draft,
    movie: movies.find((m) => m.id === draft.show?.movieId) ?? null,
    cinema: cinemas.find((c) => c.id === draft.show?.cinemaId) ?? null,
    selectShow, toggleSeat, clearSeats, reset,
  }), [movies, draft, selectShow, toggleSeat, clearSeats, reset])

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}
