// Confirmed demo bookings, kept in this browser only.
const KEY = 'cinemax3d.bookings'
export const FEE_PER_SEAT = 30

export function getBookings() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY))
    // skip anything damaged or hand-edited, so one bad entry can't break a page
    return Array.isArray(list) ? list.filter((b) => b?.reference && b.show?.id && Array.isArray(b.seats) && Number.isFinite(b.total)) : []
  } catch {
    return []
  }
}

export const findBooking = (reference) => getBookings().find((b) => b.reference === reference)

export const bookedSeatIds = (showId) => getBookings().filter((b) => b.show.id === showId).flatMap((b) => b.seats.map((s) => s.id))

function newReference(taken) {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let reference
  do {
    reference = `DEMO-${[...crypto.getRandomValues(new Uint8Array(8))].map((n) => letters[n % letters.length]).join('')}`
  } while (taken.has(reference))
  return reference
}

export const priceBreakdown = (seats) => {
  const subtotal = seats.reduce((sum, s) => sum + s.price, 0)
  const fee = seats.length * FEE_PER_SEAT
  return { subtotal, fee, total: subtotal + fee }
}

// Call only after a payment has succeeded. `saved` is false if storage is blocked or full.
export function createBooking({ movie, show, cinema, seats }) {
  const bookings = getBookings()
  const booking = {
    reference: newReference(new Set(bookings.map((b) => b.reference))),
    createdAt: new Date().toISOString(),
    movieId: movie.id,
    movieTitle: movie.title,
    poster: movie.poster,
    show,
    cinemaName: cinema.name,
    cinemaArea: cinema.area,
    seats: seats.map(({ id, tier, price }) => ({ id, tier, price })),
    ...priceBreakdown(seats),
    status: 'Paid (simulated)',
  }
  try {
    localStorage.setItem(KEY, JSON.stringify([booking, ...bookings]))
    return { booking, saved: true }
  } catch {
    return { booking, saved: false }
  }
}

const write = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}
export const addSampleBookings = (samples) => write([...samples, ...getBookings().filter((b) => !b.sample)])
export const removeSampleBookings = () => write(getBookings().filter((b) => !b.sample))
