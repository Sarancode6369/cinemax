import { useState } from 'react'
import { newMovieId } from '../../store/movies.js'
import PosterImage from '../../components/PosterImage.jsx'
import { toIsoDate, youtubeId } from '../../utils/format.js'
import { cinemas } from '../../data/cinemas.js'
import { LANGUAGES } from '../../data/languages.js'

const field = 'mt-1 w-full rounded-md border border-line bg-ink px-3 py-2 text-sm'
// Posters may be a web address or a file in public/images. Nothing else (no javascript: etc).
const validImage = (v) => !v || /^(https?:\/\/|\/(?!\/)|data:image\/)/i.test(v)

function initial(movie) {
  return {
    title: movie?.title ?? '', poster: movie?.poster ?? '', genres: movie?.genres.join(', ') ?? '',
    duration: movie?.duration ?? 120, language: movie?.language ?? 'English', subtitles: movie?.subtitles?.join(', ') ?? 'English',
    cinemaIds: movie?.cinemaIds ?? cinemas.map((c) => c.id), certificate: movie?.certificate ?? 'UA 13+',
    score: movie?.score ?? '', status: movie?.status ?? 'now', releaseDate: movie?.releaseDate ?? toIsoDate(new Date()),
    popularity: movie?.popularity ?? 50, trailerUrl: movie?.trailerUrl ?? '', description: movie?.description ?? '',
    cast: movie?.cast?.map((c) => c.join(' as ')).join('\n') ?? '',
  }
}

export default function MovieForm({ movie, onSave, onCancel }) {
  const [form, setForm] = useState(() => initial(movie))
  const [error, setError] = useState('')
  const bind = (name) => ({ name, id: name, value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }), className: field })

  const submit = (e) => {
    e.preventDefault()
    const title = form.title.trim()
    const genres = form.genres.split(',').map((g) => g.trim()).filter(Boolean)
    const poster = form.poster.trim()
    if (!title || !genres.length || !form.language.trim() || !form.description.trim()) return setError('Title, genres, language and description can’t be blank.')
    if (!validImage(poster)) return setError('The poster must be an http(s) address or a path such as /images/name.jpg.')
    if (form.trailerUrl.trim() && !youtubeId(form.trailerUrl.trim())) return setError('The trailer must be a YouTube video link, or left empty.')
    onSave({
      ...movie,
      id: movie?.id ?? newMovieId(title),
      title, genres, poster,
      subtitles: form.subtitles.split(',').map((s) => s.trim()).filter(Boolean),
      cinemaIds: form.cinemaIds,
      // the wide artwork only survives while the poster is unchanged
      art: movie && movie.poster === poster ? movie.art : poster,
      language: form.language.trim(), certificate: form.certificate, status: form.status, releaseDate: form.releaseDate,
      duration: Math.round(Number(form.duration)), popularity: Number(form.popularity),
      score: form.score === '' ? null : Number(form.score),
      trailerUrl: form.trailerUrl.trim(), description: form.description.trim(),
      cast: form.cast.split('\n').map((line) => line.split(' as ').map((s) => s.trim())).filter(([a]) => a).map(([a, ...r]) => [a, r.join(' as ')]),
    })
  }

  const label = (name, text) => <label htmlFor={name} className="text-sm text-mute">{text}</label>

  return (
    <form onSubmit={submit} aria-label={movie ? `Edit ${movie.title}` : 'Add movie'} className="rounded-lg border border-line bg-card p-4">
      <h2 className="section-title">{movie ? 'Edit movie' : 'Add movie'}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-[10rem_1fr]">
        <PosterImage src={validImage(form.poster.trim()) ? form.poster.trim() : null} alt="Poster preview" className="mx-auto aspect-[2/3] w-40 rounded-md object-cover" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2 lg:col-span-3">{label('title', 'Title')}<input {...bind('title')} required maxLength={80} /></div>
          <div className="sm:col-span-2 lg:col-span-3">{label('poster', 'Poster URL')}<input {...bind('poster')} placeholder="https://… or /images/name.jpg" /></div>
          <div>{label('genres', 'Genres, comma separated')}<input {...bind('genres')} required /></div>
          <div>{label('language', 'Audio language')}<select {...bind('language')}>{[...new Set([...LANGUAGES, form.language])].map((l) => <option key={l}>{l}</option>)}</select></div>
          <div>{label('subtitles', 'Subtitles, comma separated')}<input {...bind('subtitles')} /></div>
          <div>{label('duration', 'Duration in minutes')}<input {...bind('duration')} type="number" min="1" max="400" required /></div>
          <div>{label('certificate', 'Certificate')}<select {...bind('certificate')}>{['U', 'UA 7+', 'UA 13+', 'UA 16+', 'A'].map((c) => <option key={c}>{c}</option>)}</select></div>
          <div>{label('status', 'Release status')}<select {...bind('status')}><option value="now">Now showing</option><option value="soon">Coming soon</option></select></div>
          <div>{label('releaseDate', 'Release date')}<input {...bind('releaseDate')} type="date" required /></div>
          <div>{label('score', 'Rating out of 10 (optional)')}<input {...bind('score')} type="number" min="0" max="10" step="0.1" /></div>
          <div>{label('popularity', 'Popularity, 0 to 100')}<input {...bind('popularity')} type="number" min="0" max="100" required /></div>
          <div>{label('trailerUrl', 'YouTube trailer link (optional)')}<input {...bind('trailerUrl')} /></div>
          <fieldset className="sm:col-span-2 lg:col-span-3">
            <legend className="text-sm text-mute">Cinemas showing it</legend>
            <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {cinemas.map((c) => (
                <label key={c.id} className="flex items-center gap-2">
                  <input type="checkbox" className="accent-red" checked={form.cinemaIds.includes(c.id)}
                    onChange={(e) => setForm({ ...form, cinemaIds: e.target.checked ? [...form.cinemaIds, c.id] : form.cinemaIds.filter((id) => id !== c.id) })} />
                  {c.name}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="sm:col-span-2 lg:col-span-3">{label('description', 'Description')}<textarea {...bind('description')} rows={3} required /></div>
          <div className="sm:col-span-2 lg:col-span-3">{label('cast', 'Cast, one per line: Name as Role')}<textarea {...bind('cast')} rows={3} /></div>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red">{error}</p>}
      <div className="mt-4 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="btn btn-ghost !py-2">Cancel</button>
        <button className="btn btn-primary !py-2">Save movie</button>
      </div>
    </form>
  )
}
