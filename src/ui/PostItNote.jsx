import { useEffect, useRef, useState } from 'react'
import { gsap } from '../utils/gsap'
import { finishNote, leave } from '../state/focus'
import './postit.css'

// Post-it agrandi au centre de l'écran. Entrée : décollage depuis la position du post-it 3D (origin) ;
// sortie : animation inverse. Fermeture : clic hors de la note, bouton « × » / « Fermer », Échap.
// Mise en page 100 % responsive (voir postit.css : tout dépend de --s, côté du carré).
export default function PostItNote({ origin, phase }) {
  const card = useRef()
  const back = useRef()
  const from = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = card.current
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2
    from.current = { x: origin.x - cx, y: origin.y - cy, scale: Math.max(0.08, origin.w / el.offsetWidth) }
    gsap.set(el, { ...from.current, rotation: -2, rotationX: 40, opacity: 0.4, transformOrigin: '50% 0%' })
    gsap.to(back.current, { opacity: 1, duration: 0.5 })
    gsap.to(el, { x: 0, y: 0, scale: 1, rotation: -1.5, rotationX: 0, opacity: 1, duration: 0.75, ease: 'power3.out', onComplete: () => setShown(true) })
    return () => gsap.killTweensOf([el, back.current])
  }, [origin])

  useEffect(() => {
    if (phase !== 'leaving') return
    const el = card.current
    setShown(false)
    gsap.killTweensOf([el, back.current])
    gsap.to(back.current, { opacity: 0, duration: 0.45 })
    gsap.to(el, { ...from.current, rotation: -2, rotationX: 40, opacity: 0, duration: 0.55, ease: 'power3.in', onComplete: finishNote })
  }, [phase])

  return (
    <div ref={back} className="note-back" onClick={leave}>
      <div ref={card} className="note" role="dialog" aria-label="Recherche de stage" onClick={(e) => e.stopPropagation()}>
        <button type="button" className={`note__x${shown ? ' is-on' : ''}`} aria-label="Fermer la note" onClick={(e) => { e.stopPropagation(); leave() }}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
        <p className="note__title">À la recherche d'un stage&nbsp;!</p>
        <p className="note__dates">Du 1er février au 23 avril 2027</p>
      </div>
    </div>
  )
}
