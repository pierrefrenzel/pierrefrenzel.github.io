import { Color, Object3D, Quaternion, Vector3 } from 'three'
import { FOREST, SPECIES } from '../../config/exterior'
import { mulberry32 } from './rng'
import { groundAt, pathX, PATH_HALF, PATH_Z } from './terrain'

const UP = new Vector3(0, 1, 0)
const lerp = (a, b, t) => a + (b - a) * t

function pick(rand, mix) {
  const total = Object.values(mix).reduce((a, b) => a + b, 0)
  let r = rand() * total
  for (const [k, w] of Object.entries(mix)) if ((r -= w) <= 0) return k
  return Object.keys(mix)[0]
}

// Échantillonnage à distance minimale (tirage avec rejet) : répartition naturelle, sans alignement.
function sample(rand, spec, layer, mix, count, taken) {
  const out = []
  let guard = 0
  while (out.length < count && guard++ < count * 40) {
    const x = lerp(spec.x[0], spec.x[1], rand())
    const z = lerp(spec.z[0], spec.z[1], rand())
    const gap = spec.gap
    if (taken.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < gap * gap)) continue
    const tree = { x, z, h: lerp(spec.h[0], spec.h[1], rand()), R: lerp(spec.R[0], spec.R[1], rand()), sp: pick(rand, mix), layer }
    out.push(tree)
    taken.push(tree)
  }
  return out
}

function scatterBushes(rand, spec, layer, count, avoidPath) {
  const out = []
  for (let i = 0; i < count; i++) {
    const x = lerp(spec.x[0], spec.x[1], rand())
    const z = lerp(spec.z[0], spec.z[1], rand())
    if (avoidPath && z < PATH_Z[0] && z > PATH_Z[1] && Math.abs(x - pathX(z)) < PATH_HALF + 0.7) continue
    out.push({ x, z, h: lerp(spec.h[0], spec.h[1], rand()), R: lerp(spec.R[0], spec.R[1], rand()), sp: 'bush', layer })
  }
  return out
}

