import { useState } from 'react'

// Lecteurs partagés (projets + sport). Rien ne se charge avant le clic : miniature YouTube puis iframe, <video preload="none">.
export function YouTube({ id, title }) {
  const [on, setOn] = useState(false)
  return (
    <div className="mv mv--yt">
      {on ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <button className="mv__facade" onClick={() => setOn(true)} aria-label={`Lire : ${title}`}>
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" draggable="false" />
          <span className="mv__play" />
        </button>
      )}
    </div>
  )
}

export function LocalVideo({ src, poster, title, vertical }) {
  return (
    <div className={`mv${vertical ? ' mv--vert' : ''}`}>
      <video src={src} poster={poster} controls playsInline preload="none" aria-label={title} />
    </div>
  )
}

export function Audio({ src, title }) {
  return (
    <div className="mv__audio">
      <b>♪</b>
      <div><span>{title}</span><audio src={src} controls preload="none" /></div>
    </div>
  )
}

export function VideoItem({ v }) {
  return (
    <figure className="mv__fig">
      {v.type === 'youtube' && <YouTube id={v.id} title={v.title} />}
      {v.type === 'local' && <LocalVideo {...v} />}
      {v.type === 'audio' && <Audio src={v.src || v.file} title={v.title} />}
      {v.title && v.type !== 'audio' && <figcaption>{v.title}</figcaption>}
    </figure>
  )
}

// Visionneuse plein cadre : image à sa proportion d'origine, flèches / clavier
export function Lightbox({ images, index, onClose, onIndex }) {
  const im = images[index]
  const go = (d) => onIndex((index + d + images.length) % images.length)
  return (
    <div className="lb" onClick={onClose} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }} tabIndex={0} ref={(n) => n && n.focus()}>
      <img src={im.src} alt={im.alt} onClick={(e) => e.stopPropagation()} draggable="false" />
      <button className="lb__x" onClick={onClose} aria-label="Fermer">×</button>
      {images.length > 1 && (
        <>
          <button className="lb__n lb__n--l" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Précédent">‹</button>
          <button className="lb__n lb__n--r" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Suivant">›</button>
        </>
      )}
      <p onClick={(e) => e.stopPropagation()}>{im.alt} · {index + 1}/{images.length}</p>
    </div>
  )
}
