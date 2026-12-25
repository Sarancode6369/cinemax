import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { getBookings } from '../../utils/bookings.js'
import BookingTable from './BookingTable.jsx'

export default function BookingsAdminPage() {
  const [bookings] = useState(getBookings)
  const [query, setQuery] = useState('')
  useEffect(() => { document.title = 'Admin bookings | CINEMAX' }, [])
  const shown = bookings.filter((b) => b.reference.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <>
      <label className="relative mb-4 block max-w-sm">
        <span className="sr-only">Search booking reference</span>
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search booking reference" className="w-full rounded-md border border-line bg-card py-2.5 pl-9 pr-3 text-sm" />
      </label>
      {shown.length ? <BookingTable bookings={shown} /> : (
        <p role="status" className="rounded-lg border border-dashed border-line p-8 text-center text-mute">
          {bookings.length ? 'No booking matches that reference.' : 'No demo bookings yet.'}
        </p>
      )}
    </>
  )
}
