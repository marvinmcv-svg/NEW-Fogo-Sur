'use client'

import { useMemo, useState } from 'react'

import { localeTags, type Locale } from '../../i18n/locales'
import { fillTemplate, whatsappLink } from '../../lib/whatsapp'
import { WhatsAppIcon } from '../layout/WhatsAppFab'

type Labels = Partial<Record<'name' | 'date' | 'time' | 'guests' | 'occasion' | 'notes' | 'submit' | 'note', string | null>>

const todayISO = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

const COPY: Record<Locale, Record<'card' | 'yourName' | 'pickDate' | 'message' | 'via' | 'thanks' | 'sentLead' | 'reopen' | 'edit', string>> = {
  es: { card: 'Reserva de mesa', yourName: 'Su nombre', pickDate: 'Elija una fecha', message: 'Mensaje que enviaremos', via: 'Se confirma por WhatsApp', thanks: 'Gracias', sentLead: 'Abrimos WhatsApp con su reserva lista. Solo pulse enviar y nuestro equipo le confirmará la mesa en minutos.', reopen: 'Abrir WhatsApp de nuevo', edit: 'Modificar la reserva' },
  en: { card: 'Table reservation', yourName: 'Your name', pickDate: 'Choose a date', message: 'Message we will send', via: 'Confirmed on WhatsApp', thanks: 'Thank you', sentLead: 'WhatsApp is open with your booking ready. Just tap send and our team will confirm your table within minutes.', reopen: 'Open WhatsApp again', edit: 'Change the booking' },
  pt: { card: 'Reserva de mesa', yourName: 'Seu nome', pickDate: 'Escolha uma data', message: 'Mensagem que enviaremos', via: 'Confirmado pelo WhatsApp', thanks: 'Obrigado', sentLead: 'Abrimos o WhatsApp com sua reserva pronta. É só tocar em enviar e nossa equipe confirma a mesa em minutos.', reopen: 'Abrir o WhatsApp de novo', edit: 'Alterar a reserva' },
  fr: { card: 'Réservation de table', yourName: 'Votre nom', pickDate: 'Choisissez une date', message: 'Message envoyé', via: 'Confirmée par WhatsApp', thanks: 'Merci', sentLead: 'WhatsApp est ouvert avec votre réservation prête. Appuyez sur envoyer et notre équipe confirmera votre table en quelques minutes.', reopen: 'Rouvrir WhatsApp', edit: 'Modifier la réservation' },
  de: { card: 'Tischreservierung', yourName: 'Ihr Name', pickDate: 'Datum wählen', message: 'Nachricht, die wir senden', via: 'Bestätigung per WhatsApp', thanks: 'Vielen Dank', sentLead: 'WhatsApp ist mit Ihrer Reservierung geöffnet. Tippen Sie auf Senden und unser Team bestätigt Ihren Tisch in wenigen Minuten.', reopen: 'WhatsApp erneut öffnen', edit: 'Reservierung ändern' },
  zh: { card: '餐桌预订', yourName: '您的姓名', pickDate: '请选择日期', message: '将发送的消息', via: '通过 WhatsApp 确认', thanks: '谢谢', sentLead: 'WhatsApp 已打开，预订信息已填好。只需点击发送，我们的团队会在几分钟内确认您的餐桌。', reopen: '再次打开 WhatsApp', edit: '修改预订' },
}

