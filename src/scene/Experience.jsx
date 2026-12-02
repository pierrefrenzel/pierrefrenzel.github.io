import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { WorldContext } from './WorldContext'
import Model from './Model'
import Lighting from './Lighting'
import IntroText from './IntroText'
import CameraRig from './CameraRig'
import Exterior from './exterior/Exterior'
import PostIt from './PostIt'
import Coffee from './Coffee'
import Notebook from './Notebook'
import ScreenInterface from './ScreenInterface'
import WatchInterface from './WatchInterface'
import { prepareScene } from '../utils/prepareScene'
import { checkCameraPoses } from '../utils/devChecks'
import { perf } from '../utils/perf'

// Racine de la scène 3D. Chaque module (texte, lumière, caméra…) est indépendant et lit le monde via WorldContext.
// Prochains modules : <Interactions />, <Exterior />, <DayNight /> (à ajouter ici).
export default function Experience({ gltf, envTexture, isMobile, onReady, time = 'day' }) {
  const world = useMemo(() => ({ scene: gltf.scene, ...prepareScene(gltf.scene) }), [gltf])

  // La scène est "prête" quand les shaders sont compilés ET le texte d'intro est dessiné.
  const parts = useRef({ compiled: false, text: false })
  const mark = useCallback(
    (k) => {
      parts.current[k] = true
      if (parts.current.compiled && parts.current.text) {
        perf.end('prêt_total')
        perf.report()
        onReady()
      }
    },
    [onReady],
  )

  const onText = useCallback(() => mark('text'), [mark])
  const onCompiled = useCallback(() => mark('compiled'), [mark])

  useEffect(() => {
    if (import.meta.env.DEV) checkCameraPoses(world.scene)
  }, [world])

  return (
    <WorldContext.Provider value={world}>
      <Model />
      <Lighting time={time} envTexture={envTexture} isMobile={isMobile} />
      <Exterior time={time} isMobile={isMobile} />
      <ScreenInterface />
      <WatchInterface />
      <PostIt />
      <Coffee />
      <Notebook />
      <IntroText onReady={onText} />
      <CameraRig />
      <Compile onDone={onCompiled} />
    </WorldContext.Provider>
  )
}

function Compile({ onDone }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let live = true
    perf.start('shaders_compilation')
    gl.compileAsync(scene, camera)
      .catch(() => {})
      .then(() => {
        perf.end('shaders_compilation')
        if (live) requestAnimationFrame(() => requestAnimationFrame(() => live && onDone()))
      })
    return () => {
      live = false
    }
  }, [gl, scene, camera, onDone])
  return null
}
