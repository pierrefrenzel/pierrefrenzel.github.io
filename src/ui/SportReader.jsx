import { useSyncExternalStore, useState } from 'react'
import { sport } from '../state/sport'
import { ACTIVITIES } from '../data/sport'
import './screens/watch.css'

// Panneau de lecture agrandi : ouvert depuis la montre quand le contenu dépasse la taille du cadran.
export default function SportReader() {
  const { open } = useSyncExternalStore(sport.subscribe, sport.getState)
  const [play, setPlay] = useState(false)
  const a = ACTIVITIES.find((x) => x.id === open)
  return (
    <div className={`sr${a ? ' is-on' : ''}`} onClick={sport.close} aria-hidden={!a}>
      {a && (
        <article className="sr__box" style={{ '--h': a.hue }} onClick={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()} role="dialog" aria-label={a.name}>
          <button className="sr__x" onClick={sport.close} aria-label="Fermer">×</button>
          <div className="sr__text">
            <p className="sr__kick">Sport</p>
            <h2>{a.name}</h2>
            <p className="sr__lead">{a.lead}</p>
            {a.figures.length > 0 && <div className="sr__figs">{a.figures.map((f) => <div key={f.v}><b>{f.v}</b><span>{f.l}</span></div>)}</div>}
            {a.text.map((t, i) => <p key={i}>{t}</p>)}
            {a.link && <a className="sr__link" href={a.link.url} target="_blank" rel="noreferrer">{a.link.label} ↗</a>}
          </div>
          <div className="sr__media">
            {a.video && (play
              ? <video className={a.video.vertical ? 'is-v' : ''} src={a.video.src} poster={a.video.poster} controls autoPlay playsInline />
              : <button className={`sr__poster${a.video.vertical ? ' is-v' : ''}`} onClick={() => setPlay(true)}><img src={a.video.poster} alt="" loading="lazy" /><i /><span>{a.video.title}</span></button>)}
            {a.photos.map((im) => <img key={im.src} src={im.src} alt={im.alt} width={im.w} height={im.h} loading="lazy" decoding="async" />)}
          </div>
        </article>
      )}
    </div>
  )
}
