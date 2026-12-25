export const ROWS = 'ABCDEFGHIJ'.split('')
export const SEATS_PER_ROW = 12
const BLOCK = SEATS_PER_ROW / 2

export const STATUS = { available: 'Available', selected: 'Selected', booked: 'Booked', unavailable: 'Unavailable' }

export const TIERS = [
  { name: 'Classic', rows: 'ABC', price: 180 },
  { name: 'Prime', rows: 'DEFG', price: 250 },
  { name: 'Premium', rows: 'HIJ', price: 350 },
]

// Hall layout in metres. The screen is at -z; row A is nearest to it.
export const HALL = {
  halfWidth: 7, front: -1.8, back: 21, height: 9,
  rowStart: 6, rowPitch: 1.3, rise: 0.3,
  seatPitch: 0.72, centreAisle: 1.4,
}

export const rowZ = (row) => HALL.rowStart + row * HALL.rowPitch
export const rowY = (row) => row * HALL.rise
const seatX = (i) => {
  const block = i < BLOCK ? -1 : 1
  const fromAisle = i < BLOCK ? BLOCK - 1 - i : i - BLOCK
  return block * (HALL.centreAisle / 2 + HALL.seatPitch * (fromAisle + 0.5))
}

// Deterministic pseudo-random numbers, so each film keeps the same bookings.
function seeded(text) {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const OUT_OF_SERVICE = new Set(['A01', 'A12', 'F06', 'F07'])

// Replace this with an API call when a booking backend exists.
export function createSeats(showId = 'demo') {
  const random = seeded(showId)
  const seats = ROWS.flatMap((row, r) =>
    Array.from({ length: SEATS_PER_ROW }, (_, i) => {
      const id = `${row}${String(i + 1).padStart(2, '0')}`
      const tier = TIERS.find((t) => t.rows.includes(row))
      return {
        id, row, number: i + 1, index: r * SEATS_PER_ROW + i,
        tier: tier.name, price: tier.price,
        position: [seatX(i), rowY(r), rowZ(r)],
        status: OUT_OF_SERVICE.has(id) ? 'unavailable' : 'available',
      }
    }),
  )
  // Bookings come in small groups, mostly around the middle of the hall.
  for (let group = 0; group < 10; group++) {
    const r = Math.min(ROWS.length - 1, Math.floor(((random() + random()) / 2) * ROWS.length))
    const start = Math.floor(random() * (SEATS_PER_ROW - 2))
    const size = 2 + Math.floor(random() * 2)
    for (let i = start; i < Math.min(start + size, SEATS_PER_ROW); i++) {
      const seat = seats[r * SEATS_PER_ROW + i]
      if (seat.status === 'available') seat.status = 'booked'
    }
  }
  return seats
}
