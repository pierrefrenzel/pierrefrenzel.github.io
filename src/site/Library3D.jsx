import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'
import { FONTS } from '../config/assets'

// Bibliothèque 3D : tout est modélisé en code (aucun fichier de modèle), dans la palette du site.
// Les objets sont cliquables ; la scène ne gère que l'affichage, le reste (fenêtres, liens) est dans sections.jsx.

const C = { forest: '#243C36', cream: '#F8F7F2', mint: '#D8EDDF', lav: '#C9C7F5', lime: '#D9ED91', sage: '#b7dcc3', lavD: '#9d9ae0' }
const H = 4.35, D = 0.62, T = 0.1
const fA = -2.15, fB = -0.85, fC = 0.8 // dessus des étagères (bas, milieu, haut)
const CY = -0.075 // centre vertical du meuble

const mat = (color, extra = {}) => <meshStandardMaterial color={color} roughness={0.78} metalness={0} {...extra} />

/* ---------- Interaction ---------- */
function Hot({ id, label, onHover, onPick, children, lift = 0.05, ...props }) {
  const g = useRef()
  const [h, setH] = useState(false)
  const y0 = props.position?.[1] || 0
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.0005, dt)
    const s = h ? 1.06 : 1
    g.current.scale.x += (s - g.current.scale.x) * k
    g.current.scale.y += (s - g.current.scale.y) * k
    g.current.scale.z += (s - g.current.scale.z) * k
    g.current.position.y += (y0 + (h ? lift : 0) - g.current.position.y) * k
  })
  return (
    <group
      ref={g}
      {...props}
      onPointerOver={(e) => { e.stopPropagation(); setH(true); onHover(label); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setH(false); onHover(null); document.body.style.cursor = '' }}
      onClick={(e) => { e.stopPropagation(); onPick(id) }}
    >
      {children}
    </group>
  )
}

/* ---------- Meuble ---------- */
function Unit({ W, wide }) {
  const IW = W - 2 * T
  const dC = wide ? -0.6 : 0.75, dA = wide ? -1.2 : -0.35
  const side = (x) => (
    <mesh position={[x, CY, 0]} castShadow receiveShadow><boxGeometry args={[T, H, D]} />{mat(C.forest)}</mesh>
  )
  const plank = (y) => (
    <mesh position={[0, y + 0.05, 0]} castShadow receiveShadow><boxGeometry args={[IW, 0.1, D]} />{mat(C.forest)}</mesh>
  )
  return (
    <group>
      {side(-(W - T) / 2)}{side((W - T) / 2)}
      {plank(fA - 0.1)}{plank(fB - 0.1)}{plank(fC - 0.1)}{plank(2.0)}
      <mesh position={[0, CY, -D / 2 + 0.015]} receiveShadow><boxGeometry args={[IW, H, 0.03]} />{mat(C.mint)}</mesh>
      <mesh position={[dC, (fC + 2.0) / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.07, 2.0 - fC, D]} />{mat(C.forest)}</mesh>
      <mesh position={[dA, (fA + fB - 0.1) / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.07, fB - 0.1 - fA, D]} />{mat(C.forest)}</mesh>
    </group>
  )
}

