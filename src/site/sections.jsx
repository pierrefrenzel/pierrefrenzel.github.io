import { useState } from 'react'
import { CONTACT_INFO, INTERESTS, INTERNSHIP, LANGS, SKILLS, WHAT } from './data'
import { CATEGORIES, CATEGORY_LABEL, PROJECTS } from '../data/projects'
import ProjectModal from './ProjectModal'

const BASE = import.meta.env.BASE_URL
const CV_PDF = `${BASE}cv/CV_FRENZEL_PIERRE.pdf`

export function Home({ compact, onTour, onPrefetch, go }) {
  return (
    <section id="accueil" className="sec hero">
      <span className="sticker sticker--code" aria-hidden="true">&lt;/&gt;</span>
      <span className="sticker sticker--play" aria-hidden="true">▶ REC</span>
      <span className="sticker sticker--aa" aria-hidden="true">UI</span>
      <span className="sticker sticker--3d" aria-hidden="true">3D</span>
      <div className="wrap hero__grid">
        <div>
          <p className="eyebrow">BUT MMI · 3ᵉ année · IUT de Béziers</p>
          <h1>Salut, moi c’est <mark>Pierre</mark>.</h1>
          <p className="lead">Étudiant en Métiers du Multimédia et de l’Internet, j’aime toucher à tout : sites web, vidéo, motion, design, jeux. Je cherche un stage où je peux faire un peu de tout, {INTERNSHIP}.</p>
          <div className="row">
            <a className="btn btn--blue" href="#projets" onClick={go('projets')}>Voir mes projets</a>
            <a className="btn" href={CV_PDF} download>Télécharger mon CV</a>
          </div>
        </div>
        <aside className="tour">
          <span className="tour__tag">Nouveau</span>
          <h2>Visite 3D de mon bureau</h2>
          {compact ? (
            <p>La visite 3D est pensée pour ordinateur. Ouvrez ce site sur un écran large pour entrer dans mon bureau.</p>
          ) : (
            <>
              <p>Chaque objet du bureau ouvre une partie de mon travail : l’ordinateur pour les projets, le carnet pour me contacter, la montre pour le sport.</p>
              <button className="btn btn--sun" onClick={onTour} onPointerEnter={onPrefetch} onFocus={onPrefetch}>Entrer dans le bureau 3D →</button>
            </>
          )}
        </aside>
      </div>
      <div className="wrap what">
        {WHAT.map((w) => (
          <div key={w.t} className={`what__item what__item--${w.c}`}><b>{w.t}</b><span>{w.d}</span></div>
        ))}
      </div>
    </section>
  )
}