// Builds the WhatsApp message live (shown as a chat bubble) and opens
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

  const dateParts = useMemo(() => {
    if (!date) return null
    const [y, m, d] = date.split('-').map(Number)
    const at = new Date(Date.UTC(y, m - 1, d))
    const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(localeTags[locale], { ...o, timeZone: 'UTC' }).format(at)
    return { weekday: fmt({ weekday: 'long' }), day: fmt({ day: 'numeric' }), month: fmt({ month: 'long' }) }
  }, [date, locale])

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
    window.scrollTo({ top: Math.max(0, (document.querySelector('.form-wrap') as HTMLElement | null)?.offsetTop ?? 0) - 120, behavior: 'smooth' })
  }

  const card = (
    <article className={`rcard ${sent ? 'rcard--sent' : ''}`} aria-live="polite">
      <header className="rcard__head">
        <span className="rcard__brand">
          FOGO<small> de </small>CHÃO
        </span>
        <span className="rcard__branch">{branch}</span>
      </header>
      <p className="rcard__eyebrow">{t.card}</p>
      <p className={`rcard__name ${name ? '' : 'is-empty'}`}>{name || t.yourName}</p>

      <dl className="rcard__facts">
        <div className="rcard__fact rcard__fact--date">
          <dt>{labels.date}</dt>
          {dateParts ? (
            <dd>
              <strong>{dateParts.day}</strong>
              <span>
                {dateParts.weekday}
                <br />
                {dateParts.month}
              </span>
            </dd>
          ) : (
            <dd className="is-empty">{t.pickDate}</dd>
          )}
        </div>
        <div className="rcard__fact">
          <dt>{labels.time}</dt>
          <dd>
            <strong>{time || '—'}</strong>
          </dd>
        </div>
        <div className="rcard__fact">
          <dt>{labels.guests}</dt>
          <dd>
            <strong key={guests} className="rcard__tick">
              {guests}
            </strong>
          </dd>
        </div>
      </dl>

      {occasion || notes ? (
        <div className="rcard__extra">
          {occasion ? <span className="rcard__pill">{occasion}</span> : null}
          {notes ? <p className="rcard__notes">“{notes}”</p> : null}
        </div>
      ) : null}

      <div className="rcard__perf" aria-hidden="true" />

      <details className="rcard__message">
        <summary>{t.message}</summary>
        <p>{message}</p>
      </details>
      <footer className="rcard__foot">
        <WhatsAppIcon size={16} />
        <span>{t.via}</span>
        <span className="rcard__number">{whatsapp}</span>
      </footer>
    </article>
  )

  if (sent) {
    return (
      <div className="form-wrap reserve-done" style={{ marginTop: 0 }}>
        <div className="reserve-done__copy">
          <span className="reserve-done__seal" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28">
              <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className="reserve-done__title">
            {t.thanks}
            {name ? <em>, {name.split(' ')[0]}</em> : null}
          </h2>
          <p className="reserve-done__lead">{t.sentLead}</p>
          <div className="reserve-done__actions">
            <a className="btn btn--yes" href={whatsappLink(whatsapp, message)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} />
              {t.reopen}
            </a>
            <button type="button" className="reserve-done__edit" onClick={() => setSent(false)}>
              {t.edit}
            </button>
          </div>
        </div>
        <div className="reserve-preview">{card}</div>
      </div>
    )
  }

  return (
    <div className="form-wrap" style={{ marginTop: 0 }}>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span className="field__label">{labels.name}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" />
        </label>
        <div className="form__row form__row--3">
          <label className="field">
            <span className="field__label">{labels.date}</span>
            <input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label className="field">
            <span className="field__label">{labels.time}</span>
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              {times.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <div className="field">
            <span className="field__label" id="guests-label">
              {labels.guests}
            </span>
            <div className="guests" role="group" aria-labelledby="guests-label">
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
          <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field__label" style={{ marginBottom: 8 }}>
              {labels.occasion}
            </legend>
            <div className="chips">
              {occasions.map((o) => (
                <label key={o}>
                  <input type="radio" name="occasion" value={o} checked={occasion === o} onChange={() => setOccasion(o)} />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
        <label className="field">
          <span className="field__label">{labels.notes}</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} />
        </label>
        <div>
          <button className="btn btn--yes" type="submit">
            <WhatsAppIcon size={18} />
            {labels.submit}
          </button>
        </div>
        {labels.note ? <p className="form__note">{labels.note}</p> : null}
      </form>

      <aside className="reserve-preview" aria-label={t.card}>
        {card}
      </aside>
    </div>
  )
}
