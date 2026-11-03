'use client'

import { useEffect, useRef, useState } from 'react'

// Opening curtain: a skewer of picanha turning over live coals while a glass
// of wine fills up as the page loads. When everything is in, a blade of fire
// slices across the screen and the two halves part to reveal the site.
//
// The markup is server-rendered (this component renders on the server too),
// so it covers the page from the very first paint. A CSS failsafe removes it
// even if JavaScript never runs.

const LINES: Record<string, string[]> = {
  es: ['Encendiendo las brasas', 'Salando la picanha', 'Abriendo el Malbec', 'Girando el espeto'],
  en: ['Lighting the coals', 'Salting the picanha', 'Opening the Malbec', 'Turning the skewer'],
  pt: ['Acendendo o braseiro', 'Salgando a picanha', 'Abrindo o Malbec', 'Girando o espeto'],
  fr: ['On allume les braises', 'On sale la picanha', 'On ouvre le Malbec', 'On tourne la broche'],
  de: ['Die Glut wird entfacht', 'Die Picanha wird gesalzen', 'Der Malbec wird geöffnet', 'Der Spieß dreht sich'],
  zh: ['正在点燃炭火', '正在给牛臀肉撒盐', '正在开启马尔贝克', '正在转动烤叉'],
}

const MIN_MS = 2400
const MIN_MS_REPEAT = 1100
const MAX_MS = 8000

