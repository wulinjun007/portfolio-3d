import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import LoadingRunners from './LoadingRunners'

// 加载进度条：横向圆角条 + 百分比。
// 展示进度 = max(时间进度[至少 5s], 真实资源进度)——资源慢就按真实进度走，
// 资源快也保证进度条完整走满 5 秒再进入（避免进站后内容还没就绪）。
// 到 100% 后短暂停留 → 淡出 → 卸载。
const MIN_DURATION = 5000

export default function LoadingScreen() {
  const { progress } = useProgress()
  const [pct, setPct] = useState(0)
  const [hiding, setHiding] = useState(false)
  const [removed, setRemoved] = useState(false)
  const start = useRef(Date.now())
  const peak = useRef(0)
  peak.current = Math.max(peak.current, Math.min(Math.max(progress, 0), 100))

  useEffect(() => {
    const iv = setInterval(() => {
      const elapsed = Date.now() - start.current
      const timeP = Math.min(elapsed / MIN_DURATION, 1)
      const realP = peak.current / 100
      // 前 5 秒按时间线匀速走满；5 秒后若资源未就绪则停在 98% 等待，就绪后补满
      let shown: number
      if (elapsed < MIN_DURATION) {
        shown = timeP
      } else if (realP >= 1) {
        shown = 1
      } else {
        shown = 0.98
      }
      setPct(Math.round(shown * 100))
      if (shown >= 1) {
        clearInterval(iv)
        // 停留 300ms → 淡出 → 卸载
        setTimeout(() => setHiding(true), 300)
        setTimeout(() => setRemoved(true), 1000)
      }
    }, 100)
    return () => clearInterval(iv)
  }, [])

  if (removed) return null

  // Keep the original loader available as a direct link if the new look is
  // unsuitable on a device. This affects presentation, not loading timing.
  const params = new URLSearchParams(window.location.search)
  const classic = params.get('loading') === 'classic' || params.get('loader') === 'classic'

  return (
    <div className={`loading-screen${hiding ? ' is-hidden' : ''}`} aria-hidden="true">
      <div className="loading-bar-wrap">
        {!classic && <LoadingRunners />}
        <div className="loading-bar">
          <div className="loading-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="loading-pct">{pct}%</span>
      </div>
    </div>
  )
}
