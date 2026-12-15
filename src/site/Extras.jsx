import { rich } from '../utils/rich'

// Comparaisons avant / après : deux images côte à côte, étiquetées, avec une courte explication.
export function BeforeAfter({ items }) {
  if (!items?.length) return null
  return (
    <section className="ba" aria-label="Avant et après">
      <h3 className="ba__h">Avant / après</h3>
      {items.map((c) => (
        <figure key={c.t} className="ba__pair">
          <figcaption className="ba__t">{c.t}</figcaption>
          <div className="ba__row">
            {[['Avant', c.before, ''], ['Après', c.after, ' ba__side--after']].map(([lab, it, cls]) => (
              <div key={lab} className={'ba__side' + cls}>
                <i>{lab}</i>
                <div className="ba__img"><img src={it.src} alt={`${c.t}, ${lab.toLowerCase()} : ${it.alt}`} width={it.w} height={it.h} loading="lazy" decoding="async" /></div>
                {it.cap && <p className="ba__cap">{rich(it.cap)}</p>}
              </div>
            ))}
          </div>
          {c.note && <p className="ba__note"><b>Ce qui change :</b> {rich(c.note)}</p>}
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
