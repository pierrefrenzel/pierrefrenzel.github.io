import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { createPortal } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Box3, MathUtils, Quaternion, Vector3 } from 'three'
import { useWorld } from './WorldContext'
import { gsap } from '../utils/gsap'
import { registerController, setReady, subscribe, getSnapshot } from '../state/focus'
import { useIsMobile } from '../hooks/useIsMobile'
import NotebookForm from '../ui/NotebookForm'

const Y = new Vector3(0, 1, 0)
const sm = (p, a, b) => MathUtils.smoothstep(p, a, b)

// 1 m = 400 / distanceFactor px  →  page 140 mm = 560 px  ⇒  distanceFactor = 400 × 0,14 / 560.
const DISTANCE_FACTOR = (400 * 0.14) / 560

// Boîte englobante de `obj` exprimée dans le repère local de `root` (les maillages d'un nœud glTF multi-primitives
// sont des enfants : on parcourt chaque géométrie). Aucune valeur arbitraire : tout vient de la géométrie du GLB.
const _inv = /* @__PURE__ */ new Vector3()
function localBox(obj, root, out = new Box3()) {
  root.updateWorldMatrix(true, false)
  obj.updateWorldMatrix(true, true)
  const toRoot = root.matrixWorld.clone().invert()
  out.makeEmpty()
  obj.traverse((o) => {
    if (!o.isMesh) return
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    const b = o.geometry.boundingBox
    const m = toRoot.clone().multiply(o.matrixWorld)
    for (let i = 0; i < 8; i++) {
      _inv.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m)
      out.expandByPoint(_inv)
    }
  })
  return out
}

