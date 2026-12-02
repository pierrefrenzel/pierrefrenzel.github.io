import { useSyncExternalStore } from 'react'
import { createPortal } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useWorld } from './WorldContext'
import { subscribe, getSnapshot } from '../state/focus'
import WatchScreen from '../ui/screens/WatchScreen'

// 360 px = 38,5 mm (verre de la montre, un peu en deçà du rayon de 19,6 mm) ⇒ 1 m = 9351 px ⇒ distanceFactor = 400 / 9351.
const DISTANCE_FACTOR = 400 / (360 / 0.0385)

// Menu d'activités ancré sur `Watch_Screen` (disque horizontal, normale +Y) : plan HTML couché par une rotation
// de -90° autour de X, haut du menu = côté bracelet haut (-Z). Visible pendant la vue rapprochée ; en vue globale
// la montre garde son cadran d'origine.
export default function WatchInterface() {
  const { byName } = useWorld()
  const { active, phase } = useSyncExternalStore(subscribe, getSnapshot)
  const screen = byName.Watch_Screen
  if (!screen || active !== 'watch') return null
  return createPortal(
    <group position={[0, 0.0123, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <Html transform distanceFactor={DISTANCE_FACTOR} zIndexRange={[5, 0]} style={{ pointerEvents: phase === 'focused' ? 'auto' : 'none' }}>
        <WatchScreen />
      </Html>
    </group>,
    screen,
  )
}
