import { useEffect, useRef, useState } from 'react'
import { gsap } from '../utils/gsap'
import { BezierEditor, CodeWindow, Keyframes, Timeline, Wireframe } from './widgets'
import { CONTACT_INFO, GITHUB, INTERESTS, INTERNSHIP, JOURNEY, LANGS } from './data'
import { CATEGORIES, CATEGORY_LABEL, PROJECTS } from '../data/projects'

const BASE = import.meta.env.BASE_URL
const CV_PDF = `${BASE}cv/CV_FRENZEL_PIERRE.pdf`
const byId = (id) => PROJECTS.find((p) => p.id === id)
const year = (p) => (p.period.match(/20\d\d/g) || []).slice(-1)[0] || ''

// Texte découpé en lettres pour les animations typographiques (le texte lisible reste porté par aria-label).
export const Chars = ({ text, className = '' }) => (
  <span className={`chars ${className}`} aria-label={text}>
    {text.split(' ').map((w, i) => <span key={i} className="chars__w" aria-hidden="true">{[...w].map((c, j) => <span key={j} className="chars__c">{c}</span>)}</span>)}
  </span>
)

// Animations d'apparition variées, désactivées si l'utilisateur préfère moins de mouvement.
function useAnimations(ref) {
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const root = ref.current
      const trig = (el, extra = {}) => ({ trigger: el, start: 'top 82%', toggleActions: 'play none none none', ...extra })
      root.querySelectorAll('[data-a="chars"]').forEach((el) => gsap.from(el.querySelectorAll('.chars__c'), { yPercent: 120, rotate: 8, duration: 0.8, stagger: 0.025, ease: 'power4.out', scrollTrigger: trig(el) }))
      root.querySelectorAll('[data-a="wipe"]').forEach((el) => gsap.from(el, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: trig(el) }))
      root.querySelectorAll('[data-a="slide"]').forEach((el) => gsap.from(el, { xPercent: 14, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: trig(el) }))
      root.querySelectorAll('[data-a="rise"]').forEach((el) => gsap.from(el, { y: 36, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: trig(el, { start: 'top 88%' }) }))
      root.querySelectorAll('[data-a="zoom"]').forEach((el) => { const im = el.querySelector('img'); gsap.fromTo(im, { scale: 1.25, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }) })
      root.querySelectorAll('[data-a="grow"]').forEach((el) => gsap.fromTo(el, { scale: 0.7, borderRadius: 80 }, { scale: 1, borderRadius: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 25%', scrub: true } }))
    })
    return () => mm.revert()
  }, [])
}

/* ---------- Sélection de projets (composition éditoriale) ---------- */
const SHORT = { 'stage-buissonnets': 'Les Buissonnets', 'marathon-gumover': 'GumOver', 'broll-perroquet': 'Le Perroquet', phaserverse: 'PhaserVerse', 'figma-kore': 'Kore' }
const meta = (p) => `${p.cats.map((c) => CATEGORY_LABEL[c]).join(' · ')}${year(p) ? ` · ${year(p)}` : ''}`

function Shot({ p, className = '', anim, onOpen, eager }) {
  return (
    <button className={`shot ${className}`} data-a={anim} onClick={() => onOpen(p.id)} aria-label={`Ouvrir le projet : ${p.title}`}>
      <img src={p.thumb} alt="" width="800" height="450" loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </button>
  )
}

export function Selection({ onOpen, go }) {
  const ref = useRef(null)
  useAnimations(ref)
  const [a, b, c, d, e] = ['stage-buissonnets', 'marathon-gumover', 'broll-perroquet', 'phaserverse', 'figma-kore'].map(byId)
  const Txt = ({ p, n, cls = '' }) => (
    <div className={`sel__txt ${cls}`}>
      <span className="sel__n" aria-hidden="true">{n}</span>
      <h3 data-a="chars"><Chars text={SHORT[p.id]} /></h3>
      <p className="sel__sub">{p.title.includes('—') && p.title.split('—')[0].trim() !== SHORT[p.id] ? p.title.split('—')[0].trim() : ''}</p>
      <p data-a="rise">{p.tagline}</p>
      <small>{meta(p)}</small>
    </div>
  )
  return (
    <section id="selection" className="selection" ref={ref} aria-labelledby="sel-h">
      <div className="wrap-x">
        <h2 id="sel-h" className="sel__h" data-a="chars"><Chars text="Quelques réalisations" /></h2>
      </div>
      <article className="sel sel--1">
        <div className="sel__imgwrap" data-a="grow"><Shot p={a} onOpen={onOpen} eager /></div>
        <Txt p={a} n="01" />
      </article>
      <article className="sel sel--2">
        <Shot p={b} className="sel__img2" anim="slide" onOpen={onOpen} />
        <Txt p={b} n="02" />
      </article>
      <article className="sel sel--3">
        <div className="sel__cine" data-a="zoom"><Shot p={c} onOpen={onOpen} /></div>
        <Txt p={c} n="03" cls="sel__txt--over" />
      </article>
      <article className="sel sel--4">
        <Shot p={d} className="sel__a" anim="wipe" onOpen={onOpen} />
        <Shot p={byId('trench-hero')} className="sel__b" anim="rise" onOpen={onOpen} />
        <Txt p={d} n="04" />
      </article>
      <article className="sel sel--5">
        <Txt p={e} n="05" />
        <Shot p={e} className="sel__tall" anim="wipe" onOpen={onOpen} />
      </article>
      <p className="sel__all"><a href="#projets" onClick={go('projets')}>Les {PROJECTS.length} projets →</a></p>
    </section>
  )
}

