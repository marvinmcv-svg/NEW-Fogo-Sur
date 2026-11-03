'use client'

import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'

import { whatsappLink } from '../../lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppFab'

// Floating concierge: a branded medallion on every page that opens a
// WhatsApp-style chat card. Guests pick what they need (table, event, menu,
// anything else), add a couple of details and land in WhatsApp with the
// message already written for the host.

type Topic = 'reserve' | 'event' | 'menu' | 'other'

type Copy = {
  open: string
  close: string
  online: string
  today: string
  hello: string
  teaser: string
  ring: string
  chip: string
  chipSub: string
  topics: Record<Topic, [string, string]>
  date: string
  time: string
  guests: string
  name: string
  note: string
  notePlaceholder: string
  send: string
  back: string
  call: string
  hours: string
  msg: {
    reserve: (n: string, d: string, t: string) => string
    event: (n: string, d: string) => string
    menu: string
    other: string
    from: (name: string) => string
  }
}

const COPY: Record<string, Copy> = {
  es: {
    open: 'Abrir chat de reservas',
    close: 'Cerrar',
    online: 'en línea · responde en minutos',
    today: 'HOY',
    hello: '¡Bienvenido! 🔥 Soy tu anfitrión de Fogo de Chão. ¿En qué te ayudamos?',
    teaser: '¿Reservamos tu mesa? 🔥',
    ring: 'RESERVAS · CONSULTAS · ',
    chip: 'Reservas y consultas',
    chipSub: 'Respondemos al toque',
    topics: {
      reserve: ['Reservar una mesa', 'Elige día, hora y comensales'],
      event: ['Evento o grupo', 'Cumpleaños, empresa, celebraciones'],
      menu: ['Menú, cortes y precios', 'Rodízio, vinos y bar'],
      other: ['Tengo otra consulta', 'Ubicación, parqueo, lo que necesites'],
    },
    date: 'Fecha',
    time: 'Hora',
    guests: 'Personas',
    name: 'Tu nombre',
    note: 'Mensaje',
    notePlaceholder: 'Escribe tu consulta…',
    send: 'Enviar por WhatsApp',
    back: 'Volver',
    call: 'Llamar',
    hours: 'Horarios',
    msg: {
      reserve: (n, d, t) => `Hola Fogo de Chão, quisiera reservar una mesa para ${n} personas${d ? ` el ${d}` : ''}${t ? ` a las ${t}` : ''}.`,
      event: (n, d) => `Hola Fogo de Chão, quisiera cotizar un evento para ${n} personas${d ? ` el ${d}` : ''}.`,
      menu: 'Hola Fogo de Chão, quisiera información sobre el menú, los cortes y los precios.',
      other: 'Hola Fogo de Chão, tengo una consulta:',
      from: (name) => ` Mi nombre es ${name}.`,
    },
  },
  en: {
    open: 'Open reservations chat',
    close: 'Close',
    online: 'online · replies in minutes',
    today: 'TODAY',
    hello: 'Welcome! 🔥 I am your Fogo de Chão host. How can we help?',
    teaser: 'Shall we save you a table? 🔥',
    ring: 'RESERVATIONS · QUESTIONS · ',
    chip: 'Bookings & questions',
    chipSub: 'We reply in minutes',
    topics: {
      reserve: ['Book a table', 'Pick a day, time and party size'],
      event: ['Event or group', 'Birthdays, company, celebrations'],
      menu: ['Menu, cuts and prices', 'Rodízio, wine and bar'],
      other: ['Something else', 'Location, parking, anything'],
    },
    date: 'Date',
    time: 'Time',
    guests: 'Guests',
    name: 'Your name',
    note: 'Message',
    notePlaceholder: 'Type your question…',
    send: 'Send on WhatsApp',
    back: 'Back',
    call: 'Call',
    hours: 'Hours',
    msg: {
      reserve: (n, d, t) => `Hello Fogo de Chão, I would like to book a table for ${n}${d ? ` on ${d}` : ''}${t ? ` at ${t}` : ''}.`,
      event: (n, d) => `Hello Fogo de Chão, I would like a quote for an event for ${n} guests${d ? ` on ${d}` : ''}.`,
      menu: 'Hello Fogo de Chão, I would like information about the menu, cuts and prices.',
      other: 'Hello Fogo de Chão, I have a question:',
      from: (name) => ` My name is ${name}.`,
    },
  },
  pt: {
    open: 'Abrir chat de reservas',
    close: 'Fechar',
    online: 'online · responde em minutos',
    today: 'HOJE',
    hello: 'Bem-vindo! 🔥 Sou seu anfitrião do Fogo de Chão. Como podemos ajudar?',
    teaser: 'Reservamos sua mesa? 🔥',
    ring: 'RESERVAS · DÚVIDAS · ',
    chip: 'Reservas e dúvidas',
    chipSub: 'Respondemos rapidinho',
    topics: {
      reserve: ['Reservar uma mesa', 'Escolha dia, hora e pessoas'],
      event: ['Evento ou grupo', 'Aniversários, empresas, celebrações'],
      menu: ['Menu, cortes e preços', 'Rodízio, vinhos e bar'],
      other: ['Outra dúvida', 'Localização, estacionamento, o que precisar'],
    },
    date: 'Data',
    time: 'Hora',
    guests: 'Pessoas',
    name: 'Seu nome',
    note: 'Mensagem',
    notePlaceholder: 'Escreva sua dúvida…',
    send: 'Enviar pelo WhatsApp',
    back: 'Voltar',
    call: 'Ligar',
    hours: 'Horários',
    msg: {
      reserve: (n, d, t) => `Olá Fogo de Chão, gostaria de reservar uma mesa para ${n} pessoas${d ? ` no dia ${d}` : ''}${t ? ` às ${t}` : ''}.`,
      event: (n, d) => `Olá Fogo de Chão, gostaria de um orçamento para um evento de ${n} pessoas${d ? ` no dia ${d}` : ''}.`,
      menu: 'Olá Fogo de Chão, gostaria de informações sobre o menu, os cortes e os preços.',
      other: 'Olá Fogo de Chão, tenho uma dúvida:',
      from: (name) => ` Meu nome é ${name}.`,
    },
  },
  fr: {
    open: 'Ouvrir le chat de réservation',
    close: 'Fermer',
    online: 'en ligne · répond en quelques minutes',
    today: "AUJOURD'HUI",
    hello: 'Bienvenue ! 🔥 Je suis votre hôte Fogo de Chão. Comment pouvons-nous vous aider ?',
    teaser: 'On vous réserve une table ? 🔥',
    ring: 'RÉSERVATIONS · QUESTIONS · ',
    chip: 'Réservations & questions',
    chipSub: 'Réponse en quelques minutes',
    topics: {
      reserve: ['Réserver une table', 'Jour, heure et nombre de convives'],
      event: ['Événement ou groupe', 'Anniversaires, entreprises, fêtes'],
      menu: ['Menu, pièces et prix', 'Rodízio, vins et bar'],
      other: ['Autre question', 'Adresse, parking, tout le reste'],
    },
    date: 'Date',
    time: 'Heure',
    guests: 'Personnes',
    name: 'Votre nom',
    note: 'Message',
    notePlaceholder: 'Écrivez votre question…',
    send: 'Envoyer sur WhatsApp',
    back: 'Retour',
    call: 'Appeler',
    hours: 'Horaires',
    msg: {
      reserve: (n, d, t) => `Bonjour Fogo de Chão, je souhaite réserver une table pour ${n} personnes${d ? ` le ${d}` : ''}${t ? ` à ${t}` : ''}.`,
      event: (n, d) => `Bonjour Fogo de Chão, je souhaite un devis pour un événement de ${n} personnes${d ? ` le ${d}` : ''}.`,
      menu: 'Bonjour Fogo de Chão, je souhaite des informations sur le menu, les pièces et les prix.',
      other: "Bonjour Fogo de Chão, j'ai une question :",
      from: (name) => ` Je m'appelle ${name}.`,
    },
  },
  de: {
    open: 'Reservierungs-Chat öffnen',
    close: 'Schließen',
    online: 'online · antwortet in Minuten',
    today: 'HEUTE',
    hello: 'Willkommen! 🔥 Ich bin Ihr Gastgeber bei Fogo de Chão. Wie können wir helfen?',
    teaser: 'Sollen wir Ihnen einen Tisch reservieren? 🔥',
    ring: 'RESERVIERUNG · FRAGEN · ',
    chip: 'Reservierung & Fragen',
    chipSub: 'Antwort in Minuten',
    topics: {
      reserve: ['Tisch reservieren', 'Tag, Uhrzeit und Personen wählen'],
      event: ['Event oder Gruppe', 'Geburtstage, Firmen, Feiern'],
      menu: ['Menü, Cuts und Preise', 'Rodízio, Wein und Bar'],
      other: ['Andere Frage', 'Anfahrt, Parken, alles andere'],
    },
    date: 'Datum',
    time: 'Uhrzeit',
    guests: 'Personen',
    name: 'Ihr Name',
    note: 'Nachricht',
    notePlaceholder: 'Ihre Frage…',
    send: 'Per WhatsApp senden',
    back: 'Zurück',
    call: 'Anrufen',
    hours: 'Öffnungszeiten',
    msg: {
      reserve: (n, d, t) => `Hallo Fogo de Chão, ich möchte einen Tisch für ${n} Personen reservieren${d ? ` am ${d}` : ''}${t ? ` um ${t}` : ''}.`,
      event: (n, d) => `Hallo Fogo de Chão, ich hätte gern ein Angebot für ein Event mit ${n} Personen${d ? ` am ${d}` : ''}.`,
      menu: 'Hallo Fogo de Chão, ich hätte gern Informationen zu Menü, Cuts und Preisen.',
      other: 'Hallo Fogo de Chão, ich habe eine Frage:',
      from: (name) => ` Mein Name ist ${name}.`,
    },
  },
  zh: {
    open: '打开预订聊天',
    close: '关闭',
    online: '在线 · 几分钟内回复',
    today: '今天',
    hello: '欢迎光临！🔥 我是 Fogo de Chão 的接待员，有什么可以帮您？',
    teaser: '为您预留一张桌子？🔥',
    ring: '订位 · 咨询 · 订位 · 咨询 · ',
    chip: '订位与咨询',
    chipSub: '几分钟内回复',
    topics: {
      reserve: ['预订餐桌', '选择日期、时间和人数'],
      event: ['活动或团体', '生日、公司、庆典'],
      menu: ['菜单、肉品与价格', '巴西烤肉、葡萄酒与酒吧'],
      other: ['其他问题', '地址、停车等'],
    },
    date: '日期',
    time: '时间',
    guests: '人数',
    name: '您的姓名',
    note: '留言',
    notePlaceholder: '请输入您的问题…',
    send: '通过 WhatsApp 发送',
    back: '返回',
    call: '致电',
    hours: '营业时间',
    msg: {
      reserve: (n, d, t) => `您好 Fogo de Chão，我想预订 ${n} 人的餐桌${d ? `，日期 ${d}` : ''}${t ? `，时间 ${t}` : ''}。`,
      event: (n, d) => `您好 Fogo de Chão，我想咨询 ${n} 人的活动报价${d ? `，日期 ${d}` : ''}。`,
      menu: '您好 Fogo de Chão，我想了解菜单、肉品和价格。',
      other: '您好 Fogo de Chão，我有一个问题：',
      from: (name) => ` 我的名字是 ${name}。`,
    },
  },
}

