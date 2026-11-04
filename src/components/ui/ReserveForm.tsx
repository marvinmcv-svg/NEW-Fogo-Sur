'use client'

import { useMemo, useState } from 'react'

import { localeTags, type Locale } from '../../i18n/locales'
import { fillTemplate, whatsappLink } from '../../lib/whatsapp'
import { WhatsAppIcon } from '../layout/WhatsAppFab'
import { ChatPhone, Icon, Steps, Trust } from './ChatForm'

type Labels = Partial<Record<'name' | 'date' | 'time' | 'guests' | 'occasion' | 'notes' | 'submit' | 'note', string | null>>

const todayISO = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

type Copy = {
  steps: [string, string, string, string]
  namePh: string
  notesPh: string
  online: string
  today: string
  greeting: string
  typing: string
  compose: string
  missing: (n: number) => string
  ready: string
  trust: [string, string, string]
  thanks: string
  sentLead: string
  reply: (name: string) => string
  reopen: string
  edit: string
}

const COPY: Record<Locale, Copy> = {
  es: {
    steps: ['Tus datos', 'Fecha', 'Ocasión', 'Enviar'],
    namePh: 'Ej.: Mariana Rojas',
    notesPh: 'Alergias, silla para bebé, mesa junto a la ventana…',
    online: 'en línea',
    today: 'Hoy',
    greeting: '¡Hola! 👋 Somos Fogo de Chão. Cuéntanos para cuándo quieres tu mesa y te la confirmamos al toque 🔥',
    typing: 'Un anfitrión te responderá en minutos…',
    compose: 'Mensaje',
    missing: (n) => `Completa ${n} ${n === 1 ? 'campo' : 'campos'} para reservar más rápido`,
    ready: 'Todo listo: envía y confirmamos tu mesa',
    trust: ['Respuesta en minutos', 'Sin anticipo', 'Mesa junto al fuego'],
    thanks: 'Gracias',
    sentLead: 'Abrimos WhatsApp con tu reserva escrita. Solo pulsa enviar y nuestro equipo te confirma la mesa en minutos.',
    reply: (n) => `¡Recibido${n ? `, ${n}` : ''}! 🙌 Revisamos disponibilidad y te confirmamos en unos minutos.`,
    reopen: 'Abrir WhatsApp de nuevo',
    edit: 'Modificar la reserva',
  },
  en: {
    steps: ['Your details', 'Date', 'Occasion', 'Send'],
    namePh: 'e.g. Mariana Rojas',
    notesPh: 'Allergies, high chair, a table by the window…',
    online: 'online',
    today: 'Today',
    greeting: 'Hi! 👋 This is Fogo de Chão. Tell us when you would like your table and we will confirm it right away 🔥',
    typing: 'A host will reply within minutes…',
    compose: 'Message',
    missing: (n) => `Fill in ${n} more ${n === 1 ? 'field' : 'fields'} to book faster`,
    ready: 'All set: send it and we will confirm your table',
    trust: ['Reply in minutes', 'No deposit', 'Seats by the fire'],
    thanks: 'Thank you',
    sentLead: 'WhatsApp is open with your booking written out. Just tap send and our team will confirm your table within minutes.',
    reply: (n) => `Got it${n ? `, ${n}` : ''}! 🙌 We are checking availability and will confirm in a few minutes.`,
    reopen: 'Open WhatsApp again',
    edit: 'Change the booking',
  },
  pt: {
    steps: ['Seus dados', 'Data', 'Ocasião', 'Enviar'],
    namePh: 'Ex.: Mariana Rojas',
    notesPh: 'Alergias, cadeirão, mesa perto da janela…',
    online: 'online',
    today: 'Hoje',
    greeting: 'Olá! 👋 Aqui é o Fogo de Chão. Conte para quando quer sua mesa e confirmamos na hora 🔥',
    typing: 'Um anfitrião responderá em minutos…',
    compose: 'Mensagem',
    missing: (n) => `Preencha ${n} ${n === 1 ? 'campo' : 'campos'} para reservar mais rápido`,
    ready: 'Tudo pronto: envie e confirmamos sua mesa',
    trust: ['Resposta em minutos', 'Sem sinal', 'Mesa perto do fogo'],
    thanks: 'Obrigado',
    sentLead: 'Abrimos o WhatsApp com sua reserva escrita. É só tocar em enviar e nossa equipe confirma a mesa em minutos.',
    reply: (n) => `Recebido${n ? `, ${n}` : ''}! 🙌 Estamos vendo a disponibilidade e confirmamos em alguns minutos.`,
    reopen: 'Abrir o WhatsApp de novo',
    edit: 'Alterar a reserva',
  },
  fr: {
    steps: ['Vos infos', 'Date', 'Occasion', 'Envoyer'],
    namePh: 'Ex. : Mariana Rojas',
    notesPh: 'Allergies, chaise haute, table près de la fenêtre…',
    online: 'en ligne',
    today: "Aujourd'hui",
    greeting: 'Bonjour ! 👋 Ici Fogo de Chão. Dites-nous quand vous souhaitez votre table et nous la confirmons tout de suite 🔥',
    typing: 'Un hôte vous répond dans quelques minutes…',
    compose: 'Message',
    missing: (n) => `Encore ${n} ${n === 1 ? 'champ' : 'champs'} pour réserver plus vite`,
    ready: 'Tout est prêt : envoyez et nous confirmons votre table',
    trust: ['Réponse en minutes', 'Sans acompte', 'Table près du feu'],
    thanks: 'Merci',
    sentLead: 'WhatsApp est ouvert avec votre réservation rédigée. Appuyez sur envoyer et notre équipe confirme votre table en quelques minutes.',
    reply: (n) => `Bien reçu${n ? `, ${n}` : ''} ! 🙌 Nous vérifions la disponibilité et confirmons dans quelques minutes.`,
    reopen: 'Rouvrir WhatsApp',
    edit: 'Modifier la réservation',
  },
  de: {
    steps: ['Ihre Daten', 'Datum', 'Anlass', 'Senden'],
    namePh: 'z. B. Mariana Rojas',
    notesPh: 'Allergien, Kinderstuhl, Tisch am Fenster…',
    online: 'online',
    today: 'Heute',
    greeting: 'Hallo! 👋 Hier ist Fogo de Chão. Sagen Sie uns, wann Sie Ihren Tisch möchten, und wir bestätigen sofort 🔥',
    typing: 'Ein Gastgeber antwortet in wenigen Minuten…',
    compose: 'Nachricht',
    missing: (n) => `Noch ${n} ${n === 1 ? 'Feld' : 'Felder'} ausfüllen, um schneller zu reservieren`,
    ready: 'Alles bereit: senden und wir bestätigen Ihren Tisch',
    trust: ['Antwort in Minuten', 'Keine Anzahlung', 'Tisch am Feuer'],
    thanks: 'Vielen Dank',
    sentLead: 'WhatsApp ist mit Ihrer Reservierung geöffnet. Tippen Sie auf Senden und unser Team bestätigt Ihren Tisch in wenigen Minuten.',
    reply: (n) => `Erhalten${n ? `, ${n}` : ''}! 🙌 Wir prüfen die Verfügbarkeit und bestätigen in wenigen Minuten.`,
    reopen: 'WhatsApp erneut öffnen',
    edit: 'Reservierung ändern',
  },
  zh: {
    steps: ['您的信息', '日期', '场合', '发送'],
    namePh: '例如：Mariana Rojas',
    notesPh: '过敏、儿童座椅、靠窗的桌子…',
    online: '在线',
    today: '今天',
    greeting: '您好！👋 这里是 Fogo de Chão。告诉我们您想预订的时间，我们马上为您确认 🔥',
    typing: '接待员将在几分钟内回复…',
    compose: '消息',
    missing: (n) => `再填写 ${n} 项即可更快预订`,
    ready: '一切就绪：发送后我们为您确认餐桌',
    trust: ['几分钟内回复', '无需订金', '炭火旁的座位'],
    thanks: '谢谢',
    sentLead: 'WhatsApp 已打开，预订信息已填好。只需点击发送，我们的团队会在几分钟内确认您的餐桌。',
    reply: (n) => `已收到${n ? `，${n}` : ''}！🙌 我们正在查看空位，几分钟内为您确认。`,
    reopen: '再次打开 WhatsApp',
    edit: '修改预订',
  },
}

