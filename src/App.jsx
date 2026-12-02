import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { Canvas } from '@react-three/fiber'
import { NeutralToneMapping } from 'three'
import Experience from './scene/Experience'
import Loader from './ui/Loader'
import Overlay from './ui/Overlay'
import { startLoading, subscribe, getSnapshot } from './state/assets'
import { useIsMobile } from './hooks/useIsMobile'
import { useScrollLock, useScrollProgress } from './hooks/useScrollProgress'
import { gsap } from './utils/gsap'
import { experience } from './state/experience'
import { CAMERA_FAR, CAMERA_NEAR, CAMERA_POSES, SCROLL } from './config/camera'

export default function App() {
  const { progress, assets, error } = useSyncExternalStore(subscribe, getSnapshot)
  const [sceneReady, setSceneReady] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const isMobile = useIsMobile()

  useEffect(() => startLoading(), [])
  useScrollLock(!revealed)
  useScrollProgress(revealed)

  const onSceneReady = useCallback(() => setSceneReady(true), [])
  const onReveal = useCallback(() => {
    setRevealed(true)
    gsap.fromTo(experience, { intro: 0 }, { intro: 1, duration: 1.6, ease: 'power2.out', delay: 0.25 })
  }, [])

  return (
    <>
      <div className="stage">
        {assets && (
          <Canvas
            shadows="percentage"
            dpr={[1, isMobile ? 1.5 : 2]}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
            camera={{ fov: 37.5, near: CAMERA_NEAR, far: CAMERA_FAR, position: CAMERA_POSES[0].position }}
            onCreated={({ gl }) => {
              gl.toneMapping = NeutralToneMapping
              gl.toneMappingExposure = 1
            }}
          >
            <Experience gltf={assets.gltf} envTexture={assets.envTex} isMobile={isMobile} onReady={onSceneReady} />
          </Canvas>
        )}
      </div>
      <div id="scroll-space" aria-hidden="true" style={{ '--pages': SCROLL.pages }} />
      <Overlay />
      <Loader progress={progress} ready={!!assets && sceneReady} error={error} onReveal={onReveal} />
    </>
  )
}
