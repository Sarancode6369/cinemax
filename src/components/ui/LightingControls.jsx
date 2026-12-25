import { Pause, Play } from 'lucide-react'
import { MODES } from '../../data/lighting.js'

const button = 'px-3 py-2 text-sm font-semibold hover:text-red aria-pressed:bg-red aria-pressed:text-white'

export default function LightingControls({ mode, onMode, demo, onDemo }) {
  return (
    <div className="flex flex-wrap gap-2">
      <div role="group" aria-label="Lighting mode" className="flex overflow-hidden rounded-md border border-line bg-ink">
        {Object.entries(MODES).map(([key, { label }]) => (
          <button key={key} className={button} aria-pressed={mode === key} onClick={() => onMode(key)}>{label}</button>
        ))}
      </div>
      <button onClick={() => onDemo(!demo)} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-ink px-3 py-2 text-sm font-semibold hover:border-red">
        {demo ? <Pause size={15} /> : <Play size={15} />} {demo ? 'Stop demo' : 'Play demo'}
      </button>
    </div>
  )
}
