import { lazy, Suspense, useEffect, useState } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import SiteLoader from '../ui/SiteLoader'
import { NAV } from './data'
import { PROJECTS } from '../data/projects'
import Poster from './Poster'
import { About, Contact, Journey, ProjectGrid, Skills } from './sections'
import ProjectModal from './ProjectModal'
import Legal from './Legal'
import { Lockup } from './BrandMark'

const load3D = () => import('./Portfolio3D.jsx')
const Portfolio3D = lazy(load3D)
const BASE = import.meta.env.BASE_URL

// Écran d'ouverture : le logo s'anime une fois, puis l'écran s'efface (clic ou touche pour passer).
function Intro({ onDone }) {
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setLeaving(true), 2400)
    const skip = () => setLeaving(true)
    window.addEventListener('keydown', skip)
    return () => { clearTimeout(t); window.removeEventListener('keydown', skip) }
  }, [])
  return (
    <div className={`sl intro${leaving ? ' is-leaving' : ''}`} aria-hidden="true" onClick={() => setLeaving(true)}
      onTransitionEnd={(e) => e.target === e.currentTarget && leaving && onDone()}>
      <Lockup animate />
    </div>
  )
}

export default function SiteApp() {
  const [intro, setIntro] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [tour, setTour] = useState(false)
  const [legal, setLegal] = useState(false)
  const [open, setOpen] = useState(null)
  const [active, setActive] = useState('accueil')
  const compact = useIsMobile()

  // Le dock suit la section visible.
  useEffect(() => {
    if (tour) return
    const map = {}
    NAV.forEach((n) => { map[n.id] = n.id; n.also.forEach((a) => { map[a] = n.id }) })
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(map[e.target.id])),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    Object.keys(map).forEach((id) => document.getElementById(id) && io.observe(document.getElementById(id)))
    return () => io.disconnect()
  }, [tour])

  const go = (id) => (e) => {
    e?.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  if (tour) {
    return (
      <Suspense fallback={<SiteLoader />}>
        <Portfolio3D onExit={() => setTour(false)} />
      </Suspense>
    )
  }
  const project = PROJECTS.find((p) => p.id === open)
  return (
    <div className="site">
      <a className="skip" href="#projets" onClick={go('projets')}>Aller au contenu</a>
      <a className="logo" href="#accueil" onClick={go('accueil')} aria-label="Pierre Frenzel, accueil">
        <Lockup word={false} />
      </a>
      <main>
        <Poster go={go} onOpen={setOpen} />
        <ProjectGrid onOpen={setOpen} />
        <Skills onOpen={setOpen} onTour={() => setTour(true)} onPrefetch={load3D} compact={compact} go={go} />
        <Journey />
        <About />
        <Contact onLegal={() => setLegal(true)} />
      </main>
      <nav className="dock" aria-label="Navigation principale">
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'is-on' : ''} aria-current={active === n.id ? 'true' : undefined} onClick={go(n.id)}>{n.label}</a>
        ))}
        {!compact && <button className="dock__3d" onClick={() => setTour(true)} onPointerEnter={load3D} onFocus={load3D}>Visite 3D</button>}
      </nav>
      {project && <ProjectModal p={project} onClose={() => setOpen(null)} />}
      {legal && <Legal onClose={() => setLegal(false)} />}
      {intro && <Intro onDone={() => setIntro(false)} />}
    </div>
  )
}
