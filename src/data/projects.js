// Projets du portfolio — source : dossier « portfolio 3d - content » (voir docs/CONTENT_INVENTORY.md).
// Pour ajouter / modifier un projet : éditer ce fichier. Médias : scripts/media_selection.py puis `python3 scripts/build_media.py`.
//  cats    : catégories (la première = catégorie affichée sur la carte)
//  layout  : 'video' (lecteur en vedette) · 'gallery' (grande galerie) · 'web' (captures + démo) · 'game' (vidéos + captures)
//  videos  : { type: 'youtube', id, title } · { type: 'local', file, poster, title } · { type: 'audio', file, title }
import media from './media.json'

const BASE = import.meta.env.BASE_URL
const abs = (p) => (/^https?:/.test(p) ? p : `${BASE}${p}`)
const P = (id, d) => {
  const m = media[id] || { images: [], posters: {} }
  return {
    role: [], tools: [], challenges: [], skills: [], links: [], videos: [], docs: [], ...d, id,
    thumb: abs(m.thumb),
    images: m.images.map((i) => ({ ...i, src: abs(i.src) })),
    videos: (d.videos || []).map((v) => (v.type === 'youtube' ? v : { ...v, src: abs(`projects/${id}/${v.file}`), poster: v.poster ? abs(m.posters[v.poster] || v.poster) : undefined })),
    docs: (d.docs || []).map((x) => ({ ...x, href: abs(`projects/${id}/${x.file}`) })),
    compare: (d.compare || []).map((c) => ({ ...c, before: { ...c.before, src: abs(`projects/${id}/${c.before.src}`) }, after: { ...c.after, src: abs(`projects/${id}/${c.after.src}`) } })),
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
  P('stage-buissonnets', {
    title: 'Refonte de la communication — Lycée Les Buissonnets',
    tagline: 'Onze semaines, seul : logo, charte, print, motion design et site WordPress. L’équipe me décrit comme **le meilleur stagiaire qu’elle ait accueilli**, et mon passage a été **relayé par le Midi Libre**.',
    cats: ['design', 'web', 'motion'], layout: 'gallery', cols: 2, period: 'Stage · 7 avril – 19 juin 2026',
    intro: [
      'Stage de fin de deuxième année de BUT MMI au LEAP Les Buissonnets, à Capestang. L’établissement, spécialisé dans les services à la personne, faisait face à une baisse de ses effectifs et à une image vieillissante.',
      'Ma mission : repenser l’ensemble de sa communication visuelle et refondre son site, en autonomie et sans encadrement technique spécialisé.',
      'L’équipe de l’établissement me décrit comme **le meilleur stagiaire qu’elle ait accueilli**. Mon passage et le travail accompli ont aussi été **relayés dans le Midi Libre** (article du 22 juillet 2026, « Les Buissonnets fêtent la réussite des élèves »).',
    ],
    review: {
      score: '9,5 / 10',
      scoreNote: 'moyenne des 11 critères de la fiche d’évaluation de l’entreprise',
      text: 'C’est un stagiaire très fiable, force de proposition, que nous recommandons vivement pour la suite de son parcours.',
      points: ['Attitude professionnelle exemplaire, ponctuel, impliqué et très autonome.', 'Autonomie d’un vrai professionnel avec la rigueur de tenir les délais demandés.', 'Productions de grande qualité, directement exploitables.'],
      by: 'Fiche d’évaluation signée par le LEAP Les Buissonnets, 19 juin 2026',
    },
    compare: [
      { t: 'Logo', note: 'plusieurs logos utilisés en même temps, remplacés par **un logotype unique**.', before: { src: 'ba-logo-avant.webp', w: 580, h: 733, alt: 'quatre anciens logos différents' }, after: { src: 'img3.webp', w: 283, h: 392, alt: 'le nouveau logotype' } },
      { t: 'Flyer des portes ouvertes', note: 'l’ancien document Word remplacé par une création qui reprend le paysage et la collégiale.', before: { src: 'ba-flyer-avant.webp', w: 501, h: 698, alt: 'ancien flyer' }, after: { src: 'ba-flyer-apres.webp', w: 613, h: 859, alt: 'nouveau flyer 2026' } },
      { t: 'Plaquette du collège', note: 'plusieurs flyers hétérogènes regroupés dans une plaquette claire.', before: { src: 'ba-plaquette-avant.webp', w: 576, h: 432, alt: 'anciennes plaquettes imprimées' }, after: { src: 'ba-plaquette-apres.webp', w: 307, h: 430, alt: 'nouvelle plaquette du collège' } },
      { t: 'Catalogue des formations', note: 'refait de zéro.', before: { src: 'ba-catalogue-avant.webp', w: 429, h: 605, alt: 'ancienne couverture du catalogue' }, after: { src: 'ba-catalogue-apres.webp', w: 298, h: 421, alt: 'nouvelle couverture du catalogue' } },
      { t: 'Bannières des formations', note: 'une même charte pour toutes les filières.', before: { src: 'ba-bannieres-avant.webp', w: 900, h: 963, alt: 'anciennes bannières' }, after: { src: 'ba-bannieres-apres.webp', w: 900, h: 380, alt: 'nouvelles bannières' } },
      { t: 'Site internet', note: 'site WordPress **rebâti de zéro**, responsive, avec mentions légales et référencement.', before: { src: 'ba-site-avant.webp', w: 576, h: 346, alt: 'page d’accueil de l’ancien site' }, after: { src: 'ba-site-apres.webp', w: 574, h: 301, alt: 'page d’accueil du nouveau site' } },
    ],
    role: [
      'Nouveau logotype (recherches au crayon puis logo final) et charte graphique complète.',
      'Flyers des journées portes ouvertes, plaquette du collège (3 pages), plaquette du lycée (4 pages), catalogue des formations refait de zéro, bannières.',
      'Vidéo en motion design sur la taxe d’apprentissage, réalisée sur After Effects en quatre jours.',
      'Site WordPress de 20 pages conçu dès le départ pour le référencement naturel, de la structure à l’intégration des contenus.',
      'Tutoriels de prise en main pour l’équipe (publier un article, Popup Maker).',
    ],
    tools: ['WordPress', 'After Effects', 'SEO'],
    challenges: [
      'Mener de front des missions très différentes dans un délai court, en gérant échanges avec les équipes, validations et réunions.',
      'Avec le recul : aborder le site en « mobile first » plutôt que d’adapter les pages aux petits écrans après coup.',
    ],
    skills: ['Direction artistique', 'Identité visuelle', 'Print', 'Motion design', 'WordPress & SEO', 'Gestion de projet', 'Relation client'],
    links: [{ label: 'Site des Buissonnets', url: 'https://www.lesbuissonnets-capestang.org/' }, { label: 'Article du Midi Libre', url: 'https://www.midilibre.fr/2026/07/22/les-buissonnets-fetent-la-reussite-des-eleves-13478343.php' }],
    videos: [{ type: 'local', file: 'taxe.mp4', poster: 'taxe', title: 'Animation sur la taxe d’apprentissage' }, { type: 'youtube', id: '8fxYZtIVegk', title: 'Avant : visite de l’ancien site internet' }],
  }),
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
  P('marathon-gumover', {
    title: 'Marathon MMI — GumOver',
    tagline: 'Un brief client, quatre jours : vidéos, identité et un site réalisé en deux jours.',
    cats: ['video', 'web'], layout: 'video', period: 'Marathon MMI · IUT de Béziers',
    intro: [
      'Le Marathon MMI met les étudiants face à un vrai client : du lundi, jour de la rencontre, au jeudi, il faut tout livrer. Logo et charte graphique, vidéos et site internet ont été produits dans ce laps de temps très court.',
    ],
    role: [
      'Chef de groupe : seul à avoir le permis, j’ai conduit l’équipe sur les lieux de tournage et coordonné les journées.',
      'J’ai pris les initiatives sur le terrain : j’ai filmé moi-même et demandé à toute l’équipe de capter un maximum de plans, ce qui nous a donné autant de matière au montage. Force de proposition permanente en tant que chef de groupe.',
      'Face au manque d’implication d’un membre censé réaliser le site, j’ai développé seul le site gumover.fr en deux jours.',
    ],
    skills: ['Gestion d’équipe', 'Tournage', 'Développement web', 'Travail sous contrainte de temps'],
    links: [{ label: 'Le site GumOver', url: 'https://www.gumover.fr/' }, { label: 'Publication LinkedIn du client', url: 'https://lnkd.in/p/gWkwbMRZ' }],
    videos: [{ type: 'youtube', id: 'deIJuNYMJYU', title: 'Interview' }, { type: 'local', file: 'tuto.mp4', poster: 'tuto', title: 'Tutoriel montage' }],
  }),
  P('broll-perroquet', {
    title: 'B-Roll « Le Perroquet »',
    tagline: 'Un cocktail filmé comme une jungle lumineuse : lumière, matière et mouvement, sans un mot.',
    cats: ['video'], layout: 'video', period: 'R3.11 Audiovisuel · groupe de quatre',
    intro: [
      'Exercice de narration visuelle sans dialogue : une courte séquence de plans esthétiques et sensoriels. Nous avons choisi le Perroquet, cocktail du Sud (pastis et sirop de menthe), et imaginé un décor tamisé de plantes, comme en pleine forêt tropicale.',
      'Tournage en salle à l’IUT : Panasonic GH5 en V-Log (ISO 400, f/2.8, 1/50 s), deux sources de lumière, une lampe à main avec gélatine orange pour simuler le soleil à travers le feuillage, et une machine à fumée.',
    ],
    role: [
      'Participation à tout le tournage : j’ai installé et réglé la scène avec l’équipe et j’ai moi-même filmé des plans à la caméra (visible sur les photos du tournage).',
      'Post-production sur Premiere Pro : montage calé sur la musique et étalonnage.',
      'Colorimétrie : dominante verte et orangée pour renforcer l’ambiance tropicale.',
    ],
    tools: ['Premiere Pro', 'Panasonic GH5', 'V-Log'],
    challenges: ['Certains mouvements de caméra ne rendaient pas comme prévu (plan de la cuillère) : angles modifiés.', 'Lumière à équilibrer sans écraser les couleurs ni créer de reflets sur le verre.'],
    skills: ['Étalonnage', 'Montage rythmé', 'Mise en lumière', 'Pré-production et storyboard'],
    videos: [{ type: 'youtube', id: 'q_ca7AflEmI', title: 'Le Perroquet' }],
  }),
  P('pub-montre', {
    title: 'Publicité — montre connectée de luxe',
    tagline: 'Un homme élégant, une montre, et des salles de sport où il atterrit d’un clic.',
    cats: ['video'], layout: 'video', period: 'SAE 302 · groupe de cinq · une semaine',
    intro: [
      'Après plusieurs idées jugées trop complexes à tourner, nous avons retenu un scénario adapté à notre niveau : un homme élégant déclenche différentes activités sur sa montre et se retrouve instantanément dans une salle de sport, sur une machine différente à chaque changement.',
      'Nous nous sommes inspirés de publicités de salles de sport et de montres Garmin et Rolex. Le tournage a eu lieu dans deux salles de Béziers, Fitness Park et Keepcool, qui nous ont accueillis.',
    ],
    role: [
      'Acteur principal et force de proposition pendant le tournage.',
      'Recherche des inspirations publicitaires ; contact des salles de sport avec Arthur.',
      'Montage sur Premiere Pro : sound design, colorimétrie et plans supplémentaires pour dynamiser les séquences de sport.',
      'Idée de la transition luxe/sport : plan haché qui clignote avec un bruit de vieux projecteur.',
    ],
    tools: ['Premiere Pro'],
    challenges: ['Un projet mené en une semaine : certaines idées ambitieuses ont dû être abandonnées.', 'Bilan lucide : défauts d’éclairage sur le plan où je regarde la montre, et un After Effects final aurait été bienvenu.'],
    skills: ['Scénarisation', 'Tournage', 'Sound design', 'Colorimétrie', 'Travail d’équipe'],
    videos: [{ type: 'youtube', id: 'zNx36iwjhD8', title: 'La publicité' }, { type: 'youtube', id: 'c6-YMYVqBI4', title: 'Le montage expliqué' }],
  }),
  P('je-filme-ma-formation', {
    title: 'Je filme ma formation',
    tagline: 'Une vidéo de présentation du BUT MMI, sélectionnée pour la cérémonie au Grand Rex.',
    cats: ['video'], layout: 'video', period: 'Concours national · groupe de quatre',
    intro: [
      'Dans le cadre du concours national « Je filme ma formation », nous avons réalisé, en groupe de quatre, une vidéo de présentation de la formation MMI.',
      'L’objectif : faire découvrir notre filière de façon claire, dynamique et accessible, en valorisant les différentes compétences que nous y développons.',
      'Notre travail a été sélectionné pour la cérémonie officielle au Grand Rex, à Paris. Nous n’avons pas remporté de prix, mais l’expérience m’a permis de mener en équipe un projet vidéo complet.',
    ],
    skills: ['Écriture de scénario', 'Tournage', 'Montage', 'Rythme et narration', 'Travail d’équipe'],
    videos: [{ type: 'local', file: 'video.mp4', poster: 'film', title: 'La vidéo' }],
  }),
  P('kill-bill', {
    title: 'Kill Bill — moodboard et introduction animée',
    tagline: 'Une introduction de film en motion design, assets dessinés sous Illustrator, en une semaine.',
    cats: ['motion', 'design'], layout: 'video', period: 'Motion design · une semaine',
    intro: [
      'Il s’agissait de réaliser un moodboard puis une introduction au film Kill Bill en motion design, en une semaine seulement.',
      'Tous les assets ont été réalisés sur Illustrator. C’était également le premier gros projet que nous menions sur After Effects.',
    ],
    tools: ['Illustrator', 'After Effects'],
    skills: ['Motion design', 'Direction artistique', 'Création d’assets vectoriels'],
    videos: [{ type: 'local', file: 'intro.mp4', poster: 'intro', title: 'L’introduction' }],
  }),
  P('paysage-sonore', {
    title: 'Écho d’absence — paysage sonore',
    tagline: 'Une ville fantôme racontée uniquement par le son : vent, échos, animaux et un choc final.',
    cats: ['video'], layout: 'video', period: 'Création sonore',
    intro: [
      'Idée de départ : une grande ville désertée, comme les métropoles pendant le confinement mais poussée plus loin, où le vent remplace les voix et où l’absence devient presque palpable.',
      'La note d’intention décrit la progression : un vent froid entre les immeubles, des sons de plus en plus nombreux (grincements, animaux errants, cliquetis métalliques), puis un cri d’animal suivi d’un choc métallique qui monte en crescendo avant de se couper net.',
    ],
    role: [
      'Écriture de la note d’intention : scénarisation, inventaire des sons à collecter, méthode de montage.',
      'Montage et mixage : plans sonores, réverbérations, silences, crescendo final.',
    ],
    tools: ['Premiere Pro'],
    challenges: ['Je n’avais jamais testé Adobe Audition : j’ai monté sur Premiere Pro, ce qui m’a donné envie d’apprendre le logiciel par la suite.'],
    skills: ['Sound design', 'Montage audio', 'Écriture d’intention'],
    videos: [{ type: 'audio', file: 'paysage-sonore.mp3', title: 'Écho d’absence' }],
    docs: [{ label: 'Note d’intention (PDF)', file: 'note-intention.pdf' }],
  }),
  P('figma-kore', {
    title: 'Kore — plateforme autour du jeu vidéo',
    tagline: 'De la maquette Figma à un site avec base de données, comptes, favoris et trois API.',
    cats: ['web', 'design'], layout: 'web', period: 'SAE 4.01',
    intro: [
      'Le projet est parti d’une maquette Figma, devenue un véritable site relié à une base de données phpMyAdmin.',
      'Les utilisateurs créent un compte, ajoutent des jeux à leurs favoris, consultent les profils et favoris des autres, et commentent les jeux. Des permissions différentes permettent la modération.',
    ],
    role: [
      'Présent sur toutes les étapes du projet, de la maquette Figma au développement du site : j’ai touché à tout.',
      'Réalisation de la maquette Figma du site.',
      'Recherche de jeux via une API : 100 jeux sont chargés par défaut en base, puis chaque jeu trouvé via l’API y est ajouté pour limiter le nombre de requêtes.',
      'Page e-sport connectée à une API de matchs en temps réel.',
      'Page actualités connectée à une API d’actualités, filtrée pour ne garder que le gaming.',
    ],
    tools: ['Figma', 'phpMyAdmin / base de données', 'API'],
    skills: ['Conception UX/UI', 'Base de données', 'Intégration d’API', 'Gestion des permissions'],
    links: [{ label: 'Maquette Figma', url: 'https://www.figma.com/design/njR6nIiKaGspbOTSHFvWGi/SAE-4.01-FIGMA?node-id=0-1&t=4zvoXqltWI08UkKN-1' }],
  }),
  P('figma-cegep', {
    title: 'Maquette d’un site d’architecture',
    tagline: 'Au Cégep de Saint-Jérôme : explorer, analyser puis concevoir un site en UX puis UI, sans IA.',
    cats: ['design'], layout: 'gallery', period: 'Semestre 5 · Cégep de Saint-Jérôme (Canada)',
    intro: [
      'Durant mon cinquième semestre au Cégep de Saint-Jérôme, au Canada, un cours de design m’a demandé, sans intelligence artificielle, de concevoir la maquette d’un site internet sur l’architecture.',
      'J’ai commencé par explorer les interfaces existantes sur le web, analyser des sites mal conçus et repérer leurs erreurs, puis réalisé la maquette Figma, d’abord en UX, puis en UI, en m’appuyant sur les composants de Figma.',
    ],
    tools: ['Figma'],
    skills: ['Veille graphique', 'Analyse ergonomique', 'Wireframes UX/UI', 'Composants Figma'],
    links: [{ label: 'Maquette Figma', url: 'https://www.figma.com/design/RGV8kSo7GDmfPinvjB16Ot/FREP6420566_UI_gabarit_projet_lgs?node-id=1-3&t=9Z1BMlSuY0vivUx6-1' }],
  }),
  P('figma-lucide', {
    title: 'Maquette d’application — Lucide',
    tagline: 'Arborescence, wireframes et prototype Figma réalisés en cours, sans IA.',
    cats: ['design'], layout: 'gallery', period: 'Cours de conception UX/UI',
    intro: ['Maquette Figma d’une application : arborescence UX et UI, composants et prototype interactif, réalisés dans le cadre d’un cours sans aucune aide de l’intelligence artificielle.'],
    tools: ['Figma'],
    skills: ['Arborescence', 'Wireframes', 'Prototypage'],
    links: [{ label: 'Maquette Figma', url: 'https://www.figma.com/design/9qgwS4vQXYGdATlg5rhnto/therond-projet?node-id=155-1126&t=3y9qpDDmEGzPrXs3-1' }],
  }),
  P('phaserverse', {
    title: 'PhaserVerse',
    tagline: 'Un jeu de plateforme complet réalisé en un week-end pour conclure une série de TP Phaser.',
    cats: ['game', 'web'], layout: 'game', period: 'BUT MMI 2 · un week-end',
    intro: [
      'PhaserVerse est un projet que j’ai réalisé en un week-end à la demande de mes professeurs, afin de conclure une longue série de TP sur Phaser et JavaScript effectués au début de ma deuxième année de BUT MMI.',
      'Parti du TP4, le jeu est complet : menu, options, trois niveaux, ennemis et score. Il m’a demandé beaucoup d’investissement, mais j’ai réussi à créer un jeu fonctionnel dont je suis fier.',
    ],
    role: [
      'Architecture modulaire : index.js initialise Phaser (canvas 800×600, physique Arcade), puis menu, sélection, niveaux 1 à 3, joueur, ennemi et options sont des fichiers distincts.',
      'Cartes créées avec Tiled ; score persistant (+10 par pièce), téléportation entre niveaux et deux caméras (jeu et interface).',
      'Combat du joueur à l’épée et en projectiles, ennemi « slime » à patrouille, musique avec bouton pause/play.',
    ],
    tools: ['Phaser', 'JavaScript', 'Tiled'],
    challenges: ['Réaliser un jeu complet en un seul week-end, en gagnant en autonomie dans la résolution de problèmes et en apprenant à utiliser plus précisément les outils à disposition, comme l’IA.'],
    skills: ['Programmation de jeu', 'Architecture de code', 'Level design', 'Autonomie'],
    videos: [{ type: 'local', file: 'phaserverse.mp4', poster: 'phaserverse', title: 'Démonstration' }],
    docs: [{ label: 'Rapport du projet (PDF)', file: 'rapport-phaserverse.pdf' }],
  }),
  P('worst-sunday-ever', {
    title: 'Worst Sunday Ever',
    tagline: '« Papa avait dit que ça prendrait cinq minutes. » Un jeu coopératif à la première personne, en cours de développement.',
    cats: ['game'], layout: 'game', period: 'Projet personnel · en cours de développement',
    intro: [
      'Jeu coopératif à la première personne pour 2 à 4 joueurs, prévu sur PC (Steam), développé sous Unity dans un style low-poly.',
      'Dimanche matin, des frères comptent bien ne rien faire de la journée. Mais Papa a besoin d’aide dans le jardin, « juste cinq minutes ». Ramasser les feuilles, ranger le garage, couper du bois… et à chaque fois qu’on croit avoir fini, il revient avec « un dernier truc ».',
      'C’est un jeu coop « friendslop » : les joueurs sont libres de travailler sérieusement ou de faire n’importe quoi avec les outils, la physique et les ragdolls. Toute la tension vient de la confiance du père, une jauge commune à toute l’équipe. Papa passe régulièrement inspecter le travail : s’il vous surprend à faire des bêtises, la confiance baisse ; si le travail avance, il vous confie du matériel de plus en plus puissant, des outils à main jusqu’aux engins de chantier. Le chat vocal de proximité pousse les joueurs à rester ensemble et crée les meilleurs moments de chaos.',
      'Je développe ce jeu avec mon petit frère, et nous utilisons aussi l’intelligence artificielle dans ce projet personnel. Les images montrent un prototype jouable dans Unity et le personnage joueur en cours de finalisation dans Blender, pas le rendu final.',
    ],
    role: [
      'Pour l’instant, je suis le seul à coder et à travailler sur le projet, sous Unity et Blender.',
      'Mon petit frère a surtout participé au game design et à la réflexion autour du concept ; il est prévu qu’il travaille davantage avec moi sur le jeu.',
    ],
    tools: ['Unity', 'Blender'],
    skills: ['Game design', 'Développement de jeu', 'Multijoueur', 'Modélisation 3D', 'Intelligence artificielle'],
  }),
  P('abyss', {
    title: 'Abyss — Survivre face au kraken',
    tagline: 'Un jeu Unity en vue de dessus : un bateau, une mer agitée et un kraken qui enchaîne les attaques.',
    cats: ['game'], layout: 'game', period: 'Semestre 5 · Cégep de Saint-Jérôme · cours Jeu vidéo 3',
    intro: [
      'Abyss est un jeu vidéo en vue de dessus : on dirige un bateau en pleine mer quand un kraken mal en point surgit et enchaîne les attaques. Le but : survivre, et en venir à bout à coups de torpilles.',
      'Je l’ai réalisé seul, pendant mon semestre 5 au Cégep de Saint-Jérôme, dans le cours Jeu vidéo 3 : un jeu vu de haut, sans gravité, qui mobilise les notions vues en cours.',
      'Les menus, les boutons et les décors de fond ont été générés par intelligence artificielle.',
    ],
    role: [
      'Un boss piloté par des coroutines : la coroutine principale rythme les attaques et déclenche tour à tour le balayage laser et l’attaque de requins ; les salves de projectiles tirent entre 3 et 5 balles au hasard.',
      'Un bateau qui glisse grâce à une interpolation (lerp), pour ne pas s’arrêter net comme un vrai bateau, et des limites d’écran gérées avec Mathf.Clamp.',
      'Des courants marins pour déstabiliser le joueur : un fond sur deux calques qui défilent et se replacent, et une coroutine qui peut inverser le sens du courant toutes les 3 à 6 secondes.',
      'Les animations du kraken, du laser et des projectiles, réalisées sous Aseprite à partir de ressources OpenGameArt ; l’animation des requins, que les fichiers d’origine ne permettaient pas ; le bateau, dessiné de zéro.',
    ],
    tools: ['Unity', 'C#', 'Aseprite'],
    skills: ['Programmation de gameplay', 'Coroutines', 'Animation pixel art', 'Game design'],
    videos: [{ type: 'youtube', id: 'N5-dwqTWKL8', title: 'Démo du jeu' }],
  }),
  P('trench-hero', {
    title: 'Trench Hero',
    tagline: 'Un jeu de tir 2D en vagues, pensé pour tourner sur une borne d’arcade.',
    cats: ['game', 'web'], layout: 'game', period: 'BUT MMI 2 · trois semaines de SAE',
    intro: [
      'Trench Hero est un jeu vidéo 2D réalisé avec Phaser et JavaScript, destiné à être joué sur une borne d’arcade : la photo ci-contre le montre sur la borne « Planète MMI ».',
      'Inspiré de l’histoire d’Alvin York, il se joue en vue du dessus : on affronte des vagues d’ennemis réparties en niveaux, on choisit un bonus entre deux vagues (dégâts, points de vie, portée) et on finit par un boss, le major allemand.',
      'C’est l’aboutissement de ma progression sur Phaser, après The Last Exam puis PhaserVerse.',
    ],
    tools: ['Phaser', 'JavaScript'],
    skills: ['Programmation de jeu', 'Game design', 'Gestion de vagues et de niveaux', 'Interface de jeu'],
    videos: [{ type: 'local', file: 'trench-hero.mp4', poster: 'trench-hero', title: 'Démonstration' }],
  }),
  P('prestashop', {
    title: 'Boutique PrestaShop — BuildMyPC',
    tagline: 'Une boutique en ligne de PC gaming, pour découvrir l’interface et le fonctionnement de PrestaShop.',
    cats: ['web'], layout: 'web', period: 'BUT MMI 2 · IUT de Béziers',
    intro: [
      'En deuxième année, nous avons réalisé un site sous PrestaShop pour découvrir l’interface et le fonctionnement de ce CMS dédié au e-commerce. J’ai imaginé BuildMyPC, une boutique de PC gaming.',
      'Le travail a été court : je suis moins à l’aise sur PrestaShop que sur WordPress. Mais face à cette interface, je sais obtenir un site fonctionnel avec un style correct.',
    ],
    role: [
      'Catalogue organisé en catégories (ordinateurs, composants, accessoires gaming), avec filtres par disponibilité, promotions et prix.',
      'Page d’accueil avec diaporama et mise en avant des produits en promotion.',
      'Configuration du thème depuis l’administration (menu, pages, catégories) pour un rendu sombre cohérent avec l’univers gaming.',
    ],
    tools: ['PrestaShop'],
    skills: ['E-commerce', 'CMS', 'Configuration de thème'],
  }),
  P('wordpress-mythologie', {
    title: 'Site WordPress — Mythologie grecque',
    tagline: 'Un site d’articles sur les dieux, héros et créatures de la Grèce antique.',
    cats: ['web'], layout: 'web', period: 'R211 · IUT de Béziers',
    intro: [
      'Site WordPress consacré à la mythologie grecque : une page d’accueil, un Panthéon qui présente les récits sous forme de cartes classées par catégories, des pages À propos et Contact.',
    ],
    tools: ['WordPress'],
    skills: ['WordPress', 'Structuration de contenu', 'Intégration'],
    links: [{ label: 'Voir le site', url: 'https://web-mmi2.iutbeziers.fr/~pierre.frenzel/R211_Mytholoigie/' }],
  }),
  P('affiche-vr', {
    title: 'Affiche en réalité augmentée',
    tagline: 'Scannez l’affiche : des éléments 3D cliquables rendent des données complexes lisibles.',
    cats: ['game', 'web', 'design'], layout: 'web', period: 'SAE 3.03',
    intro: [
      'Le défi : retranscrire les informations d’un support de communication complexe sous forme de données intuitives et faciles à comprendre. Mon sujet : l’enseignement supérieur biterrois 2025-2026.',
      'J’ai créé une affiche scannable : depuis un lien web, la caméra du téléphone reconnaît l’affiche et, grâce à MindAR, des éléments 3D apparaissent par-dessus. Ils sont cliquables et permettent de consulter les données compliquées de manière intelligente, dans un « Musée des filières ».',
    ],
    tools: ['MindAR', '3D', 'JavaScript'],
    skills: ['Réalité augmentée', 'Data visualisation', 'Design d’information', 'Conception interactive'],
    links: [{ label: 'Essayer la démo', url: 'https://jixuino.github.io/sae303/index.html' }],
  }),
  P('optimisation-web', {
    title: 'Optimisation d’un site web',
    tagline: 'Audit et correction d’un site volontairement lourd : de la note E à la note A.',
    cats: ['web'], layout: 'web', period: 'R3.14 · TD4',
    intro: [
      'Un site vitrine fourni avec de nombreux défauts de performance. Mon travail : l’analyser (GTmetrix, puis PageSpeed Insights), lister les optimisations, les appliquer et mesurer le résultat.',
    ],
    role: [
      'script.js : suppression de deux boucles qui bloquaient le thread principal (2 s puis 1 s), d’un tableau de 200 000 nombres inutiles et d’une pollution de l’objet global.',
      'Images : redimensionnées (1600 px), qualité abaissée à 70 % et converties du JPEG au WebP, avec mise à jour des chemins dans l’index et les six pages.',
      'CSS : plus de 2 000 lignes de classes redondantes ramenées à 29 lignes (style.css) et 6 (extra.css).',
      'HTML : script déplacé en fin de page avec defer, chargement différé des images (lazy loading), largeur et hauteur déclarées pour éviter les décalages de mise en page.',
    ],
    tools: ['GTmetrix', 'PageSpeed Insights', 'WebP', 'GitHub Pages'],
    skills: ['Performance web', 'Audit technique', 'Optimisation d’images', 'HTML/CSS/JS'],
    links: [{ label: 'Site optimisé', url: 'https://jixuino.github.io/R314-TD4/' }],
    docs: [{ label: 'Rapport complet (PDF)', file: 'rapport-optimisation.pdf' }],
  }),
  P('europe-2100', {
    title: 'Europe 2100 — jeu de société',
    tagline: 'Sept blocs géopolitiques, trois ressources et un plateau pour se partager l’Europe de demain.',
    cats: ['game', 'design'], layout: 'gallery', period: 'Projet de jeu de société · groupe de quatre',
    intro: [
      'Dans le cadre de la formation, nous avons conçu un jeu de société complet, avec une vidéo pour le présenter. Chaque joueur incarne l’un des sept blocs géopolitiques de l’Europe de 2100 (Sainte Alliance, Union Méditerranéenne, Carolingien, Scandinavie, République Nationale Souveraine, Empire Britannique, Fédération Russe).',
      'Pour gagner, il faut atteindre 10 points dans trois ressources, IA, énergie et alimentation, tout en gérant le contrôle social. Le jeu comprend un plateau, 36 cartes événement, des feuilles d’ordres et des unités par joueur. Groupe : Pierre Frenzel, Maël Thing-Leoh, Nolan César et Alexis Arpin.',
    ],
    skills: ['Game design', 'Écriture de règles', 'Direction artistique', 'Travail d’équipe'],
    links: [{ label: 'Voir sur Canva', url: 'https://www.canva.com/design/DAGoQkiOPMc/NGoHtCfGnaqxLsmLGochBA/edit?utm_content=DAGoQkiOPMc&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton' }],
    videos: [{ type: 'local', file: 'presentation.mp4', poster: 'presentation', title: 'Vidéo de présentation' }],
    docs: [{ label: 'Règles du jeu (PDF)', file: 'regles.pdf' }],
  }),
  P('palmarosa', {
    title: 'Stratégie digitale — festival Palmarosa',
    tagline: 'Analyse d’un festival en difficulté et plan de reconquête en quatre temps.',
    cats: ['design'], layout: 'gallery', period: 'R3.07 Expression, communication et rhétorique · groupe de quatre',
    intro: [
      'Analyse du festival Palmarosa (Montpellier) après une édition 2024 fragilisée par un bad buzz sur les prix : SWOT, audit des supports digitaux, environnement concurrentiel, segmentation des cibles (« Social-Festers » 18-25 ans, « Music Lovers » 26-40 ans).',
      'Nous avons proposé une stratégie 2025 en quatre temps : refonte sécurisée du site mobile first, billetterie en trois phases, série « Road to Palmarosa », ambassadeurs via les BDE, appli « Palma Quest » mêlant jeu, digital et présence physique, puis budget et ROI attendus. Travail réalisé avec Maxens Sevilla, Maël Thing-Leoh et Dylan Bellédent.',
    ],
    skills: ['Analyse stratégique', 'SWOT', 'Marketing digital', 'Rédaction'],
    docs: [{ label: 'Dossier complet (PDF)', file: 'dossier-palmarosa.pdf' }],
  }),
  P('pate-en-croute', {
    title: 'Fête du pâté en croûte — affiche et moodboard',
    tagline: 'Un sujet tiré au sort, une affiche A3 et un moodboard complet.',
    cats: ['design'], layout: 'gallery', period: 'Exercice de design graphique',
    intro: [
      'Dans le cadre de la formation, j’ai été tiré au hasard sur le festival du pâté en croûte. J’ai alors réalisé l’affiche et le moodboard.',
      'Le moodboard rassemble 18 visuels, 3 citations, 3 œuvres d’art, 12 couleurs, 3 textures et 3 polices pour construire une ambiance gourmande et chaleureuse, entre bois, nappe à carreaux et cochon rieur.',
    ],
    skills: ['Direction artistique', 'Moodboard', 'Affiche', 'Typographie'],
  }),
  P('email-diamant', {
    title: 'Émail Diamant — art et publicité',
    tagline: 'Le Voyageur de Friedrich détourné en mousquetaire du dentifrice.',
    cats: ['design'], layout: 'gallery', period: 'Exercice d’affiche A3 pour l’impression',
    intro: [
      'La consigne : créer une affiche publicitaire à partir d’une œuvre d’art classique. J’ai choisi Le Voyageur contemplant une mer de nuages de Caspar David Friedrich, et le dentifrice Émail Diamant.',
      'Le contraste entre l’intensité introspective du romantisme allemand et le message publicitaire m’intéressait : le voyageur devient le mousquetaire Émail Diamant, la mer de nuages et les dents blanches évoquent pureté et fraîcheur, avec un rouge repris du dentifrice.',
      'Le cahier des charges demandait une affiche A3 pour l’impression : fonds perdus, CMJN, 300 ppp, PDF/X-4.',
    ],
    skills: ['Photomontage', 'Détournement d’œuvre', 'Préparation pour l’impression'],
  }),
  P('rock-en-seine', {
    title: 'Rock en Seine — affiche et dépliant',
    tagline: '« Paname on the beach » : un chat noir guitariste devant la tour Eiffel.',
    cats: ['design'], layout: 'gallery', period: 'BUT MMI 1',
    intro: [
      'Visuels fictifs pour le festival Rock en Seine. Le thème « Paname on the beach » m’a amené à mêler Paris et l’été : tour Eiffel, chat noir symbole de l’esprit parisien, scène de concert, grand soleil, plage et mer.',
      'L’affiche est accompagnée d’un dépliant trois volets et d’un billet illustré.',
    ],
    skills: ['Illustration', 'Affiche', 'Mise en page'],
  }),
  P('monde-onirique', {
    title: 'Monde onirique',
    tagline: 'Un train dans un aquarium, un poisson rouge dans le wagon : les perspectives s’inversent.',
    cats: ['design'], layout: 'gallery', period: 'BUT MMI 1',
    intro: [
      'L’objectif : créer un univers onirique. Je suis parti d’une photo de train pour imaginer un monde où intérieur et extérieur, réel et irréel se confondent : le train évolue dans un immense aquarium, tandis qu’un bocal avec un poisson rouge trône dans le wagon.',
      'Le décor intérieur s’inspire de l’Orient-Express pour une ambiance vintage et feutrée, en décalage poétique avec l’univers aquatique. Cette production a été sélectionnée par l’IUT pour être publiée sur son compte LinkedIn.',
    ],
    skills: ['Photomontage', 'Surréalisme', 'Composition'],
    links: [{ label: 'Publication LinkedIn de l’IUT', url: 'https://lnkd.in/p/gvqzJRQg' }],
  }),
  P('vr-spatiale', {
    title: 'Expérience spatiale en 3D',
    tagline: 'Un petit jeu dans l’espace : vaisseau, score, temps et combos.',
    cats: ['game'], layout: 'game', period: 'Projet de développement',
    intro: ['Petit projet de jeu en 3D dans l’espace, avec un vaisseau, un score, un temps limité et un système de combos.'],
    skills: ['3D interactive'],
    videos: [{ type: 'local', file: 'video.mp4', poster: 'vr', title: 'Aperçu' }],
  }),
]
