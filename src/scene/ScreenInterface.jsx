import { useSyncExternalStore } from 'react'
import { createPortal } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useWorld } from './WorldContext'
import { subscribe, getSnapshot } from '../state/focus'
import ProjectsScreen from '../ui/screens/ProjectsScreen'

// 1 m = 400 / distanceFactor px  →  900 px = 0,30 m  ⇒  distanceFactor = 400 × 0,30 / 900.
const DISTANCE_FACTOR = (400 * 0.3) / 900

// Interface React ancrée sur `Laptop_Screen` : suit l'écran en 3D, visible pendant la vue rapprochée du PC.
export default function ScreenInterface() {
  const { byName } = useWorld()
  const { active, phase } = useSyncExternalStore(subscribe, getSnapshot)
  const screen = byName.Laptop_Screen
  if (!screen || active !== 'laptop') return null
  const interactive = phase === 'focused'
  return createPortal(
    <Html transform distanceFactor={DISTANCE_FACTOR} position={[0, 0, 0.002]} zIndexRange={[5, 0]} style={{ pointerEvents: interactive ? 'auto' : 'none' }}>
      <ProjectsScreen reset={phase === 'leaving'} />
    </Html>,
    screen,
  )
}
