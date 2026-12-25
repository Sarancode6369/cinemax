import { useEffect, useState } from 'react'

// False while the element is scrolled away or the tab is hidden: stop rendering 3D then.
export function useOnScreen(ref) {
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(() => !document.hidden)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    if (ref.current) observer.observe(ref.current)
    const onChange = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onChange)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onChange)
    }
  }, [ref])
  return inView && tabVisible
}
