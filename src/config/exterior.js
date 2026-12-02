// Extérieur vu par les fenêtres : un jardin paysager à plusieurs profondeurs, composé (pas une forêt régulière).
// Coordonnées Three.js, y = 0 au niveau du sol de la pièce ; le terrain est à y ≈ -0.3, légèrement vallonné
// (aplati le long de la maison). Mur du fond à z = -1.
export const GROUND_Y = -0.3

// Essences : forme de couronne, plages de teinte (h, s, l en 0-1, verts désaturés), couleur de tronc.
// `shape` : round (feuillu arrondi) · column (peuplier, fuseau) · wide (couronne large et basse) · cone (conifère) · bush (arbuste)
export const SPECIES = {
  oak:    { shape: 'round',  h: [0.235, 0.285], s: [0.2, 0.3],  l: [0.14, 0.23], trunk: '#4b4038' },
  beech:  { shape: 'wide',   h: [0.2, 0.25],    s: [0.2, 0.3],  l: [0.16, 0.25], trunk: '#5a4e44' },
  birch:  { shape: 'round',  h: [0.19, 0.235],  s: [0.22, 0.32], l: [0.2, 0.3],  trunk: '#cdc7ba' },
  poplar: { shape: 'column', h: [0.25, 0.3],    s: [0.18, 0.26], l: [0.13, 0.2], trunk: '#5b5148' },
  pine:   { shape: 'cone',   h: [0.36, 0.43],   s: [0.16, 0.24], l: [0.08, 0.14], trunk: '#3f342d' },
  bush:   { shape: 'bush',   h: [0.22, 0.3],    s: [0.2, 0.32], l: [0.15, 0.27], trunk: '#4b4038' },
}

// Mélange d'essences par couche (poids).
const MIX = {
  near: { oak: 3, beech: 2, birch: 2, poplar: 1 },
  mid:  { oak: 3, beech: 2, birch: 2, poplar: 2, pine: 2 },
  far:  { oak: 3, beech: 2, poplar: 2, pine: 3 },
}

export const FOREST = {
  seed: 23,
  // Arbres proches : composition à la main pour cadrer les fenêtres et laisser le ciel visible au centre.
  near: [
    { x: -7.2, z: -8.5, h: 6.2, R: 2.5, sp: 'oak' },
    { x: 6.8, z: -9.6, h: 5.6, R: 2.3, sp: 'birch' },
    { x: -13.5, z: -8.0, h: 7.4, R: 2.6, sp: 'poplar' },
    { x: 13.0, z: -8.8, h: 6.8, R: 2.9, sp: 'beech' },
    { x: -3.4, z: -11.5, h: 4.8, R: 2.0, sp: 'birch' },
    { x: 2.6, z: -12.4, h: 7.6, R: 1.9, sp: 'poplar' },
    { x: -21, z: -9.5, h: 8.0, R: 3.2, sp: 'oak' },
    { x: 21.5, z: -9.0, h: 7.4, R: 3.0, sp: 'beech' },
  ],
  // Remplissage (échantillonnage à distance minimale : jamais deux arbres collés ni alignés)
  nearFill: { count: 7, x: [-28, 28], z: [-13.5, -6.5], h: [4.2, 7.2], R: [1.8, 2.8], gap: 3.4 },
  mid: { count: 40, x: [-42, 42], z: [-30, -14], h: [4.4, 9], R: [1.9, 3.3], gap: 3.0 },
  far: { count: 64, x: [-80, 80], z: [-66, -31], h: [7.5, 14], R: [3.2, 5.2], gap: 4.2 },
  // Arbustes à plusieurs profondeurs : avant-plan, parterres, lisières
  shrubs: { count: 34, x: [-30, 30], z: [-6, -2.2], h: [0.5, 1.7], R: [0.45, 1.0] },
  bushesMid: { count: 46, x: [-45, 45], z: [-34, -8], h: [0.8, 2.4], R: [0.8, 1.7] },
  cards: { near: 300, nearFill: 260, mid: 140, far: 70, shrub: 46, bush: 70 },
  cardSize: { near: 0.8, nearFill: 0.85, mid: 1.1, far: 1.9, shrub: 0.5, bush: 0.7 },
  haze: { near: 0, nearFill: 0.06, mid: 0.2, far: 0.5, shrub: 0, bush: 0.15 },
  flowers: { count: 220, x: [-16, 16], z: [-3.2, -15] },
  mobileFactor: 0.5,
  mobileCountFactor: 0.6,
  mix: MIX,
}

// Collines lointaines dans la brume : trois plans, de plus en plus pâles (perspective atmosphérique).
export const HILLS = [
  { z: -92, height: 15, color: '#8ea39b', seed: 3 },
  { z: -76, height: 11, color: '#7a9186', seed: 8 },
  { z: -62, height: 8, color: '#667f6f', seed: 5 },
]

export const WIND = { speed: 1, amplitude: 0.03 }