/* ---------- Livres (compétences) ---------- */
const BOOKS = [
  { w: 0.3, h: 1.22, c: C.lav },
  { w: 0.27, h: 1.02, c: C.lime },
  { w: 0.31, h: 1.3, c: C.cream },
  { w: 0.35, h: 1.12, c: C.sage },
]
function Book({ i, x, label, active, onHover, onPick }) {
  const { w, h, c } = BOOKS[i]
  const g = useRef()
  const [hov, setHov] = useState(false)
  const d = 0.38
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.0006, dt)
    const tz = active ? 0.3 : hov ? 0.12 : 0
    const ty = fB + h / 2 + (hov && !active ? 0.04 : 0)
    g.current.position.z += (tz - g.current.position.z) * k
    g.current.position.y += (ty - g.current.position.y) * k
    g.current.rotation.z += ((hov && !active ? -0.04 : 0) - g.current.rotation.z) * k
  })
  return (
    <group
      ref={g} position={[x, fB + h / 2, 0]}
      onPointerOver={(e) => { e.stopPropagation(); setHov(true); onHover(label); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHov(false); onHover(null); document.body.style.cursor = '' }}
      onClick={(e) => { e.stopPropagation(); onPick(`skill-${i}`) }}
    >
      <RoundedBox args={[w, h, d]} radius={0.02} smoothness={3} castShadow receiveShadow>{mat(c)}</RoundedBox>
      {[-1, 1].map((s) => <mesh key={s} position={[0, s * (h / 2 - 0.12), d / 2 + 0.006]}><boxGeometry args={[w - 0.02, 0.018, 0.004]} />{mat(C.forest)}</mesh>)}
      <Text font={FONTS.bold} fontSize={Math.min(0.15, h / 9)} rotation={[0, 0, Math.PI / 2]} position={[0, 0, d / 2 + 0.01]} color={C.forest} anchorX="center" anchorY="middle">{label}</Text>
    </group>
  )
}

function Fillers({ from, to, floor, seed = 1 }) {
  const list = useMemo(() => {
    let r = seed * 9301 + 49297
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
    const cols = [C.lav, C.lime, C.cream, C.sage, C.forest, C.lavD]
    const out = []
    let x = from
    while (true) {
      const w = 0.2 + rnd() * 0.14, h = 0.8 + rnd() * 0.45
      if (x + w > to) break
      out.push({ x: x + w / 2, w, h, c: cols[Math.floor(rnd() * cols.length)], tilt: 0 })
      x += w + 0.02
    }
    if (out.length) out[out.length - 1].tilt = 0.14
    return out
  }, [from, to, seed])
  return list.map((b, i) => (
    <group key={i} position={[b.x + (b.tilt ? 0.05 : 0), floor + b.h / 2 - (b.tilt ? 0.01 : 0), 0]} rotation={[0, 0, -b.tilt]}>
      <RoundedBox args={[b.w, b.h, 0.36]} radius={0.02} smoothness={3} castShadow receiveShadow>{mat(b.c)}</RoundedBox>
      {[-1, 1].map((k) => <mesh key={k} position={[0, k * (b.h / 2 - 0.11), 0.186]}><boxGeometry args={[b.w - 0.02, 0.016, 0.004]} />{mat(b.c === C.forest ? C.lime : C.forest)}</mesh>)}
    </group>
  ))
}

function Flat({ label, y, x = 0, w, c, tc, rot = 0, id, onHover, onPick }) {
  return (
    <Hot id={id} label={label} onHover={onHover} onPick={onPick} position={[x, y, 0]} rotation={[0, rot, 0]} lift={0.02}>
      <RoundedBox args={[w, 0.12, 0.4]} radius={0.015} smoothness={3} castShadow receiveShadow>{mat(c)}</RoundedBox>
      <Text font={FONTS.bold} fontSize={0.075} position={[0, 0, 0.202]} color={tc} anchorX="center" anchorY="middle">{label}</Text>
    </Hot>
  )
}

/* ---------- Objets ---------- */
function Rod({ from, to, r = 0.016, color = C.forest }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()), len }
  }, [from, to])
  return <mesh position={pos} quaternion={quat} castShadow><cylinderGeometry args={[r, r, len, 12]} />{mat(color)}</mesh>
}

