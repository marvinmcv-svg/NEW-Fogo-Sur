'use client'

import { useMemo, useState } from 'react'

import { localeTags, type Locale } from '../../i18n/locales'
import { ChatPhone, Icon, Steps, Trust } from './ChatForm'

type Labels = Partial<Record<'name' | 'phone' | 'email' | 'date' | 'guests' | 'eventType' | 'message' | 'submit' | 'error', string | null>>

type Copy = {
  steps: [string, string, string, string]
  team: string
  status: string
  today: string
  greeting: string
  opener: string
  typing: string
  compose: string
  namePh: string
  phonePh: string
  emailPh: string
  messagePh: string
  missing: (n: number) => string
  ready: string
  trust: [string, string, string]
  thanks: string
  again: string
  sending: string
}

const COPY: Record<Locale, Copy> = {
  es: {
    steps: ['Evento', 'Detalles', 'Tus datos', 'Enviar'],
    team: 'Eventos · Fogo de Chão',
    status: 'equipo de eventos',
    today: 'Hoy',
    greeting: '¡Hola! 👋 Somos el equipo de eventos. Cuéntanos qué celebras y armamos la propuesta para tu grupo 🥂',
    opener: 'Hola, quiero cotizar un evento.',
    typing: 'Te llamamos o escribimos en menos de 24 h…',
    compose: 'Mensaje',
    namePh: 'Ej.: Carla Méndez — Banco Sol',
    phonePh: '+591 7…',
    emailPh: 'nombre@empresa.com',
    messagePh: 'Horario, menú, bebidas, decoración, presupuesto…',
    missing: (n) => `Completa ${n} ${n === 1 ? 'campo' : 'campos'} para recibir tu propuesta`,
    ready: 'Todo listo: envía y preparamos tu propuesta',
    trust: ['Propuesta en 24 h', 'Menú a medida', 'Salón privado'],
    thanks: 'Solicitud enviada',
    again: 'Enviar otra consulta',
    sending: 'Enviando…',
  },
  en: {
    steps: ['Event', 'Details', 'Your details', 'Send'],
    team: 'Events · Fogo de Chão',
    status: 'events team',
    today: 'Today',
    greeting: 'Hi! 👋 This is the events team. Tell us what you are celebrating and we will put together a proposal for your group 🥂',
    opener: 'Hello, I would like a quote for an event.',
    typing: 'We will call or write within 24 h…',
    compose: 'Message',
    namePh: 'e.g. Carla Méndez — Banco Sol',
    phonePh: '+591 7…',
    emailPh: 'name@company.com',
    messagePh: 'Timing, menu, drinks, decoration, budget…',
    missing: (n) => `Fill in ${n} more ${n === 1 ? 'field' : 'fields'} to get your proposal`,
    ready: 'All set: send it and we will prepare your proposal',
    trust: ['Proposal in 24 h', 'Tailored menu', 'Private room'],
    thanks: 'Request sent',
    again: 'Send another request',
    sending: 'Sending…',
  },
  pt: {
    steps: ['Evento', 'Detalhes', 'Seus dados', 'Enviar'],
    team: 'Eventos · Fogo de Chão',
    status: 'equipe de eventos',
    today: 'Hoje',
    greeting: 'Olá! 👋 Aqui é a equipe de eventos. Conte o que você vai celebrar e montamos a proposta para o seu grupo 🥂',
    opener: 'Olá, quero um orçamento para um evento.',
    typing: 'Ligamos ou escrevemos em menos de 24 h…',
    compose: 'Mensagem',
    namePh: 'Ex.: Carla Méndez — Banco Sol',
    phonePh: '+591 7…',
    emailPh: 'nome@empresa.com',
    messagePh: 'Horário, menu, bebidas, decoração, orçamento…',
    missing: (n) => `Preencha ${n} ${n === 1 ? 'campo' : 'campos'} para receber sua proposta`,
    ready: 'Tudo pronto: envie e preparamos sua proposta',
    trust: ['Proposta em 24 h', 'Menu sob medida', 'Salão privativo'],
    thanks: 'Pedido enviado',
    again: 'Enviar outro pedido',
    sending: 'Enviando…',
  },
  fr: {
    steps: ['Événement', 'Détails', 'Vos infos', 'Envoyer'],
    team: 'Événements · Fogo de Chão',
    status: 'équipe événements',
    today: "Aujourd'hui",
    greeting: 'Bonjour ! 👋 Ici l’équipe événements. Dites-nous ce que vous célébrez et nous préparons une proposition pour votre groupe 🥂',
    opener: 'Bonjour, je souhaite un devis pour un événement.',
    typing: 'Nous vous appelons ou écrivons sous 24 h…',
    compose: 'Message',
    namePh: 'Ex. : Carla Méndez — Banco Sol',
    phonePh: '+591 7…',
    emailPh: 'nom@entreprise.com',
    messagePh: 'Horaires, menu, boissons, décoration, budget…',
    missing: (n) => `Encore ${n} ${n === 1 ? 'champ' : 'champs'} pour recevoir votre proposition`,
    ready: 'Tout est prêt : envoyez et nous préparons votre proposition',
    trust: ['Proposition sous 24 h', 'Menu sur mesure', 'Salon privé'],
    thanks: 'Demande envoyée',
    again: 'Envoyer une autre demande',
    sending: 'Envoi…',
  },
  de: {
    steps: ['Anlass', 'Details', 'Ihre Daten', 'Senden'],
    team: 'Events · Fogo de Chão',
    status: 'Event-Team',
    today: 'Heute',
    greeting: 'Hallo! 👋 Hier ist das Event-Team. Erzählen Sie uns, was Sie feiern, und wir erstellen ein Angebot für Ihre Gruppe 🥂',
    opener: 'Hallo, ich möchte ein Angebot für eine Veranstaltung.',
    typing: 'Wir rufen an oder schreiben innerhalb von 24 h…',
    compose: 'Nachricht',
    namePh: 'z. B. Carla Méndez — Banco Sol',
    phonePh: '+591 7…',
    emailPh: 'name@firma.com',
    messagePh: 'Uhrzeit, Menü, Getränke, Dekoration, Budget…',
    missing: (n) => `Noch ${n} ${n === 1 ? 'Feld' : 'Felder'} für Ihr Angebot`,
    ready: 'Alles bereit: senden und wir erstellen Ihr Angebot',
    trust: ['Angebot in 24 h', 'Menü nach Maß', 'Privater Saal'],
    thanks: 'Anfrage gesendet',
    again: 'Weitere Anfrage senden',
    sending: 'Wird gesendet…',
  },
  zh: {
    steps: ['活动', '详情', '您的信息', '发送'],
    team: '活动 · Fogo de Chão',
    status: '活动团队',
    today: '今天',
    greeting: '您好！👋 这里是活动团队。告诉我们您要庆祝什么，我们为您的团体准备方案 🥂',
    opener: '您好，我想咨询活动报价。',
    typing: '我们将在 24 小时内致电或回复…',
    compose: '消息',
    namePh: '例如：Carla Méndez — Banco Sol',
    phonePh: '+591 7…',
    emailPh: 'name@company.com',
    messagePh: '时间、菜单、饮品、布置、预算…',
    missing: (n) => `再填写 ${n} 项即可获得方案`,
    ready: '一切就绪：发送后我们为您准备方案',
    trust: ['24 小时内出方案', '定制菜单', '私人包间'],
    thanks: '已发送',
    again: '再发一条咨询',
    sending: '发送中…',
  },
}

