import { NavLink, Outlet } from 'react-router-dom'

const tabs = [['/admin', 'Dashboard'], ['/admin/movies', 'Movies'], ['/admin/bookings', 'Bookings']]

export default function AdminLayout() {
  return (
    <div className="shell py-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-black">Admin</h1>
        <span className="rounded border-2 border-red bg-card px-3 py-1 text-sm font-bold text-red">DEMO MODE</span>
      </div>
      <p className="mt-1 text-sm text-mute">No sign-in. Changes are saved in this browser only, and all revenue is simulated.</p>
      <nav aria-label="Admin" className="mt-4 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map(([to, label]) => (
          <NavLink key={to} to={to} end className="border-b-2 border-transparent px-4 py-2 text-sm font-semibold text-mute aria-[current=page]:border-red aria-[current=page]:text-paper">
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-6"><Outlet /></div>
    </div>
  )
}
