import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Quaternion, Vector3 } from 'three'
import { CAMERA_POSES, SCROLL } from '../config/camera'
import { INTERACTIONS, PARALLAX } from '../config/interactions'
import { createPath, viewDirection, resolveView } from '../utils/cameraPath'
import { computeFocusPose, newPose } from '../utils/focusPose'
import { experience } from '../state/experience'
import { view, getSnapshot } from '../state/focus'
import { pointer } from '../state/pointer'
import { useWorld } from './WorldContext'
import { useIsMobile } from '../hooks/useIsMobile'

const Y_AXIS = new Vector3(0, 1, 0)

// Caméra : travelling piloté par le scroll (experience.progress), puis, depuis la vue du bureau,
// transition vers une vue rapprochée (view.t) et légère parallaxe souris.
export default function CameraRig() {
  const world = useWorld()
  const isMobile = useIsMobile()
  const path = useMemo(() => createPath(CAMERA_POSES), [])
  const s = useMemo(
    () => ({
      pose: {},
      dir: new Vector3(),
      look: new Vector3(),
      desk: newPose(),
      focus: newPose(),
      q: new Quaternion(),
      px: 0,
      py: 0,
    }),
    [],
  )

  useFrame(({ camera, size }, dt) => {
    const { pose, dir, look } = s
    const aspect = size.width / size.height
    path.sample(experience.progress, pose)
    viewDirection(pose.yaw, pose.pitch, dir)

    const { vfov, dolly } = resolveView({ ...pose, aspect })
    camera.position.set(pose.x, pose.y, pose.z).addScaledVector(dir, -dolly)
    camera.lookAt(look.copy(camera.position).add(dir))
    let fov = vfov

    // Parallaxe : seulement à l'arrivée, pas pendant une vue rapprochée.
    const arrive = MathUtils.smoothstep(experience.progress, SCROLL.finalThreshold - 0.03, SCROLL.finalThreshold)
    const w = arrive * (1 - view.t)
    const k = 1 - Math.exp(-PARALLAX.damping * dt)
    s.px += ((pointer.active ? pointer.x : 0) * w - s.px) * k
    s.py += ((pointer.active ? pointer.y : 0) * w - s.py) * k
    if (Math.abs(s.px) + Math.abs(s.py) > 1e-4) {
      camera.rotateOnWorldAxis(Y_AXIS, -s.px * MathUtils.degToRad(PARALLAX.yaw))
      camera.rotateX(-s.py * MathUtils.degToRad(PARALLAX.pitch))
    }

    // Vue rapprochée : interpolation depuis la pose du bureau.
    const { active } = getSnapshot()
    const cfg = active && INTERACTIONS[active]
    if (cfg && view.t > 0 && computeFocusPose(world, cfg, aspect, isMobile, s.focus)) {
      s.desk.pos.copy(camera.position)
      s.desk.quat.copy(camera.quaternion)
      camera.position.lerpVectors(s.desk.pos, s.focus.pos, view.t)
      camera.quaternion.slerpQuaternions(s.desk.quat, s.focus.quat, view.t)
      fov = MathUtils.lerp(vfov, s.focus.fov, view.t)
    }

    if (Math.abs(camera.fov - fov) > 1e-4) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  })

  return null
}
