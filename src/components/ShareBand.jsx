import { useState } from 'react'
import { Share2 } from 'lucide-react'

const heads = Array.from({ length: 11 }, (_, i) => ({ x: 30 + i * 54, y: 46 + (i % 3) * 7 }))

export default function ShareBand() {
  const [status, setStatus] = useState('')
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin)
      setStatus('Link copied')
    } catch {
      setStatus('Copy the address from your browser bar')
    }
  }
  return (
    <section aria-labelledby="share-title" className="mt-16 border-y border-line bg-surface pt-10 text-center text-paper">
      <h2 id="share-title" className="section-title px-4">Bring your movie group</h2>
      <span className="mx-auto mt-3 block h-0.5 w-12 rounded bg-red" />
      <p className="mt-3 px-4 text-sm text-soft">Send your friends the link and pick a film together.</p>
      <button onClick={share} className="btn btn-primary mt-4"><Share2 size={16} /> Copy link</button>
      <p role="status" className="h-5 text-sm font-semibold">{status}</p>
      {/* audience silhouettes */}
      <svg viewBox="0 0 600 100" className="mx-auto block w-full max-w-2xl" aria-hidden="true">
        {heads.map(({ x, y }, i) => (
          <g key={x} fill={i % 2 ? '#303030' : '#202020'}>
            <circle cx={x} cy={y} r="15" />
            <rect x={x - 25} y={y + 17} width="50" height="60" rx="18" />
          </g>
        ))}
      </svg>
    </section>
  )
}
