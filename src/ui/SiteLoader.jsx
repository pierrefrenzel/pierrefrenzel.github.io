// Loader du nouveau site : fond jaune, logo qui sort la tête, barre bleue épaisse. `value` ∈ [0, 1] ; sans valeur = chargement du module.
export default function SiteLoader({ value, error, leaving = false, onGone }) {
  const pct = Math.round((value ?? 0) * 100)
  return (
    <div className={`sl${leaving ? ' is-leaving' : ''}`} role="status" aria-live="polite" onTransitionEnd={(e) => e.target === e.currentTarget && leaving && onGone?.()}>
      <div className="sl__inner">
        <img className="sl__logo" src={`${import.meta.env.BASE_URL}brand/logo.png`} alt="Pierre" width="134" height="102" />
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
