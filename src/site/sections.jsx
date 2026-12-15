import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { rich } from '../utils/rich'
import { gsap, ScrollTrigger } from '../utils/gsap'
import { BezierEditor, CodeWindow, Keyframes, Timeline, Wireframe } from './widgets'
import { CONTACT_INFO, GITHUB, BREVETS, INTERESTS, INTERNSHIP, JOURNEY, LANGS } from './data'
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

// Une seule animation discrète (fondu + léger glissement), désactivée si l'utilisateur préfère moins de mouvement.
function useAnimations(ref) {
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      ref.current.querySelectorAll('[data-a="rise"]').forEach((el) => gsap.from(el, { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' } }))
    })
    return () => mm.revert()
  }, [])
}

const SHORT = { 'stage-buissonnets': 'Les Buissonnets', 'marathon-gumover': 'GumOver', 'broll-perroquet': 'Le Perroquet', phaserverse: 'PhaserVerse', 'figma-kore': 'Kore' }
const meta = (p) => `${p.cats.map((c) => CATEGORY_LABEL[c]).join(' · ')}${year(p) ? ` · ${year(p)}` : ''}`

const SKILLS = [
  { k: 'Développer', d: 'Du code qui s’écrit, une interface qui répond.', tools: ['JavaScript', 'PHP', 'MySQL', 'WordPress', 'React'], proofs: ['wordpress-mythologie', 'optimisation-web', 'stage-buissonnets'], demo: <CodeWindow /> },
  { k: 'Concevoir', d: 'Une courbe, une maquette, une identité. Attrape une poignée et déplace-la.', tools: ['Figma', 'Illustrator', 'Photoshop'], proofs: ['figma-kore', 'affiche-vr', 'palmarosa'], demo: <BezierEditor interactive /> },
  { k: 'Animer', d: 'Du montage à la courbe d’animation, image par image.', tools: ['After Effects', 'Premiere Pro'], proofs: ['kill-bill', 'pub-montre', 'marathon-gumover'], demo: <div className="sk__stack"><Timeline /><Keyframes /></div> },
  { k: 'Expérimenter', d: 'De la 3D, des petits jeux, des idées pas toujours raisonnables. Fais tourner l’objet.', tools: ['Unity', 'C#', 'Phaser', 'Blender'], proofs: ['phaserverse', 'trench-hero', 'vr-spatiale'], demo: <Wireframe interactive />, tour: true },
]


const Library3D = lazy(() => import('./Library3D.jsx'))
const HOBBIES = 'Je bidouille des jeux vidéo, de la 3D, de la photo, de la vidéo et je fais voler un drone FPV. Ce sont des passions que je pratique pour le plaisir : je ne les présente pas comme des compétences professionnelles abouties.'
const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

function Pop({ onClose, children, label }) {
  const btn = useRef(null)
  useEffect(() => {
    btn.current?.focus()
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = prev }
  }, [])
  return (
    <div className="lp" onClick={onClose}>
      <div className="lp__box" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        <button className="lp__x" ref={btn} onClick={onClose} aria-label="Fermer"><i /></button>
        {children}
      </div>
    </div>
  )
}

// Objets « personnels » de la bibliothèque : une fenêtre chacun.
const OBJECTS = {
  camera: { t: 'Photo et vidéo', p: ['J’adore la photo et la vidéo en général.', 'J’ai beaucoup de passions et j’aimerais toutes les mettre en images : le sport avant tout, la moto, les voitures, les animaux, et même la nourriture.', 'Prochain projet : m’acheter mon propre appareil photo.'] },
  food: { t: 'Gourmand', p: ['Les tielles, le fuet et le morbier. Mes trois faiblesses.'] },
  pad: { t: 'Jeux vidéo', p: ['J’aime créer des jeux sur Unity, et plus largement essayer le plus de choses possible. Mon rêve : créer un jeu comme ceux de Team Cherry.', 'Mes jeux préférés : Hollow Knight, dont j’ai obtenu le trophée platine, et Hollow Knight: Silksong. J’aime aussi beaucoup Sea of Thieves.'] },
  drone: { t: 'Drone FPV', p: ['J’ai commencé le drone FPV il y a peu, avec un petit BetaFPV Air75 à caméra analogique. Pour l’instant c’est perso : j’apprends petit à petit.', 'Plus tard, j’aimerais bien proposer des prestations en drone.'] },
  dog: { t: 'Futur compagnon', p: ['Un de mes projets pour la suite : avoir un chien.'] },
  films: { t: 'Cinéma', p: ['Ce qui me plaît le plus dans un film, c’est l’univers : la façon dont c’est tourné, à quel point on arrive à s’y plonger, et les décors.', 'C’est aussi pour ça que j’adore After Effects : on peut y refaire les effets spéciaux qu’on voit au cinéma. Et les films Ghibli me donnent parfois envie de créer des jeux en 2D.', 'Quelques coups de cœur : Le Comte de Monte-Cristo, The Batman, Seul sur Mars, Project Hail Mary, L’Odyssée, Spider-Man: Brand New Day.'] },
}

