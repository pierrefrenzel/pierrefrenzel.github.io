// Poses de référence du travelling (voir docs/CAMERA_INTRO.md).
// Positions en coordonnées Three.js = (x, z, -y) de Blender.
// yaw / pitch en degrés, convention Blender : yaw 0 = vers +x (mur de droite), yaw 90 = vers le fond (bureau).
// focus   = distance approximative à la surface cadrée (sert au recul en portrait).
// maxDolly = recul maximal autorisé le long de l'axe de vue (reste dans la pièce).
export const CAMERA_POSES = [
  { name: 'Cam_Intro_1_Start',    position: [0.5, 1.5, 2.8],    yaw: 0,    pitch: -3,  lens: 30, focus: 2.7, maxDolly: 1.2 },
  { name: 'Cam_Intro_2_Turn',     position: [1.15, 1.47, 2.75], yaw: 28,   pitch: -4,  lens: 31, focus: 2.7, maxDolly: 1.2 },
  { name: 'Cam_Intro_3_Discover', position: [0.9, 1.4, 2.45],   yaw: 87,   pitch: -7,  lens: 34, focus: 2.2, maxDolly: 0.8 },
  // Pose finale réglée côté site (plus proche, plus haute, focale 32 mm) : le nœud Cam_Final du GLB n'est plus utilisé.
  // Le champ horizontal garde les objets d'extrémité (casque, carnet) dans le cadre 16:9.
  { name: 'Cam_Final',            position: [0, 1.45, 1.68],    yaw: 90,   pitch: -20, lens: 32, focus: 1.6, maxDolly: 1.0 },
]

export const SENSOR_WIDTH_MM = 36
export const REF_ASPECT = 16 / 9      // format sur lequel le travelling a été validé
export const MAX_VFOV_DEG = 70        // plafond de champ vertical en portrait
export const CAMERA_NEAR = 0.1
export const CAMERA_FAR = 120

export const SCROLL = {
  pages: 5,       // longueur du scroll (en hauteurs d'écran)
  scrub: 0.8,     // lissage ScrollTrigger (secondes)
  textFade: [0.2, 0.5],   // plage de progression où le texte du mur disparaît
  finalThreshold: 0.995,  // au-delà : caméra arrivée, interactions autorisées
}
