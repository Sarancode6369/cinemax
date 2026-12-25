import { RotateCcw } from 'lucide-react'

const views = [['front', 'Front'], ['top', 'Top'], ['side', 'Side']]
const button = 'rounded-md border border-line bg-ink/80 px-3 py-2 text-sm font-semibold backdrop-blur hover:border-red aria-pressed:border-red aria-pressed:bg-red aria-pressed:text-white'

export default function CameraControls({ view, onView, look, onLook }) {
  return (
    <div role="group" aria-label="Camera" className="flex flex-wrap gap-2">
      <button className={`${button} inline-flex items-center gap-1.5`} onClick={() => onView('home')}>
        <RotateCcw size={15} /> Reset
      </button>
      {views.map(([type, name]) => (
        <button key={type} className={button} aria-pressed={view === type} onClick={() => onView(type)}>{name}</button>
      ))}
      <button className={button} aria-pressed={look === 'velvet'} onClick={() => onLook(look === 'velvet' ? 'status' : 'velvet')}>
        Velvet look
      </button>
    </div>
  )
}
