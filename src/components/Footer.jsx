import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer id="contact" className="no-print border-t border-line bg-ink text-center">
      <div className="shell flex flex-col items-center gap-6 py-10">
        <Logo className="h-14" />
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm">
          {[['Movies', '/?view=all'], ['Upcoming', '/#coming-soon'], ['Popular', '/#popular'], ['Cinemas', '/#cinemas']].map(([label, to]) => (
            <Link key={to} to={to} className="hover:text-red">{label}</Link>
          ))}
        </nav>
        <p className="max-w-md border-t border-line pt-6 text-sm text-soft">
          A front-end demo. Films and cinemas are fictional, no tickets are sold, and there is no one to contact.
        </p>
      </div>
      <p className="border-t border-line py-4 text-xs text-mute">© 2026 CINEMAX demo</p>
    </footer>
  )
}