export function About() {
  return (
    <section id="apropos" className="sec">
      <div className="wrap">
        <h2 className="title">À propos</h2>
        <div className="about">
          <figure className="about__photo">
            <img src={`${BASE}about/pierre.webp`} alt="Pierre Frenzel" width="720" height="987" loading="lazy" decoding="async" />
          </figure>
          <div className="about__text">
            <p className="big">Curieux de tout, toujours en train d’essayer quelque chose de nouveau.</p>
            <p>Je m’appelle Pierre Frenzel. Je suis en troisième année de BUT Métiers du Multimédia et de l’Internet (MMI) à l’IUT de Béziers. Mon semestre 5 s’est déroulé au Cégep de Saint-Jérôme, au Canada ; le semestre 6 se passe en France, avec un stage {INTERNSHIP}.</p>
            <p>En trois ans, j’ai vu énormément de choses, autant en création numérique qu’en développement web. Je ne veux pas choisir trop tôt : j’aime passer de l’idée à quelque chose qui fonctionne, que ce soit intégrer une maquette, brancher une API, monter une vidéo ou imaginer un petit jeu. Faire de la communication me plairait tout autant, par exemple créer un logo et une identité visuelle, ou réaliser des animations sous After Effects.</p>
            <p className="ai"><b>L’intelligence artificielle me passionne.</b> Je teste les différentes IA qui existent, je fais des essais et je m’en sers dans mes projets personnels pour voir ce qu’elles savent vraiment faire. Mes amis vous diront que je pourrais en parler pendant des heures.</p>
          </div>
        </div>

        <div className="skills">
          {SKILLS.map((g, i) => (
            <div key={g.group} className={`sk sk--${['blue', 'coral', 'mint'][i]}`}>
              <h3>{g.group}</h3>
              <ul className="chips">{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
          <div className="sk sk--sun">
            <h3>Langues</h3>
            <ul className="chips">{LANGS.map((l) => <li key={l.name}>{l.name} · {l.level}</li>)}</ul>
            <h3 className="mt">Centres d’intérêt</h3>
            <ul className="chips">{INTERESTS.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Projects() {
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState(null)
  const list = PROJECTS.filter((p) => cat === 'all' || p.cats.includes(cat))
  const project = PROJECTS.find((p) => p.id === open)
  return (
    <section id="projets" className="sec">
      <div className="wrap">
        <h2 className="title">Projets</h2>
        <p className="intro">{PROJECTS.length} projets réalisés pendant mes trois années de BUT MMI, en solo ou en équipe.</p>
        <div className="filters" role="tablist" aria-label="Catégories">
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'is-on' : ''} onClick={() => setCat(c.id)}>{c.label}</button>
          ))}
        </div>
        <ul className="grid">
          {list.map((p) => (
            <li key={p.id}>
              <button className="pcard" onClick={() => setOpen(p.id)}>
                <span className="pcard__img"><img src={p.thumb} alt="" width="800" height="450" loading="lazy" decoding="async" /></span>
                <span className={`tag tag--${p.cats[0]}`}>{CATEGORY_LABEL[p.cats[0]]}</span>
                <span className="pcard__name">{p.title}</span>
                <span className="pcard__desc">{p.tagline}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {project && <ProjectModal p={project} onClose={() => setOpen(null)} />}
    </section>
  )
}

export function Contact() {
  const [v, setV] = useState({ name: '', email: '', message: '' })
  const ok = v.name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()) && v.message.trim().length > 9
  const href = `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(`Contact portfolio — ${v.name.trim()}`)}&body=${encodeURIComponent(`${v.message.trim()}\n\n${v.name.trim()}\n${v.email.trim()}`)}`
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  return (
    <section id="contact" className="sec">
      <div className="wrap">
        <h2 className="title">Contact</h2>
        <div className="contact">
          <div>
            <p className="big">Un stage, un projet, une question ? Écrivez-moi.</p>
            <ul className="links">
              <li><a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a></li>
              <li><a href={CONTACT_INFO.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></li>
            </ul>
          </div>
          <form className="form" onSubmit={(e) => e.preventDefault()}>
            <label>Nom<input value={v.name} onChange={set('name')} autoComplete="name" /></label>
            <label>Adresse e-mail<input type="email" value={v.email} onChange={set('email')} autoComplete="email" /></label>
            <label>Message<textarea rows="5" value={v.message} onChange={set('message')} /></label>
            <a className={`btn btn--blue${ok ? '' : ' is-off'}`} href={ok ? href : undefined} aria-disabled={!ok}>Ouvrir mon e-mail</a>
            <small>Le bouton ouvre votre messagerie avec le message prêt à envoyer.</small>
          </form>
        </div>
      </div>
    </section>
  )
}

export function CvSection() {
  return (
    <section id="cv" className="sec">
      <div className="wrap cv">
        <div>
          <h2 className="title">CV</h2>
          <p className="big">Tout mon parcours sur une page.</p>
          <p>Formation, expériences, compétences et langues, à jour pour la recherche de stage {INTERNSHIP}.</p>
          <div className="row">
            <a className="btn btn--blue" href={CV_PDF} download>Télécharger le PDF</a>
            <a className="btn" href={CV_PDF} target="_blank" rel="noreferrer">Ouvrir dans un onglet</a>
          </div>
        </div>
        <a className="cv__paper" href={CV_PDF} target="_blank" rel="noreferrer" aria-label="Ouvrir le CV en PDF">
          <img src={`${BASE}cv/cv.webp`} alt="Aperçu du CV de Pierre Frenzel" width="1414" height="2000" loading="lazy" decoding="async" />
        </a>
      </div>
    </section>
  )
}
