import { useRef, useState } from 'react'
import { ACTIVITIES } from '../../data/sport'
import { sport } from '../../state/sport'
import './watch.css'

// Menu des activités, inspiré des listes Garmin : cartes en gélule sur fond noir, liste verticale défilante,
// découpée par l'écran circulaire. Aucune donnée personnelle inventée : uniquement les sports pratiqués.
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.3, strokeLinecap: 'round', strokeLinejoin: 'round' }
const ICONS = {
  run: (
    <svg viewBox="0 0 32 32" width="30" height="30" {...stroke}>
      <circle cx="20" cy="6" r="2.6" fill="currentColor" stroke="none" />
      <path d="M18 10l-5 5 4 4-1 8M13 15l-5 3M18 10l5 4 4-1M17 19l5 3" />
    </svg>
  ),
  swim: (
    <svg viewBox="0 0 32 32" width="30" height="30" {...stroke}>
      <circle cx="22" cy="9" r="2.6" fill="currentColor" stroke="none" />
      <path d="M6 17l8-4 7 3M3 23q3.2-3 6.4 0t6.4 0 6.4 0 6.4 0" />
    </svg>
  ),
  weights: (
    <svg viewBox="0 0 32 32" width="30" height="30" {...stroke}>
      <path d="M5 12v8M9 9v14M23 9v14M27 12v8M9 16h14" />
    </svg>
  ),
  climb: (
    <svg viewBox="0 0 32 32" width="30" height="30" {...stroke}>
      <path d="M3 26l9-16 5 8 4-6 8 14z" />
      <path d="M12 10V5l4 1.5-4 1.5" />
    </svg>
  ),
}

export default function WatchScreen() {
  const list = useRef()
  const drag = useRef(null)
  const [sel, setSel] = useState(null)
  const [play, setPlay] = useState(false)
  const act = ACTIVITIES.find((a) => a.id === sel)
  const choose = (id) => { setPlay(false); setSel(id) }

  // Souris : glisser pour faire défiler (tactile et molette utilisent le défilement natif)
  const down = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button,video,a')) return
    drag.current = { y: e.clientY, top: list.current.scrollTop, moved: false, id: e.pointerId }
    list.current.dataset.moved = '0'
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    if (!d.moved && Math.abs(e.clientY - d.y) > 4) { d.moved = true; list.current.dataset.moved = '1'; list.current.setPointerCapture(d.id); list.current.classList.add('is-drag') }
    if (d.moved) list.current.scrollTop = d.top - (e.clientY - d.y)
  }
  const up = (e) => {
    if (!drag.current) return
    drag.current = null
    list.current.releasePointerCapture?.(e.pointerId)
    list.current.classList.remove('is-drag')
  }
  // un glissement ne doit pas déclencher le clic sur la carte
  const swallow = (e) => { if (list.current.dataset.moved === '1') { e.stopPropagation(); e.preventDefault(); list.current.dataset.moved = '0' } }

  return (
    <div className="gw">
      <div
        key={sel || 'list'}
        ref={list}
        className={`gw__list${act ? ' gw__list--detail' : ''}`}
        tabIndex={0}
        role={act ? 'article' : 'list'}
        aria-label={act ? act.name : 'Activités sportives'}
        onWheel={(e) => e.stopPropagation()}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClickCapture={swallow}
      >
        {!act && ACTIVITIES.map((a) => (
          <button key={a.id} role="listitem" className="gw__card" style={{ '--h': a.hue }} onClick={() => choose(a.id)}>
            <span className="gw__icon">{ICONS[a.icon]}</span>
            <span className="gw__name">{a.name}</span>
          </button>
        ))}
        {act && (
          <div className="gd" style={{ '--h': act.hue }}>
            <div className="gd__head"><span className="gw__icon">{ICONS[act.icon]}</span><h2>{act.name}</h2></div>
            <p className="gd__lead">{act.lead}</p>
            {act.figures.map((f) => <div key={f.v} className="gd__fig"><b>{f.v}</b><span>{f.l}</span></div>)}
            {act.text.map((t, i) => <p key={i} className="gd__p">{t}</p>)}
            {act.photos.map((im) => <img key={im.src} className="gd__img" src={im.src} alt={im.alt} width={im.w} height={im.h} loading="lazy" decoding="async" draggable="false" />)}
            {act.video && (play
              ? <video className={`gd__vid${act.video.vertical ? ' gd__vid--v' : ''}`} src={act.video.src} poster={act.video.poster} controls autoPlay playsInline />
              : <button className={`gd__vid gd__poster${act.video.vertical ? ' gd__vid--v' : ''}`} onClick={() => setPlay(true)} aria-label={`Lire : ${act.video.title}`}><img src={act.video.poster} alt="" loading="lazy" draggable="false" /><i /><span>{act.video.title}</span></button>)}
            {act.link && <a className="gd__link" href={act.link.url} target="_blank" rel="noreferrer">{act.link.label} ↗</a>}
          </div>
        )}
      </div>
      {act && (
        <>
          <button className="gw__round gw__round--top" onClick={() => choose(null)} aria-label="Retour aux activités">‹</button>
          <button className="gw__round gw__round--bot" onClick={() => sport.open(act.id)} aria-label="Lire en grand">⤢</button>
        </>
      )}
    </div>
  )
}