export function Loader({ locale, tagline }: { locale: string; tagline: string }) {
  const lines = LINES[locale] ?? LINES.es
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<'loading' | 'cut' | 'gone'>('loading')
  const [line, setLine] = useState(0)
  const done = useRef(false)

  useEffect(() => {
    let repeat = false
    try {
      repeat = sessionStorage.getItem('fdc-loaded') === '1'
      sessionStorage.setItem('fdc-loaded', '1')
    } catch {}
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const min = reduced ? 500 : repeat ? MIN_MS_REPEAT : MIN_MS
    const start = performance.now()
    let loaded = document.readyState === 'complete'
    const onLoad = () => (loaded = true)
    window.addEventListener('load', onLoad)

    let raf = 0
    let shown = 0
    const tick = () => {
      const elapsed = performance.now() - start
      // Creep toward 90% on time alone, then run to 100 once the page is in.
      const timeTarget = 90 * (1 - Math.exp(-elapsed / (min * 0.55)))
      const target = (loaded && elapsed >= min) || elapsed > MAX_MS ? 100 : timeTarget
      shown += (target - shown) * (target === 100 ? 0.16 : 0.08)
      if (target === 100 && shown > 99.4) shown = 100
      setProgress(shown)
      if (shown >= 100 && !done.current) {
        done.current = true
        setPhase('cut')
        window.setTimeout(() => setPhase('gone'), reduced ? 300 : 1300)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const words = window.setInterval(() => setLine((l) => (l + 1) % lines.length), 900)
    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(words)
      window.removeEventListener('load', onLoad)
    }
  }, [lines.length])

  useEffect(() => {
    if (phase === 'gone') window.dispatchEvent(new Event('fdc:loaded'))
  }, [phase])

  if (phase === 'gone') return null

  const pct = Math.round(progress)
  // Wine level inside the bowl of the glass (y from 34 down to 14).
  const wineY = 34 - (progress / 100) * 20

  return (
    <div className={`loader ${phase === 'cut' ? 'is-cut' : ''}`} role="status" aria-live="polite" aria-label={`${pct}%`}>
      <div className="loader__half loader__half--top" />
      <div className="loader__half loader__half--bottom" />
      <div className="loader__blade" aria-hidden="true" />

      <div className="loader__stage">
        <div className="loader__fire" aria-hidden="true">
          <svg className="loader__skewer" viewBox="0 0 240 300">
            <defs>
              <linearGradient id="ld-steel" x1="0" x2="1">
                <stop offset="0" stopColor="#6f6f6f" />
                <stop offset=".5" stopColor="#e9e9e9" />
                <stop offset="1" stopColor="#6a6a6a" />
              </linearGradient>
              <linearGradient id="ld-meat" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#5a2516" />
                <stop offset=".45" stopColor="#8e3a22" />
                <stop offset="1" stopColor="#3b170d" />
              </linearGradient>
              <linearGradient id="ld-fat" x1="0" x2="1">
                <stop offset="0" stopColor="#f2dcb4" />
                <stop offset="1" stopColor="#c99a62" />
              </linearGradient>
              <radialGradient id="ld-glow" cx=".5" cy=".5" r=".5">
                <stop offset="0" stopColor="#ff9a3c" stopOpacity=".75" />
                <stop offset=".5" stopColor="#e2571e" stopOpacity=".25" />
                <stop offset="1" stopColor="#e2571e" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ld-flame" x1="0" x2="0" y1="1" y2="0">
                <stop offset="0" stopColor="#ffd27a" />
                <stop offset=".4" stopColor="#ff8a2a" />
                <stop offset="1" stopColor="#c8331a" stopOpacity="0" />
              </linearGradient>
            </defs>

            <ellipse className="loader__glow" cx="120" cy="250" rx="120" ry="70" fill="url(#ld-glow)" />

            {/* the espeto: handle, guard and blade */}
            <g className="loader__espeto">
              <rect x="112" y="6" width="16" height="34" rx="4" fill="#3a2a1d" />
              <rect x="114" y="10" width="2" height="26" fill="#5b4430" />
              <rect x="98" y="40" width="44" height="7" rx="3" fill="url(#ld-steel)" />
              <path d="M117 47h6l-1.2 178L120 236l-1.8-11Z" fill="url(#ld-steel)" />

              {[0, 1, 2, 3].map((i) => (
                <g key={i} className="loader__cut" style={{ ['--i' as string]: i }}>
                  <g transform={`translate(0 ${66 + i * 40})`}>
                    <path
                      d="M78 6c10-8 74-8 84 0 6 5 6 22 0 27-10 7-74 7-84 0-6-5-6-22 0-27Z"
                      fill="url(#ld-meat)"
                    />
                    {/* fat cap */}
                    <path d="M78 6c10-8 74-8 84 0l-2 5c-14-6-66-6-80 0Z" fill="url(#ld-fat)" />
                    {/* grill marks */}
                    <path d="M95 14l12 14M113 13l12 15M131 13l12 15" stroke="#1d0b05" strokeWidth="3" strokeLinecap="round" opacity=".65" />
                    <rect className="loader__sizzle" x="78" y="2" width="84" height="34" rx="12" />
                  </g>
                </g>
              ))}
            </g>

            {/* flames */}
            <g className="loader__flames">
              <path className="loader__flame loader__flame--1" d="M90 290c-14-20-6-38 4-52 2 14 10 16 12 8 4 16 10 28-2 44Z" fill="url(#ld-flame)" />
              <path className="loader__flame loader__flame--2" d="M118 292c-18-26-8-52 6-72 2 20 14 24 16 12 6 22 12 40-4 60Z" fill="url(#ld-flame)" />
              <path className="loader__flame loader__flame--3" d="M148 290c-12-18-4-36 6-48 2 12 8 14 10 6 4 14 8 26-4 42Z" fill="url(#ld-flame)" />
              <path className="loader__flame loader__flame--4" d="M70 294c-8-12-2-24 4-32 2 8 6 10 8 4 2 10 4 18-4 28Z" fill="url(#ld-flame)" />
              <path className="loader__flame loader__flame--5" d="M170 294c-8-12-2-24 4-32 2 8 6 10 8 4 2 10 4 18-4 28Z" fill="url(#ld-flame)" />
            </g>
            {/* coal bed */}
            <path d="M40 298c20-10 140-10 160 0Z" fill="#1a0d07" />
            <g className="loader__coals">
              <ellipse cx="78" cy="296" rx="14" ry="4" fill="#ff6a1f" />
              <ellipse cx="120" cy="295" rx="18" ry="5" fill="#ff8a2a" />
              <ellipse cx="162" cy="296" rx="14" ry="4" fill="#ff6a1f" />
            </g>
          </svg>
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="loader__ember"
              style={{
                ['--x' as string]: `${22 + ((i * 37) % 56)}%`,
                ['--dx' as string]: `${(((i * 13) % 9) - 4) * 6}px`,
                ['--d' as string]: `${1.8 + ((i * 7) % 10) * 0.12}s`,
                ['--delay' as string]: `${i * -0.27}s`,
              }}
            />
          ))}
        </div>

        <p className="loader__brand">
          <span className="loader__word">
            {'FOGO'.split('').map((c, i) => (
              <span key={i} style={{ ['--l' as string]: i }}>
                {c}
              </span>
            ))}
          </span>
          <small>de</small>
          <span className="loader__word">
            {'CHÃO'.split('').map((c, i) => (
              <span key={i} style={{ ['--l' as string]: i + 5 }}>
                {c}
              </span>
            ))}
          </span>
        </p>
        <p className="loader__tagline">{tagline}</p>

        <div className="loader__meter">
          <svg className="loader__glass" viewBox="0 0 32 56" aria-hidden="true">
            <defs>
              <clipPath id="ld-bowl">
                <path d="M7 4h18l-1 14a8 8 0 0 1-16 0Z" transform="translate(0 4)" />
              </clipPath>
              <linearGradient id="ld-wine" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#9b1b30" />
                <stop offset="1" stopColor="#4a0a16" />
              </linearGradient>
            </defs>
            <g clipPath="url(#ld-bowl)">
              <rect className="loader__wine" x="0" y={wineY} width="32" height="40" fill="url(#ld-wine)" />
              <path className="loader__wave" d={`M0 ${wineY}q4 -2 8 0t8 0t8 0t8 0v3H0Z`} fill="#b52540" />
            </g>
            <path
              d="M7 8h18l-1 14a8 8 0 0 1-16 0ZM16 30v18M10 52h12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="loader__track">
            <span className="loader__bar" style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
          <span className="loader__pct">{String(pct).padStart(2, '0')}</span>
        </div>
        <p className="loader__line" key={line}>
          {lines[line]}…
        </p>
      </div>
    </div>
  )
}
