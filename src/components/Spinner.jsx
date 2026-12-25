import { LoaderCircle } from 'lucide-react'

export default function Spinner({ label = 'Loading…', className = 'p-12' }) {
  return (
    <p role="status" className={`flex items-center justify-center gap-3 text-mute ${className}`}>
      <LoaderCircle className="animate-spin text-red" /> {label}
    </p>
  )
}
