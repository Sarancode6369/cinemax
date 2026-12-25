import { TIERS } from '../../data/seats.js'

export default function BookingSummary({ movie, chosen, total, onClear, onCheckout }) {
  return (
    <section aria-label="Booking summary" className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4">
      <div className="min-w-0">
        <p className="font-display text-2xl font-extrabold">{movie.title}</p>
        <p className="text-sm text-mute">
          {TIERS.map((t) => `${t.name} (rows ${t.rows[0]}–${t.rows.at(-1)}) ₹${t.price}`).join(', ')}
        </p>
        <p className="mt-1 break-words text-sm" data-testid="seat-list">
          {chosen.length ? `Seats ${chosen.map((s) => s.id).join(', ')}` : 'No seats selected'}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="text-right">
          <p className="text-xs text-mute">Total ticket price</p>
          <p className="text-3xl font-bold text-red tabular-nums" data-testid="total">₹{total.toLocaleString('en-IN')}</p>
        </div>
        <button onClick={onClear} disabled={!chosen.length} className="btn btn-ghost">Clear</button>
        <button onClick={onCheckout} disabled={!chosen.length} className="btn-ticket disabled:cursor-not-allowed disabled:opacity-50">Checkout</button>
      </div>
    </section>
  )
}
