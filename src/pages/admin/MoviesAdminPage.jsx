import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { deleteMovie, resetMovies, saveMovie, useMovies } from '../../store/movies.js'
import PosterImage from '../../components/PosterImage.jsx'
import MovieForm from './MovieForm.jsx'

export default function MoviesAdminPage() {
  const movies = useMovies()
  const [editing, setEditing] = useState(null) // movie, 'new' or null
  const [message, setMessage] = useState('')
  useEffect(() => { document.title = 'Admin movies | CINEMAX' }, [])

  const done = (ok, text) => setMessage(ok ? text : 'The browser blocked saving. This change will be lost on reload.')
  const save = (movie) => {
    done(saveMovie(movie), `Saved ${movie.title}.`)
    setEditing(null)
  }
  const remove = (movie) => {
    if (!window.confirm(`Delete ${movie.title}? Existing demo tickets are kept.`)) return
    done(deleteMovie(movie.id), `Deleted ${movie.title}.`)
    if (editing?.id === movie.id) setEditing(null)
  }
  const reset = () => {
    if (!window.confirm('Restore the original sample movies? Your movie changes will be lost.')) return
    resetMovies()
    setEditing(null)
    setMessage('Sample movies restored.')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => { setEditing('new'); setMessage('') }} className="btn btn-primary !py-2"><Plus size={16} /> Add movie</button>
        <button onClick={reset} className="btn btn-ghost !py-2">Restore sample movies</button>
        <p role="status" className="text-sm text-red">{message}</p>
      </div>
      {editing && <MovieForm key={editing.id ?? 'new'} movie={editing === 'new' ? null : editing} onSave={save} onCancel={() => setEditing(null)} />}
      <ul className="space-y-2">
        {movies.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-card p-3">
            <PosterImage src={m.poster} loading="lazy" className="aspect-[2/3] w-12 rounded object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{m.title}</p>
              <p className="text-sm text-mute">{m.genres.join(', ')}. {m.language}, {m.duration} min. {m.status === 'now' ? 'Now showing' : 'Coming soon'}</p>
            </div>
            <button onClick={() => { setEditing(m); setMessage(''); window.scrollTo({ top: 0 }) }} aria-label={`Edit ${m.title}`} className="btn btn-ghost !px-3 !py-2"><Pencil size={15} /> Edit</button>
            <button onClick={() => remove(m)} aria-label={`Delete ${m.title}`} className="btn btn-ghost !px-3 !py-2"><Trash2 size={15} /> Delete</button>
          </li>
        ))}
        {!movies.length && <li className="rounded-lg border border-dashed border-line p-8 text-center text-mute">No movies left. Add one, or restore the samples.</li>}
      </ul>
    </div>
  )
}
