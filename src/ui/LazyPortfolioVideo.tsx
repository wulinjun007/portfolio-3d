import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'

// Long portfolios can contain many videos. Delay each poster until it approaches
// the viewport; the actual video remains unloaded until the visitor plays it.
export default function LazyPortfolioVideo({ poster, onPlay, ...props }: ComponentPropsWithoutRef<'video'>) {
  const ref = useRef<HTMLVideoElement>(null)
  const [nearby, setNearby] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setNearby(true)
      return
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setNearby(true)
        observer.disconnect()
      }
    }, { rootMargin: '320px 0px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return <video {...props} ref={ref} preload="none" poster={nearby ? poster : undefined} onPlay={(event) => {
    document.querySelectorAll<HTMLVideoElement>('.wk-detail video').forEach((other) => {
      if (other !== event.currentTarget) other.pause()
    })
    onPlay?.(event)
  }} />
}
