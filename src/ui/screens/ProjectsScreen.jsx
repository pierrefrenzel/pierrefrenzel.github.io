import { useEffect, useRef, useState } from 'react'
import { rich, plain } from '../../utils/rich'
import { BeforeAfter, Review } from '../../site/Extras'
import { PROJECTS, CATEGORIES, CATEGORY_LABEL } from '../../data/projects'
import { VideoItem, Lightbox } from './Media'
import './screens.css'

const stop = (e) => e.stopPropagation()

const Chips = ({ items }) => <ul className="pc__chips">{items.map((t) => <li key={t}>{t}</li>)}</ul>
const Block = ({ title, children }) => <section className="pc__sec"><h3>{title}</h3>{children}</section>

function Detail({ p, onLightbox }) {
  const gallery = p.layout === 'gallery'
  const media = (
    <div className={`pc__media pc__media--${p.layout}`}>
      {p.videos.map((v, i) => <VideoItem key={i} v={v} />)}
      {p.images.length > 0 && (
        <div className={gallery ? 'pc__masonry' : 'pc__shots'} style={gallery && p.cols ? { columns: p.cols } : undefined}>
          {p.images.map((im, i) => (
            <button key={im.src} className="pc__shot" onClick={() => onLightbox(i)} aria-label={`Agrandir : ${im.alt}`}>
              <img src={im.src} alt={im.alt} width={im.w} height={im.h} loading="lazy" decoding="async" draggable="false" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
  const text = (
    <div className="pc__text">
      <p className="pc__meta">{CATEGORY_LABEL[p.cats[0]]} · {p.period}</p>
      <h2>{p.title}</h2>
      <p className="pc__tagline">{rich(p.tagline)}</p>
      {p.intro.map((t, i) => <p key={i}>{rich(t)}</p>)}
      <Review r={p.review} />
      <BeforeAfter items={p.compare} />
      {p.role.length > 0 && <Block title="Ce que j’ai réalisé"><ul className="pc__list">{p.role.map((t, i) => <li key={i}>{rich(t)}</li>)}</ul></Block>}
      {p.challenges.length > 0 && <Block title="Difficultés et enseignements"><ul className="pc__list">{p.challenges.map((t, i) => <li key={i}>{t}</li>)}</ul></Block>}
      {p.tools.length > 0 && <Block title="Outils"><Chips items={p.tools} /></Block>}
      {p.skills.length > 0 && <Block title="Compétences"><Chips items={p.skills} /></Block>}
      {(p.links.length > 0 || p.docs.length > 0) && (
        <Block title="Liens">
          <div className="pc__links">
            {p.links.map((l) => <a key={l.url} className="pc__link" href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>)}
            {p.docs.map((d) => <a key={d.href} className="pc__link pc__link--alt" href={d.href} target="_blank" rel="noreferrer">{d.label}</a>)}
          </div>
        </Block>
      )}
    </div>
  )
  return gallery ? <div className="pc__detail pc__detail--gallery" onWheel={stop} onTouchMove={stop}>{text}{media}</div> : <div className="pc__detail" onWheel={stop} onTouchMove={stop}>{media}{text}</div>
}

// Interface affichée sur l'écran du PC (900 × 570 px, ratio de l'écran 0,30 × 0,19 m).
export default function ProjectsScreen({ reset = false }) {
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState(null)
  const [lb, setLb] = useState(null)
  const detail = useRef()
  // Retour vers le bureau : galerie d'accueil, identique à l'écran en vue globale
  useEffect(() => {
    if (reset) { setCat('all'); setOpen(null); setLb(null) }
  }, [reset])
  const list = PROJECTS.filter((p) => cat === 'all' || p.cats.includes(cat))
  const project = PROJECTS.find((p) => p.id === open)
  const openProject = (id) => { setLb(null); setOpen(id) }

  return (
    <div className="pc">
      <header className="pc__bar">
        <span className="pc__dots"><i /><i /><i /></span>
        <span className="pc__title">{project ? project.title : 'Projets'}</span>
        {project && <button className="pc__back" onClick={() => { setOpen(null); setLb(null) }}>← Tous les projets</button>}
      </header>

      {!project ? (
        <>
          <nav className="pc__tabs" aria-label="Catégories">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={c.id === cat ? 'is-on' : ''} onClick={() => setCat(c.id)}>{c.label}</button>
            ))}
          </nav>
          <div className="pc__grid" onWheel={stop} onTouchMove={stop}>
            {list.map((p) => (
              <button key={p.id} className="card" onClick={() => openProject(p.id)}>
                <span className="card__thumb">
                  <img src={p.thumb} alt="" width="800" height="450" loading="lazy" decoding="async" draggable="false" />
                  <span className="card__over"><span>{plain(p.tagline)}</span><b>Ouvrir ›</b></span>
                </span>
                <span className="card__meta">{CATEGORY_LABEL[p.cats[0]]}</span>
                <span className="card__name">{p.title}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="pc__wrap" ref={detail}>
          <Detail p={project} onLightbox={setLb} />
          {lb !== null && <Lightbox images={project.images} index={lb} onClose={() => setLb(null)} onIndex={setLb} />}
        </div>
      )}
    </div>
  )
}
