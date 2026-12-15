import { useEffect, useRef, useSyncExternalStore } from 'react'
import { subscribe, getSnapshot, leave } from '../state/focus'
import { music } from '../state/music'
import PostItNote from './PostItNote'
import NotebookForm from './NotebookForm'
import MusicPlayer from './MusicPlayer'
import SportReader from './SportReader'
import CvReader from './CvReader'
import { cvReader } from '../state/cvReader'
import { sport } from '../state/sport'
import { useIsMobile } from '../hooks/useIsMobile'
import { INTERACTIONS } from '../config/interactions'

// Interface DOM par-dessus la scène : bouton de retour, panneau des vues rapprochées, étiquette au survol.
export default function Overlay() {
  const { active, phase, hover, note, ready } = useSyncExternalStore(subscribe, getSnapshot)
  const label = useRef()
  const mouse = useRef({ x: 0, y: 0 })
  const compact = useIsMobile()
  const m = useSyncExternalStore(music.subscribe, music.getState)

  // Scroll bloqué pendant une vue rapprochée.
  useEffect(() => {
    document.documentElement.classList.toggle('is-focus', active !== null)
    if (active !== 'watch') sport.close()
    if (active !== 'cv') cvReader.close()
  }, [active])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && (cvReader.getState().open ? cvReader.close() : sport.getState().open ? sport.close() : leave())
    window.addEventListener('keydown', onKey)
    document.addEventListener('note-close', leave)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('note-close', leave)
    }
  }, [])

  // Étiquette qui suit la souris + curseur main. Elle reste toujours entièrement dans la fenêtre :
  // elle passe à gauche / au-dessus du curseur quand elle dépasserait le bord.
  const place = () => {
    const el = label.current
    if (!el) return
    const { x, y } = mouse.current
    const w = el.offsetWidth, h = el.offsetHeight, m = 8
    let px = x + 16, py = y + 14
    if (px + w > window.innerWidth - m) px = x - w - 16
    if (py + h > window.innerHeight - m) py = y - h - 14
    el.style.transform = `translate(${Math.max(m, px)}px, ${Math.max(m, py)}px)`
  }
  useEffect(() => {
    document.body.style.cursor = hover ? 'pointer' : ''
    const move = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY }
      place()
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [hover])
  useEffect(place, [hover?.label])

  const cfg = active && INTERACTIONS[active]
  const isNote = active === 'postit'
  const show = !isNote && (phase === 'focused' || phase === 'entering')

  return (
    <>
      <div ref={label} className={`hover-label${hover ? ' is-on' : ''}`}>{hover?.label}</div>

      <button className={`back${show ? ' is-on' : ''}`} onClick={leave} tabIndex={show ? 0 : -1}>
        <span aria-hidden="true">←</span> Retour au bureau
      </button>

      {cfg && cfg.kind === 'view' && !cfg.noPanel && (
        <aside className={`panel${phase === 'focused' ? ' is-on' : ''}`}>
          <h2>{cfg.title}</h2>
          {cfg.download ? (
            <>
              {active === 'cv' && <button className="panel__btn" onClick={() => cvReader.open()}>Lire le CV en grand</button>}{' '}
              <a className="panel__btn" href={`${import.meta.env.BASE_URL}${cfg.download.href}`} download={cfg.download.name || true}>{cfg.download.label}</a>
            </>
          ) : (
            <p>Interface à venir.</p>
          )}
        </aside>
      )}
      {compact && (
        <div className={`nb-sheet${active === 'notebook' && ready ? ' is-on' : ''}`} aria-hidden={!(active === 'notebook' && ready)}>
          {active === 'notebook' && ready && <NotebookForm sheet />}
        </div>
      )}

      {isNote && note && <PostItNote origin={note} phase={phase} />}

      <div className={`toast${m.toast ? ' is-on' : ''}`} role="status">{m.toast?.text}</div>
      <MusicPlayer />
      <SportReader />
      <CvReader />
    </>
  )
}