function Lamp({ lit, onHover, onPick, x }) {
  const light = useRef()
  const bulb = useRef()
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.002, dt)
    light.current.intensity += ((lit ? 2.6 : 0) - light.current.intensity) * k
    bulb.current.material.emissiveIntensity += ((lit ? 1.2 : 0) - bulb.current.material.emissiveIntensity) * k
  })
  return (
    <>
      <Hot id="lamp" label={lit ? 'Éteindre la lampe' : 'Allumer la lampe'} onHover={onHover} onPick={onPick} position={[x, fC, 0]} lift={0.01}>
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow><cylinderGeometry args={[0.17, 0.19, 0.05, 32]} />{mat(C.forest)}</mesh>
        <Rod from={[0, 0.04, 0]} to={[0.12, 0.62, 0]} />
        <Rod from={[0.12, 0.62, 0]} to={[0.5, 0.84, 0]} />
        <mesh position={[0.12, 0.62, 0]} castShadow><sphereGeometry args={[0.035, 16, 16]} />{mat(C.forest)}</mesh>
        <group position={[0.52, 0.82, 0]} rotation={[0, 0, 0.7]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.05, 0.2, 0.3, 32, 1, true]} />
            <meshStandardMaterial color={lit ? C.lime : C.lav} roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.052, 0.052, 0.03, 16]} />{mat(C.forest)}</mesh>
          <mesh ref={bulb} position={[0, -0.06, 0]}><sphereGeometry args={[0.07, 20, 20]} /><meshStandardMaterial color="#fffbe6" emissive="#fff3b0" emissiveIntensity={0} /></mesh>
        </group>
      </Hot>
      <pointLight ref={light} position={[x + 0.6, fC + 0.7, 0.12]} color="#fff2c4" intensity={0} distance={4.5} decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    </>
  )
}

function Plant({ onHover, onPick, sway, x }) {
  const g = useRef()
  const t0 = useRef(-10)
  useEffect(() => { if (sway) t0.current = performance.now() / 1000 }, [sway])
  useFrame(() => {
    const t = performance.now() / 1000 - t0.current
    g.current.rotation.z = t < 2 ? Math.sin(t * 9) * 0.12 * Math.exp(-t * 2.2) : 0
  })
  const leaves = [
    [-0.1, 0.0, 0.55, C.lime, 0.34], [0.1, 0.0, -0.6, C.sage, 0.36], [0, 0.02, 0.05, C.cream, 0.42],
    [-0.05, 0.0, 1.0, C.sage, 0.3], [0.06, 0.0, -1.05, C.lime, 0.3],
  ]
  return (
    <Hot id="plant" label="Plante" onHover={onHover} onPick={onPick} position={[x, fC, 0]} lift={0.015}>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow><cylinderGeometry args={[0.15, 0.11, 0.24, 24]} />{mat(C.lav)}</mesh>
      <mesh position={[0, 0.245, 0]}><cylinderGeometry args={[0.152, 0.152, 0.03, 24]} />{mat(C.lavD)}</mesh>
      <group ref={g} position={[0, 0.25, 0]}>
        {leaves.map(([x, y, r, c, s], i) => (
          <group key={i} position={[x, y, 0]} rotation={[0, 0, r]}>
            <mesh position={[0, s / 2, 0]} scale={[0.75, s * 5, 0.22]} castShadow>
              <sphereGeometry args={[0.1, 16, 16]} />{mat(c)}
            </mesh>
          </group>
        ))}
      </group>
    </Hot>
  )
}

function Frame({ x }) {
  const tri = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-0.24, -0.17); s.lineTo(-0.04, 0.05); s.lineTo(0.08, -0.06); s.lineTo(0.14, -0.02); s.lineTo(0.24, -0.17); return s }, [])
  return (
    <group position={[x, fC + 0.3, -0.1]} rotation={[-0.08, 0.1, 0.05]}>
      <RoundedBox args={[0.62, 0.5, 0.05]} radius={0.015} smoothness={3} castShadow receiveShadow>{mat(C.forest)}</RoundedBox>
      <mesh position={[0, 0, 0.027]}><planeGeometry args={[0.5, 0.38]} />{mat(C.lav)}</mesh>
      <mesh position={[0.13, 0.08, 0.03]}><circleGeometry args={[0.07, 24]} />{mat(C.lime)}</mesh>
      <mesh position={[0, 0, 0.032]}><shapeGeometry args={[tri]} />{mat(C.forest)}</mesh>
    </group>
  )
}

