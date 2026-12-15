import { useEffect, useRef, useState } from 'react'
import { rich } from '../utils/rich'
import { BeforeAfter, Review } from './Extras'
import { CATEGORY_LABEL } from '../data/projects'

// Les médias ne se chargent qu'au clic : miniature YouTube puis iframe, <video preload="none">, <audio preload="none">.
function Video({ v }) {
  const [on, setOn] = useState(false)
  if (v.type === 'audio') return <div className="pm__audio"><b>♪</b><div><span>{v.title}</span><audio src={v.src} controls preload="none" /></div></div>
  return (
    <figure className="pm__fig">
      <div className="pm__video">
        {v.type === 'youtube' ? (
          on ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            : <button className="pm__facade" onClick={() => setOn(true)} aria-label={`Lire : ${v.title}`}><img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" /><i /></button>
        ) : <video src={v.src} poster={v.poster} controls playsInline preload="none" aria-label={v.title} />}
      </div>
      {v.title && <figcaption>{v.title}</figcaption>}
    </figure>
  )
}

function Lightbox({ images, index, onIndex, onClose }) {
  const im = images[index]
  const go = (d) => onIndex((index + d + images.length) % images.length)
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  })
  return (
    <div className="lbx" onClick={onClose} role="dialog" aria-label="Image agrandie">
      <img src={im.src} alt={im.alt} onClick={(e) => e.stopPropagation()} />
      <button className="lbx__x" onClick={onClose} aria-label="Fermer">×</button>
      {images.length > 1 && <>
        <button className="lbx__n lbx__n--l" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Précédent">‹</button>
        <button className="lbx__n lbx__n--r" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Suivant">›</button>
      </>}
      <p onClick={(e) => e.stopPropagation()}>{im.alt} · {index + 1}/{images.length}</p>
    </div>
  )
}

const List = ({ title, items }) => items.length > 0 && <section><h3>{title}</h3><ul className="pm__list">{items.map((t, i) => <li key={i}>{rich(t)}</li>)}</ul></section>
const Chips = ({ title, items }) => items.length > 0 && <section><h3>{title}</h3><ul className="chips">{items.map((t) => <li key={t}>{t}</li>)}</ul></section>

export default function ProjectModal({ p, onClose }) {
  const [lb, setLb] = useState(null)
  const box = useRef()
  useEffect(() => {
    const prev = document.activeElement
    document.documentElement.classList.add('site-lock')
    box.current?.focus()
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => {
      window.removeEventListener('keydown', k)
      document.documentElement.classList.remove('site-lock')
      prev?.focus?.()
    }
  }, [onClose])

  return (
    <div className="pm" onClick={onClose}>
      <article className="pm__box" data-cat={p.cats[0]} ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={p.title} onClick={(e) => e.stopPropagation()}>
        <button className="pm__close" onClick={onClose} aria-label="Fermer">×</button>
        <header className="pm__head">
          <div className="pm__tags">{p.cats.map((c) => <span key={c} className={`tag tag--${c}`}>{CATEGORY_LABEL[c]}</span>)}<small>{p.period}</small></div>
          <h2>{p.title}</h2>
          <p className="pm__tag">{rich(p.tagline)}</p>
        </header>
        <div className={`pm__body pm__body--${p.layout}`}>
          <div className="pm__media">
            <BeforeAfter items={p.compare} />
            {p.videos.map((v, i) => <Video key={i} v={v} />)}
            {p.images.length > 0 && p.images[0].t && (
              <section className="works" aria-label="Mes réalisations">
                <h3 className="ba__h">Mes réalisations</h3>
                {p.images.map((im, i) => (
                  <figure key={im.src} className="works__it">
                    <figcaption className="ba__t">{im.t}</figcaption>
                    <button onClick={() => setLb(i)} aria-label={`Agrandir : ${im.t}`}>
                      <img src={im.src} alt={im.alt} width={im.w} height={im.h} loading="lazy" decoding="async" />
                    </button>
                    <p className="ba__cap">{rich(im.cap)}</p>
                  </figure>
                ))}
              </section>
            )}
            {p.images.length > 0 && !p.images[0].t && (
              <div className="pm__shots">
                {p.images.map((im, i) => (
                  <button key={im.src} onClick={() => setLb(i)} aria-label={`Agrandir : ${im.alt}`}>
                    <img src={im.src} alt={im.alt} width={im.w} height={im.h} loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="pm__text">
            {p.intro.map((t, i) => <p key={i}>{rich(t)}</p>)}
            <Review r={p.review} />
            <List title="Ce que j’ai réalisé" items={p.role} />
            <List title="Difficultés et enseignements" items={p.challenges} />
            <Chips title="Outils" items={p.tools} />
            <Chips title="Compétences" items={p.skills} />
            {(p.links.length > 0 || p.docs.length > 0) && (
              <section><h3>Liens</h3><div className="row">
                {p.links.map((l) => <a key={l.url} className="btn btn--sm btn--blue" href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
                {p.docs.map((d) => <a key={d.href} className="btn btn--sm" href={d.href} target="_blank" rel="noreferrer">{d.label}</a>)}
              </div></section>
            )}
          </div>
        </div>
      </article>
      {lb !== null && <Lightbox images={p.images} index={lb} onIndex={setLb} onClose={() => setLb(null)} />}
    </div>
  )
}