const TOPIC_ICONS: Record<Topic, ReactNode> = {
  reserve: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10h16M7 3v4M17 3v4M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  ),
  event: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3c.5 2.5 2.5 3 2.5 5.5a2.5 2.5 0 0 1-5 0C5.5 6 8 5.5 8 3ZM16 3c.5 2.5 2.5 3 2.5 5.5a2.5 2.5 0 0 1-5 0C13.5 6 16 5.5 16 3Z" />
      <path d="M8 11v3M16 11v3M3 21h18v-5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v5Z" />
    </svg>
  ),
  menu: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 3h8l-.6 6.2A3.4 3.4 0 0 1 12 12.3a3.4 3.4 0 0 1-3.4-3.1L8 3ZM12 12.3V20M8.5 21h7" />
      <path d="M8.4 7h7.2" />
    </svg>
  ),
  other: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h16v11H9l-5 4V5Z" />
      <path d="M9 10h.01M12 10h.01M15 10h.01" />
    </svg>
  ),
}

export function FlameMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 40" aria-hidden="true">
      <path
        className="flame-mark__outer"
        d="M16 1c2 7 9 10.5 9 20.5C25 31 20.5 38 16 38S7 31 7 21.5c0-4.6 2-7.4 4-9.5.2 3.6 1.6 5.6 3.4 6.4C13.2 12.4 14.4 6.3 16 1Z"
      />
      <path
        className="flame-mark__inner"
        d="M16 17c1 3.6 4.6 5.6 4.6 10.6 0 4.6-2.4 7.4-4.6 7.4s-4.6-2.8-4.6-7.4c0-2.2 1-3.8 2-4.8.2 1.8.8 2.8 1.8 3.2-.4-3.4.2-6.2.8-9Z"
      />
    </svg>
  )
}

