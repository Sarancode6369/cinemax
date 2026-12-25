import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="shell py-24 text-center">
      <h1 className="text-5xl font-black">That page isn’t on the schedule</h1>
      <p className="mt-4 text-mute">Check the address, or pick a film from the homepage.</p>
      <Link to="/" className="btn btn-primary mt-8">Browse movies</Link>
    </div>
  )
}