/* ---------- Savoir-faire : démonstrations ---------- */
const SKILLS = [
  { k: 'Développer', d: 'Du code qui s’écrit, une interface qui répond.', tools: ['JavaScript', 'PHP', 'MySQL', 'WordPress', 'React'], proofs: ['wordpress-mythologie', 'optimisation-web', 'stage-buissonnets'], demo: <CodeWindow /> },
  { k: 'Concevoir', d: 'Une courbe, une maquette, une identité. Attrape une poignée et déplace-la.', tools: ['Figma', 'Illustrator', 'Photoshop'], proofs: ['figma-kore', 'affiche-vr', 'palmarosa'], demo: <BezierEditor interactive /> },
  { k: 'Animer', d: 'Du montage à la courbe d’animation, image par image.', tools: ['After Effects', 'Premiere Pro'], proofs: ['kill-bill', 'pub-montre', 'marathon-gumover'], demo: <div className="sk__stack"><Timeline /><Keyframes /></div> },
  { k: 'Expérimenter', d: 'De la 3D, des petits jeux, des idées pas toujours raisonnables. Fais tourner l’objet.', tools: ['Unity', 'C#', 'Phaser', 'Blender'], proofs: ['phaserverse', 'trench-hero', 'vr-spatiale'], demo: <Wireframe interactive />, tour: true },
]