const todayISO = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

const nowHHMM = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function Concierge({
  locale,
  whatsapp,
  phone,
  hours,
}: {
  locale: string
  whatsapp: string | null | undefined
  phone?: string | null
  hours?: { days: string; time: string }[]
}) {
  const t = COPY[locale] ?? COPY.es
  const [open, setOpen] = useState(false)
  const [topic, setTopic] = useState<Topic | null>(null)
  const [teaser, setTeaser] = useState(false)
  const [stamp, setStamp] = useState('')
  const [guests, setGuests] = useState(2)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('20:00')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Teaser bubble once per visit, a while after the page settles.
  useEffect(() => {
    setStamp(nowHHMM())
    let seen = false
    try {
      seen = sessionStorage.getItem('fdc-teaser') === '1'
    } catch {}
    if (seen) return
    const show = window.setTimeout(() => setTeaser(true), 9000)
    const hide = window.setTimeout(() => setTeaser(false), 17000)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    setTeaser(false)
    try {
      sessionStorage.setItem('fdc-teaser', '1')
    } catch {}
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (panelRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    panelRef.current?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const message = useMemo(() => {
    if (!topic) return ''
    const prettyDate = date
      ? new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${date}T12:00:00`))
      : ''
    let text = ''
    if (topic === 'reserve') text = t.msg.reserve(String(guests), prettyDate, time)
    else if (topic === 'event') text = t.msg.event(String(guests), prettyDate)
    else if (topic === 'menu') text = t.msg.menu
    else text = t.msg.other
    if (note.trim()) text += ` ${note.trim()}`
    if (name.trim()) text += t.msg.from(name.trim())
    return text
  }, [topic, guests, date, time, name, note, locale, t])

  const href = whatsappLink(whatsapp, message)
  const telHref = phone ? `tel:${phone.replace(/[^0-9+]/g, '')}` : null

  const ring = t.ring.repeat(Math.max(1, Math.round(34 / t.ring.length)))

  return (
    <div className={`concierge ${open ? 'is-open' : ''}`}>
      <div
        ref={panelRef}
        className="concierge__panel"
        role="dialog"
        aria-modal="false"
        aria-label={t.open}
        aria-hidden={!open}
        inert={!open}
      >
        <header className="concierge__head">
          <span className="concierge__avatar" aria-hidden="true">
            <FlameMark className="flame-mark" />
          </span>
          <span className="concierge__who">
            <strong>Fogo de Chão</strong>
            <span>
              <i className="concierge__dot" aria-hidden="true" />
              {t.online}
            </span>
          </span>
          {telHref ? (
            <a className="concierge__icon-btn" href={telHref} aria-label={t.call}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
              </svg>
            </a>
          ) : null}
          <button
            type="button"
            className="concierge__icon-btn"
            aria-label={t.close}
            onClick={() => {
              setOpen(false)
              buttonRef.current?.focus()
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="concierge__body">
          <span className="concierge__day">{t.today}</span>
          <p className="concierge__bubble concierge__bubble--in">
            {t.hello}
            <time>{stamp}</time>
          </p>

          {!topic ? (
            <ul className="concierge__topics">
              {(Object.keys(t.topics) as Topic[]).map((key, i) => (
                <li key={key} style={{ '--i': i } as CSSProperties}>
                  <button
                    type="button"
                    onClick={() => {
                      setTopic(key)
                      if (!date) setDate(todayISO())
                      setGuests(key === 'event' ? 20 : 2)
                    }}
                  >
                    <span className="concierge__topic-icon">{TOPIC_ICONS[key]}</span>
                    <span className="concierge__topic-text">
                      <strong>{t.topics[key][0]}</strong>
                      <small>{t.topics[key][1]}</small>
                    </span>
                    <span className="concierge__arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="concierge__bubble concierge__bubble--out">
                {t.topics[topic][0]}
                <time>
                  {stamp} <span aria-hidden="true">✓✓</span>
                </time>
              </p>
              <form
                className="concierge__form"
                onSubmit={(e) => {
                  e.preventDefault()
                  window.open(href, '_blank', 'noopener,noreferrer')
                }}
              >
                {topic === 'reserve' || topic === 'event' ? (
                  <>
                    <div className="concierge__guests">
                      <span>{t.guests}</span>
                      <div>
                        <button type="button" aria-label="−" onClick={() => setGuests((g) => Math.max(1, g - 1))}>
                          −
                        </button>
                        <output aria-live="polite">{guests}</output>
                        <button type="button" aria-label="+" onClick={() => setGuests((g) => Math.min(500, g + 1))}>
                          +
                        </button>
                      </div>
                    </div>
                    <div className="concierge__row">
                      <label>
                        <span>{t.date}</span>
                        <input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} />
                      </label>
                      {topic === 'reserve' ? (
                        <label>
                          <span>{t.time}</span>
                          <input type="time" value={time} step={900} onChange={(e) => setTime(e.target.value)} />
                        </label>
                      ) : null}
                    </div>
                  </>
                ) : null}
                <label>
                  <span>{t.name}</span>
                  <input type="text" value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />
                </label>
                {topic === 'other' || topic === 'event' || topic === 'menu' ? (
                  <label>
                    <span>{t.note}</span>
                    <textarea rows={2} value={note} placeholder={t.notePlaceholder} onChange={(e) => setNote(e.target.value)} />
                  </label>
                ) : null}
                <div className="concierge__actions">
                  <button type="button" className="concierge__back" onClick={() => setTopic(null)}>
                    ← {t.back}
                  </button>
                  <button type="submit" className="concierge__send">
                    <WhatsAppIcon size={18} />
                    {t.send}
                  </button>
                </div>
              </form>
            </>
          )}

          {hours && hours.length && !topic ? (
            <div className="concierge__hours">
              <span>{t.hours}</span>
              {hours.map((h) => (
                <p key={h.days}>
                  {h.days} <b>{h.time}</b>
                </p>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <p className={`concierge__teaser ${teaser && !open ? 'is-visible' : ''}`} aria-hidden={!teaser || open}>
        <button type="button" onClick={() => setOpen(true)} tabIndex={teaser && !open ? 0 : -1}>
          {t.teaser}
        </button>
      </p>

      <div className="concierge__dock">
        <button
          type="button"
          className="concierge__chip"
          onClick={() => setOpen(true)}
          tabIndex={-1}
          aria-hidden="true"
        >
          <strong>{t.chip}</strong>
          <small>
            <i className="concierge__dot" />
            {t.chipSub}
          </small>
        </button>
        <button
          ref={buttonRef}
          type="button"
          className="concierge__fab"
          aria-label={open ? t.close : t.open}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg className="concierge__ring" viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <path id="concierge-ring" d="M50 50m-41 0a41 41 0 1 1 82 0a41 41 0 1 1-82 0" />
            </defs>
            <text>
              <textPath href="#concierge-ring" textLength="257">
                {ring}
              </textPath>
            </text>
          </svg>
          <span className="concierge__core">
            <FlameMark className="flame-mark concierge__flame" />
            <svg className="concierge__x" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </span>
          <span className="concierge__badge" aria-hidden="true">
            <WhatsAppIcon size={14} />
          </span>
        </button>
      </div>
    </div>
  )
}
