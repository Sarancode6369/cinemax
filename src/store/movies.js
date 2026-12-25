// The movie catalogue: built-in samples, replaced by a localStorage copy once
// the admin changes something. Every page reads it through useMovies().
import { useSyncExternalStore } from 'react'
import { movies as samples, posterFor } from '../data/movies.js'
import { cast } from '../data/cast.js'
import { cinemas } from '../data/cinemas.js'

const KEY = 'cinemax3d.movies.v2'
const OLD_KEY = 'cinemax3d.movies' // catalogue saved before subtitles and cinemas existed
export const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><rect width="600" height="900" fill="#171717"/><rect x="40" y="40" width="520" height="820" fill="none" stroke="#f32f35" stroke-width="4" stroke-dasharray="18 12"/><text x="300" y="440" fill="#ffffff" font-family="sans-serif" font-size="44" text-anchor="middle">No poster</text><text x="300" y="500" fill="#b8b8b8" font-family="sans-serif" font-size="30" text-anchor="middle">CINEMAX</text></svg>',
)}`

const LEGACY_IDS = ['neon-monsoon', 'crimson-orbit', 'last-lighthouse', 'iron-harbour', 'midnight-raga', 'sky-foundry', 'hollow-pines', 'rooftop-kites', 'glass-desert', 'second-innings', 'tidebreaker', 'brass-hours']
const seed = samples.map((m) => ({ ...m, cast: cast[m.id] ?? [] }))

const isMovie = (m) => m && typeof m.id === 'string' && typeof m.title === 'string' && Array.isArray(m.genres)

// Stored movies may predate a field, so fill anything missing.
const complete = (m) => {
  const sample = seed.find((s) => s.id === m.id)
  return {
    ...m,
    subtitles: Array.isArray(m.subtitles) ? m.subtitles : sample?.subtitles ?? ['English'],
    cinemaIds: Array.isArray(m.cinemaIds) ? m.cinemaIds : sample?.cinemaIds ?? cinemas.map((c) => c.id),
  }
}

// Carry an older saved catalogue over: new artwork, plus the films added since.
function upgrade(old) {
  const added = seed.filter((s) => s.subtitles && !LEGACY_IDS.includes(s.id))
  const kept = old.map((m) => {
    if (m.poster !== `/images/${m.id}.jpg`) return m
    const title = m.title === 'Iron Harbour' ? 'Irumbu Karai' : m.title
    return { ...m, title, poster: posterFor(m.id), art: posterFor(m.id) }
  })
  return old.length ? [...kept, ...added.filter((s) => !old.some((m) => m.id === s.id))] : []
}

function read() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY))
    if (Array.isArray(stored)) return stored.filter(isMovie).map(complete)
    const old = JSON.parse(localStorage.getItem(OLD_KEY))
    const valid = Array.isArray(old) ? old.filter(isMovie) : null
    return valid?.length ? upgrade(valid).map(complete) : seed
  } catch {
    return seed
  }
}

let current = read()
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
// keep other open tabs in step
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) {
    current = read()
    emit()
  }
})

/** Returns false if the browser refused to save (the change still shows until reload). */
function commit(next) {
  current = next
  emit()
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    return true
  } catch {
    return false
  }
}

export const useMovies = () => useSyncExternalStore(subscribe, () => current)
export const useMovie = (id) => useMovies().find((m) => m.id === id)

export const saveMovie = (movie) =>
  commit(current.some((m) => m.id === movie.id) ? current.map((m) => (m.id === movie.id ? movie : m)) : [...current, movie])
export const deleteMovie = (id) => commit(current.filter((m) => m.id !== id))

export function resetMovies() {
  current = seed
  emit()
  try { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY) } catch { /* storage blocked */ }
}

export function newMovieId(title) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'movie'
  let id = slug
  for (let n = 2; current.some((m) => m.id === id); n++) id = `${slug}-${n}`
  return id
}
