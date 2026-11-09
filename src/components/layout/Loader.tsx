'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

// Opening curtain: the Fogo de Chão logo alone on the dark, then a sword
// whips corner to corner like a ninja's cut, the screen holds for a beat,
// and the two halves (logo and all) slide apart along the cut.
//
// The markup is server-rendered (this component renders on the server too),
// so it covers the page from the very first paint. A CSS failsafe removes it
// even if JavaScript never runs.

const MIN_MS = 1900
const MIN_MS_REPEAT = 900
const MAX_MS = 6500
const SLASH_MS = 300
const BEAT_MS = 320
const PART_MS = 950

type Phase = 'logo' | 'slash' | 'part' | 'gone'

export function Loader({ logoUrl, name, tagline }: { logoUrl?: string | null; name: string; tagline: string }) {
  const [phase, setPhase] = useState<Phase>('logo')
  const [cut, setCut] = useState<{ angle: number; length: number }>({ angle: -32, length: 1700 })
  const done = useRef(false)

  useEffect(() => {
    // The cut runs corner to corner, bottom-left to top-right.
    const measure = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      setCut({ angle: (Math.atan2(-h, w) * 180) / Math.PI, length: Math.hypot(w, h) })
    }
    measure()
    window.addEventListener('resize', measure)

    let repeat = false
    try {
      repeat = sessionStorage.getItem('fdc-loaded') === '1'
      sessionStorage.setItem('fdc-loaded', '1')
    } catch {}
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const min = reduced ? 400 : repeat ? MIN_MS_REPEAT : MIN_MS
    const start = performance.now()
    const timers: number[] = []

    const go = () => {
      if (done.current) return
      done.current = true
      if (reduced) {
        setPhase('part')
        timers.push(window.setTimeout(() => setPhase('gone'), 350))
        return
      }
      setPhase('slash')
      timers.push(window.setTimeout(() => setPhase('part'), SLASH_MS + BEAT_MS))
      timers.push(window.setTimeout(() => setPhase('gone'), SLASH_MS + BEAT_MS + PART_MS))
    }
    const whenReady = () => {
      const wait = Math.max(0, min - (performance.now() - start))
      timers.push(window.setTimeout(go, wait))
    }
    if (document.readyState === 'complete') whenReady()
    else window.addEventListener('load', whenReady, { once: true })
    timers.push(window.setTimeout(go, MAX_MS))

    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('load', whenReady)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    if (phase === 'gone') window.dispatchEvent(new Event('fdc:loaded'))
  }, [phase])

  if (phase === 'gone') return null

  const logo = (
    <div className="loader__logo">
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="" />
      ) : (
        <p className="loader__mark">
          <span>FOGO</span>
          <small>de</small>
          <span>CHÃO</span>
        </p>
      )}
      <span className="loader__rule" />
      <p className="loader__tagline">{tagline}</p>
    </div>
  )

  const vars = { ['--cut-angle' as string]: `${cut.angle}deg`, ['--cut-len' as string]: `${cut.length}px` } as CSSProperties

  return (
    <div className={`loader is-${phase}`} style={vars} role="status" aria-label={name}>
      <div className="loader__half loader__half--top">{logo}</div>
      <div className="loader__half loader__half--bottom" aria-hidden="true">
        {logo}
      </div>

      <div className="loader__track" aria-hidden="true">
        <span className="loader__slash" />
        <span className="loader__flash" />
        <svg className="loader__sword" viewBox="0 0 520 60">
          <defs>
            <linearGradient id="ld-blade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset=".45" stopColor="#d9dde2" />
              <stop offset=".55" stopColor="#8d949c" />
              <stop offset="1" stopColor="#c9ced4" />
            </linearGradient>
            <linearGradient id="ld-guard" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#f3d98a" />
              <stop offset=".5" stopColor="#c9a24a" />
              <stop offset="1" stopColor="#7d5e22" />
            </linearGradient>
            <linearGradient id="ld-trail" x1="0" x2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="1" stopColor="#ffe9c2" stopOpacity=".55" />
            </linearGradient>
          </defs>
          {/* motion trail */}
          <path d="M-200 30 L150 22 L150 38 Z" fill="url(#ld-trail)" className="loader__trail" />
          {/* grip and pommel */}
          <rect x="70" y="24" width="70" height="12" rx="3" fill="#2b1c12" />
          <path d="M78 24v12M90 24v12M102 24v12M114 24v12M126 24v12" stroke="#6b4a2c" strokeWidth="2" />
          <circle cx="64" cy="30" r="9" fill="url(#ld-guard)" />
          {/* guard */}
          <rect x="140" y="8" width="10" height="44" rx="4" fill="url(#ld-guard)" />
          {/* blade */}
          <path d="M150 23 L478 25 L512 30 L478 35 L150 37 Z" fill="url(#ld-blade)" />
          <path d="M150 30 L490 30" stroke="#7b828a" strokeWidth="1" opacity=".7" />
          <path d="M150 23.5 L478 25.4" stroke="#fff" strokeWidth="1" opacity=".9" />
        </svg>
      </div>
    </div>
  )
}