function Globe({ onHover, onPick, reduced, x }) {
  const ball = useRef()
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256
    const x = cv.getContext('2d')
    x.fillStyle = C.lav; x.fillRect(0, 0, 512, 256)
    x.fillStyle = C.lime; x.strokeStyle = C.forest; x.lineWidth = 3
    const blobs = [[110, 90, 60, 38], [150, 170, 30, 40], [300, 80, 70, 30], [330, 150, 38, 45], [430, 170, 40, 22], [60, 40, 26, 14], [250, 40, 28, 14]]
    blobs.forEach(([cx, cy, rx, ry]) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0.3, 0, 7); x.fill(); x.stroke() })
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    return t
  }, [])
  useFrame((_, dt) => { if (!reduced) ball.current.rotation.y += dt * 0.35 })
  return (
    <Hot id="globe" label="Mon parcours" onHover={onHover} onPick={onPick} position={[x, fB, 0]} lift={0.02}>
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow><cylinderGeometry args={[0.17, 0.2, 0.06, 32]} />{mat(C.forest)}</mesh>
      <Rod from={[0, 0.05, 0]} to={[0, 0.25, 0]} r={0.02} />
      <group position={[0, 0.58, 0]} rotation={[0, 0, 0.4]}>
        <mesh ref={ball} castShadow><sphereGeometry args={[0.32, 48, 32]} /><meshStandardMaterial map={tex} roughness={0.55} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.345, 0.014, 12, 64]} />{mat(C.forest)}</mesh>
      </group>
    </Hot>
  )
}

function Vase({ x, floor }) {
  const pts = useMemo(() => [[0.001, 0], [0.1, 0], [0.14, 0.12], [0.12, 0.26], [0.05, 0.34], [0.05, 0.46], [0.07, 0.48], [0.001, 0.48]].map(([x, y]) => new THREE.Vector2(x, y)), [])
  return <mesh position={[x, floor, 0]} castShadow receiveShadow><latheGeometry args={[pts, 32]} />{mat(C.lav)}</mesh>
}

function Cube({ onHover, onPick, reduced, x }) {
  const m = useRef()
  useFrame((_, dt) => { if (!reduced) m.current.rotation.y += dt * 0.5 })
  return (
    <Hot id="tour" label="Visiter mon bureau en 3D" onHover={onHover} onPick={onPick} position={[x, fA + 0.3, 0]} lift={0.03}>
      <mesh position={[0, -0.15, 0]} castShadow receiveShadow><cylinderGeometry args={[0.2, 0.22, 0.1, 32]} />{mat(C.forest)}</mesh>
      <mesh ref={m} rotation={[0.4, 0.3, 0]} castShadow><icosahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color={C.lime} roughness={0.5} flatShading /></mesh>
    </Hot>
  )
}

function Camera() {
  return (
    <>
      <RoundedBox args={[0.42, 0.25, 0.18]} radius={0.03} smoothness={3} position={[0, 0.125, 0]} castShadow>{mat(C.cream)}</RoundedBox>
      <mesh position={[0, 0.265, 0]} castShadow><boxGeometry args={[0.42, 0.04, 0.18]} />{mat(C.forest)}</mesh>
      <mesh position={[-0.1, 0.31, 0]} castShadow><boxGeometry args={[0.1, 0.06, 0.08]} />{mat(C.forest)}</mesh>
      <mesh position={[0.02, 0.13, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.085, 0.095, 0.1, 32]} />{mat(C.forest)}</mesh>
      <mesh position={[0.02, 0.13, 0.172]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.012, 32]} /><meshStandardMaterial color={C.lav} roughness={0.2} metalness={0.2} /></mesh>
      <mesh position={[0.16, 0.2, 0.092]}><circleGeometry args={[0.018, 16]} />{mat(C.lime)}</mesh>
    </>
  )
}