const todayISO = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

// Event enquiry: saved to the CMS (Consultas) through /api/inquiries. The
// phone beside the form shows the request as it is written.
export function InquiryForm({ labels, success, locale, types }: { labels: Labels; success: string; locale: string; types: string[] }) {
  const t = COPY[locale as Locale] ?? COPY.es
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle')
  const [eventType, setEventType] = useState('')
  const [date, setDate] = useState('')
  const [guests, setGuests] = useState(20)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const prettyDate = useMemo(() => {
    if (!date) return '…'
    const [y, m, d] = date.split('-').map(Number)
    const tag = localeTags[locale as Locale] ?? 'es-BO'
    return new Intl.DateTimeFormat(tag, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)))
  }, [date, locale])

  const preview = [
    t.opener,
    '',
    `${labels.name ?? 'Nombre'}: ${name || '…'}`,
    `${labels.eventType ?? 'Evento'}: ${eventType || '…'}`,
    `${labels.date ?? 'Fecha'}: ${prettyDate}`,
    `${labels.guests ?? 'Invitados'}: ${guests}`,
    `${labels.phone ?? 'Teléfono'}: ${phone || '…'}`,
    ...(message.trim() ? ['', message.trim()] : []),
  ].join('\n')

  const done = [!!eventType, !!date, !!(name.trim() && phone.trim()), state === 'ok']
  const missing = [!!name.trim(), !!phone.trim()].filter((d) => !d).length
  const active = state === 'ok' ? 3 : !done[0] ? 0 : !done[1] ? 1 : !done[2] ? 2 : 3

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    if (form.get('company')) return // honeypot: bots fill every field
    setState('sending')
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: email || undefined,
          date: date || undefined,
          guests,
          eventType: eventType || undefined,
          message: message || undefined,
          locale,
        }),
      })
      setState(res.ok ? 'ok' : 'error')
    } catch {
      setState('error')
    }
  }

  const reset = () => {
    setState('idle')
    setEventType('')
    setDate('')
    setGuests(20)
    setMessage('')
  }

  const side = (
    <div className="xside">
      <ChatPhone
        name={t.team}
        status={t.status}
        today={t.today}
        greeting={t.greeting}
        message={preview}
        reply={state === 'ok' ? success : null}
        typing={t.typing}
        placeholder={t.compose}
        sent={state === 'ok'}
        progress={{ text: missing ? t.missing(missing) : t.ready, filled: done.filter(Boolean).length, total: 4 }}
      />
      <Trust
        items={[
          { icon: 'clock', text: t.trust[0] },
          { icon: 'flame', text: t.trust[1] },
          { icon: 'star', text: t.trust[2] },
        ]}
      />
    </div>
  )

  if (state === 'ok') {
    return (
      <div className="xform-wrap">
        <div className="xform xform--done" role="status">
          <Steps steps={t.steps} done={done} active={active} />
          <span className="xdone__seal" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="30" height="30">
              <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className="xdone__title">
            {t.thanks}
            {name.trim() ? <em>, {name.trim().split(' ')[0]}</em> : null}
          </h2>
          <p className="xdone__lead">{success}</p>
          <button type="button" className="xdone__edit" onClick={reset}>
            {t.again}
          </button>
        </div>
        {side}
      </div>
    )
  }

  return (
    <div className="xform-wrap">
      <form className="xform" onSubmit={submit}>
        <Steps steps={t.steps} done={done} active={active} />

        {types.length ? (
          <fieldset className="xfield">
            <legend className="xfield__label">{labels.eventType}</legend>
            <div className="xchips">
              {types.map((o) => (
                <label key={o}>
                  <input
                    type="radio"
                    name="eventType"
                    value={o}
                    checked={eventType === o}
                    onChange={() => setEventType(o)}
                    onClick={() => eventType === o && setEventType('')}
                  />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <div className="xrow">
          <label className="xfield">
            <span className="xfield__label">{labels.date}</span>
            <span className="xfield__control">
              <Icon name="calendar" />
              <input name="date" type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
            </span>
          </label>
          <div className="xfield">
            <span className="xfield__label" id="ev-guests">
              {labels.guests}
            </span>
            <div className="xstepper" role="group" aria-labelledby="ev-guests">
              <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 5))} aria-label={`${labels.guests ?? ''} −5`}>
                −
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
                aria-labelledby="ev-guests"
              />
              <button type="button" onClick={() => setGuests((g) => Math.min(500, g + 5))} aria-label={`${labels.guests ?? ''} +5`}>
                +
              </button>
            </div>
          </div>
        </div>

        <div className="xrow">
          <label className="xfield">
            <span className="xfield__label">{labels.name}</span>
            <span className="xfield__control">
              <Icon name="user" />
              <input name="name" required maxLength={120} autoComplete="name" placeholder={t.namePh} value={name} onChange={(e) => setName(e.target.value)} />
            </span>
          </label>
          <label className="xfield">
            <span className="xfield__label">{labels.phone}</span>
            <span className="xfield__control">
              <Icon name="phone" />
              <input name="phone" required maxLength={40} type="tel" autoComplete="tel" placeholder={t.phonePh} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </span>
          </label>
        </div>

        <label className="xfield">
          <span className="xfield__label">{labels.email}</span>
          <span className="xfield__control">
            <Icon name="mail" />
            <input name="email" type="email" autoComplete="email" placeholder={t.emailPh} value={email} onChange={(e) => setEmail(e.target.value)} />
          </span>
        </label>

        <label className="xfield">
          <span className="xfield__label">{labels.message}</span>
          <span className="xfield__control xfield__control--area">
            <Icon name="note" />
            <textarea name="message" maxLength={2000} placeholder={t.messagePh} value={message} onChange={(e) => setMessage(e.target.value)} />
          </span>
        </label>

        <label className="sr-only" aria-hidden="true">
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>

        {state === 'error' ? (
          <p className="form__status form__status--error" role="alert">
            {labels.error}
          </p>
        ) : null}

        <button className="xcta" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? t.sending : labels.submit}
          <Icon name="send" size={18} />
        </button>
      </form>
      {side}
    </div>
  )
}
