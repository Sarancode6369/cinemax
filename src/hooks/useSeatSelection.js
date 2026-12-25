import { useCallback, useMemo } from 'react'
import { createSeats } from '../data/seats.js'
import { useBooking } from '../context/BookingContext.jsx'
import { bookedSeatIds } from '../utils/bookings.js'

export function useSeatSelection(showId) {
  const { seatIds, toggleSeat, clearSeats } = useBooking()

  // Sample bookings for this show, plus any confirmed in this browser.
  const seats = useMemo(() => {
    const taken = new Set(bookedSeatIds(showId))
    return createSeats(showId).map((s) => (taken.has(s.id) ? { ...s, status: 'booked' } : s))
  }, [showId])

  const chosen = useMemo(() => seats.filter((s) => seatIds.includes(s.id) && s.status === 'available'), [seats, seatIds])
  const selected = useMemo(() => new Set(chosen.map((s) => s.id)), [chosen])
  const toggle = useCallback((seat) => { if (seat.status === 'available') toggleSeat(seat.id) }, [toggleSeat])

  const counts = useMemo(() => {
    const booked = seats.filter((s) => s.status === 'booked').length
    const unavailable = seats.filter((s) => s.status === 'unavailable').length
    return { total: seats.length, booked, unavailable, selected: chosen.length, available: seats.length - booked - unavailable - chosen.length }
  }, [seats, chosen])
  const total = chosen.reduce((sum, s) => sum + s.price, 0)

  return { seats, selected, chosen, counts, total, toggle, clear: clearSeats }
}