// Boîtier de CD posé, le disque dépasse un peu.
function Cd() {
  return (
    <group rotation={[-0.16, 0.35, 0]}>
      <mesh position={[0.05, 0.25, -0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 0.008, 48]} /><meshStandardMaterial color="#e9ecef" roughness={0.15} metalness={0.6} /></mesh>
      <mesh position={[0.05, 0.25, -0.014]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.01, 32]} />{mat(C.lime)}</mesh>
      <RoundedBox args={[0.34, 0.34, 0.035]} radius={0.01} smoothness={2} position={[0, 0.17, 0]} castShadow receiveShadow>{mat(C.lav)}</RoundedBox>
      <mesh position={[-0.135, 0.17, 0.019]}><planeGeometry args={[0.03, 0.32]} />{mat(C.forest)}</mesh>
      <mesh position={[0.02, 0.17, 0.019]}><planeGeometry args={[0.2, 0.2]} />{mat(C.cream)}</mesh>
      <mesh position={[0.02, 0.17, 0.02]}><circleGeometry args={[0.05, 3]} />{mat(C.forest)}</mesh>
    </group>
  )
}

// Part de morbier (la ligne de cendre au milieu) posée à plat.
function Cheese() {
  const geo = useMemo(() => {
    const sh = new THREE.Shape()
    sh.moveTo(0, 0); sh.lineTo(0.3, -0.12); sh.absarc(0, 0, 0.32, -0.38, 0.38, false); sh.lineTo(0, 0)
    return new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 24 })
  }, [])
  return (
    <group rotation={[0, 2.2, 0]} position={[0, 0.008, 0]} scale={1.3}>
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[-0.12, 0, 0.08]} castShadow receiveShadow><meshStandardMaterial color="#f2e2a6" roughness={0.75} /></mesh>
      <mesh position={[0.02, 0.085, 0.08]} rotation={[0, 0, 0]}><boxGeometry args={[0.31, 0.012, 0.005]} />{mat(C.forest)}</mesh>
    </group>
  )
}

// Gamelle et os : le chien que j'aimerais avoir.
function Bowl() {
  const pts = useMemo(() => [[0.001, 0], [0.13, 0], [0.17, 0.02], [0.19, 0.1], [0.165, 0.1], [0.14, 0.035], [0.001, 0.035]].map(([x, y]) => new THREE.Vector2(x, y)), [])
  return (
    <>
      <mesh castShadow receiveShadow><latheGeometry args={[pts, 40]} />{mat(C.lav)}</mesh>
      {[[-0.05, 0.02], [0.03, -0.04], [0.06, 0.04], [-0.02, -0.06], [0.0, 0.05]].map(([x, z], i) => <mesh key={i} position={[x, 0.05, z]}><sphereGeometry args={[0.03, 10, 10]} />{mat(C.forest)}</mesh>)}
      <group position={[0.27, 0.03, 0.06]} rotation={[0, 0.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.022, 0.022, 0.18, 12]} />{mat(C.cream)}</mesh>
        {[[-0.09, -0.022], [-0.09, 0.022], [0.09, -0.022], [0.09, 0.022]].map(([x, z], i) => <mesh key={i} position={[x, 0, z]} castShadow><sphereGeometry args={[0.032, 12, 12]} />{mat(C.cream)}</mesh>)}
      </group>
    </>
  )
}

function Pad() {
  return (
    <group rotation={[-0.5, -0.25, 0]}>
      <RoundedBox args={[0.46, 0.09, 0.22]} radius={0.04} smoothness={4} castShadow>{mat(C.lime)}</RoundedBox>
      {[-0.13, 0.13].map((x, i) => <mesh key={i} position={[x, 0.065, i ? 0.02 : -0.02]} castShadow><cylinderGeometry args={[0.032, 0.032, 0.04, 16]} />{mat(C.forest)}</mesh>)}
      <mesh position={[-0.13, 0.055, 0.02]}><boxGeometry args={[0.012, 0.02, 0.06]} />{mat(C.cream)}</mesh>
      <mesh position={[-0.13, 0.055, 0.02]}><boxGeometry args={[0.06, 0.02, 0.012]} />{mat(C.cream)}</mesh>
      {[[0.1, 0.045], [0.16, 0.0], [0.1, -0.045], [0.04, 0.0]].map(([x, z], i) => <mesh key={i} position={[x + 0.03, 0.05, z + 0.03]}><sphereGeometry args={[0.014, 12, 12]} />{mat(i % 2 ? C.lav : C.forest)}</mesh>)}
    </group>
  )
}

