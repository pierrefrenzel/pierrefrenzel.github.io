import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../utils/gsap'
import { BezierEditor, CodeWindow, Timeline } from './widgets'
import { INTERNSHIP } from './data'

const BASE = import.meta.env.BASE_URL
const CV_PDF = `${BASE}cv/CV_FRENZEL_PIERRE.pdf`

// Premier écran : une affiche graphique. Le nom est la pièce centrale ; les éléments (code, Bézier, montage, images clés, 3D, jeu)
// passent devant ou derrière les lettres, bougent avec la souris puis sortent du cadre au scroll.
export default function Poster({ go, onOpen }) {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Arrivée : lettres par groupes, puis éléments qui se posent.
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
      tl.from('.poster__l1 span', { yPercent: 110, rotate: 6, duration: 1, stagger: 0.05 })
        .from('.poster__l2 span', { yPercent: -110, rotate: -6, duration: 1, stagger: 0.05 }, 0.15)
        .from('.poster .w', { opacity: 0, y: 20, duration: 0.6, stagger: 0.1, ease: 'power2.out' }, 0.5)
        .from('.poster__info > *', { y: 24, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.9)

    })
    return () => mm.revert()
  }, [])

  const letters = (s) => [...s].map((c, i) => <span key={i}>{c}</span>)
  return (
    <section id="accueil" className="poster" ref={root} aria-labelledby="poster-h">
      <h1 id="poster-h" className="poster__name" aria-label="Pierre Frenzel">
        <span className="poster__l1" aria-hidden="true">{letters('Pierre')}</span>
        <span className="poster__l2" aria-hidden="true">{letters('Frenzel')}</span>
      </h1>

      <div className="w w--code" data-depth="1.2"><CodeWindow /></div>
      <div className="w w--bez" data-depth="1.5"><BezierEditor /></div>
      <div className="w w--tl" data-depth="1"><Timeline /></div>

      <div className="poster__info">
        <p>Étudiant en BUT MMI. J’aime toucher à tout : web, vidéo, motion, design, jeux. Je cherche un stage polyvalent {INTERNSHIP}.</p>
        <div className="poster__cta">
          <a className="btn btn--lime" href="#projets" onClick={go('projets')}>Voir les projets</a>
          <a className="btn btn--line" href={CV_PDF} download>Mon CV</a>
        </div>
      </div>
    </section>
  )
}
