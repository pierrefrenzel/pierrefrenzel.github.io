import { lazy, Suspense, useEffect, useState } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import SiteLoader from '../ui/SiteLoader'
import { NAV } from './data'
import { PROJECTS } from '../data/projects'
import Poster from './Poster'
import { About, Contact, Journey, ProjectIndex, Selection, Skills } from './sections'
import ProjectModal from './ProjectModal'
import Legal from './Legal'

const load3D = () => import('./Portfolio3D.jsx')
const Portfolio3D = lazy(load3D)
const BASE = import.meta.env.BASE_URL

export default function SiteApp() {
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
      <a className="skip" href="#selection" onClick={go('selection')}>Aller au contenu</a>
      <a className="logo" href="#accueil" onClick={go('accueil')} aria-label="Pierre Frenzel, accueil">
        <img src={`${BASE}brand/logo.png`} alt="" width="67" height="51" />
      </a>
      <main>
        <Poster go={go} onOpen={setOpen} />
        <Selection onOpen={setOpen} go={go} />
        <Skills onOpen={setOpen} onTour={() => setTour(true)} onPrefetch={load3D} compact={compact} />
        <Journey />
        <About />
        <ProjectIndex onOpen={setOpen} />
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
    </div>
  )
}