function Drone({ reduced }) {
  const props = useRef([])
  useFrame((_, dt) => { if (!reduced) props.current.forEach((p) => p && (p.rotation.y += dt * 12)) })
  const ends = [[-0.22, -0.16], [0.22, -0.16], [-0.22, 0.16], [0.22, 0.16]]
  return (
    <group rotation={[0, -0.4, 0]}>
      <RoundedBox args={[0.2, 0.06, 0.14]} radius={0.02} position={[0, 0.1, 0]} castShadow>{mat(C.forest)}</RoundedBox>
      <mesh position={[0, 0.15, 0]}><boxGeometry args={[0.1, 0.04, 0.09]} />{mat(C.lime)}</mesh>
      <mesh position={[0, 0.115, 0.09]}><boxGeometry args={[0.07, 0.05, 0.04]} />{mat(C.lav)}</mesh>
      {ends.map(([x, z], i) => (
        <group key={i}>
          <Rod from={[0, 0.1, 0]} to={[x, 0.12, z]} r={0.012} />
          <mesh position={[x, 0.07, z]}><cylinderGeometry args={[0.012, 0.012, 0.1, 8]} />{mat(C.forest)}</mesh>
          <mesh ref={(el) => (props.current[i] = el)} position={[x, 0.145, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.095, 0.01, 8, 32]} />{mat(C.lav)}</mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------- Caméra : cadrage selon le format, léger relief à la souris ---------- */
function Rig({ reduced, W, wide }) {
  const { camera, size } = useThree()
  useFrame((s) => {
    const aspect = size.width / size.height
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)
    const d = Math.max((H * (wide ? 1.36 : 1.2)) / 2 / half, (W * 1.06) / 2 / half / aspect)
    const shiftX = 0
    const shiftY = wide ? 0.1 * H : 0.1 * H
    const px = reduced ? 0 : s.pointer.x * 0.22, py = reduced ? 0 : s.pointer.y * 0.1
    camera.position.x += (shiftX + px - camera.position.x) * 0.06
    camera.position.y += (CY + shiftY + py - camera.position.y) * 0.06
    camera.position.z = d + D / 2
    camera.lookAt(shiftX, CY + shiftY, 0)
  })
  return null
}

function Lights({ lit }) {
  const hemi = useRef(), dir = useRef()
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.003, dt)
    hemi.current.intensity += ((lit ? 1.65 : 1.55) - hemi.current.intensity) * k
    dir.current.intensity += ((lit ? 1.08 : 1.0) - dir.current.intensity) * k
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#ffffff', '#dfe8e2', 1.55]} />
      <directionalLight ref={dir} position={[-3, 5, 6]} intensity={1.0} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3.5} shadow-camera-right={3.5} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} shadow-normalBias={0.02} />
    </>
  )
}

