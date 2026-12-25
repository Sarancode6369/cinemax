import { Children, useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Horizontal carousel with side arrows and one dot per page.
export default function Rail({ label, itemClass, children }) {
  const track = useRef(null)
  const [{ page, pages }, setState] = useState({ page: 0, pages: 1 })

  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const total = max > 4 ? Math.ceil(max / el.clientWidth) + 1 : 1
    setState({ page: max > 4 ? Math.round((el.scrollLeft / max) * (total - 1)) : 0, pages: total })
  }, [])

  useEffect(() => {
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track.current)
    return () => observer.disconnect()
  }, [measure])

  const go = (target) => {
    const el = track.current
    const next = (target + pages) % pages
    el.scrollTo({ left: next === pages - 1 ? el.scrollWidth : next * el.clientWidth })
  }
  const arrow = 'absolute top-[40%] z-10 hidden rounded bg-paper/10 p-2 hover:bg-red hover:text-white md:block'

  return (
    <div className="relative">
      {pages > 1 && <button onClick={() => go(page - 1)} aria-label={`Previous ${label}`} className={`${arrow} -left-3 xl:-left-12`}><ChevronLeft size={18} /></button>}
      <div ref={track} onScroll={measure} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth p-1 motion-reduce:scroll-auto">
        {Children.map(children, (child) => <div className={`shrink-0 snap-start ${itemClass}`}>{child}</div>)}
      </div>
      {pages > 1 && <button onClick={() => go(page + 1)} aria-label={`Next ${label}`} className={`${arrow} -right-3 xl:-right-12`}><ChevronRight size={18} /></button>}
      {pages > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} onClick={() => go(i)} aria-label={`${label} page ${i + 1}`} aria-current={i === page}
              className="size-2 rounded-full bg-paper/25 aria-[current=true]:bg-paper" />
          ))}
        </div>
      )}
    </div>
  )
}
