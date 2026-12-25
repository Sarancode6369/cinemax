import { useState } from 'react'
import { ChevronDown, Eye, Search } from 'lucide-react'
import { STATUS } from '../../data/seats.js'
import SeatLegend from './SeatLegend.jsx'

export default function SeatInfoPanel({ seats, counts, chosen, selected, focused, look, onToggle, onFocus, onView }) {
  const [open, setOpen] = useState(() => window.innerWidth >= 1024)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  // Lets keyboard and small-screen users pick a seat without the 3D view.
  const submit = (e) => {
    e.preventDefault()
    const match = /^([a-j])\s*0?(\d{1,2})$/i.exec(text.trim())
    const seat = match && seats.find((s) => s.id === `${match[1].toUpperCase()}${match[2].padStart(2, '0')}`)
    if (!seat) return setError('Enter a seat from A01 to J12.')
    setError(seat.status === 'available' ? '' : `${seat.id} is ${seat.status}, so it can’t be selected.`)
    setText('')
    onFocus(seat)
    onToggle(seat)
  }

  const stats = [
    ['Total seats', counts.total], ['Available', counts.available], ['Selected', counts.selected],
    ['Booked', counts.booked], ['Unavailable', counts.unavailable],
  ]
  const status = focused && (selected.has(focused.id) ? 'selected' : focused.status)

  return (
    <aside aria-label="Seat information" className="rounded-lg border border-line bg-card">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 p-4 lg:pointer-events-none">
        <h2 className="font-wide text-sm font-semibold uppercase">Seat information</h2>
        <span className="flex items-center gap-2 text-sm lg:hidden">
          {counts.selected} selected <ChevronDown size={18} className={open ? 'rotate-180' : ''} />
        </span>
      </button>
      <div className={`space-y-5 px-4 pb-4 ${open ? '' : 'hidden lg:block'}`}>
        <dl className="grid grid-cols-2 gap-2">
          {stats.map(([name, value], i) => (
            <div key={name} className={`rounded-md bg-ink px-3 py-2 ${i === 0 ? 'col-span-2' : ''}`}>
              <dt className="text-xs text-mute">{name}</dt>
              <dd data-stat={name} className="text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <SeatLegend look={look} />

        <form onSubmit={submit}>
          <label htmlFor="seat-id" className="text-sm text-mute">Pick by seat number</label>
          <div className="mt-1 flex gap-2">
            <input id="seat-id" value={text} onChange={(e) => setText(e.target.value)} placeholder="F07" autoComplete="off"
              className="w-full min-w-0 rounded-md border border-line bg-ink px-3 py-2 text-sm uppercase" />
            <button className="btn btn-ghost !px-3 !py-2" aria-label="Select seat"><Search size={16} /></button>
          </div>
          {error && <p role="alert" className="mt-2 text-sm text-red">{error}</p>}
        </form>

        <div aria-live="polite" className="rounded-md border border-line p-3">
          {focused ? (
            <>
              <p className="text-3xl font-bold">{focused.id}</p>
              <p className="text-sm text-mute">Row {focused.row}, seat {focused.number}</p>
              <p className="text-sm">{focused.tier}, ₹{focused.price}. {STATUS[status]}.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => onView('inspect', focused)} className="btn btn-ghost !px-3 !py-2"><Search size={15} /> Inspect seat</button>
                <button onClick={() => onView('pov', focused)} className="btn btn-ghost !px-3 !py-2"><Eye size={15} /> View from this seat</button>
              </div>
            </>
          ) : (
            <p className="text-sm text-mute">Click a seat to see its details and the view from it.</p>
          )}
        </div>

        <div>
          <h3 className="font-sans text-sm text-mute">Selected seats</h3>
          {chosen.length ? (
            <ul className="mt-2 flex max-h-32 flex-wrap gap-2 overflow-y-auto">
              {chosen.map((s) => (
                <li key={s.id}>
                  <button onClick={() => onToggle(s)} aria-label={`Remove seat ${s.id}`} className="rounded bg-red px-2 py-1 text-sm font-bold text-white hover:bg-red-hover">
                    {s.id} ×
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-1 text-sm">None yet</p>}
        </div>
      </div>
    </aside>
  )
}
