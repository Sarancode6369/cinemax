import { LANGUAGES } from './languages.js'

export const genresOf = (movies) => [...new Set(movies.flatMap((m) => m.genres))].sort()
// The six supported languages, then anything else an admin has typed in.
export const languagesOf = (movies) => [...new Set([...LANGUAGES, ...movies.map((m) => m.language)])]
