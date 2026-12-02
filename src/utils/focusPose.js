import { Matrix4, Quaternion, Vector3 } from 'three'
import { FOCUS_FOV } from '../config/interactions'

const tmp = { m: new Matrix4(), target: new Vector3(), eye: new Vector3(), up: new Vector3(), dir: new Vector3() }

// Pose caméra d'une vue rapprochée, calculée depuis l'ancre du GLB :
//  - cible  = `target_mm` (coordonnées Blender du parent, converties en Three : (x, z, -y)) ;
//  - haut   = `up_local` (même repère) ou -Z du parent par défaut ;
//  - direction de recul = de la cible vers l'ancre ;
//  - distance recalculée pour que la surface (size) occupe `fit` du cadre, selon le format de l'écran.
export function computeFocusPose(world, cfg, aspect, isMobile, out) {
  const anchor = world.byName[cfg.anchor]
  if (!anchor) return false
  const parent = anchor.parent
  world.scene.updateMatrixWorld(true)

  const tm = cfg.target_mm || anchor.userData.target_mm || [0, 0, 0]
  tmp.target.set(tm[0], tm[2], -tm[1]).multiplyScalar(0.001)
  parent.localToWorld(tmp.target)

  if (cfg.view_dir) {
    // direction de recul imposée (repère Blender du parent, convertie comme la cible) : réduit la perspective
    tmp.dir.set(cfg.view_dir[0], cfg.view_dir[2], -cfg.view_dir[1]).transformDirection(parent.matrixWorld)
  } else {
    anchor.getWorldPosition(tmp.eye)
    tmp.dir.subVectors(tmp.eye, tmp.target).normalize()
  }

  const ul = anchor.userData.up_local
  if (ul) tmp.up.set(ul[0], ul[2], -ul[1])
  else tmp.up.set(0, 0, -1)
  tmp.up.transformDirection(parent.matrixWorld)

  const tanV = Math.tan((FOCUS_FOV * Math.PI) / 360)
  // Téléphone en portrait : variante `narrow` (cadrage + décalage vertical pour laisser la place à un panneau React)
  const narrow = isMobile && aspect < 0.8 && cfg.narrow
  const [w, h] = narrow ? cfg.narrow.size : cfg.size
  const f = isMobile ? cfg.fit[1] : cfg.fit[0]
  const d = Math.max(h / (2 * tanV * f), w / (2 * tanV * aspect * f))
  if (narrow) tmp.target.addScaledVector(tmp.up, -cfg.narrow.shift * 2 * d * tanV)

  out.pos.copy(tmp.target).addScaledVector(tmp.dir, d)
  tmp.m.lookAt(out.pos, tmp.target, tmp.up)
  out.quat.setFromRotationMatrix(tmp.m)
  out.fov = FOCUS_FOV
  return true
}

export const newPose = () => ({ pos: new Vector3(), quat: new Quaternion(), fov: 40 })