// Bibliothèque plein écran : scène 3D (Library3D) dont chaque objet ouvre une fenêtre ou renvoie vers une section.
// Une liste de boutons équivalente reste accessible au clavier, et s'affiche seule sans WebGL.
export function Skills({ onOpen, onTour, onPrefetch, compact, go }) {
  const ref = useRef(null)
  const [pop, setPop] = useState(null)
  const [lit, setLit] = useState(false)
  const [sway, setSway] = useState(0)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const ok = useMemo(hasWebGL, [])
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '900px 0px' })
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px 0px' })
    a.observe(ref.current); b.observe(ref.current)
    return () => { a.disconnect(); b.disconnect() }
  }, [])
  const pick = (id) => {
    if (id === 'lamp') setLit((l) => !l)
    else if (id === 'plant') setSway((n) => n + 1)
    else if (id === 'globe') go('parcours')()
    else if (id === 'projets') go('projets')()
    else if (id === 'contact') go('contact')()
    else if (id === 'tour') onTour()
    else setPop(id)
  }
  const book = pop?.startsWith('skill-') ? Number(pop.slice(6)) : -1
  const s = SKILLS[book]
  const kb = [
    ...SKILLS.map((k, i) => [`skill-${i}`, `Livre : ${k.k}`]),
    ['lamp', lit ? 'Éteindre la lampe' : 'Allumer la lampe'], ['camera', 'Photo et vidéo'], ['pad', 'Jeux vidéo'], ['drone', 'Drone FPV'], ['films', 'Cinéma'], ['dog', 'Futur compagnon'], ['food', 'Gourmand'], ['globe', 'Mon parcours'], ['projets', 'Projets'], ['contact', 'Contact'],
    ...(compact ? [] : [['tour', 'Visiter mon bureau en 3D']]),
  ]
  return (
    <section id="savoir-faire" className={`skills lib${lit ? ' is-lit' : ''}`} ref={ref} aria-labelledby="sk-h">
      <div className="lib__head">
        <h2 id="sk-h" className="sk__h">Ce que je sais faire</h2>
        <p className="sk__lead">Quatre livres, quatre façons de travailler. Ouvre-en un, allume la lampe, fouille les étagères.</p>
      </div>
      {ok && near && (
        <Suspense fallback={null}>
          <Library3D active={visible} activeBook={book} lit={lit} sway={sway} compact={compact} reduced={reduced} onPick={pick} />
        </Suspense>
      )}
      {ok && <p className="lib__hint" aria-hidden="true">Clique sur les objets</p>}
      <ul className={`lib__kb${ok ? '' : ' is-fallback'}`} aria-label="Objets de la bibliothèque">
        {kb.map(([id, l]) => <li key={id}><button onClick={() => pick(id)} onPointerEnter={id === 'tour' ? onPrefetch : undefined}>{l}</button></li>)}
      </ul>
      {pop && s && (
        <Pop onClose={() => setPop(null)} label={s.k}>
          <h3 className="sk__k">{s.k}</h3>
          <p className="sk__d">{s.d}</p>
          <div className="sk__demo">{s.demo}</div>
          <ul className="sk__tools">{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
        </Pop>
      )}
      {OBJECTS[pop] && (
        <Pop onClose={() => setPop(null)} label={OBJECTS[pop].t}>
          <h3 className="sk__k">{OBJECTS[pop].t}</h3>
          {OBJECTS[pop].p.map((t, i) => <p key={i} className="sk__d lp__txt">{t}</p>)}
        </Pop>
      )}
    </section>
  )
}

/* ---------- Parcours : défilement horizontal, avion vers le Canada ---------- */
const Leaf = ({ className }) => <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2 4 2-1-.5 5 3.5-2-1 4 4-1-2 4 2 1-9 2v5h-2v-5l-9-2 2-1-2-4 4 1-1-4 3.5 2L8 4l2 1z" /></svg>
// Avion de ligne vu du dessus, nez vers le haut.
const Plane = () => <svg viewBox="0 0 60 64" aria-hidden="true"><path d="M30 2c2.6 0 4 3 4 7v13l23 13v6l-23-6v12l7 5v5l-11-3-11 3v-5l7-5V35L3 41v-6l23-13V9c0-4 1.4-7 4-7z" /></svg>

