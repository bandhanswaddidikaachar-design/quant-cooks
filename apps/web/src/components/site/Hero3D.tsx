import { useEffect, useRef, useState } from 'react'
import { TOOLS } from '../../lib/site/catalog'
import { chooseHeroMode } from '../../lib/site/hero-mode'

/** Server-rendered art. It is the whole hero on weak devices and without WebGL. */
function Poster() {
  return (
    <svg className="qc-poster" viewBox="-200 -130 400 260" aria-hidden="true">
      <path
        fillRule="evenodd"
        fill="#ff6b35"
        d="M70 -29V29L29 70H-29L-70 29V-29L-29 -70H29ZM-35 -35V35H35V-35Z"
      />
      {TOOLS.map((tool, i) => {
        const angle = (i / TOOLS.length) * Math.PI * 2
        const radius = 135 + (i % 3) * 18
        // Rounded so server and browser render identical attributes.
        const cx = Math.round(Math.cos(angle) * radius)
        const cy = Math.round(Math.sin(angle) * radius * 0.62)
        return (
          <rect
            key={tool.slug}
            x={cx - 7}
            y={cy - 7}
            width="14"
            height="14"
            rx="3"
            fill={tool.color}
            transform={`rotate(${i * 21} ${cx} ${cy})`}
          />
        )
      })}
    </svg>
  )
}

export function Hero3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const nav = navigator as Navigator & {
      deviceMemory?: number
      connection?: { saveData?: boolean }
    }
    const mode = chooseHeroMode({
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      saveData: Boolean(nav.connection?.saveData),
      memory: nav.deviceMemory,
      cores: nav.hardwareConcurrency,
    })
    if (mode === 'poster') return

    let dispose: (() => void) | undefined
    let cancelled = false
    void import('./hero-scene')
      .then(({ startHeroScene }) => {
        if (cancelled) return
        dispose = startHeroScene(canvas, {
          colors: TOOLS.map((tool) => tool.color),
          animate: mode === 'animated',
          onReady: () => setLive(true),
          onFail: () => setLive(false),
        })
      })
      .catch(() => {
        // The poster stays.
      })

    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  return (
    <div className={live ? 'qc-stage qc-stage-live' : 'qc-stage'}>
      <Poster />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}
