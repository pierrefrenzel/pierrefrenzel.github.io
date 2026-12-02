// Activités de la montre — textes tirés de SPORT/readme.txt (écrits par Pierre), chiffres uniquement ceux de la source.
// Photos : src/data/sportMedia.json (généré par scripts/build_media.py).
import sm from './sportMedia.json'
const BASE = import.meta.env.BASE_URL
const photos = (k) => sm[k].map((i) => ({ ...i, src: `${BASE}${i.src}` }))

export const ACTIVITIES = [
  {
    id: 'course', name: 'Course à pied', icon: 'run', hue: 18,
    lead: 'Un sport où j’aime me dépasser et repousser mes limites.',
    figures: [{ v: '89e', l: 'sur 2 300 · Béziers Urban Trail 2025' }, { v: '1 h 58', l: 'premier semi-marathon · Montpellier, avril 2025' }, { v: '28 km', l: 'tour du lac du Salagou en courant' }],
    text: [
      'La course à pied est un sport dans lequel j’aime me dépasser et repousser mes limites.',
      'En 2025, j’ai terminé 89e sur 2 300 participants au Béziers Urban Trail, une course à laquelle j’ai participé avec l’IUT de Béziers.',
      'En avril 2025, j’ai également couru mon premier semi-marathon à Montpellier, en 1 h 58.',
      'Parmi mes autres défis, j’ai réalisé le tour complet du lac du Salagou en courant, soit 28 kilomètres !',
    ],
    photos: photos('course'),
    video: { src: `${BASE}sport/course/salagou.mp4`, poster: `${BASE}${sm.course_video_poster}`, title: 'Tour du lac du Salagou', vertical: true },
    link: { label: 'Photos du Béziers Urban Trail', url: 'https://lnkd.in/p/g5riERus' },
  },
  {
    id: 'natation', name: 'Natation', icon: 'swim', hue: 205,
    lead: 'Nager pour le plaisir autant que pour se dépasser.',
    figures: [{ v: '2023', l: 'BNSSA · Croix Blanche de Béziers' }],
    text: [
      'Passionné par la natation, j’ai obtenu mon BNSSA (Brevet National de Sécurité et de Sauvetage Aquatique) en 2023, après une formation auprès de la Croix Blanche à Béziers.',
      'J’aime autant nager pour le plaisir que pour me dépasser physiquement. Plus récemment, j’ai également commencé à découvrir la chasse sous-marine, une discipline qui me permet d’explorer le milieu marin autrement.',
    ],
    photos: photos('natation'),
  },
  {
    id: 'musculation', name: 'Musculation', icon: 'weights', hue: 335,
    lead: 'Discipline, persévérance et patience.',
    figures: [{ v: '46 → 90 kg', l: 'pour 1,80 m puis 1,84 m' }],
    text: [
      'La musculation occupe une place particulière dans mon parcours personnel.',
      'Au collège, je traversais une période difficile, notamment à cause de mon anorexie. Je ne pesais alors que 46 kg pour 1,80 m.',
      'J’ai commencé la musculation avec l’envie de changer les choses, de reprendre confiance en moi et de me sentir mieux dans mon corps.',
      'Après plusieurs années d’entraînement, associées à la natation, je pèse aujourd’hui 90 kg pour 1 m 84.',
      'Au-delà de la transformation physique, ce sport m’a surtout appris la discipline, la persévérance et la patience. Il m’a montré qu’avec du temps et de la régularité, on pouvait accomplir des choses qui semblaient autrefois impossibles.',
    ],
    photos: photos('musculation'),
  },
  {
    id: 'escalade', name: 'Escalade', icon: 'climb', hue: 150,
    lead: 'Réflexion, technique et effort physique.',
    figures: [],
    text: [
      'J’ai découvert l’escalade grâce à des amis et j’ai rapidement accroché !',
      'Ce que j’apprécie particulièrement dans ce sport, c’est la concentration qu’il demande. Lorsqu’on cherche la prochaine prise ou qu’on essaie de résoudre un passage difficile, on oublie complètement ce qui nous entoure.',
      'J’aime aussi le fait que les progrès soient rapidement perceptibles. Réussir une voie qui semblait impossible quelques séances auparavant procure une vraie satisfaction.',
      'C’est un sport qui mélange réflexion, technique et effort physique, et c’est justement ce qui me plaît !',
    ],
    photos: photos('escalade'),
  },
]