export default function Library3D({ active, activeBook, lit, sway, compact, reduced, onPick }) {
  const [tip, setTip] = useState(null)
  const [wide, setWide] = useState(false)
  const wrap = useRef(null)
  const tipEl = useRef(null)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width / e.contentRect.height > 1.2))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])
  const move = (e) => {
    if (!tipEl.current || !wrap.current) return
    const r = wrap.current.getBoundingClientRect()
    tipEl.current.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top + 16}px)`
  }
  const labels = ['Développer', 'Concevoir', 'Animer', 'Expérimenter']
  // Deux compositions : étroite (téléphone, portrait) et large (ordinateur, paysage).
  const W = wide ? 7.4 : 3.7
  const L = wide
    ? { lamp: -3.0, frame: -1.65, plant: 0.3, books: -3.45, globe: 1.3, vase: -2.1, vaseFloor: fA, cube: -3.0, cam: 0.0, pad: 1.2, drone: 2.4, cd: -0.75, cdFloor: fC, dog: 1.05, food: -0.75, foodFloor: fA }
    : { lamp: -1.15, frame: 0.18, plant: 1.32, books: -1.55, globe: 0.95, vase: -0.62, vaseFloor: fA, cube: -1.35, cam: 0.05, pad: 0.78, drone: 1.4, cd: -0.98, cdFloor: fA, dog: -0.38, food: 0.78, foodFloor: fC }
  const xs = []
  let cx = L.books
  BOOKS.forEach((b) => { xs.push(cx + b.w / 2); cx += b.w + 0.025 })
  const hot = { onHover: setTip, onPick }
  return (
    <div className="lib3d" ref={wrap} onPointerMove={move}>
      <Canvas
        shadows="percentage"
        frameloop={active ? 'always' : 'never'}
        dpr={[1, compact ? 1.5 : 2]}
        camera={{ fov: 32, near: 0.1, far: 60, position: [0, CY, 12] }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping }}
      >
        <Rig reduced={reduced} W={W} wide={wide} />
        <Lights lit={lit} />
        <Unit W={W} wide={wide} />
        <Lamp lit={lit} onHover={setTip} onPick={onPick} x={L.lamp} />
        <Frame x={L.frame} />
        <Plant onHover={setTip} onPick={onPick} sway={sway} x={L.plant} />
        {labels.map((l, i) => <Book key={l} i={i} x={xs[i]} label={l} active={activeBook === i} onHover={setTip} onPick={onPick} />)}
        <Globe onHover={setTip} onPick={onPick} reduced={reduced} x={L.globe} />
        {wide ? (
          <>
            <Fillers from={cx + 0.05} to={L.globe - 0.55} floor={fB} seed={3} />
            <Fillers from={L.globe + 0.6} to={3.5} floor={fB} seed={7} />
            <Flat id="projets" label="Projets" x={1.9} y={fC + 0.06} w={0.62} c={C.forest} tc={C.lime} rot={0.05} onHover={setTip} onPick={onPick} />
            <Flat id="contact" label="Contact" x={1.88} y={fC + 0.18} w={0.56} c={C.lime} tc={C.forest} rot={-0.08} onHover={setTip} onPick={onPick} />
            <Vase x={2.9} floor={fC} />
          </>
        ) : (
          <>
            <Flat id="projets" label="Projets" x={1.42} y={fB + 0.06} w={0.62} c={C.forest} tc={C.lime} rot={0.05} onHover={setTip} onPick={onPick} />
            <Flat id="contact" label="Contact" x={1.4} y={fB + 0.18} w={0.56} c={C.lime} tc={C.forest} rot={-0.08} onHover={setTip} onPick={onPick} />
          </>
        )}
        <Vase x={L.vase} floor={L.vaseFloor} />
        {!compact && <Cube onHover={setTip} onPick={onPick} reduced={reduced} x={L.cube} />}
        <Hot {...hot} id="camera" label="Photo et vidéo" position={[L.cam, fA, 0.02]} lift={0.02}><Camera /></Hot>
        <Hot {...hot} id="pad" label="Jeux vidéo" position={[L.pad, fA + 0.12, 0.08]} lift={0.02}><Pad /></Hot>
        <Hot {...hot} id="drone" label="Drone FPV" position={[L.drone, fA, 0.02]} lift={0.02}><Drone reduced={reduced} /></Hot>
        <Hot {...hot} id="films" label="Cinéma" position={[L.cd, L.cdFloor, 0.02]} lift={0.03}><Cd /></Hot>
        <Hot {...hot} id="dog" label="Futur compagnon" position={[L.dog, fC, 0.04]} lift={0.03}><Bowl /></Hot>
        <Hot {...hot} id="food" label="Gourmand" position={[L.food, L.foodFloor, 0.04]} lift={0.03}><Cheese /></Hot>
      </Canvas>
      <div className="lib3d__tip" ref={tipEl} style={{ opacity: tip ? 1 : 0 }} aria-hidden="true">{tip}</div>
    </div>
  )
}
