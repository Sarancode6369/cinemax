import { Link, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'
import SearchBar from './SearchBar.jsx'

const links = [
  ['Movies', '/?view=all'],
  ['Upcoming', '/#coming-soon'],
  ['Popular', '/#popular'],
  ['Cinemas', '/#cinemas'],
  ['My bookings', '/bookings'],
  ['Contact', '/#contact'],
]

// Which link to underline for the page or homepage section being shown.
function activeLink({ pathname, search, hash }) {
  const section = links.find(([, to]) => hash && to === `/${hash}`)
  if (section) return section[1]
  if (pathname === '/bookings' || pathname.startsWith('/ticket/')) return '/bookings'
  if (/^\/(movie|book|checkout)/.test(pathname) || (pathname === '/' && search)) return '/?view=all'
  return null
}

export default function Navbar() {
  const active = activeLink(useLocation())
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur-md">
      <p className="border-b border-line bg-card px-3 py-1 text-center text-xs text-soft">
        <strong className="font-bold text-red">DEMO MODE:</strong> no real bookings or payments. <Link to="/admin" className="font-bold text-paper underline hover:text-red">Admin dashboard</Link>
      </p>
      <div className="shell flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-2.5 xl:gap-x-6">
        <Logo className="h-9 sm:h-11 lg:h-10 xl:h-12" />
        <nav aria-label="Main" className="order-3 flex w-full flex-wrap gap-x-5 gap-y-1 text-sm font-medium lg:order-none lg:w-auto lg:flex-nowrap lg:gap-3.5 xl:gap-6">
          {links.map(([label, to]) => (
            <Link key={to} to={to} aria-current={active === to ? 'page' : undefined}
              className="whitespace-nowrap border-b-2 border-transparent py-1 text-paper transition-colors hover:text-red aria-[current=page]:border-red">{label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <SearchBar className="hidden w-64 sm:block lg:w-44 xl:w-56" />
          <Link to="/#now-showing" className="btn-ticket !px-4 !py-2.5 whitespace-nowrap">Book Ticket</Link>
        </div>
        <SearchBar className="order-4 w-full sm:hidden" />
      </div>
    </header>
  )
}
