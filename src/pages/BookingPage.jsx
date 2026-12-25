import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, RotateCcw, Undo2 } from 'lucide-react'
import { useMovie } from '../store/movies.js'
import { STATUS } from '../data/seats.js'
import { useSeatSelection } from '../hooks/useSeatSelection.js'
import SceneBoundary from '../components/SceneBoundary.jsx'
import LightingControls from '../components/ui/LightingControls.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import CameraControls from '../components/ui/CameraControls.jsx'
import SeatInfoPanel from '../components/ui/SeatInfoPanel.jsx'
import BookingSummary from '../components/ui/BookingSummary.jsx'
import Spinner from '../components/Spinner.jsx'
import { useOnScreen } from '../hooks/useOnScreen.js'
import BookingSteps from '../components/BookingSteps.jsx'
import { useBooking } from '../context/BookingContext.jsx'
import { formatShowDate, formatTime } from '../utils/format.js'
import NotFoundPage from './NotFoundPage.jsx'

const TheaterScene = lazy(() => import('../components/3d/TheaterScene.jsx'))
const overlayButton = 'btn !px-3 !py-2 !text-xs uppercase sm:!text-sm'
const isLowPower = () => window.matchMedia('(max-width: 767px), (pointer: coarse)').matches

function Auditorium({ movie }) {
  const { show: showtime, cinema } = useBooking()
  const { seats, selected, chosen, counts, total, toggle, clear } = useSeatSelection(showtime.id)
  const navigate = useNavigate()
  const [view, setView] = useState({ type: 'home' })
  const [look, setLook] = useState('status')
  const [focused, setFocused] = useState(null)
  const [mode, setMode] = useState('cinema')
  const [demo, setDemo] = useState(false)
  const still = useReducedMotion()
  const stage = useRef(null)
  const onScreen = useOnScreen(stage)
  const [ready, setReady] = useState(false)
  const markReady = useCallback(() => setReady(true), [])
  const [low] = useState(isLowPower)
  const tooltip = useRef(null)
  const selectedRef = useRef(selected)
  selectedRef.current = selected

  // `stamp` makes a repeated press of the same view move the camera again.
  const stamp = useRef(0)
  const inSeat = view.type === 'pov'
  const inSeatRef = useRef(inSeat)
  inSeatRef.current = inSeat
  const show = useCallback((type, seat) => {
    setView({ type, seat, stamp: ++stamp.current })
    if (type === 'pov') {
      setFocused(seat)
      stage.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    }
  }, [])
  const click = useCallback((seat) => {
    if (inSeatRef.current) return // dragging to look around must not change the booking
    setFocused(seat)
    toggle(seat)
  }, [toggle])
  const mySeat = chosen.find((s) => s.id === focused?.id) ?? chosen.at(-1)
  // Previous and next walk the whole hall in seat order. They only move the
  // camera: the booking, and the seat "View from my seat" returns to, stay put.
  const step = (by) => {
    const next = seats[(view.seat.index + by + seats.length) % seats.length]
    setView({ type: 'pov', seat: next, stamp: ++stamp.current })
  }
  const viewed = inSeat && (selected.has(view.seat.id) ? 'selected' : view.seat.status)

  // The tooltip is written straight to the DOM, so hovering never re-renders React.
  const hover = useCallback((seat, event) => {
    const tip = tooltip.current
    if (!tip) return
    tip.hidden = !seat || !event || inSeatRef.current
    if (tip.hidden) return
    const box = tip.parentElement.getBoundingClientRect()
    tip.style.transform = `translate(${Math.min(event.clientX - box.left + 14, box.width - 170)}px, ${event.clientY - box.top + 14}px)`
    tip.textContent = `Row ${seat.row}, seat ${seat.number}: ${STATUS[selectedRef.current.has(seat.id) ? 'selected' : seat.status]}, ₹${seat.price}`
  }, [])

  return (
    <div className="mx-auto max-w-[110rem] px-3 py-4 sm:px-5">
      <BookingSteps current="Seats" />
      <div className="my-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-3xl font-black">{movie.title}: choose your seats</h1>
          <p className="text-sm text-mute">{cinema.name}, Screen {showtime.screen}. {formatShowDate(showtime.date)}, {formatTime(showtime.time)}</p>
        </div>
        <Link to={`/movie/${movie.id}/showtimes`} className="inline-flex items-center gap-2 text-sm hover:text-red"><ArrowLeft size={16} /> Change showtime</Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {inSeat
              ? <p className="text-sm text-soft">Drag to look around.</p>
              : <CameraControls view={view.type} onView={show} look={look} onLook={setLook} />}
            <LightingControls mode={mode} onMode={setMode} demo={demo} onDemo={setDemo} />
          </div>
          <div ref={stage} className="relative h-[62svh] min-h-80 scroll-mt-60 md:scroll-mt-28 overflow-hidden rounded-lg border border-line bg-black lg:h-[min(70vh,48rem)] [&_canvas]:touch-none">
            <SceneBoundary fallback={<p className="p-8 text-center">The 3D hall needs WebGL, which this browser couldn’t start. You can still pick seats by number.</p>}>
              <Suspense fallback={null}>
                <TheaterScene movie={movie} seats={seats} selected={selected} look={inSeat ? 'velvet' : look} view={view} low={low} mode={mode} demo={demo} still={still} onSeatClick={click} onSeatHover={hover} paused={!onScreen} onReady={markReady} />
              </Suspense>
                {!ready && <Spinner label="Building the auditorium…" className="absolute inset-0 bg-black" />}
            </SceneBoundary>
            {inSeat && (
              <>
                <dl aria-label="Seat being viewed" aria-live="polite" className="absolute left-2 top-2 grid grid-cols-5 gap-x-3 rounded-md border border-line bg-ink/80 px-3 py-1.5 text-xs backdrop-blur sm:text-sm">
                  {[['Row', view.seat.row], ['Seat', view.seat.number], ['Section', view.seat.tier], ['Price', `₹${view.seat.price}`], ['Status', STATUS[viewed]]].map(([k, v]) => (
                    <div key={k}><dt className="text-mute">{k}</dt><dd className="font-bold">{v}</dd></div>
                  ))}
                </dl>
                <div className="absolute inset-x-2 bottom-2 grid grid-cols-2 gap-2 md:flex md:flex-wrap md:justify-center">
                  <button onClick={() => step(-1)} className={`${overlayButton} btn-ghost !bg-ink/80`}><ChevronLeft size={15} /> Previous seat</button>
                  <button onClick={() => step(1)} className={`${overlayButton} btn-ghost !bg-ink/80 md:order-last`}>Next seat <ChevronRight size={15} /></button>
                  <button onClick={() => show('return')} className={`${overlayButton} btn-primary`}><Undo2 size={15} /> Back to seat map</button>
                  <button onClick={() => setView((v) => ({ ...v, reset: (v.reset ?? 0) + 1 }))} className={`${overlayButton} btn-ghost !bg-ink/80`}><RotateCcw size={15} /> Reset view</button>
                </div>
              </>
            )}
            <div ref={tooltip} hidden className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded bg-paper px-2.5 py-1 text-sm font-bold text-ink" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => show('pov', mySeat)} disabled={!mySeat} className="btn btn-primary uppercase disabled:cursor-not-allowed disabled:opacity-50"><Eye size={18} /> View from my seat</button>
            {inSeat && chosen.length > 1 && (
              <div role="group" aria-label="Your seats" className="flex flex-wrap gap-2">
                {chosen.map((s) => (
                  <button key={s.id} onClick={() => show('pov', s)} aria-pressed={view.seat.id === s.id} className="rounded-md border border-line px-3 py-2 text-sm font-bold hover:border-red aria-pressed:border-red aria-pressed:bg-red">{s.id}</button>
                ))}
              </div>
            )}
            <p className="text-sm text-mute">{mySeat ? (inSeat ? '' : 'Drag to rotate, scroll or pinch to zoom. Tap a seat to select it.') : 'Select a seat first, then sit in it.'}</p>
          </div>
          <BookingSummary movie={movie} chosen={chosen} total={total} onClear={clear} onCheckout={() => navigate('/checkout')} />
        </div>
        <SeatInfoPanel seats={seats} counts={counts} chosen={chosen} selected={selected} focused={focused} look={inSeat ? 'velvet' : look} onToggle={toggle} onFocus={setFocused} onView={show} />
      </div>
    </div>
  )
}

export default function BookingPage() {
  const { id } = useParams()
  const { movie: draftMovie, show } = useBooking()
  const found = useMovie(id)
  const movie = found?.status === 'now' ? found : undefined
  useEffect(() => { if (movie) document.title = `Seats: ${movie.title} | CINEMAX` }, [movie])
  if (!movie) return <NotFoundPage />
  // Seats belong to a showtime, so pick one first.
  if (draftMovie?.id !== movie.id) return <Navigate to={`/movie/${movie.id}/showtimes`} replace />
  return <Auditorium key={show.id} movie={movie} />
}