export function Skills({ onOpen, onTour, onPrefetch, compact }) {
  const [on, setOn] = useState(0)
  const ref = useRef(null)
  useAnimations(ref)
  return (
    <section id="savoir-faire" className="skills" ref={ref} aria-labelledby="sk-h">
      <div className="wrap-x">
        <h2 id="sk-h" className="sk__h" data-a="chars"><Chars text="Ce que je sais faire" /></h2>
        <p className="sk__lead" data-a="rise">Plutôt que d’aligner des logos, voilà ce que ça donne.</p>
        <ul className="sk__list">
          {SKILLS.map((s, i) => (
            <li key={s.k} className={`sk__row${on === i ? ' is-on' : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)}>
              <button className="sk__head" aria-expanded={on === i} onClick={() => setOn(i)} onFocus={() => setOn(i)}>
                <span className="sk__n" aria-hidden="true">0{i + 1}</span>
                <span className="sk__k">{s.k}</span>
              </button>
              <div className="sk__panel">
                <div className="sk__inner">
                  <div className="sk__demo">{s.demo}</div>
                  <div className="sk__info">
                    <p>{s.d}</p>
                    <ul className="sk__tools">{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
                    <p className="sk__pl">Dans mes projets</p>
                    <ul className="sk__proofs">{s.proofs.map((id) => <li key={id}><button onClick={() => onOpen(id)}>{SHORT[id] || byId(id).title.split('—')[0].trim()} ↗</button></li>)}</ul>
                    {s.tour && !compact && <button className="btn btn--lime" onClick={onTour} onPointerEnter={onPrefetch} onFocus={onPrefetch}>Visiter mon bureau en 3D</button>}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- Parcours : l'avion vers le Canada ---------- */
const Leaf = ({ className }) => <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2 4 2-1-.5 5 3.5-2-1 4 4-1-2 4 2 1-9 2v5h-2v-5l-9-2 2-1-2-4 4 1-1-4 3.5 2L8 4l2 1z" /></svg>
const Plane = () => <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 14L30 2 20 30l-6-11z" /><path d="M14 19L30 2" className="fold" /></svg>

export function Journey() {
  const ref = useRef(null)
  useAnimations(ref)
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const root = ref.current, track = root.querySelector('.jr__track'), plane = root.querySelector('.jr__plane')
      const st = { trigger: track, start: 'top 65%', end: 'bottom 65%', scrub: 0.5 }
      const amp = () => (innerWidth > 900 ? 70 : 10)
      gsap.fromTo(plane, { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: { ...st, onUpdate: (self) => {
        const p = self.progress, a = amp()
        gsap.set(plane, { x: Math.sin(p * Math.PI * 7) * a, rotate: 160 + Math.cos(p * Math.PI * 7) * 18 })
      } } })
      gsap.to(root.querySelector('.jr__line i'), { scaleY: 1, ease: 'none', scrollTrigger: st })
      root.querySelectorAll('.jr__leaf').forEach((l, i) => gsap.fromTo(l, { y: 0, rotate: 0 }, { y: (i % 2 ? -1 : 1) * 160, rotate: (i % 2 ? -1 : 1) * 160, ease: 'none', scrollTrigger: { trigger: '.jr__canada', start: 'top bottom', end: 'bottom top', scrub: 1 } }))
      root.querySelectorAll('.jr__step').forEach((s) => gsap.from(s, { opacity: 0, y: 40, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: s, start: 'top 85%' } }))
    })
    return () => mm.revert()
  }, [])
  return (
    <section id="parcours" className="journey" ref={ref} aria-labelledby="jr-h">
      <div className="wrap-x">
        <h2 id="jr-h" className="jr__h" data-a="chars"><Chars text="Mon parcours" /></h2>
        <ol className="jr__track">
          <li className="jr__line" aria-hidden="true"><i /></li>
          <li className="jr__plane" aria-hidden="true"><Plane /></li>
          {JOURNEY.map((s, i) => (
            <li key={s.title} className={`jr__step${i % 2 ? ' is-r' : ''}${s.canada ? ' jr__canada' : ''}${s.next ? ' is-next' : ''}`}>
              {s.canada && [0, 1, 2, 3].map((n) => <Leaf key={n} className={`jr__leaf jr__leaf--${n}`} />)}
              <time>{s.when}</time>
              <h3>{s.title}</h3>
              <p className="jr__place">{s.place}</p>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- À propos ---------- */
export function About() {
  const ref = useRef(null)
  useAnimations(ref)
  return (
    <section id="apropos" className="about" ref={ref} aria-labelledby="ab-h">
      <div className="wrap-x">
        <h2 id="ab-h" className="ab__h" data-a="chars"><Chars text="À propos" /></h2>
        <div className="ab__grid">
          <figure className="ab__photo" data-a="wipe"><img src={`${BASE}about/pierre.webp`} alt="Pierre Frenzel" width="720" height="987" loading="lazy" decoding="async" /></figure>
          <div className="ab__text">
            <p className="ab__big" data-a="rise">Curieux de tout, toujours en train d’essayer quelque chose de nouveau.</p>
            <p data-a="rise">Je suis en troisième année de BUT Métiers du Multimédia et de l’Internet (MMI) à l’IUT de Béziers. Mon semestre 5 s’est déroulé au Cégep de Saint-Jérôme, au Canada ; le semestre 6 se passe en France, avec un stage {INTERNSHIP}.</p>
            <p data-a="rise">En trois ans, j’ai vu énormément de choses, autant en création numérique qu’en développement web. Je ne veux pas choisir trop tôt : j’aime passer de l’idée à quelque chose qui fonctionne, que ce soit intégrer une maquette, brancher une API, monter une vidéo ou imaginer un petit jeu. Faire de la communication me plairait tout autant, par exemple créer un logo et une identité visuelle, ou réaliser des animations sous After Effects.</p>
            <p className="ab__ai" data-a="rise"><b>L’intelligence artificielle me passionne.</b> Je teste les différentes IA qui existent, je fais des essais et je m’en sers dans mes projets personnels pour voir ce qu’elles savent vraiment faire. Mes amis vous diront que je pourrais en parler pendant des heures.</p>
          </div>
        </div>
        <div className="ab__more">
          <div data-a="rise">
            <h3>En dehors des cours</h3>
            <p>Je bidouille des jeux vidéo, de la 3D, de la photo, de la vidéo et je fais voler un drone FPV. Ce sont des passions que je pratique pour le plaisir : je ne les présente pas comme des compétences professionnelles abouties.</p>
          </div>
          <div data-a="rise">
            <h3>Langues</h3>
            <p>{LANGS.map((l) => `${l.name} ${l.level}`).join(' · ')}</p>
            <h3>Et aussi</h3>
            <p>{INTERESTS.join(', ')}.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Index des projets ---------- */
export function ProjectIndex({ onOpen }) {
  const [cat, setCat] = useState('all')
  const [hover, setHover] = useState(null)
  const ref = useRef(null)
  const prev = useRef(null)
  useAnimations(ref)
  const list = PROJECTS.filter((p) => cat === 'all' || p.cats.includes(cat))
  const count = (id) => (id === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.cats.includes(id)).length)

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const x = gsap.quickTo(prev.current, 'x', { duration: 0.45, ease: 'power3' })
    const y = gsap.quickTo(prev.current, 'y', { duration: 0.45, ease: 'power3' })
    const move = (e) => { x(e.clientX + 24); y(e.clientY - 110) }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return (
    <section id="projets" className="index" ref={ref} aria-labelledby="ix-h">
      <div className="wrap-x">
        <h2 id="ix-h" className="ix__h" data-a="chars"><Chars text="Tous les projets" /></h2>
        <p className="ix__lead" data-a="rise">{PROJECTS.length} réalisations pendant mes trois années de BUT MMI, en solo ou en équipe. Clique sur une ligne pour ouvrir la fiche.</p>
        <div className="ix__filters" role="group" aria-label="Filtrer par catégorie">
          {CATEGORIES.map((c) => (
            <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.label}<sup>{count(c.id)}</sup></button>
          ))}
        </div>
        <ul className="ix__list">
          {list.map((p, i) => (
            <li key={p.id}>
              <button className="ix__row" onClick={() => onOpen(p.id)} onPointerEnter={() => setHover(p)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(p)} onBlur={() => setHover(null)}>
                <span className="ix__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="ix__t">{p.title.split('—')[0].trim()}<small>{p.title.includes('—') ? p.title.split('—').slice(1).join('—').trim() : ''}</small></span>
                <span className="ix__c">{p.cats.map((c) => CATEGORY_LABEL[c]).join(' · ')}</span>
                <span className="ix__y">{year(p)}</span>
                <img className="ix__thumb" src={p.thumb} alt="" width="800" height="450" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={`ix__prev${hover ? ' is-on' : ''}`} ref={prev} aria-hidden="true">{hover && <img src={hover.thumb} alt="" />}</div>
    </section>
  )
}

/* ---------- Contact ---------- */
export function Contact({ onLegal }) {
  const ref = useRef(null)
  useAnimations(ref)
  const [v, setV] = useState({ name: '', email: '', message: '' })
  const ok = v.name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()) && v.message.trim().length > 9
  const href = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(`Contact portfolio — ${v.name.trim()}`)}&body=${encodeURIComponent(`${v.message.trim()}\n\n${v.name.trim()}\n${v.email.trim()}`)}`
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  return (
    <section id="contact" className="contact" ref={ref} aria-labelledby="ct-h">
      <div className="wrap-x">
        <h2 id="ct-h" className="ct__h" data-a="chars"><Chars text="Et si on créait quelque chose ensemble ?" /></h2>
        <div className="ct__grid">
          <ul className="ct__links">
            <li><a href={`mailto:${CONTACT_INFO.email}`}><small>E-mail</small>{CONTACT_INFO.email}</a></li>
            <li><a href={CONTACT_INFO.linkedin} target="_blank" rel="noreferrer"><small>LinkedIn</small>pierre-frenzel ↗</a></li>
            <li><a href={GITHUB} target="_blank" rel="noreferrer"><small>GitHub</small>pierrefrenzel ↗</a></li>
            <li><a href={CV_PDF} download><small>CV, PDF</small>Télécharger mon CV</a></li>
          </ul>
          <form className="ct__form" onSubmit={(e) => e.preventDefault()}>
            <label>Nom<input value={v.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Adresse e-mail<input type="email" value={v.email} onChange={set('email')} autoComplete="email" /></label>
            <label>Message<textarea rows="4" value={v.message} onChange={set('message')} /></label>
            <a className={`btn btn--lime${ok ? '' : ' is-off'}`} href={ok ? href : undefined} aria-disabled={!ok}>Ouvrir mon e-mail</a>
            <small>Le bouton ouvre ta messagerie avec le message prêt à envoyer.</small>
          </form>
        </div>
        <footer className="ct__foot">
          <span>© 2026 Pierre Frenzel · <button className="ft__link" onClick={onLegal}>Mentions légales</button></span>
          <a href={CV_PDF} target="_blank" rel="noreferrer">CV en ligne ↗</a>
        </footer>
      </div>
    </section>
  )
}
