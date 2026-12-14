// Projets du portfolio — source : dossier « portfolio 3d - content » (voir docs/CONTENT_INVENTORY.md).
// Pour ajouter / modifier un projet : éditer ce fichier. Médias : scripts/media_selection.py puis `python3 scripts/build_media.py`.
//  cats    : catégories (la première = catégorie affichée sur la carte)
//  layout  : 'video' (lecteur en vedette) · 'gallery' (grande galerie) · 'web' (captures + démo) · 'game' (vidéos + captures)
//  videos  : { type: 'youtube', id, title } · { type: 'local', file, poster, title } · { type: 'audio', file, title }
import media from './media.json'

const BASE = import.meta.env.BASE_URL
const abs = (p) => `${BASE}${p}`
const P = (id, d) => {
  const m = media[id] || { images: [], posters: {} }
  return {
    role: [], tools: [], challenges: [], skills: [], links: [], videos: [], docs: [], ...d, id,
    thumb: abs(m.thumb),
    images: m.images.map((i) => ({ ...i, src: abs(i.src) })),
    videos: (d.videos || []).map((v) => (v.type === 'youtube' ? v : { ...v, src: abs(`projects/${id}/${v.file}`), poster: v.poster ? abs(m.posters[v.poster] || v.poster) : undefined })),
    docs: (d.docs || []).map((x) => ({ ...x, href: abs(`projects/${id}/${x.file}`) })),
  }
}

export const CATEGORIES = [
  { id: 'all', label: 'Tous' },
  { id: 'web', label: 'Développement web' },
  { id: 'game', label: 'Interactif & jeux' },
  { id: 'video', label: 'Audiovisuel' },
  { id: 'motion', label: 'Motion design' },
  { id: 'design', label: 'Design' },
]
export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]))

export const PROJECTS = [
  P('marathon-mmi-2025', {
    title: 'Marathon MMI 2025 — Prix de la meilleure production audiovisuelle',
    tagline: 'Une vidéo tournée en équipe, sur place, dans une boutique, un atelier et une concession Mercedes. Elle a remporté le prix de la meilleure production audiovisuelle.',
    cats: ['video'], layout: 'video', period: 'Marathon MMI 2025',
    intro: [
      'Au cours du Marathon MMI 2025, la vidéo que j’ai réalisée avec mon équipe a remporté le prix de la meilleure production audiovisuelle.',
      'Nous nous sommes déplacés avec le matériel pour filmer directement dans les locaux du client : la boutique, l’atelier, puis la concession Mercedes.',
      'En parallèle, un site web et des affiches ont été réalisés par le reste de l’équipe. De mon côté, je me suis concentré sur la partie vidéo.',
    ],
    role: [
      'Tournage sur site : boutique, atelier et concession Mercedes, avec le matériel de l’équipe.',
      'Partie vidéo du projet, de la prise de vue jusqu’au rendu final.',
    ],
    skills: ['Tournage', 'Réalisation', 'Montage', 'Travail en équipe'],
    links: [{ label: 'Publication LinkedIn', url: 'https://lnkd.in/p/gY_Fjynv' }],
    videos: [
      { type: 'youtube', id: 'fdbihpp6vFo', title: 'La vidéo primée' },
      { type: 'local', file: 'boutique.mp4', poster: 'boutique', title: 'Tournage en boutique' },
      { type: 'local', file: 'mercedes.mp4', poster: 'mercedes', title: 'Tournage chez Mercedes' },
    ],
  }),
]
