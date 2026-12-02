import { useId } from 'react'
import './loading-runners.css'

const labels = ['不甘', '野心', '热爱', '责任', '信念']

/** A small articulated figure. Each limb pivots at a joint, instead of rotating
 * the whole picture, so the outline stays soft while the stride changes. */
function Runner({ index }: { index: number }) {
  const id = useId().replace(/:/g, '')
  const body = `runner-body-${id}`
  const head = `runner-head-${id}`
  return (
    <svg className="loading-runner" viewBox="0 0 140 146" aria-hidden="true"
      style={{ animationDelay: `${index * -0.025}s` }}>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#edf7ff" />
          <stop offset=".48" stopColor="#bbd2e9" />
          <stop offset="1" stopColor="#829bb9" />
        </linearGradient>
        <radialGradient id={head} cx="35%" cy="25%" r="75%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".5" stopColor="#deefff" />
          <stop offset="1" stopColor="#acc9e5" />
        </radialGradient>
      </defs>
      <g className="loading-runner-motion">
        <g className="loading-runner-back-arm" fill="none" stroke={`url(#${body})`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M86 41 Q76 40 70 43 L60 55" strokeWidth="7.5" />
          <g className="loading-runner-back-forearm"><path d="M60 55 L54 62" strokeWidth="6.5" /></g>
        </g>
        <g className="loading-runner-back-leg" fill="none" stroke={`url(#${body})`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M65 86 Q64 99 65 113" strokeWidth="10" />
          <g className="loading-runner-back-calf">
            <path d="M65 113 Q64 126 65 139" strokeWidth="7.2" />
            <g className="loading-runner-back-foot"><path d="M65 139 Q69 140 73 139" strokeWidth="7.2" /></g>
          </g>
        </g>
        <g className="loading-runner-front-leg" fill="none" stroke={`url(#${body})`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M65 86 Q64 99 65 113" strokeWidth="10.5" />
          <g className="loading-runner-front-calf">
            <path d="M65 113 Q64 126 65 139" strokeWidth="7.5" />
            <g className="loading-runner-front-foot"><path d="M65 139 Q69 140 73 139" strokeWidth="7.5" /></g>
          </g>
        </g>
        <path d="M83 35 Q88 34 91 39 Q92 42 88 48 L69 88 Q65 94 60 90 Q58 87 61 82 L78 47 Q79 44 76 43 L70 43 Q68 38 73 36 Z" fill={`url(#${body})`} />
        <g className="loading-runner-front-arm" fill="none" stroke={`url(#${body})`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M86 41 Q89 48 93 55" strokeWidth="8" />
          <g className="loading-runner-front-forearm"><path d="M93 55 Q101 52 108 47" strokeWidth="6.5" /></g>
        </g>
        <circle className="loading-runner-head" cx="96" cy="22" r="11.5" fill={`url(#${head})`} />
      </g>
    </svg>
  )
}

export default function LoadingRunners() {
  return (
    <div className="loading-runners" aria-hidden="true">
      {labels.map((label, index) => (
        <div className="loading-runner-cell" key={label}>
          <span className="loading-runner-label">{label}</span>
          <Runner index={index} />
        </div>
      ))}
    </div>
  )
}
