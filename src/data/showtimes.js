import { cinemas } from './cinemas.js'
import { toIsoDate } from '../utils/format.js'

const TIMES = ['09:30', '10:45', '12:15', '13:40', '15:30', '16:50', '18:45', '20:10', '21:45', '22:30']
const DAYS = 7

export const getDates = (now = new Date()) =>
  Array.from({ length: DAYS }, (_, i) => toIsoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)))

const hash = (text) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)

export const showId = (movieId, cinemaId, screen, date, time) => [movieId, cinemaId, screen, date, time].join('|')

export const hasStarted = (date, time, now = new Date()) => new Date(`${date}T${time}:00`) <= now

// Sample timetable: the same inputs always give the same shows.
export function getShows(movie, date, now = new Date()) {
  const movieId = movie.id
  const playing = movie.cinemaIds?.length ? cinemas.filter((c) => movie.cinemaIds.includes(c.id)) : []
  return playing.map((cinema) => {
    const h = hash(`${movieId}${cinema.id}`)
    const screens = [1 + (h % cinema.screens), 1 + ((h + 1) % cinema.screens)]
    return {
      cinema,
      screens: screens.map((screen, s) => ({
        screen,
        shows: TIMES.filter((_, t) => (t + h + s * 2 + Number(date.slice(-2))) % 4 === 0)
          .filter((time) => !hasStarted(date, time, now))
          .map((time) => ({ id: showId(movieId, cinema.id, screen, date, time), movieId, cinemaId: cinema.id, screen, date, time })),
      })),
    }
  })
}
