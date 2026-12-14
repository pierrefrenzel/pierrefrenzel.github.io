import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../utils/gsap'
import { BezierEditor, CodeWindow, Keyframes, Timeline, Wireframe, reduceMotion } from './widgets'
import { INTERNSHIP } from './data'
import { PROJECTS } from '../data/projects'

const BASE = import.meta.env.BASE_URL
const CV_PDF = `${BASE}cv/CV_FRENZEL_PIERRE.pdf`

// Premier écran : une affiche graphique. Le nom est la pièce centrale ; les éléments (code, Bézier, montage, images clés, 3D, jeu)
// passent devant ou derrière les lettres, bougent avec la souris puis sortent du cadre au scroll.
export default function Poster({ go, onOpen }) {
  const root = useRef(null)
  const game = PROJECTS.find((p) => p.id === 'trench-hero')

  useEffect(() => {
    const el = root.current
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Arrivée : lettres par groupes, puis éléments qui se posent.
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
      tl.from('.poster__l1 span', { yPercent: 110, rotate: 6, duration: 1, stagger: 0.05 })
        .from('.poster__l2 span', { yPercent: -110, rotate: -6, duration: 1, stagger: 0.05 }, 0.15)
        .from('.poster .w', { scale: 0.6, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'back.out(1.6)' }, 0.5)
        .from('.poster__info > *', { y: 24, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.9)

      // Sortie au scroll : chaque élément part dans sa direction, le nom change d'échelle, le fond passe du crème au menthe.
      const st = { trigger: el, start: 'top top', end: 'bottom 20%', scrub: 0.6 }
      gsap.to('.poster__name', { scale: 1.18, yPercent: -12, transformOrigin: '0 0', ease: 'none', scrollTrigger: st })
      gsap.utils.toArray('.poster .w').forEach((w, i) => {
        const dir = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [1, 0]][i % 6]
        gsap.to(w, { x: dir[0] * 160, y: dir[1] * 120 - 60, rotate: dir[0] * 12, ease: 'none', scrollTrigger: st })
      })
      gsap.to(el, { '--hero-bg': 'rgb(216,237,223)', ease: 'none', scrollTrigger: { trigger: el, start: 'bottom 85%', end: 'bottom 20%', scrub: true } })

      // Souris : léger décalage de profondeur (desktop seulement).
      let move
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const q = gsap.utils.toArray('.poster .w').map((w) => ({ x: gsap.quickTo(w, 'xPercent', { duration: 0.8 }), y: gsap.quickTo(w, 'yPercent', { duration: 0.8 }), d: parseFloat(w.dataset.depth || 1) }))
        move = (e) => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; q.forEach((o) => { o.x(nx * 8 * o.d); o.y(ny * 8 * o.d) }) }
        window.addEventListener('pointermove', move)
      }
      return () => move && window.removeEventListener('pointermove', move)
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

      <div className="w w--keys" data-depth="0.6"><Keyframes /></div>
      <div className="w w--code" data-depth="1.2"><CodeWindow /></div>
      <div className="w w--wire" data-depth="0.8"><Wireframe /></div>
      <div className="w w--bez" data-depth="1.5"><BezierEditor /></div>
      <div className="w w--tl" data-depth="1"><Timeline /></div>
      {game && (
        <button className="w w--game" data-depth="1.6" onClick={() => onOpen(game.id)} aria-label="Ouvrir le projet Trench Hero">
          <img src={game.thumb} alt="" width="800" height="450" />
          <span>Trench Hero</span>
        </button>
      )}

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
