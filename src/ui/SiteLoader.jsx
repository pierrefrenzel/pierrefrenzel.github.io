import { Lockup } from '../site/BrandMark'

// Loader du nouveau site : fond menthe, logo animé en boucle, barre bleue épaisse. `value` ∈ [0, 1] ; sans valeur = chargement du module.
export default function SiteLoader({ value, error, leaving = false, onGone }) {
  const pct = Math.round((value ?? 0) * 100)
  return (
    <div className={`sl${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite" onTransitionEnd={(e) => e.target === e.currentTarget && leaving && onGone?.()}>
      <div className="sl__inner">
        <div className="sl__mark"><Lockup size={96} animate loop /></div>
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
