import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { music } from '../state/music'
import './musicplayer.css'

// Mini-lecteur global, monté une seule fois à la racine : indépendant des vues de la scène.
// Repos : petite pastille. Survol (souris) / toucher (tactile) : elle s'élargit et montre Lecture-Pause et Stop.
export default function MusicPlayer() {
  const m = useSyncExternalStore(music.subscribe, music.getState)
  const [open, setOpen] = useState(false)
  const root = useRef()
  const idle = useRef()

  // Tactile : se referme toute seule, ou en touchant ailleurs
  const arm = () => {
    clearTimeout(idle.current)
    idle.current = setTimeout(() => setOpen(false), 4500)
  }
  useEffect(() => {
    if (!open) return
    const away = (e) => !root.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])
  useEffect(() => () => clearTimeout(idle.current), [])

  if (!m.hasTracks) return null
  const act = (fn) => (e) => {
    e.stopPropagation()
    fn()
    arm()
  }
  return (
    <div
      ref={root}
      className={`mp${open ? ' is-open' : ''}${m.playing ? ' is-playing' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        type="button"
        className="mp__icon"
        aria-label={open ? 'Réduire le lecteur' : 'Ouvrir le lecteur de musique'}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o)
          arm()
        }}
      >
        <span className="mp__eq" aria-hidden="true"><i /><i /><i /></span>
      </button>
      <div className="mp__body" aria-hidden={!open}>
        <button type="button" className="mp__btn" tabIndex={open ? 0 : -1} aria-label={m.playing ? 'Pause' : 'Lecture'} onClick={act(() => (m.playing ? music.pause() : music.play()))}>
          {m.playing ? (
            <svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M4 2h3v12H4zM9 2h3v12H9z" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M4 2.5v11l9-5.5z" /></svg>
          )}
        </button>
        <button type="button" className="mp__btn" tabIndex={open ? 0 : -1} aria-label="Stop" onClick={act(() => music.stop())}>
          <svg viewBox="0 0 16 16" width="14" height="14"><path fill="currentColor" d="M3.5 3.5h9v9h-9z" /></svg>
        </button>
        <span className="mp__title">{m.title}</span>
      </div>
    </div>
  )
}
