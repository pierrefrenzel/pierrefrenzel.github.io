// Logo de Pierre : un P dont le creux est un curseur citron (l'icône), et le nom « pierre frenzel. » (la signature).
// `animate` joue l'apparition : le curseur arrive, clique, le P naît autour de lui, puis le nom s'écrit.
const CURSOR = '46,24 46,61.4 55.9,52.6 62.5,68 68,65.8 61.4,50.4 74.6,50.4'

export function Mark({ size, animate = false, title }) {
  return (
    <svg className={`bm-mark${animate ? ' bm-anim' : ''}`} viewBox="0 0 120 120" width={size} height={size} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} aria-label={title}>
      <path className="bm-p" fill="currentColor" d="M22 106 V14 H62 A33 33 0 0 1 62 80 H42 V106 Z" />
      <circle className="bm-ring" cx="46" cy="24" r="10" fill="none" stroke="var(--lime)" strokeWidth="3" />
      <polygon className="bm-cur" points={CURSOR} fill="var(--lime)" stroke="var(--forest)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function Lockup({ size, animate = false, loop = false, word = true }) {
  return (
    <span className={`bm${word ? ' bm--word' : ''}${loop ? ' bm--loop' : ''}`} style={size ? { '--bm': `${size}px` } : undefined}>
      <Mark animate={animate} />
      {word && (
        <span className={`bm-word${animate ? ' bm-anim' : ''}`} aria-hidden="true">
          pierre<br />frenzel<i className="bm-dot" />
        </span>
      )}
    </span>
  )
}
