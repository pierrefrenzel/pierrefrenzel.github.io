import { useEffect, useMemo } from 'react'
import { PlaneGeometry, MeshBasicMaterial, MeshStandardMaterial, Color, Float32BufferAttribute } from 'three'
import { createGrassTexture } from './textures'
import { GROUND_Y, HILLS } from '../../config/exterior'
import { mulberry32 } from './rng'
import { terrainOffset, pathX, PATH_HALF, PATH_Z } from './terrain'

// Collines lointaines : une bande verticale au profil ondulé, dans la brume.
function hillGeometry(height, seed) {
  const g = new PlaneGeometry(380, 1, 200, 1)
  const r = mulberry32(seed)
  const p = [r() * 6, r() * 6, r() * 6]
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    if (pos.getY(i) > 0) {
      const prof = 0.55 + 0.25 * Math.sin(x * 0.03 + p[0]) + 0.15 * Math.sin(x * 0.08 + p[1]) + 0.08 * Math.sin(x * 0.19 + p[2])
      pos.setY(i, GROUND_Y + height * prof)
    } else pos.setY(i, GROUND_Y - 0.5)
  }
  g.computeVertexNormals()
  return g
}

const sm = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// bruit de valeur lissé, deux octaves
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const vnoise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) + hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v
}

// Terrain vallonné : plan subdivisé, relief doux, couleurs de sommets en plaques (olive, sauge, herbe sèche,
// sous-bois plus sombre) et chemin de jardin clair. La texture d'herbe (neutre) ajoute le grain fin.
function terrainGeometry() {
  const W = 260, D = 96
  const g = new PlaneGeometry(W, D, 200, 80)
  g.rotateX(-Math.PI / 2)
  const pos = g.attributes.position
  const cols = new Float32Array(pos.count * 3)
  const olive = new Color('#a3ab74'), sage = new Color('#86a07a'), dry = new Color('#b5b17f'), shade = new Color('#6e8863'), sand = new Color('#b4aa8e')
  const c = new Color()
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const wz = pos.getZ(i) - 48 // le plan (z ∈ [-48, 48]) est décalé : le terrain couvre z ∈ [-96, 0]
    pos.setZ(i, wz)
    pos.setY(i, GROUND_Y + terrainOffset(x, wz))
    const n1 = vnoise(x * 0.08, wz * 0.08), n2 = vnoise(x * 0.31 + 9, wz * 0.31 + 4), n3 = vnoise(x * 0.025, wz * 0.03)
    c.copy(olive).lerp(sage, sm(0.3, 0.7, n1)).lerp(dry, sm(0.55, 0.9, n3) * 0.7).lerp(shade, sm(0.6, 0.95, n2) * 0.45)
    // chemin
    if (wz < PATH_Z[0] && wz > PATH_Z[1]) {
      const d = Math.abs(x - pathX(wz)) - PATH_HALF
      const edge = 1 - sm(-0.1, 0.45, d)
      const along = sm(PATH_Z[0], PATH_Z[0] - 3, wz) * (1 - sm(PATH_Z[1] + 6, PATH_Z[1], wz))
      c.lerp(sand, edge * along * (0.55 + 0.25 * n2))
    }
    // plus brumeux et plus clair au loin
    c.multiplyScalar(0.92 + 0.12 * n2)
    cols[i * 3] = c.r
    cols[i * 3 + 1] = c.g
    cols[i * 3 + 2] = c.b
  }
  g.setAttribute('color', new Float32BufferAttribute(cols, 3))
  g.computeVertexNormals()
  return g
}

export default function Ground({ gain = 1, tint = '#ffffff' }) {
  const grass = useMemo(() => createGrassTexture(), [])
  const terrain = useMemo(terrainGeometry, [])
  const hills = useMemo(() => HILLS.map((h) => ({ ...h, geo: hillGeometry(h.height, h.seed) })), [])
  const hillMats = useMemo(() => HILLS.map((h) => new MeshBasicMaterial({ color: h.color })), [])
  const mat = useMemo(() => new MeshStandardMaterial({ map: grass, vertexColors: true, roughness: 1 }), [grass])
  useEffect(() => {
    const c = new Color(tint)
    mat.color.copy(c).multiplyScalar(gain)
    hillMats.forEach((m, i) => m.color.set(HILLS[i].color).multiply(c).multiplyScalar(Math.min(1, gain * 0.7)))
  }, [gain, tint, hillMats, mat])

  return (
    <>
      <mesh geometry={terrain} material={mat} position={[0, 0, 0]} />
      {hills.map((h, i) => (
        <mesh key={h.z} geometry={h.geo} material={hillMats[i]} position={[0, 0, h.z]} />
      ))}
    </>
  )
}
