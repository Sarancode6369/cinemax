import { TIERS } from './seats.js'
import { cinemas } from './cinemas.js'
import { showId } from './showtimes.js'
import { toIsoDate } from '../utils/format.js'

const PLAN = [
  [0, 0, ['E06', 'E07']], [1, 1, ['H03', 'H04', 'H05', 'H06']], [0, 2, ['B08']],
  [2, 3, ['F09', 'F10', 'F11']], [3, 0, ['J10', 'J11']], [1, 2, ['C03', 'C04', 'C05', 'C06', 'C07']],
]

// Made-up bookings so the dashboard has something to show. Marked `sample`.
export function sampleBookings(movies, fee) {
  const films = movies.filter((m) => m.status === 'now')
  if (!films.length) return []
  return PLAN.map(([film, cinemaIndex, ids], i) => {
    const movie = films[film % films.length]
    const cinema = cinemas[cinemaIndex]
    const date = toIsoDate(new Date(Date.now() + (1 + (i % 3)) * 86400000))
    const seats = ids.map((id) => {
      const tier = TIERS.find((t) => t.rows.includes(id[0]))
      return { id, tier: tier.name, price: tier.price }
    })
    const subtotal = seats.reduce((sum, s) => sum + s.price, 0)
    return {
      reference: `DEMO-SAMPLE0${i + 1}`,
      createdAt: new Date(Date.now() - (i + 1) * 5400000).toISOString(),
      sample: true,
      movieId: movie.id,
      movieTitle: movie.title,
      poster: movie.poster,
      show: { id: showId(movie.id, cinema.id, 1, date, '18:45'), movieId: movie.id, cinemaId: cinema.id, screen: 1, date, time: '18:45' },
      cinemaName: cinema.name,
      cinemaArea: cinema.area,
      seats,
      subtotal,
      fee: ids.length * fee,
      total: subtotal + ids.length * fee,
      status: 'Paid (simulated)',
    }
  })
}
