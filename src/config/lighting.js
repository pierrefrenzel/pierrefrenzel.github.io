// Tous les réglages d'éclairage et d'ambiance. Coordonnées Three.js.
// Éclairage de jour : la lumière principale entre par les fenêtres (mur du fond, z = -1).
//  - sun    : soleil direct (ombres), `dir` = direction de propagation ;
//  - sky    : lumière de ciel diffuse, deux panneaux dans les ouvertures des fenêtres (RectAreaLight, bureau seulement) ;
//  - bounce : rebond doux venant de la pièce, côté spectateur (sans ombre) ;
//  - hemi   : ambiance minimale ; env : reflets (HDR) ;
//  - background / fog : ciel et brume de l'extérieur.
export const LIGHTING = {
  day: {
    exposure: 1,
    envIntensity: 0.4,
    sun: { color: '#ffe6c4', intensity: 3.4, dir: [0.4, -0.62, 0.68] },
    sky: { color: '#cfe1ff', intensity: 1.6 },
    hemi: { sky: '#e6eef8', ground: '#b09878', intensity: 0.45 },
    bounce: { color: '#ffecd6', intensity: 0.8, position: [-2.5, 2.2, 3.2] },
    lamp: { on: true, intensity: 1.59, bulbEmissive: 6 },
    background: { zenith: '#4f86c6', mid: '#8db4dc', horizon: '#cfdde6' },
    fog: { color: '#cfdde6', density: 0.016 },
    exterior: { foliageGain: 1.1, groundGain: 0.95, foliageTint: '#ffffff', groundTint: '#ffffff', haze: '#a9bdb4' },
  },
  night: {
    exposure: 1,
    envIntensity: 0.1,
    sun: { color: '#8caeff', intensity: 0.7, dir: [0.3, -0.6, 0.74] }, // lune
    sky: { color: '#6f8fd8', intensity: 0.3 },
    hemi: { sky: '#2c3a66', ground: '#14161f', intensity: 0.18 },
    bounce: { color: '#7f93d8', intensity: 0.12, position: [0.3, 2.0, 4.0] },
    lamp: { on: true, intensity: 1.59, bulbEmissive: 6 },
    background: { zenith: '#070b1a', mid: '#0f1a36', horizon: '#1d2a4a' },
    fog: { color: '#1d2a4a', density: 0.014 },
    exterior: { foliageGain: 0.5, groundGain: 0.4, foliageTint: '#8fa2d6', groundTint: '#8a9acb', haze: '#2a3858' },
  },
}

export const SUN_DISTANCE = 20

export const LAMP = {
  color: '#ffc595',
  angle: 0.6545,
  penumbra: 0.42,
  decay: 2,
}

export const CONTACT_SHADOW_OPACITY = 0.7