// Builds the WhatsApp message live (shown in a phone chat) and opens
// wa.me with it. Only the anonymous shape of the request (date, time, party
// size, occasion) is logged for the admin dashboard; no name or notes.
export function ReserveForm({
  labels,
  occasions,
  times,
  template,
  whatsapp,
  locale,
  branch,
}: {
  labels: Labels
  occasions: string[]
  times: string[]
  template: string
  whatsapp: string
  locale: Locale
  branch: string
}) {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState(times[0] ?? '')
  const [guests, setGuests] = useState(2)
  const [occasion, setOccasion] = useState('')
  const [notes, setNotes] = useState('')
  const [sent, setSent] = useState(false)
  const t = COPY[locale] ?? COPY.es

  const prettyDate = useMemo(() => {
    if (!date) return '…'
    const [y, m, d] = date.split('-').map(Number)
    return new Intl.DateTimeFormat(localeTags[locale], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(y, m - 1, d)),
    )
  }, [date, locale])

  const message = fillTemplate(template, {
    name: name || '…',
    date: prettyDate,
    time: time || '…',
    guests: String(guests),
    occasion: occasion || '—',
    notes: notes || '—',
  })

  const done = [!!name.trim(), !!date, !!(occasion || notes.trim()), sent]
  const missing = [done[0], done[1]].filter((d) => !d).length
  const active = sent ? 3 : !done[0] ? 0 : !done[1] ? 1 : done[2] ? 3 : 2
  const firstName = name.trim().split(' ')[0]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    void fetch('/api/reservation-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, time, guests, occasion: occasion || undefined, locale }),
      keepalive: true,
    }).catch(() => {})
    window.open(whatsappLink(whatsapp, message), '_blank', 'noopener,noreferrer')
    setSent(true)
    const top = (document.querySelector('.xform-wrap') as HTMLElement | null)?.getBoundingClientRect().top ?? 0
    window.scrollTo({ top: Math.max(0, window.scrollY + top - 110), behavior: 'smooth' })
  }

  const phone = (
    <div className="xside">
      <ChatPhone
        name="Fogo de Chão"
        status={`${t.online} · ${branch}`}
        today={t.today}
        greeting={t.greeting}
        message={message}
        reply={sent ? t.reply(firstName) : null}
        typing={t.typing}
        placeholder={t.compose}
        sent={sent}
        progress={{ text: missing ? t.missing(missing) : t.ready, filled: done.filter(Boolean).length, total: 4 }}
      />
      <Trust
        items={[
          { icon: 'bolt', text: t.trust[0] },
          { icon: 'shield', text: t.trust[1] },
          { icon: 'flame', text: t.trust[2] },
        ]}
      />
    </div>
  )

  if (sent) {
    return (
      <div className="xform-wrap">
        <div className="xform xform--done">
          <Steps steps={t.steps} done={done} active={active} />
          <span className="xdone__seal" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30">
              <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className="xdone__title">
            {t.thanks}
            {firstName ? <em>, {firstName}</em> : null}
          </h2>
          <p className="xdone__lead">{t.sentLead}</p>
          <a className="xcta" href={whatsappLink(whatsapp, message)} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={20} />
            {t.reopen}
            <Icon name="send" size={18} />
          </a>
          <button type="button" className="xdone__edit" onClick={() => setSent(false)}>
            {t.edit}
          </button>
        </div>
        {phone}
      </div>
    )
  }

  return (
    <div className="xform-wrap">
      <form className="xform" onSubmit={submit}>
        <Steps steps={t.steps} done={done} active={active} />

        <label className="xfield">
          <span className="xfield__label">{labels.name}</span>
          <span className="xfield__control">
            <Icon name="user" />
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" placeholder={t.namePh} />
          </span>
        </label>

        <div className="xrow xrow--3">
          <label className="xfield">
            <span className="xfield__label">{labels.date}</span>
            <span className="xfield__control">
              <Icon name="calendar" />
              <input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} required />
            </span>
          </label>
          <label className="xfield">
            <span className="xfield__label">{labels.time}</span>
            <span className="xfield__control">
              <Icon name="clock" />
              <select value={time} onChange={(e) => setTime(e.target.value)}>
                {times.map((tm) => (
                  <option key={tm}>{tm}</option>
                ))}
              </select>
            </span>
          </label>
          <div className="xfield">
            <span className="xfield__label" id="guests-label">
              {labels.guests}
            </span>
            <div className="xstepper" role="group" aria-labelledby="guests-label">
              <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={`${labels.guests ?? ''} −1`}>
                −
              </button>
              <output aria-live="polite">{guests}</output>
              <button type="button" onClick={() => setGuests((g) => Math.min(60, g + 1))} aria-label={`${labels.guests ?? ''} +1`}>
                +
              </button>
            </div>
          </div>
        </div>

        {occasions.length ? (
          <fieldset className="xfield">
            <legend className="xfield__label">{labels.occasion}</legend>
            <div className="xchips">
              {occasions.map((o) => (
                <label key={o}>
                  <input
                    type="radio"
                    name="occasion"
                    value={o}
                    checked={occasion === o}
                    onChange={() => setOccasion(o)}
                    onClick={() => occasion === o && setOccasion('')}
                  />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <label className="xfield">
          <span className="xfield__label">{labels.notes}</span>
          <span className="xfield__control xfield__control--area">
            <Icon name="note" />
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} placeholder={t.notesPh} />
          </span>
        </label>

        <button className="xcta" type="submit">
          <WhatsAppIcon size={20} />
          {labels.submit}
          <Icon name="send" size={18} />
        </button>
        {labels.note ? <p className="xform__note">{labels.note}</p> : null}
      </form>
      {phone}
    </div>
  )
}