export function Journey() {
  const ref = useRef(null)
  const track = useRef(null)
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const root = ref.current, tr = track.current
      root.classList.add('is-pinned')
      const dist = () => Math.max(0, tr.scrollWidth - root.clientWidth + 48)
      // Défilement plus long que la distance réelle : le parcours se lit plus lentement.
      const len = () => (innerWidth < 760 ? dist() * 1.35 + innerHeight * 0.2 : dist() * 1.8 + innerHeight * 0.6)
      const trig = { trigger: root, start: 'top top', end: () => `+=${len()}`, invalidateOnRefresh: true }
      const move = gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { ...trig, pin: true, scrub: 0.8, anticipatePin: 1 } })

      // Avion vers le Canada. Ordinateur : diagonale à travers la section. Mobile (écran en hauteur) : une courbe douce
      // dans le ciel libre au-dessus du titre, pour ne jamais traverser les cartes ni le texte.
      const plane = root.querySelector('.jr__plane'), trail = root.querySelector('.jr__trail')
      const head = root.querySelector('.jr__h'), fly = { t: 0 }
      const mob = () => innerWidth < 760
      const geo = () => {
        const W = root.clientWidth, H = root.clientHeight
        if (!mob()) return { W, H, p0: [0.95 * W, -0.12 * H], c: null, p1: [0.6 * W, 1.12 * H] }
        const top = Math.max(70, head.getBoundingClientRect().top - root.getBoundingClientRect().top)
        return { W, H, p0: [-0.1 * W, 0.82 * top], c: [0.5 * W, -0.15 * top], p1: [1.1 * W, 0.3 * top] }
      }
      const at = (g, t) => {
        const { p0, c, p1 } = g, u = 1 - t
        if (!c) return { x: p0[0] + (p1[0] - p0[0]) * t, y: p0[1] + (p1[1] - p0[1]) * t, dx: p1[0] - p0[0], dy: p1[1] - p0[1] }
        return {
          x: u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], y: u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
          dx: 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), dy: 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]),
        }
      }
      const draw = () => {
        const g = geo(), t = fly.t, q = at(g, t), pc = (x, y) => `${(100 * x) / g.W} ${(100 * y) / g.H}`
        gsap.set(plane, { x: q.x, y: q.y, rotate: Math.atan2(q.dy, q.dx) * 57.3 + 90, opacity: t > 0 && t < 1 ? 1 : 0 })
        trail.setAttribute('d', g.c ? `M${pc(...g.p0)} Q${pc(...g.c)} ${pc(...g.p1)}` : `M${pc(...g.p0)} L${pc(...g.p1)}`)
        let L = 0, prev = at(g, 0)
        for (let i = 1; i <= 40; i++) { const n = at(g, i / 40); L += Math.hypot(n.x - prev.x, n.y - prev.y); prev = n }
        trail.style.strokeDasharray = `${L} ${L}`
        trail.style.strokeDashoffset = String(L * (1 - t))
        trail.style.opacity = t > 0 ? '1' : '0'
      }
      draw()
      const ca = root.querySelector('.jr__canada')
      gsap.to(fly, { t: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: ca, containerAnimation: move, start: () => (mob() ? 'left 100%' : 'left 85%'), end: () => (mob() ? 'right 15%' : 'right 25%'), scrub: true, onRefresh: draw } })
      root.querySelectorAll('.jr__leaf').forEach((l, i) => gsap.fromTo(l, { y: -20, rotate: 0 }, { y: 60 + i * 30, rotate: (i % 2 ? -1 : 1) * 120, ease: 'none', scrollTrigger: { trigger: ca, containerAnimation: move, start: 'left 90%', end: 'right 10%', scrub: true } }))

      // Les hauteurs au-dessus changent (polices, images, 3D) : on recalcule les positions.
      let tm
      const refresh = () => { clearTimeout(tm); tm = setTimeout(() => ScrollTrigger.refresh(), 200) }
      const ro = new ResizeObserver(refresh)
      ro.observe(document.body)
      document.fonts?.ready.then(refresh)
      addEventListener('load', refresh)
      return () => { ro.disconnect(); removeEventListener('load', refresh); root.classList.remove('is-pinned') }
    })
    return () => mm.revert()
  }, [])
  return (
    <section id="parcours" className="journey" ref={ref} aria-labelledby="jr-h">
      <div className="wrap-x"><h2 id="jr-h" className="jr__h">Mon parcours</h2></div>
      <svg className="jr__sky" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="jr__trail" d="M95 -12 L60 112" />
      </svg>
      <div className="jr__plane" aria-hidden="true"><Plane /></div>
      <div className="jr__scroller" tabIndex={0} role="region" aria-label="Étapes de mon parcours, défilement horizontal">
        <ol className="jr__track" ref={track}>
          {JOURNEY.map((s) => (
            <li key={s.title} className={`jr__step${s.canada ? ' jr__canada' : ''}${s.next ? ' is-next' : ''}`}>
              {s.canada && [0, 1].map((n) => <Leaf key={n} className={`jr__leaf jr__leaf--${n}`} />)}
              <time>{s.when}</time>
              <h3>{s.title}</h3>
              <p className="jr__place">{s.place}</p>
              <p className="jr__txt">{rich(s.text)}</p>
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
        <h2 id="ab-h" className="ab__h"><Chars text="À propos" /></h2>
        <div className="ab__grid">
          <figure className="ab__photo"><img src={`${BASE}about/pierre.webp`} alt="Pierre Frenzel" width="720" height="987" loading="lazy" decoding="async" /></figure>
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
            <p>{HOBBIES}</p>
          </div>
          <div data-a="rise">
            <h3>Permis et brevets</h3>
            <ul className="ab__list">{BREVETS.map((b) => <li key={b.name}><b>{b.name}</b>{b.note && <span> · {b.note}</span>}</li>)}</ul>
            <h3>Langues</h3>
            <p>{LANGS.map((l) => `${l.name} ${l.level}`).join(' · ')}</p>
          </div>
          <div data-a="rise">
            <h3>Et aussi</h3>
            <p>{INTERESTS.join(', ')}.</p>
            <p>Depuis peu, je me suis mis à la chasse sous-marine, et j’aimerais me mettre au vélo de route.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Index des projets ---------- */
export function ProjectGrid({ onOpen }) {
  const [cat, setCat] = useState('all')
  const [more, setMore] = useState(false)
  // Sur téléphone, la grille complète est très longue : on montre d’abord 8 projets.
  const [small, setSmall] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 760px)').matches)
  useEffect(() => {
    const mq = matchMedia('(max-width: 760px)'), on = () => setSmall(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const ref = useRef(null)
  useAnimations(ref)
  const list = PROJECTS.filter((p) => cat === 'all' || p.cats.includes(cat))
  const count = (id) => (id === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.cats.includes(id)).length)
  return (
    <section id="projets" className="projects" ref={ref} aria-labelledby="pg-h">
      <div className="wrap-x">
        <h2 id="pg-h" className="pg__h">Projets</h2>
        <p className="pg__lead">{PROJECTS.length} réalisations pendant mes trois années de BUT MMI, en solo ou en équipe.</p>
        <div className="pg__filters" role="group" aria-label="Filtrer par catégorie">
          {CATEGORIES.map((c) => (
            <button key={c.id} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.label}<sup>{count(c.id)}</sup></button>
          ))}
        </div>
        <ul className="pg__grid">
          {(small && !more ? list.slice(0, 8) : list).map((p, i) => (
            <li key={p.id}>
              <button className="pcard" onClick={() => onOpen(p.id)}>
                <img src={p.thumb} alt="" width="800" height="450" loading={i < 6 ? 'eager' : 'lazy'} decoding="async" />
                <span className="pcard__t">{p.title.split('—')[0].trim()}</span>
                <span className="pcard__m">{meta(p)}</span>
              </button>
            </li>
          ))}
        </ul>
        {small && !more && list.length > 8 && <button className="pg__more" onClick={() => setMore(true)}>Voir les {list.length - 8} autres projets</button>}
      </div>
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
        <h2 id="ct-h" className="ct__h"><Chars text="Et si on créait quelque chose ensemble ?" /></h2>
        <div className="ct__grid">
          <ul className="ct__links">
            <li><a href={`mailto:${CONTACT_INFO.email}`}><small>E-mail</small>{CONTACT_INFO.email}</a></li>
            <li><a href={CONTACT_INFO.linkedin} target="_blank" rel="noreferrer"><small>LinkedIn</small>pierre-frenzel ↗</a></li>
            <li><a href={GITHUB} target="_blank" rel="noreferrer"><small>GitHub</small>pierrefrenzel ↗</a></li>
            <li><a href={CV_PDF} download="CV Pierre Frenzel.pdf"><small>CV, PDF</small>Télécharger mon CV</a></li>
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
