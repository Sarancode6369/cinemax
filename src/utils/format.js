export const formatDuration = (min) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m`

export const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export function youtubeId(url) {
  try {
    const u = new URL(url)
    const id = u.hostname === 'youtu.be' ? u.pathname.slice(1) : /(^|\.)youtube\.com$/.test(u.hostname) ? u.searchParams.get('v') : null
    return /^[\w-]{11}$/.test(id ?? '') ? id : null
  } catch {
    return null
  }
}

// Local calendar date (toISOString would give the UTC date).
export const toIsoDate = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')

export const formatShowDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export const formatTime = (time) => {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`
