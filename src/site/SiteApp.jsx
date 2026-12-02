import { lazy, Suspense, useEffect, useState } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import SiteLoader from '../ui/SiteLoader'
import { NAV } from './data'
import { Home, About, Projects, Contact, CvSection } from './sections'
import Legal from './Legal'

const load3D = () => import('./Portfolio3D.jsx')
const Portfolio3D = lazy(load3D)

const TONES = { accueil: '#FFF3D6', apropos: '#E3EFFF', projets: '#FFE8DF', contact: '#DFF7EC', cv: '#FFF3D6' }
const BASE = import.meta.env.BASE_URL

export default function SiteApp() {
  const [tour, setTour] = useState(false)
  const [menu, setMenu] = useState(false)
  const [legal, setLegal] = useState(false)
  const [active, setActive] = useState('accueil')
  const compact = useIsMobile()

  // La couleur de fond change doucement avec la section visible ; le lien actif suit.
  useEffect(() => {
    if (tour) return
    const root = document.documentElement
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          setActive(e.target.id)
          root.style.setProperty('--bg', TONES[e.target.id])
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    NAV.forEach((n) => document.getElementById(n.id) && io.observe(document.getElementById(n.id)))
    return () => io.disconnect()
  }, [tour])

  useEffect(() => {
    document.documentElement.classList.toggle('site-lock', menu)
    return () => document.documentElement.classList.remove('site-lock')
  }, [menu])

  const go = (id) => (e) => {
    e.preventDefault()
    setMenu(false)
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  if (tour) {
    return (
      <Suspense fallback={<SiteLoader />}>
        <Portfolio3D onExit={() => setTour(false)} />
      </Suspense>
    )
  }

  return (
    <div className="site">
      <header className="hd">
        <a className="hd__logo" href="#accueil" onClick={go('accueil')} aria-label="Pierre Frenzel, accueil">
          <img src={`${BASE}brand/logo.png`} alt="" width="67" height="51" />
        </a>
        <nav className={`hd__nav${menu ? ' is-open' : ''}`} aria-label="Navigation principale">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'is-on' : ''} onClick={go(n.id)}>{n.label}</a>
          ))}
        </nav>
        {!compact && <button className="btn btn--sm btn--blue hd__3d" onClick={() => setTour(true)} onPointerEnter={load3D}>Visite 3D</button>}
        <button className="hd__burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><i /><i /></button>
      </header>
      <main>
        <Home compact={compact} onTour={() => setTour(true)} onPrefetch={load3D} go={go} />
        <About />
        <Projects />
        <Contact />
        <CvSection />
      </main>
      <footer className="ft">
        <span>© 2026 Pierre Frenzel · <button className="ft__link" onClick={() => setLegal(true)}>Mentions légales</button></span>
        <a href="#accueil" onClick={go('accueil')}>Haut de page ↑</a>
      </footer>
      {legal && <Legal onClose={() => setLegal(false)} />}
    </div>
  )
}
