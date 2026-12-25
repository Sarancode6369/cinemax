const STEPS = ['Showtime', 'Seats', 'Checkout', 'Ticket']

export default function BookingSteps({ current }) {
  return (
    <ol aria-label="Booking progress" className="no-print flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {STEPS.map((step, i) => (
        <li key={step} aria-current={step === current ? 'step' : undefined} className="flex items-center gap-2 text-mute aria-[current=step]:font-bold aria-[current=step]:text-paper">
          <span className={`grid size-6 place-items-center rounded-full text-xs font-bold ${i <= STEPS.indexOf(current) ? 'bg-red text-white' : 'bg-paper/10'}`}>{i + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  )
}
