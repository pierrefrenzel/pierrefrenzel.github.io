import { Vector3 } from 'three'
import { CAMERA_POSES } from '../config/camera'

// Contrôle de cohérence (dev uniquement) : poses de config.camera.js vs nœuds caméra du GLB.
export function checkCameraPoses(scene) {
  const v = new Vector3()
  CAMERA_POSES.forEach((pose) => {
    if (pose.name === 'Cam_Final') return // pose finale volontairement différente du GLB
    const node = scene.getObjectByName(pose.name)
    if (!node) return console.warn(`[camera] nœud ${pose.name} absent du GLB`)
    scene.updateMatrixWorld(true)
    node.getWorldPosition(v)
    const d = v.distanceTo(new Vector3(...pose.position))
    if (d > 0.02) console.warn(`[camera] ${pose.name} : écart ${d.toFixed(3)} m avec la config`, v.toArray(), pose.position)
    else console.info(`[camera] ${pose.name} OK (écart ${d.toFixed(4)} m)`)
  })
}
