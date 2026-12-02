import { useCallback, useEffect, useRef, useState } from 'react'
import './positive-particles.css'
import { modelDragGesture } from '../modelDragGesture'

// The caller supplies the complete list of allowed, locally hosted image URLs.
type Props = { assets: readonly string[] }
type Kind = 'rain' | 'burst'
type Particle = {
  id: number
  src: string
  kind: Kind
  level: number
  wave?: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  duration: number
  delay: number
  expiresAt: number
  protectUntil: number
}

const LIMIT = 100
const rand = (min: number, max: number) => min + Math.random() * (max - min)
const randInt = (min: number, max: number) => Math.floor(rand(min, max + 1))
const interactive = 'a, button, input, textarea, select, summary, label, [role="button"], [contenteditable="true"], .wk-detail, .wk-lightbox'

// Precompute a short gravity-and-collision path and let the browser compositor
// animate it. No React updates or per-frame timers run while sprites are flying.
function ParticleSprite({ particle: p, onDone }: { particle: Particle; onDone: (id: number) => void }) {
  const element = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const img = element.current
    if (!img) return
    const seconds = p.duration / 1000
    const steps = Math.ceil(seconds * 12)
    const dt = seconds / steps
    const gravity = 1050
    const floor = Math.max(p.size / 2, window.innerHeight - p.size / 2)
    const left = p.size / 2
    const right = Math.max(left, window.innerWidth - p.size / 2)
    // Smaller faces rebound higher; heavier, larger ones settle faster.
    const restitution = Math.max(.34, Math.min(.70, .76 - p.size / 190))
    let x = p.x, y = p.y, vx = p.vx, vy = p.vy
    const frames: Keyframe[] = []
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps
      const opacity = Math.min(1, progress * 18, (1 - progress) * 5)
      frames.push({ offset: progress, opacity: Math.max(0, opacity), transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${p.rotation * progress}deg)` })
      x += vx * dt
      y += vy * dt + gravity * dt * dt / 2
      vy += gravity * dt
      if (x < left && vx < 0) { x = left; vx = -vx * .48 }
      if (x > right && vx > 0) { x = right; vx = -vx * .48 }
      if (y > floor && vy > 0) {
        y = floor
        vy = Math.abs(vy) < 55 ? 0 : -vy * restitution
        vx *= .72
      }
    }
    const animation = img.animate(frames, { duration: p.duration, delay: p.delay, fill: 'both', easing: 'linear' })
    animation.onfinish = () => onDone(p.id)
    return () => { animation.onfinish = null; animation.cancel() }
  }, [p, onDone])
  return <img ref={element} className={`positive-particle is-${p.kind}`} src={p.src} alt="" draggable={false}
    data-particle-kind={p.kind} data-particle-level={p.level} data-particle-size={Math.round(p.size)} data-particle-wave={p.wave}
    style={{ width: p.size, height: p.size }} />
}

/** Decorative home-page animation. It never captures pointer or keyboard input. */
export default function PositiveParticles({ assets }: Props) {
  const [particles, setParticles] = useState<Particle[]>([])
  const assetsRef = useRef(assets)
  assetsRef.current = assets.filter((src) => typeof src === 'string' && src.length > 0)
  const id = useRef(0)
  const rainStarted = useRef(false)
  const reduced = useRef(false)
  const hasParticles = useRef(false)
  hasParticles.current = particles.length > 0

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = media.matches
    const preferenceChanged = () => {
      reduced.current = media.matches
      if (media.matches) setParticles([])
      else if (preloadStarted) { pumpPreload(); checkReady() }
      else preloadImages()
    }
    media.addEventListener?.('change', preferenceChanged)

    let active = true
    let preloadStarted = false
    let preloadReady = false
    let preloadWatchdog = 0
    const prepared = new Set<string>()
    const preloaders = new Set<HTMLImageElement>()
    let sources: string[] = []
    let firstBatchSize = 0
    let firstBatchSettled = 0
    let requested = 0
    let allowed = 0
    let inFlight = 0
    const pick = () => {
      const items = [...prepared]
      return items.length ? items[Math.floor(Math.random() * items.length)] : ''
    }
    const append = (items: Particle[]) => {
      if (items.length && !reduced.current) {
        hasParticles.current = true
        setParticles((old) => {
          const all = [...old, ...items]
          let excess = Math.max(0, all.length - (window.innerWidth <= 640 ? 72 : LIMIT))
          // Give the delayed follow-up wave time to become visible during a
          // rapid multi-click; discard older unprotected sprites first.
          const now = Date.now()
          const retained = all.filter((p) => {
            if (excess > 0 && p.protectUntil <= now) { excess--; return false }
            return true
          })
          return excess ? retained.slice(excess) : retained
        })
      }
    }
    const make = (p: Omit<Particle, 'id' | 'src' | 'expiresAt' | 'protectUntil'>): Particle => ({
      ...p,
      id: ++id.current,
      src: pick(),
      // An upper bound also cleans up if a browser suspends an animation.
      // Allow extra time for the first compositing frame on slower devices.
      expiresAt: Date.now() + p.delay + p.duration + 6000,
      protectUntil: p.level === 1 && p.wave === 2 ? Date.now() + p.delay + 250 : 0,
    })

    const rain = () => {
      if (rainStarted.current || reduced.current || !prepared.size) return
      const hero = document.querySelector('.hero')?.getBoundingClientRect()
      if (!hero || hero.bottom <= 0 || hero.top >= window.innerHeight) return
      rainStarted.current = true
      const width = window.innerWidth
      const height = window.innerHeight
      const count = width <= 640 ? 25 : 38
      const items = Array.from({ length: count }, (_, index) => {
        const size = rand(width <= 640 ? 30 : 34, width <= 640 ? 54 : 68)
        return make({ kind: 'rain', level: 0, x: ((index + rand(.1, .9)) / count) * width, y: -size,
          vx: rand(-40, 40), vy: rand(40, 200), size, rotation: rand(-550, 550),
          duration: rand(4200, 5800), delay: rand(0, 1000) })
      })
      // Launch from both edges as well as raining from above.
      const partyCount = width <= 640 ? 24 : 36
      const party = Array.from({ length: partyCount }, (_, index) => {
        const fromLeft = index % 2 === 0
        const size = rand(width <= 640 ? 30 : 34, width <= 640 ? 54 : 68)
        return make({ kind: 'burst', level: 0, x: fromLeft ? -size : width + size,
          y: rand(height * .35, height * .8), vx: (fromLeft ? 1 : -1) * rand(width * .22, width * .55),
          vy: rand(-800, -340), size, rotation: rand(-760, 760),
          duration: rand(4000, 5500), delay: rand(80, 800) })
      })
      append([...items, ...party])
    }

    // Wait until the loading mask has actually been removed, so the entrance
    // does not finish behind it. Defer the first check until after React commits.
    let observer: MutationObserver | undefined
    let deferred = 0
    const checkReady = () => {
      if (document.querySelector('.loading-screen')) return
      observer?.disconnect()
      if (document.readyState === 'loading' || !preloadReady) return
      rain()
    }
    // The caller provides an explicit sprite allowlist. Start with a shuffled
    // batch of at most eight, then ask for more only as the user interacts.
    // Limit concurrency so a larger manifest cannot overwhelm the connection.
    function pumpPreload() {
      while (active && !reduced.current && inFlight < 3 && requested < allowed) {
        const index = requested++
        const src = sources[index]
        const img = new Image()
        inFlight++
        preloaders.add(img)
        img.decoding = 'async'
        img.setAttribute('fetchpriority', 'low')
        const finish = (success: boolean) => {
          preloaders.delete(img)
          inFlight--
          if (!active) return
          if (success) prepared.add(src)
          if (index < firstBatchSize) firstBatchSettled++
          if (firstBatchSettled >= firstBatchSize) {
            window.clearTimeout(preloadWatchdog)
            preloadReady = true
          }
          if (preloadReady) checkReady()
          pumpPreload()
        }
        img.onload = () => finish(true)
        img.onerror = () => finish(false)
        img.src = src
      }
    }
    function requestMore(count: number) {
      allowed = Math.min(sources.length, allowed + count)
      pumpPreload()
    }
    function preloadImages() {
      if (preloadStarted || reduced.current) return
      preloadStarted = true
      sources = [...new Set(assetsRef.current)]
      for (let i = sources.length - 1; i > 0; i--) {
        const j = randInt(0, i)
        ;[sources[i], sources[j]] = [sources[j], sources[i]]
      }
      if (!sources.length) {
        preloadReady = true
        checkReady()
        return
      }
      firstBatchSize = Math.min(8, sources.length)
      preloadWatchdog = window.setTimeout(() => {
        preloadReady = true
        checkReady()
      }, 4500)
      requestMore(firstBatchSize)
    }
    preloadImages()
    deferred = window.setTimeout(() => {
      if (document.querySelector('.loading-screen')) {
        observer = new MutationObserver(checkReady)
        observer.observe(document.body, { childList: true, subtree: true })
      }
      checkReady()
    }, 0)
    document.addEventListener('DOMContentLoaded', checkReady, { once: true })

    const isInIntro = (x: number, y: number) => {
      const rect = document.querySelector('.about-intro')?.getBoundingClientRect()
      return !!rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
    }
    const inHero = (x: number, y: number) => {
      const rect = document.querySelector('.hero')?.getBoundingClientRect()
      return !!rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
    }
    const isInteractive = (event: PointerEvent) => event.composedPath().some((node) => node instanceof Element && node.matches(interactive))
    let down: { id: number; x: number; y: number; time: number } | null = null
    let previous: { x: number; y: number; time: number; count: number } | null = null

    const onDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || reduced.current ||
          document.querySelector('.loading-screen, .wk-detail, .wk-lightbox') ||
          !inHero(event.clientX, event.clientY) || isInIntro(event.clientX, event.clientY) || isInteractive(event)) {
        down = null
        return
      }
      if (!prepared.size) {
        // If the first batch failed, a deliberate blank-area click can try a
        // few more allowlisted assets without ever showing broken images.
        if (sources.length) requestMore(4)
        down = null
        return
      }
      down = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() }
    }
    const onUp = (event: PointerEvent) => {
      if (!down || down.id !== event.pointerId || modelDragGesture.dragged) { down = null; return }
      const start = down
      down = null
      const now = performance.now()
      // A drag, long press, or an actual scroll must never cause a burst.
      if (now - start.time > 600 || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12 ||
          !inHero(event.clientX, event.clientY) || isInteractive(event) ||
          document.querySelector('.loading-screen, .wk-detail, .wk-lightbox')) return
      const count = previous && now - previous.time < 520 && Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < 64
        ? Math.min(3, previous.count + 1) : 1
      previous = { x: event.clientX, y: event.clientY, time: now, count }
      const quantity = count === 1 ? randInt(14, 18) : count === 2 ? randInt(24, 28) : randInt(36, 42)
      const velocity = count === 1 ? rand(240, 310) : count === 2 ? rand(340, 410) : rand(470, 600)
      const items = Array.from({ length: quantity }, (_, index) => {
        const angle = ((index + rand(-.3, .3)) / quantity) * Math.PI * 2
        // A single click releases a brisk first wave, then a softer follow-up.
        // Delayed sprites already count toward the global cap.
        const wave = count === 1 && index >= Math.ceil(quantity * .65) ? 2 : 1
        const speed = velocity * rand(.75, 1) * (count === 1 ? (wave === 1 ? 1.2 : .65) : 1)
        return make({ kind: 'burst', level: count, wave, x: event.clientX, y: event.clientY,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - speed * .55,
          size: rand(window.innerWidth <= 640 ? 28 : 32, count === 3 ? 68 : 54), rotation: rand(-720, 720),
          duration: rand(3300, count === 3 ? 5100 : 4500), delay: count === 1 && wave === 2 ? rand(150, 280) : rand(0, count === 3 ? 100 : 40) })
      })
      append(items)
      requestMore(4)
    }
    const cancel = () => { down = null }
    const onScroll = () => {
      // As soon as the reader scrolls away, remove decorative overlays so they
      // never float over resume text or portfolio detail.
      down = null
      previous = null
      if (hasParticles.current) {
        hasParticles.current = false
        setParticles([])
      }
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('blur', cancel)
    window.addEventListener('scroll', onScroll, { passive: true })
    const cleanupTimer = window.setInterval(() => setParticles((old) => {
      const now = Date.now()
      return old.some((p) => p.expiresAt <= now) ? old.filter((p) => p.expiresAt > now) : old
    }), 1000)

    return () => {
      active = false
      window.clearTimeout(deferred)
      window.clearTimeout(preloadWatchdog)
      window.clearInterval(cleanupTimer)
      observer?.disconnect()
      preloaders.forEach((img) => { img.onload = null; img.onerror = null })
      document.removeEventListener('DOMContentLoaded', checkReady)
      media.removeEventListener?.('change', preferenceChanged)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('blur', cancel)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const removeParticle = useCallback((particleId: number) => {
    setParticles((old) => old.filter((item) => item.id !== particleId))
  }, [])
  return (
    <div className="positive-particles" aria-hidden="true">
      {particles.map((p) => <ParticleSprite key={p.id} particle={p} onDone={removeParticle} />)}
    </div>
  )
}
