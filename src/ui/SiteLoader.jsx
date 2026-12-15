import { useState } from 'react'
import { Lockup } from '../site/BrandMark'

// Début de l'animation du logo, partagé entre les loaders qui se succèdent (chargement du module puis de la scène),
// pour que l'animation continue au lieu de recommencer.
let start = 0
export const LOGO_MS = 2700
export const loaderElapsed = () => (start ? performance.now() - start : 0)

// Loader du nouveau site : fond menthe, logo animé (une fois, sans recommencer entre les deux loaders), barre bleue épaisse. `value` ∈ [0, 1] ; sans valeur = chargement du module.
export default function SiteLoader({ value, error, leaving = false, onGone }) {
  const [delay] = useState(() => {
    if (!start || performance.now() - start > 15000) start = performance.now()
    return -(performance.now() - start) / 1000
  })
  const pct = Math.round((value ?? 0) * 100)
  return (
    <div className={`sl${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite" onTransitionEnd={(e) => e.target === e.currentTarget && leaving && (start = 0, onGone?.())}>
      <div className="sl__inner">
        <div className="sl__mark" style={{ '--bm-delay': `${delay}s` }}><Lockup size={96} animate /></div>
        {error ? (
          <>
            <p className="sl__text">Impossible de charger la scène 3D.</p>
            <button className="sl__retry" onClick={() => window.location.reload()}>Réessayer</button>
          </>
        ) : (
          <>
            <div className="sl__bar"><span style={{ transform: `scaleX(${value ?? 0})` }} className={value === undefined ? 'is-wait' : ''} /></div>
            <p className="sl__text"><span>Je prépare mon bureau…</span><b>{value === undefined ? '' : `${pct} %`}</b></p>
          </>
        )}
      </div>
    </div>
  )
}
