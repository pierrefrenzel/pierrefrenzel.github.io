// Contenu du site. Sources : CV de Pierre (PDF) et README du dossier « portfolio 3d - content ».
export const NAV = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'apropos', label: 'À propos' },
  { id: 'projets', label: 'Projets' },
  { id: 'contact', label: 'Contact' },
  { id: 'cv', label: 'CV' },
]

export const CONTACT_INFO = {
  email: 'pierre.frenzel.pro@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pierre-frenzel-4b0921292/',
}

export const INTERNSHIP = 'du 1er février au 23 avril 2027'

export const WHAT = [
  { t: 'Web', d: 'Maquettes, intégration, API', c: 'sky' },
  { t: 'Vidéo', d: 'Tournage, montage, étalonnage', c: 'sun' },
  { t: 'Motion design', d: 'Animations sous After Effects', c: 'pink' },
  { t: 'Design', d: 'Logos, affiches, identités', c: 'mint' },
  { t: 'Jeux', d: 'Petits jeux avec Phaser', c: 'coral' },
]

export const TIMELINE = [
  { when: '2025 – 2026', title: 'Stage — Lycée Les Buissonnets, Capestang', text: 'Refonte de l’ensemble de la communication de l’établissement, en autonomie : identité visuelle, supports print, motion design et site web.', tone: 'coral' },
  { when: '2023 – 2024', title: 'Surveillant de baignade (BNSSA) — Camping Captun Lou Village', text: 'Surveiller, aider, guider, soigner.', tone: 'sky' },
  { when: '2022 – 2023', title: 'Manœuvre maçonnerie — Bouhaleb Construction', text: 'Monter des murs en pierre, contrôler les aplombs et les alignements, préparer le mortier.', tone: 'sun' },
]

export const STUDIES = [
  { when: '2025 – 2026', title: 'BUT MMI, 3ᵉ année', text: 'Semestre 5 au Cégep de Saint-Jérôme (Canada), semestre 6 en France.' },
  { when: '2024 – 2025', title: 'BUT MMI, 2ᵉ année', text: 'IUT de Béziers.' },
  { when: '2023 – 2024', title: 'BNSSA et PSE2', text: 'Croix Blanche de Béziers.' },
  { when: '2022 – 2023', title: 'Baccalauréat général', text: 'Lycée Jean Moulin, Pézenas.' },
]

export const SKILLS = [
  { group: 'Développement', items: ['JavaScript', 'PHP', 'MySQL', 'C#', 'Unity', 'WordPress'] },
  { group: 'Création', items: ['Figma', 'Photoshop', 'Illustrator', 'After Effects', 'Premiere Pro'] },
  { group: 'Savoir-être', items: ['Analyser', 'Prendre des initiatives', 'Travailler en équipe', 'S’adapter', 'Gérer le stress'] },
]

export const LANGS = [{ name: 'Anglais', level: 'B2' }, { name: 'Espagnol', level: 'A2' }]
export const INTERESTS = ['Course à pied', 'Natation', 'Escalade', 'Musculation', 'Jeux vidéo', 'Films', 'Voyages', 'Moto', 'Cuisine', 'Danse']

// Mentions légales : à compléter avec l'hébergeur réel une fois le site mis en ligne (nom, adresse, téléphone).
// Tant que `host.name` est vide, la page indique que l'hébergeur sera précisé à la mise en ligne.
export const LEGAL = {
  publisher: 'Pierre Frenzel',
  status: 'Étudiant (BUT MMI, IUT de Béziers). Site personnel à but non lucratif.',
  host: { name: '', address: '', phone: '' },
}
