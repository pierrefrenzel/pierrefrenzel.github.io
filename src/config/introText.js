// Mise en page du texte d'intro, en mètres, dans le repère de travail de `Intro_Text_Anchor`
// (X = sens de lecture, Y = haut, Z = normale vers le spectateur). Zone du mur : 2,8 × 1,4 m.
export const INTRO_LAYOUT = {
  zOffset: 0.005,
  lines: [
    { key: 'text_PORTFOLIO', fallback: 'PORTFOLIO', y: 0.5, size: 0.052, weight: 'semibold', spacing: 0.34, color: '#4d6b60' },
    { key: 'text_NAME', fallback: 'PIERRE FRENZEL', y: 0.22, size: 0.2, weight: 'regular', spacing: 0.015, color: '#243C36', ready: true },
    { key: 'text_SUB', override: true, fallback: 'Web · Vidéo · Motion · Design · Jeux', y: -0.16, size: 0.06, weight: 'regular', spacing: 0.015, color: '#243C36' },
    { key: 'text_HINT', fallback: 'Scroll pour découvrir mon univers', y: -0.46, size: 0.04, weight: 'semibold', spacing: 0.08, color: '#4d6b60' },
  ],
  divider: { y: 0.0, width: 0.5, height: 0.003, color: '#243C36' },
  arrow: { y: -0.64, color: '#243C36', bob: 0.012, speed: 2 },   // flèche sous le texte, jamais sur une lettre
}
