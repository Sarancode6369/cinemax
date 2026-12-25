import { useState } from 'react'
import { PLACEHOLDER } from '../store/movies.js'

// An <img> with a shimmer while it loads and a placeholder if it is missing or broken.
export default function PosterImage({ src, alt = '', className = '', ...props }) {
  const [failed, setFailed] = useState(null)
  const [loaded, setLoaded] = useState(null)
  const shown = src && failed !== src ? src : PLACEHOLDER
  return (
    <img
      {...props}
      alt={alt}
      src={shown}
      decoding="async"
      className={`${className} ${loaded === shown ? '' : 'poster-loading'}`}
      onLoad={() => setLoaded(shown)}
      onError={() => setFailed(src)}
    />
  )
}
