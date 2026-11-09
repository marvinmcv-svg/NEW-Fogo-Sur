'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { FlameMark } from '../layout/Concierge'

// Shared pieces for the chat-style forms (Reservar, Eventos): a step bar
// that lights up as the guest fills the form, input icons, and a phone that
// shows the conversation being written live.

export function Steps({ steps, done, active }: { steps: string[]; done: boolean[]; active: number }) {
  return (
    <ol className="xsteps" aria-hidden="true">
      {steps.map((s, i) => (
        <li key={s} className={`${done[i] ? 'is-done' : ''} ${i === active ? 'is-active' : ''}`}>
          <span className="xsteps__bar" />
          <span className="xsteps__label">
            {String(i + 1).padStart(2, '0')}
            <span className="xsteps__name"> · {s}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

const PATHS: Record<string, ReactNode> = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  note: <path d="M4 4h16v12l-4 4H4Zm12 16v-4h4M8 9h8M8 13h5" />,
  send: <path d="m22 2-7 20-4-9-9-4Zm0 0L11 13" />,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
  flame: <path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-2 4-2 5-1-1-3-3-3-6-3 3-5 7-5 11 0 4 3 7 7 7Z" />,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9Z" />,
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z M9 12l2 2 4-4" />,
}

export function Icon({ name, size = 18 }: { name: keyof typeof PATHS | string; size?: number }) {
  return (
    <svg className="xicon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  )
}

const clock = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function ChatPhone({
  name,
  status,
  today,
  greeting,
  message,
  reply,
  typing,
  placeholder,
  progress,
  sent,
}: {
  name: string
  status: string
  today: string
  greeting: string
  message: string
  reply?: string | null
  typing: string
  placeholder: string
  progress: { text: string; filled: number; total: number }
  sent?: boolean
}) {
  // Clock is read on the client only so server and client markup agree.
  const [time, setTime] = useState('')
  const chat = useRef<HTMLDivElement>(null)
  // Keep the newest line (typing indicator or reply) in view.
  useEffect(() => {
    const el = chat.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [message, reply])
  useEffect(() => {
    setTime(clock())
    const t = window.setInterval(() => setTime(clock()), 30000)
    return () => window.clearInterval(t)
  }, [])

  return (
    <div className="xphone" aria-label={name}>
      <div className="xphone__frame">
        <div className="xphone__notch" aria-hidden="true" />
        <header className="xphone__head">
          <span className="xphone__back" aria-hidden="true">
            ‹
          </span>
          <span className="xphone__avatar" aria-hidden="true">
            <FlameMark className="flame-mark" />
          </span>
          <span className="xphone__who">
            <strong>{name}</strong>
            <small>
              <i /> {status}
            </small>
          </span>
          <span className="xphone__dots" aria-hidden="true">
            ⋮
          </span>
        </header>

        <div className="xphone__chat" ref={chat} aria-live="polite">
          <span className="xphone__day">{today}</span>
          <p className="xbubble xbubble--in">
            {greeting}
            <time>{time}</time>
          </p>
          <p className={`xbubble xbubble--out ${sent ? 'is-sent' : ''}`}>
            {message}
            <time>
              {time} <span className={`xbubble__ticks ${sent ? 'is-read' : ''}`}>✓✓</span>
            </time>
          </p>
          {reply ? (
            <p className="xbubble xbubble--in xbubble--reply">
              {reply}
              <time>{time}</time>
            </p>
          ) : (
            <p className="xphone__typing">
              <span className="xphone__typing-dots">
                <i />
                <i />
                <i />
              </span>
              {typing}
            </p>
          )}
        </div>

        <div className="xphone__compose" aria-hidden="true">
          <span>{placeholder}</span>
          <b>
            <Icon name="send" size={18} />
          </b>
        </div>
      </div>

      <div className="xphone__progress">
        <span>{progress.text}</span>
        <span className="xphone__pips" aria-hidden="true">
          {Array.from({ length: progress.total }).map((_, i) => (
            <i key={i} className={i < progress.filled ? 'is-on' : ''} />
          ))}
        </span>
      </div>
    </div>
  )
}

export function Trust({ items }: { items: { icon: string; text: string }[] }) {
  return (
    <ul className="xtrust">
      {items.map((it) => (
        <li key={it.text}>
          <Icon name={it.icon} size={22} />
          <span>{it.text}</span>
        </li>
      ))}
    </ul>
  )
}
