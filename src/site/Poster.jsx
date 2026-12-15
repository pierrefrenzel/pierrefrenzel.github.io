import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../utils/gsap'
import { BezierEditor, Timeline, Wireframe } from './widgets'
import { INTERNSHIP } from './data'

const BASE = import.meta.env.BASE_URL
const CV_PDF = `${BASE}cv/CV_FRENZEL_PIERRE.pdf`

// Premier écran : une affiche. Le nom, centré, passe devant trois éléments en collage (3D, courbe d’animation, montage).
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
        .from('.poster__skills, .poster__info > *', { y: 24, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.9)

    })
    return () => mm.revert()
  }, [])

  const letters = (s) => [...s].map((c, i) => <span key={i}>{c}</span>)
  return (
    <section id="accueil" className="poster" ref={root} aria-labelledby="poster-h">
      <p className="poster__tag">Étudiant BUT MMI · Stage fév. → avr. 2027</p>

      {/* Le nom, et autour de lui quatre éléments en collage placés derrière : code, 3D, courbe d’animation, montage. */}
      <div className="poster__stage">
        <div className="w w--code" aria-hidden="true">
          <i /><i />
          <pre><span className="k">const</span> create = () =&gt; {'{'}{'\n'}  <span className="f">explore</span>();{'\n'}  <span className="f">imagine</span>();{'\n'}{'}'}</pre>
        </div>
        <div className="w w--wire" aria-hidden="true"><Wireframe /></div>
        <div className="w w--bez" aria-hidden="true"><BezierEditor /></div>
        <div className="w w--tl" aria-hidden="true"><Timeline /></div>
        <h1 id="poster-h" className="poster__name" aria-label="Pierre Frenzel">
          <span className="poster__l1" aria-hidden="true">{letters('PIERRE')}</span>
          <span className="poster__l2" aria-hidden="true">{letters('FRENZEL')}</span>
        </h1>
      </div>
      <p className="poster__skills">Développer · Concevoir · Animer · Expérimenter</p>

      <div className="poster__info">
        <p>J’aime toucher à tout : web, vidéo, motion, design, jeux. Je cherche un stage polyvalent {INTERNSHIP}.</p>
        <div className="poster__cta">
          <a className="btn btn--lime" href="#projets" onClick={go('projets')}>Voir les projets</a>
          <a className="btn btn--line" href={CV_PDF} download="CV Pierre Frenzel.pdf">Mon CV</a>
        </div>
      </div>
    </section>
  )
}
