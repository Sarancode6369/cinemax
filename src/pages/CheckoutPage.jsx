import PosterImage from '../components/PosterImage.jsx'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CircleAlert, LoaderCircle, ShieldCheck } from 'lucide-react'
import { useBooking } from '../context/BookingContext.jsx'
import { useSeatSelection } from '../hooks/useSeatSelection.js'
import { bookedSeatIds, createBooking, FEE_PER_SEAT, priceBreakdown } from '../utils/bookings.js'
import { hasStarted } from '../data/showtimes.js'
import { formatShowDate, formatTime, rupees } from '../utils/format.js'
import BookingSteps from '../components/BookingSteps.jsx'

const DELAY = 2200

function Checkout() {
  const { movie, cinema, show, reset } = useBooking()
  const { chosen } = useSeatSelection(show.id)
  const navigate = useNavigate()
  const [state, setState] = useState('idle') // idle | processing | failed | expired | taken
  const timer = useRef()
  // Leaving the page cancels the payment, so nothing gets booked.
  useEffect(() => () => clearTimeout(timer.current), [])

  if (!chosen.length) return <Empty to={`/book/${movie.id}`} label="Choose seats" message="Your selected seats are no longer held. Choose seats again." />

  const { subtotal, fee, total } = priceBreakdown(chosen)
  const busy = state === 'processing'

  const pay = (succeeds) => {
    setState('processing')
    timer.current = setTimeout(() => {
      if (!succeeds) return setState('failed')
      if (hasStarted(show.date, show.time)) return setState('expired')
      // another tab may have booked these seats while this page was open
      const taken = new Set(bookedSeatIds(show.id))
      if (chosen.some((s) => taken.has(s.id))) return setState('taken')
      const { booking, saved } = createBooking({ movie, show, cinema, seats: chosen })
      navigate(`/ticket/${booking.reference}`, { replace: true, state: { booking, saved } })
      reset()
    }, DELAY)
  }

  const rows = [
    ['Theatre', `${cinema.name}, ${cinema.area}`],
    ['Screen', show.screen],
    ['Date', formatShowDate(show.date)],
    ['Time', formatTime(show.time)],
    ['Seats', chosen.map((s) => s.id).join(', ')],
  ]

  return (
    <div className="mt-5 grid items-start gap-6 pb-12 lg:grid-cols-[1fr_24rem]">
      <section aria-label="Order summary" className="rounded-xl border border-line bg-card p-5">
        <div className="flex gap-4 border-b border-line pb-5">
          <PosterImage src={movie.poster} alt={`${movie.title} poster`} className="aspect-[2/3] w-24 rounded-md object-cover" />
          <div>
            <h2 className="text-3xl font-extrabold">{movie.title}</h2>
            <p className="text-sm text-mute">{movie.genres.join(', ')}. {movie.language}, {movie.certificate}</p>
          </div>
        </div>
        <dl className="grid gap-x-6 gap-y-4 py-5 sm:grid-cols-2">
          {rows.map(([k, v]) => <div key={k}><dt className="text-sm text-mute">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>)}
        </dl>
        <table className="w-full border-t border-line text-sm">
          <caption className="sr-only">Ticket prices</caption>
          <tbody>
            {chosen.map((s) => (
              <tr key={s.id}><th scope="row" className="pt-3 text-left font-normal">Seat {s.id}, {s.tier}</th><td className="pt-3 text-right tabular-nums">{rupees(s.price)}</td></tr>
            ))}
            <tr><th scope="row" className="pt-5 text-left font-semibold">Subtotal</th><td className="pt-5 text-right font-semibold" data-testid="subtotal">{rupees(subtotal)}</td></tr>
            <tr><th scope="row" className="pt-2 text-left font-normal text-mute">Demo convenience fee ({rupees(FEE_PER_SEAT)} a seat)</th><td className="pt-2 text-right" data-testid="fee">{rupees(fee)}</td></tr>
            <tr className="text-xl font-bold"><th scope="row" className="pt-4 text-left">Total</th><td className="pt-4 text-right text-red" data-testid="final-total">{rupees(total)}</td></tr>
          </tbody>
        </table>
      </section>

      <section aria-label="Demo payment" className="rounded-xl border border-line bg-surface p-5">
        <h2 className="section-title">Demo payment</h2>
        <p className="mt-3 flex gap-2 text-sm text-paper/85"><ShieldCheck size={18} className="shrink-0 text-soft" /> This is a simulation. No money moves, and no card or bank details are asked for.</p>
        <p className="mt-5 flex items-baseline justify-between"><span>Amount</span><span className="text-3xl font-bold text-red">{rupees(total)}</span></p>

        <div aria-live="assertive">
          {busy && (
            <p className="mt-5 flex items-center justify-center gap-3 rounded-lg bg-ink p-4 font-semibold">
              <LoaderCircle className="animate-spin text-red" /> Processing demo payment…
            </p>
          )}
          {state === 'failed' && (
            <p className="mt-5 flex gap-3 rounded-lg border border-red bg-ink p-4 text-sm">
              <CircleAlert className="shrink-0 text-red" /> Payment failed (simulated). Nothing was booked. Your seats are still selected, so you can try again.
            </p>
          )}
          {state === 'taken' && <p className="mt-5 rounded-lg border border-red bg-ink p-4 text-sm">One of these seats was just booked in another tab. Nothing was charged or booked. Reload, then choose seats again.</p>}
          {state === 'expired' && <p className="mt-5 rounded-lg border border-red bg-ink p-4 text-sm">This show has started. Choose another showtime.</p>}
        </div>

        <div className="mt-5 grid gap-3">
          <button disabled={busy} onClick={() => pay(true)} className="btn bg-red text-white hover:bg-red-hover">Simulate Successful Payment</button>
          <button disabled={busy} onClick={() => pay(false)} className="btn btn-ghost">Simulate Failed Payment</button>
        </div>
      </section>
    </div>
  )
}

function Empty({ to, label, message }) {
  return (
    <div className="py-20 text-center">
      <p className="text-mute">{message}</p>
      <Link to={to} className="btn btn-primary mt-5">{label}</Link>
    </div>
  )
}

export default function CheckoutPage() {
  const { movie, show } = useBooking()
  useEffect(() => { document.title = 'Checkout | CINEMAX' }, [])
  return (
    <div className="shell py-6">
      <BookingSteps current="Checkout" />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-4xl font-black">Checkout</h1>
        {movie && <Link to={`/book/${movie.id}`} className="inline-flex items-center gap-2 text-sm hover:text-red"><ArrowLeft size={16} /> Change seats</Link>}
      </div>
      {movie && show ? <Checkout /> : <Empty to="/#now-showing" label="Browse movies" message="There is nothing to check out yet." />}
    </div>
  )
}
