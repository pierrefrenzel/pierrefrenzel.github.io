import { useId, useState } from 'react'
import { CONTACT, LIMITS } from '../config/contact'
import './notebook.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Un seul message par champ, uniquement quand il est utile : vide → « requis », trop court → compteur, e-mail → format.
export function validate(v) {
  const e = {}
  const need = (key, min, label) => {
    const len = v[key].trim().length
    if (!len) e[key] = `${label} requis.`
    else if (len < min) e[key] = `Encore ${min - len} caractère${min - len > 1 ? 's' : ''} (minimum ${min}).`
  }
  need('name', LIMITS.name, 'Nom')
  need('subject', LIMITS.subject, 'Sujet')
  need('message', LIMITS.message, 'Message')
  if (!e.message && v.message.length > LIMITS.messageMax) e.message = `Message trop long (${LIMITS.messageMax} caractères maximum).`
  if (!v.email.trim()) e.email = 'Adresse e-mail requise.'
  else if (!EMAIL.test(v.email.trim())) e.email = 'Adresse e-mail invalide (exemple : nom@domaine.fr).'
  return e
}

const EMPTY = { name: '', email: '', subject: '', message: '' }

// Formulaire de contact. `sheet` = présentation React plein texte (petits écrans) ; sinon posé sur la page droite
// du carnet (560 × 800 px = 140 × 200 mm). Si CONTACT.endpoint est vide, l'envoi n'est PAS simulé.
export default function NotebookForm({ sheet = false }) {
  const uid = useId()
  const [values, setValues] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState(null) // 'unconfigured' | 'sending' | 'sent' | 'error'
  const errors = validate(values)

  // Une erreur n'apparaît qu'après une tentative d'envoi, ou en quittant un champ où l'on a écrit quelque chose ;
  // elle disparaît dès que le champ devient valide.
  const showErr = (name) => errors[name] && (submitted || (touched[name] && values[name].trim().length > 0))

  const field = (name) => ({
    id: `${uid}-${name}`,
    name,
    value: values[name],
    onChange: (e) => setValues((s) => ({ ...s, [name]: e.target.value })),
    onBlur: () => setTouched((s) => ({ ...s, [name]: true })),
    'aria-invalid': showErr(name) ? 'true' : undefined,
    'aria-describedby': showErr(name) ? `${uid}-${name}-err` : undefined,
  })
  const label = (name, text) => <label htmlFor={`${uid}-${name}`}>{text}</label>
  const err = (name) => showErr(name) && <span className="nb__err" id={`${uid}-${name}-err`}>{errors[name]}</span>

  async function submit(ev) {
    ev.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length) return setStatus(null)
    if (!CONTACT.endpoint) return setStatus('unconfigured')
    setStatus('sending')
    try {
      const r = await fetch(CONTACT.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(values),
      })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      setStatus('sent')
      setValues(EMPTY)
      setTouched({})
      setSubmitted(false)
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className={`nb${sheet ? ' nb--sheet' : ''}`} onSubmit={submit} noValidate>
      <header>
        <p className="nb__eyebrow">PRENONS CONTACT</p>
        <h2 className="nb__title">Échangeons sur votre projet</h2>
      </header>

      <div className="nb__f">
        {label('name', 'Nom')}
        <input type="text" autoComplete="name" {...field('name')} />
        {err('name')}
      </div>
      <div className="nb__f">
        {label('email', 'Adresse e-mail')}
        <input type="email" autoComplete="email" {...field('email')} />
        {err('email')}
      </div>
      <div className="nb__f">
        {label('subject', 'Sujet')}
        <input type="text" {...field('subject')} />
        {err('subject')}
      </div>
      <div className="nb__f nb__grow">
        {label('message', 'Message')}
        <textarea {...field('message')} />
        {err('message')}
      </div>

      <button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Envoi…' : 'Envoyer'}</button>

      {status === 'unconfigured' && (
        <p className="nb__note" role="status">Envoi non configuré : le formulaire est valide, mais ce service reste à connecter (<code>src/config/contact.js</code>). Rien n’a été envoyé.</p>
      )}
      {status === 'sent' && <p className="nb__ok" role="status">Message envoyé. Merci !</p>}
      {status === 'error' && <p className="nb__note" role="alert">L’envoi a échoué. Réessayez dans un instant.</p>}
    </form>
  )
}
