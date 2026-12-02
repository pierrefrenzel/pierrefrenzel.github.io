import { GROUND_Y } from '../../config/exterior'

const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Relief du terrain (décalage par rapport à GROUND_Y) : nul le long de la maison, de plus en plus vallonné avec la distance.
export function terrainOffset(x, z) {
  const away = sm(-3, -16, z)
  const rolling = 0.32 * Math.sin(x * 0.09 + 1.3) * Math.cos(z * 0.11 + 0.7) + 0.2 * Math.sin(x * 0.23 + z * 0.17 + 2.1) + 0.1 * Math.sin(x * 0.52 - z * 0.43)
  const slope = Math.max(0, -z - 8) * 0.018
  return away * (rolling + 0.25) + slope
}
export const groundAt = (x, z) => GROUND_Y + terrainOffset(x, z)

// Chemin du jardin (centre en x selon z) : sert à la couleur du sol et à tenir les arbustes à l'écart.
export const pathX = (z) => 3.5 + 4.5 * Math.sin(z * 0.085 + 0.4)
export const PATH_HALF = 0.85
export const PATH_Z = [-3, -36]
