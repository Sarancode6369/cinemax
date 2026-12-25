import { createContext, useContext, useState } from 'react'
import TrailerModal from '../components/TrailerModal.jsx'

const TrailerContext = createContext(null)
export const useTrailer = () => useContext(TrailerContext)

export function TrailerProvider({ children }) {
  const [movie, setMovie] = useState(null)
  return (
    <TrailerContext.Provider value={setMovie}>
      {children}
      {movie && <TrailerModal movie={movie} onClose={() => setMovie(null)} />}
    </TrailerContext.Provider>
  )
}
