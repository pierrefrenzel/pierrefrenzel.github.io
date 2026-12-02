import { useCallback } from 'react'
import { Box3, Vector3 } from 'three'
import { useThree } from '@react-three/fiber'
import { useWorld } from './WorldContext'
import { INTERACTIONS } from '../config/interactions'
import { enter, enterNote, setHover, getSnapshot } from '../state/focus'
import { isAtFinal } from '../state/experience'
import { ACTIONS } from './actions'

// Remonte jusqu'à la racine interactive (`<clé>_interactive` = true dans userData du GLB).
// Un objet marqué interactif mais non configuré (ex. pas encore actif) bloque quand même l'événement :
// le clic ne « traverse » pas vers l'objet situé derrière (ex. post-it devant l'écran du PC).
function findInteractive(obj) {
  for (let o = obj; o; o = o.parent) {
    const ud = o.userData
    if (!ud) continue
    const flag = Object.keys(ud).find((k) => k.endsWith('_interactive') && ud[k] === true)
    if (!flag) continue
    const id = flag.replace('_interactive', '')
    const cfg = INTERACTIONS[id]
    return { id, cfg, root: o, label: cfg ? (typeof cfg.label === 'function' ? cfg.label() : (cfg.label ?? ud[`${id}_hover_text`] ?? '')) : '' }
  }
  return null
}

const canInteract = () => isAtFinal() && getSnapshot().phase === 'idle'
const v = new Vector3()

// Le GLB tel quel (noms, pivots, userData conservés) + sélection des objets.
export default function Model() {
  const { scene } = useWorld()
  const { camera, size } = useThree()

  const onMove = useCallback((e) => {
    if (!canInteract()) return setHover(null)
    const hit = findInteractive(e.object)
    if (hit) {
      e.stopPropagation()
      setHover(hit.cfg ? { id: hit.id, label: hit.label } : null)
    } else if (e.intersections[0]?.object === e.object) {
      setHover(null)
    }
  }, [])

  const onClick = useCallback(
    (e) => {
      if (!canInteract()) return
      const hit = findInteractive(e.object)
      if (!hit) return
      e.stopPropagation() // un seul objet réagit par clic
      const { cfg, id } = hit
      if (!cfg) return
      if (cfg.kind === 'action') ACTIONS[id]?.()
      else if (cfg.kind === 'note') {
        // position et taille du post-it à l'écran, pour l'animation de décollage
        new Box3().setFromObject(hit.root).getCenter(v)
        const d = camera.position.distanceTo(v)
        v.project(camera)
        const x = ((v.x + 1) / 2) * size.width
        const y = ((1 - v.y) / 2) * size.height
        const w = (0.065 / (2 * d * Math.tan((camera.fov * Math.PI) / 360))) * size.height
        enterNote({ x, y, w })
      } else enter(id)
    },
    [camera, size],
  )

  return <primitive object={scene} onPointerMove={onMove} onPointerOut={() => setHover(null)} onClick={onClick} />
}
