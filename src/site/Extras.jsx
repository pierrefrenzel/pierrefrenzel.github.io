import { rich } from '../utils/rich'

// Comparaisons avant / après : deux images côte à côte, étiquetées, avec une courte explication.
export function BeforeAfter({ items }) {
  if (!items?.length) return null
  return (
    <section className="ba" aria-label="Avant et après">
      <h3 className="ba__h">Avant / après</h3>
      {items.map((c) => (
        <figure key={c.t} className="ba__pair">
          <figcaption><b>{c.t}</b>{c.note && <span> · {rich(c.note)}</span>}</figcaption>
          <div className="ba__row">
            <div className="ba__side"><i>Avant</i><img src={c.before.src} alt={`${c.t}, avant : ${c.before.alt}`} width={c.before.w} height={c.before.h} loading="lazy" decoding="async" /></div>
            <div className="ba__side ba__side--after"><i>Après</i><img src={c.after.src} alt={`${c.t}, après : ${c.after.alt}`} width={c.after.w} height={c.after.h} loading="lazy" decoding="async" /></div>
          </div>
        </figure>
      ))}
    </section>
  )
}

// Avis de l'entreprise (fiche d'évaluation) : note moyenne, citation et points forts.
export function Review({ r }) {
  if (!r) return null
  return (
    <aside className="rv" aria-label="Évaluation de l’entreprise">
      <p className="rv__score"><b>{r.score}</b><span>{r.scoreNote}</span></p>
      <blockquote className="rv__q">« {r.text} »</blockquote>
      {r.points?.length > 0 && <ul className="rv__pts">{r.points.map((t) => <li key={t}>« {t} »</li>)}</ul>}
      <p className="rv__by">{r.by}</p>
    </aside>
  )
}