// Génère, sans aucune interaction avec la scène, les matrices d'instances :
//  - troncs et branches (cylindres effilés, couleur d'instance propre à chaque essence),
//  - cartes de feuillage (deux quads dos à dos) groupées en lobes selon la silhouette de l'essence,
//  - fleurs au sol (petites cartes à plat).
export function buildForest(isMobile, hazeHex = '#a9bdb4') {
  const rand = mulberry32(FOREST.seed)
  const k = isMobile ? FOREST.mobileFactor : 1
  const kc = isMobile ? FOREST.mobileCountFactor : 1
  const haze = new Color(hazeHex)

  const taken = FOREST.near.map((t) => ({ ...t }))
  const trees = [
    ...FOREST.near.map((t) => ({ ...t, layer: 'near' })),
    ...sample(rand, FOREST.nearFill, 'nearFill', FOREST.mix.near, Math.round(FOREST.nearFill.count * kc), taken),
    ...sample(rand, FOREST.mid, 'mid', FOREST.mix.mid, Math.round(FOREST.mid.count * kc), taken),
    ...sample(rand, FOREST.far, 'far', FOREST.mix.far, Math.round(FOREST.far.count * kc), taken),
    ...scatterBushes(rand, FOREST.shrubs, 'shrub', Math.round(FOREST.shrubs.count * kc), false),
    ...scatterBushes(rand, FOREST.bushesMid, 'bush', Math.round(FOREST.bushesMid.count * kc), true),
  ]

  const trunkM = []
  const trunkC = []
  const leafM = []
  const leafC = []
  const d = new Object3D()
  const q = new Quaternion()
  const col = new Color()
  const dir = new Vector3()

  for (const t of trees) {
    const sp = SPECIES[t.sp]
    const gy = groundAt(t.x, t.z)
    const hz = FOREST.haze[t.layer] ?? 0
    const bush = sp.shape === 'bush'
    // variation propre à chaque arbre
    const tHue = lerp(sp.h[0], sp.h[1], rand())
    const tLight = (rand() - 0.5) * 0.05
    const tSat = (rand() - 0.5) * 0.06
    const trunkCol = new Color(sp.trunk).multiplyScalar(0.85 + rand() * 0.3).lerp(haze, hz * 0.6)

    // silhouette : centre de couronne, rayons (rx, ry), nombre de lobes
    let crownY, rx, ry, lobes, trunkLen
    switch (sp.shape) {
      case 'column':
        trunkLen = t.h * 0.3
        crownY = gy + t.h * 0.58
        rx = t.R * 0.55
        ry = t.h * 0.42
        lobes = 6
        break
      case 'cone':
        trunkLen = t.h * 0.2
        crownY = gy + t.h * 0.52
        rx = t.R * 0.7
        ry = t.h * 0.5
        lobes = 7
        break
      case 'wide':
        trunkLen = t.h * 0.5
        crownY = gy + t.h * 0.66
        rx = t.R * 1.25
        ry = t.R * 0.7
        lobes = 6
        break
      case 'bush':
        trunkLen = 0
        crownY = gy + t.h * 0.5
        rx = t.R
        ry = t.h * 0.5
        lobes = 3
        break
      default:
        trunkLen = t.h * 0.56
        crownY = gy + t.h * 0.64
        rx = t.R
        ry = t.R * 0.85
        lobes = t.layer === 'far' ? 4 : 5
    }
    const trunkR = bush ? 0 : 0.08 + t.h * 0.015

    if (!bush) {
      d.position.set(t.x, gy - 0.05, t.z)
      d.quaternion.identity()
      d.scale.set(trunkR, trunkLen + 0.05, trunkR)
      d.updateMatrix()
      trunkM.push(d.matrix.clone())
      trunkC.push(trunkCol)
    }

    const cards = Math.max(8, Math.round(FOREST.cards[t.layer] * k))
    const size = FOREST.cardSize[t.layer]
    for (let l = 0; l < lobes; l++) {
      // centre de lobe dans l'ellipsoïde de la couronne
      const a = rand() * Math.PI * 2
      const off = Math.sqrt(rand()) * 0.55
      const u = sp.shape === 'cone' ? l / (lobes - 1) : rand()
      let cx = t.x + Math.cos(a) * rx * off
      let cz = t.z + Math.sin(a) * rx * off
      let cy = crownY + (sp.shape === 'column' || sp.shape === 'cone' ? (0.5 - u) * ry * 1.5 : (rand() - 0.3) * ry * 0.6)
      let lrx = rx * (0.5 + rand() * 0.2)
      let lry = ry * (sp.shape === 'column' ? 0.4 : sp.shape === 'cone' ? 0.3 : 0.5) * (0.85 + rand() * 0.3)
      if (sp.shape === 'cone') {
        // les étages du bas sont plus larges
        const w = 0.35 + 0.65 * u
        cx = t.x + Math.cos(a) * rx * 0.2
        cz = t.z + Math.sin(a) * rx * 0.2
        lrx = rx * w
      }
      if (!bush && lobes > 1) {
        // branche du tronc vers le lobe
        const by = gy + trunkLen * (0.55 + rand() * 0.2)
        dir.set(cx - t.x, cy - by, cz - t.z)
        const len = dir.length() * 0.9
        dir.normalize()
        q.setFromUnitVectors(UP, dir)
        d.position.set(t.x, by, t.z)
        d.quaternion.copy(q)
        const br = trunkR * 0.38
        d.scale.set(br, len, br)
        d.updateMatrix()
        trunkM.push(d.matrix.clone())
        trunkC.push(trunkCol)
      }

      const per = cards / lobes
      for (let i = 0; i < per; i++) {
        let vx = rand() * 2 - 1, vy = rand() * 2 - 1, vz = rand() * 2 - 1
        const n = Math.hypot(vx, vy, vz) || 1
        const rr = 0.35 + 0.65 * Math.cbrt(rand())
        vx = (vx / n) * rr
        vy = (vy / n) * rr
        vz = (vz / n) * rr
        d.position.set(cx + vx * lrx, Math.max(gy + 0.05, cy + vy * lry), cz + vz * lrx)
        d.rotation.set((rand() - 0.5) * 2.2, rand() * Math.PI * 2, (rand() - 0.5) * 2.2)
        const s = size * (0.7 + rand() * 0.6)
        d.scale.set(s, s * (sp.shape === 'cone' ? 1.25 : 1), s)
        d.updateMatrix()
        leafM.push(d.matrix.clone())

        // couleur : plus claire en haut et à l'extérieur, plus sombre au cœur ; vert désaturé ; brume avec la distance
        const hf = (vy / Math.max(rr, 1e-3) + 1) / 2
        const hue = tHue + (rand() - 0.5) * 0.025
        const light = lerp(sp.l[0], sp.l[1], 0.35 * hf + 0.4 * rr + rand() * 0.25) + tLight
        col.setHSL(hue, Math.max(0.1, lerp(sp.s[0], sp.s[1], rand()) + tSat), light)
        col.lerp(haze, hz)
        leafC.push(col.clone())
      }
    }
  }

  // Fleurs : petites cartes à plat, semées en bouquets, loin du chemin
  const flowerM = []
  const flowerC = []
  if (!isMobile) {
    const palette = ['#f3efe6', '#f0e3a2', '#e9c9d4', '#cfc6ec', '#f3efe6']
    const f = FOREST.flowers
    for (let c = 0; c < 9; c++) {
      const bx = lerp(f.x[0], f.x[1], rand())
      const bz = lerp(f.z[0], f.z[1], rand())
      const tone = new Color(palette[(rand() * palette.length) | 0])
      for (let i = 0; i < f.count / 9; i++) {
        const x = bx + (rand() - 0.5) * 3.2
        const z = bz + (rand() - 0.5) * 2.4
        if (z < PATH_Z[0] && z > PATH_Z[1] && Math.abs(x - pathX(z)) < PATH_HALF + 0.2) continue
        d.position.set(x, groundAt(x, z) + 0.06 + rand() * 0.05, z)
        d.rotation.set(-Math.PI / 2, 0, rand() * Math.PI)
        d.scale.setScalar(0.07 + rand() * 0.06)
        d.updateMatrix()
        flowerM.push(d.matrix.clone())
        flowerC.push(tone.clone().multiplyScalar(0.9 + rand() * 0.2))
      }
    }
  }
  return { trunkM, trunkC, leafM, leafC, flowerM, flowerC }
}
