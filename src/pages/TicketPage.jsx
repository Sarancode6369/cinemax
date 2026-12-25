import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Download, History, House, Printer } from 'lucide-react'
import { useMovie } from '../store/movies.js'
import PosterImage from '../components/PosterImage.jsx'
import { findBooking } from '../utils/bookings.js'
import { qrDataUrl } from '../utils/qr.js'
import { formatShowDate, formatTime, rupees } from '../utils/format.js'
import BookingSteps from '../components/BookingSteps.jsx'
import Logo from '../components/Logo.jsx'

function Ticket({ booking, saved }) {
  const movie = useMovie(booking.movieId)
  const poster = movie?.poster ?? booking.poster
  const [qr, setQr] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let live = true
    qrDataUrl(booking.reference).then((url) => live && setQr(url), () => live && setError('The QR code could not be generated. Reload the page to try again.'))
    return () => { live = false }
  }, [booking.reference])

  const download = async () => {
    setBusy(true)
    setError('')
    try {
      const { downloadTicket } = await import('../utils/ticketPdf.js') // loaded only when needed
      await downloadTicket(booking, poster, qr)
    } catch {
      setError('The PDF could not be created. Use Print ticket and choose “Save as PDF”.')
    }
    setBusy(false)
  }

  const tiers = [...new Set(booking.seats.map((s) => s.tier))].map((t) => `${t} × ${booking.seats.filter((s) => s.tier === t).length}`)
  const rows = [
    ['Theatre', `${booking.cinemaName}, ${booking.cinemaArea}`],
    ['Screen', booking.show.screen],
    ['Date', formatShowDate(booking.show.date)],
    ['Time', formatTime(booking.show.time)],
    ['Seats', booking.seats.map((s) => s.id).join(', ')],
    ['Ticket category', tiers.join(', ')],
    ['Total amount', rupees(booking.total)],
    ['Demo payment status', booking.status],
  ]

  return (
    <>
      {!saved && <p role="alert" className="no-print mt-4 rounded-md border border-red p-3 text-sm">Your browser blocked saving, so this ticket won’t appear in your history. Download it now.</p>}
      <article aria-label="Demo ticket" className="ticket mx-auto mt-6 max-w-3xl overflow-hidden rounded-2xl bg-paper text-ink shadow-2xl shadow-black">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-red bg-white px-5 py-3 text-ink">
          <Logo />
          <span className="rounded border-2 border-red px-3 py-1 text-sm font-bold text-red">DEMO TICKET</span>
        </header>
        <div className="grid gap-5 p-5 sm:grid-cols-[10rem_1fr]">
          {<PosterImage src={poster} alt={`${booking.movieTitle} poster`} className="mx-auto w-40 rounded-lg print:w-28" />}
          <div>
            <h2 className="text-4xl font-black leading-none">{booking.movieTitle}</h2>
            <p className="mt-3 text-xs opacity-60">Booking reference</p>
            <p className="text-xl font-bold tracking-wide" data-testid="reference">{booking.reference}</p>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {rows.map(([k, v]) => <div key={k} className={k === 'Seats' ? 'col-span-2' : ''}><dt className="text-xs opacity-60">{k}</dt><dd className={`break-words font-semibold ${k === 'Demo payment status' ? 'text-success' : ''}`}>{v}</dd></div>)}
            </dl>
          </div>
        </div>
        <div className="relative flex flex-col items-center border-t-2 border-dashed border-ink/30 p-5 text-center">
          <span className="absolute -left-3 -top-3 size-6 rounded-full bg-ink print:hidden" />
          <span className="absolute -right-3 -top-3 size-6 rounded-full bg-ink print:hidden" />
          {qr ? <img src={qr} alt={`QR code for demo booking ${booking.reference}`} className="size-44" /> : <div className="size-44" />}
          <p className="mt-2 text-sm font-bold text-red">DEMO ONLY. Not valid for entry. No payment was taken.</p>
        </div>
      </article>

      {error && <p role="alert" className="no-print mt-4 text-center text-sm text-red">{error}</p>}
      <div className="no-print mt-6 flex flex-wrap justify-center gap-3 pb-12">
        <button onClick={download} disabled={!qr || busy} className="btn btn-primary"><Download size={17} /> {busy ? 'Preparing PDF…' : 'Download PDF'}</button>
        <button onClick={() => window.print()} disabled={!qr} className="btn btn-ghost"><Printer size={17} /> Print ticket</button>
        <Link to="/bookings" className="btn btn-ghost"><History size={17} /> Previous bookings</Link>
        <Link to="/" className="btn btn-ghost"><House size={17} /> Back to Home</Link>
      </div>
    </>
  )
}

export default function TicketPage() {
  const { reference } = useParams()
  const { state } = useLocation()
  const fresh = state?.booking?.reference === reference ? state : null
  const booking = findBooking(reference) ?? fresh?.booking

  useEffect(() => { document.title = `Demo ticket ${reference} | CINEMAX` }, [reference])

  return (
    <div className="shell py-6">
      {booking ? (
        <>
          <BookingSteps current="Ticket" />
          <h1 className="no-print mt-4 text-center text-4xl font-black">Booking confirmed</h1>
          <Ticket key={reference} booking={booking} saved={fresh?.saved ?? true} />
        </>
      ) : (
        <div className="py-20 text-center">
          <h1 className="text-4xl font-black">No ticket with that reference</h1>
          <p className="mt-3 text-mute">Demo bookings are stored only in the browser that made them.</p>
          <Link to="/bookings" className="btn btn-primary mt-6">View my bookings</Link>
        </div>
      )}
    </div>
  )
}
