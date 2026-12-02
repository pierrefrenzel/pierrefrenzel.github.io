import { MathUtils } from 'three'
import { SENSOR_WIDTH_MM, REF_ASPECT, MAX_VFOV_DEG } from '../config/camera'

const DEG = Math.PI / 180
const MAX_TAN_V = Math.tan((MAX_VFOV_DEG * DEG) / 2)

export const smoothstep = (p) => p * p * (3 - 2 * p)

// Catmull-Rom uniforme sur n points, u ∈ [0, 1]. Passe exactement par chaque point.
function catmullRom(pts, u) {
  const n = pts.length - 1
  const s = MathUtils.clamp(u, 0, 1) * n
  const i = Math.min(Math.floor(s), n - 1)
  const t = s - i
  const p0 = pts[Math.max(i - 1, 0)]
  const p1 = pts[i]
  const p2 = pts[i + 1]
  const p3 = pts[Math.min(i + 2, n)]
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t)
}

// Trajectoire : position, yaw, pitch, focale (et paramètres de cadrage) interpolés par spline,
// avec easing smoothstep sur la progression. L'orientation est recalculée depuis yaw/pitch
// (pas d'interpolation de quaternions).
export function createPath(poses) {
  const cols = {
    x: poses.map((p) => p.position[0]),
    y: poses.map((p) => p.position[1]),
    z: poses.map((p) => p.position[2]),
    yaw: poses.map((p) => p.yaw),
    pitch: poses.map((p) => p.pitch),
    lens: poses.map((p) => p.lens),
    focus: poses.map((p) => p.focus),
    maxDolly: poses.map((p) => p.maxDolly),
  }
  return {
    sample(progress, out = {}) {
      const u = smoothstep(MathUtils.clamp(progress, 0, 1))
      for (const k in cols) out[k] = catmullRom(cols[k], u)
      return out
    },
  }
}

// Direction de vue (repère Three) depuis yaw/pitch Blender : (cos p cos y, sin p, -cos p sin y).
export function viewDirection(yawDeg, pitchDeg, out) {
  const y = yawDeg * DEG
  const p = pitchDeg * DEG
  return out.set(Math.cos(p) * Math.cos(y), Math.sin(p), -Math.cos(p) * Math.sin(y))
}

// Cadrage selon le format d'écran.
// - format plus large que 16:9 : on garde le champ vertical validé ;
// - format plus étroit : on garde le champ horizontal validé en élargissant le champ vertical,
//   plafonné à MAX_VFOV_DEG, puis on recule la caméra (dolly) pour récupérer la largeur manquante.
export function resolveView({ lens, focus, maxDolly, aspect }) {
  const tanH = SENSOR_WIDTH_MM / 2 / lens           // demi-largeur visée (tangente)
  let tanV = aspect >= REF_ASPECT ? tanH / REF_ASPECT : tanH / aspect
  tanV = Math.min(tanV, MAX_TAN_V)
  const actualTanH = tanV * aspect
  const dolly = actualTanH < tanH ? Math.min(focus * (tanH / actualTanH - 1), maxDolly) : 0
  return { vfov: 2 * Math.atan(tanV) / DEG, dolly }
}
