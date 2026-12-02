import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Quaternion, Vector3 } from 'three'
import { useWorld } from './WorldContext'
import { view, getSnapshot } from '../state/focus'
import { CONTACT_SHADOW_OPACITY } from '../config/lighting'

const PEEL_HOVER = 7 // degrés : coin inférieur qui se soulève au survol
const X_AXIS = new Vector3(1, 0, 0)

// Post-it :
//  - disparaît progressivement quand l'interface du PC s'ouvre (et pendant qu'on consulte la note agrandie),
//    réapparaît au retour ;
//  - se décolle légèrement au survol (pivot du GLB : bord collé, axe X local).
// Les matériaux sont transparents dès le départ (un seul compilage, pas de saut de profondeur pendant le fondu).
export default function PostIt() {
  const { byName } = useWorld()
  const s = useMemo(() => ({ vis: 1, peel: 0, base: new Quaternion(), q: new Quaternion() }), [])

  const root = byName.PostIt_Root
  const mats = useMemo(() => {
    const out = []
    root?.traverse((o) => {
      if (!o.isMesh) return
      const isShadow = /Shadow$/.test(o.name)
      ;(Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (!out.some((x) => x.m === m)) out.push({ m, base: isShadow ? CONTACT_SHADOW_OPACITY : 1 })
      })
    })
    return out
  }, [root])

  useEffect(() => {
    if (!root) return
    s.base.copy(root.quaternion)
    mats.forEach(({ m }) => {
      m.transparent = true
      m.needsUpdate = true
    })
    return () => {
      root.quaternion.copy(s.base)
      mats.forEach(({ m, base }) => (m.opacity = base))
      root.visible = true
    }
  }, [root, mats, s])

  useFrame((_, dt) => {
    if (!root) return
    const { active, phase, hover } = getSnapshot()
    // Disparition immédiate (≈ 0,15 s) dès le début du zoom vers le PC ; réapparition douce seulement une fois
    // la caméra revenue loin de l'écran.
    let target = 1
    if (active === 'laptop') target = phase === 'leaving' && view.t < 0.22 ? 1 : 0
    else if (active === 'postit' && phase !== 'leaving') target = 0
    const rate = target < s.vis ? 24 : active === 'postit' ? 9 : 6
    s.vis += (target - s.vis) * (1 - Math.exp(-rate * dt))
    if (Math.abs(target - s.vis) < 0.003) s.vis = target

    const v = s.vis
    mats.forEach(({ m, base }) => (m.opacity = base * v))
    root.visible = v > 0.004

    const hoverTarget = hover?.id === 'postit' && active === null ? PEEL_HOVER : 0
    s.peel += (hoverTarget - s.peel) * (1 - Math.exp(-10 * dt))
    s.q.setFromAxisAngle(X_AXIS, -MathUtils.degToRad(s.peel)) // angle négatif : le bas se soulève
    root.quaternion.copy(s.base).multiply(s.q)
  })

  return null
}
