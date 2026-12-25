import { Link } from 'react-router-dom'
import logo from '../assets/cinemax-logo.png'

// The supplied artwork, unaltered, on a white plate so its black lettering stays readable.
export default function Logo({ className = 'h-12' }) {
  return (
    <Link to="/" className="inline-block shrink-0 rounded-lg bg-white px-1.5 py-1 ring-1 ring-line" aria-label="CINEMAX home">
      <img src={logo} alt="CINEMAX" width="780" height="255" className={`${className} w-auto`} />
    </Link>
  )
}