// Carnet : ouverture pilotée par une progression p (0 → 1), toujours recalculée depuis les poses de repos du GLB
// (aucun cumul d'erreur après plusieurs cycles). Séquence :
//   0.00–0.32  le stylo se soulève, passe au-dessus du carnet et se pose sur le bureau, au sud, hors de l'emprise du carnet ;
//   0.26–0.42  l'élastique (bande qui enserre le carnet) glisse vers l'est, juste assez pour libérer la couverture ;
//   0.40–0.90  la couverture pivote de π autour de l'axe Z local (Notebook_TopCover, pivot = reliure).
// Distances et marges viennent des boîtes englobantes (repère de Notebook_Root), pas de valeurs réglées à l'œil.
export default function Notebook() {
  const { byName, scene } = useWorld()
  const root = byName.Notebook_Root
  const cover = byName.Notebook_TopCover
  const elastic = byName.Notebook_Elastic
  const pen = byName.Notebook_Pen
  const st = useMemo(() => ({ p: 0 }), [])
  const { active, ready } = useSyncExternalStore(subscribe, getSnapshot)
  const compact = useIsMobile()

  useEffect(() => {
    if (!root || !cover || !elastic || !pen) return
    scene.updateMatrixWorld(true)

    // Poses de repos (exactes, restituées telles quelles à p = 0)
    const penRestPos = pen.position.clone()
    const penRestQuat = pen.quaternion.clone()
    const elasticRestPos = elastic.position.clone()

    // Emprise du carnet fermé (sans la couverture mobile ni l'élastique)
    const book = new Box3()
    const tmp = new Box3()
    ;['Notebook_BottomCover', 'Notebook_Pages', 'Notebook_PageRight', 'Notebook_Spine'].forEach((n) => {
      if (byName[n]) book.union(localBox(byName[n], root, tmp))
    })
    const coverBox = localBox(cover, root, new Box3())
    book.union(coverBox)

    // Élastique : glisse vers +X jusqu'à ne plus recouvrir le carnet (+ petite marge)
    const GAP = 0.003
    const elasticBox = localBox(elastic, root, new Box3())
    const slide = Math.max(0, book.max.x + GAP - elasticBox.min.x)

    // Stylo : posé au sud du carnet (z+ en Three), parallèle à son bord, sur le bureau
    const AWAY_YAW = MathUtils.degToRad(4)
    const penAwayQuat = new Quaternion().setFromAxisAngle(Y, AWAY_YAW)
    pen.position.set(0, 0, 0)
    pen.quaternion.copy(penAwayQuat)
    const awayBox = localBox(pen, root, new Box3())
    const penAwayPos = new Vector3(
      (book.min.x + book.max.x) / 2 - (awayBox.min.x + awayBox.max.x) / 2,
      -awayBox.min.y + 0.0002,                                   // repose sur le plan du bureau (y = 0 du carnet)
      book.max.z + 0.022 - awayBox.min.z,                         // 22 mm de marge au sud
    )
    pen.position.copy(penRestPos)
    pen.quaternion.copy(penRestQuat)

    // Hauteur de franchissement : sommet du carnet (couverture, élastique) + rayon du stylo + marge
    const penBox = localBox(pen, root, new Box3())
    const penRadius = (penBox.max.y - penBox.min.y) / 2
    const topOfBook = Math.max(book.max.y, elasticBox.max.y)
    const hClear = topOfBook + penRadius + 0.016

    // Fondu de l'élastique une fois écarté (il ne doit pas rester visible à côté du carnet ouvert) :
    // matériaux clonés et transparents dès le départ (pas de recompilation), opacité animée, masqué à 0.
    const elMats = []
    elastic.traverse((o) => {
      if (!o.isMesh) return
      const list = (Array.isArray(o.material) ? o.material : [o.material]).map((m) => {
        const c = m.clone()
        c.transparent = true
        return c
      })
      o.material = Array.isArray(o.material) ? list : list[0]
      elMats.push(...list)
    })

    const q = new Quaternion()
    const apply = (p) => {
      const a = sm(p, 0, 0.32) // progression du stylo
      const lat = sm(a, 0, 0.78) // déplacement latéral + rotation, terminés avant la descente
      pen.position.x = MathUtils.lerp(penRestPos.x, penAwayPos.x, lat)
      pen.position.z = MathUtils.lerp(penRestPos.z, penAwayPos.z, lat)
      const up = sm(a, 0, 0.25)
      const down = sm(a, 0.78, 1)
      pen.position.y = a < 0.78 ? MathUtils.lerp(penRestPos.y, hClear, up) : MathUtils.lerp(hClear, penAwayPos.y, down)
      pen.quaternion.slerpQuaternions(penRestQuat, q.copy(penAwayQuat), lat)

      elastic.position.copy(elasticRestPos)
      elastic.position.x += slide * sm(p, 0.26, 0.42)
      const fade = 1 - sm(p, 0.43, 0.57)
      elMats.forEach((m) => (m.opacity = fade))
      elastic.visible = fade > 0.004

      cover.rotation.z = Math.PI * sm(p, 0.4, 0.9)
    }
    apply(0)

    const play = (to, duration) =>
      new Promise((res) =>
        gsap.to(st, { p: to, duration, ease: 'none', overwrite: true, onUpdate: () => apply(st.p), onComplete: res }),
      )

    const off = registerController('notebook', {
      open: () => play(1, 3.3).then(() => setReady(true)),
      close: () => {
        setReady(false)
        return play(0, Math.max(0.5, 2.8 * st.p))
      },
    })
    return () => {
      off()
      gsap.killTweensOf(st)
      st.p = 0
      pen.position.copy(penRestPos)
      pen.quaternion.copy(penRestQuat)
      elastic.position.copy(elasticRestPos)
      elastic.visible = true
      elMats.forEach((m) => (m.opacity = 1))
      cover.rotation.z = 0
    }
  }, [root, cover, elastic, pen, scene, byName, st])

  if (!root || compact || active !== 'notebook' || !ready) return null
  // Page droite : 140 × 200 mm, centrée en (0,002 ; 0,0138 ; 0). Plan HTML (normale +Z, haut +Y) couché sur la page
  // par une rotation de -90° autour de X (haut de la page = nord = -Z).
  return createPortal(
    <group position={[0.002, 0.0138, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <Html transform distanceFactor={DISTANCE_FACTOR} zIndexRange={[5, 0]}>
        <NotebookForm />
      </Html>
    </group>,
    root,
  )
}
