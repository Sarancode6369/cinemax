import { useRouteError } from 'react-router-dom'
import Logo from './Logo.jsx'

// Shown if a page crashes or one of its files fails to load.
export default function RouteError() {
  const error = useRouteError()
  console.error(error)
  return (
    <div role="alert" className="grid min-h-screen place-content-center justify-items-center gap-4 p-6 text-center">
      <Logo />
      <h1 className="text-4xl font-black">This page didn’t load</h1>
      <p className="max-w-md text-mute">Check your connection and reload. Your demo bookings are still saved.</p>
      <div className="flex gap-3">
        <button onClick={() => window.location.reload()} className="btn btn-primary">Reload</button>
        <a href="/" className="btn btn-ghost">Back to Home</a>
      </div>
    </div>
  )
}
