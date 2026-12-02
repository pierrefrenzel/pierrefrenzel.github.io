import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { LIGHTING, LAMP, SUN_DISTANCE } from '../config/lighting'
import { useWorld } from './WorldContext'
import { gsap } from '../utils/gsap'
import { lamp } from '../state/lamp'

RectAreaLightUniformsLib.init()

const WINDOWS = [
  { name: 'Ext_Window_Left', fallback: [-1.5, 1.45, -1] },
  { name: 'Ext_Window_Right', fallback: [1.5, 1.45, -1] },
]

// Éclairage : soleil par les fenêtres (ombres), lumière de ciel dans les ouvertures, rebond doux, ambiance minimale.
// Tous les réglages sont dans config/lighting.js.
export default function Lighting({ time = 'day', envTexture, isMobile }) {
  const { scene, gl } = useThree()
  const { byName } = useWorld()
  const sun = useRef()
  const panels = useRef([])
  const preset = LIGHTING[time]

  const sunPosition = useMemo(() => preset.sun.dir.map((v) => -v * SUN_DISTANCE), [preset])
  const panelPos = useMemo(
    () =>
      WINDOWS.map((w) => {
        const o = byName[w.name]
        if (!o) return w.fallback
        scene.updateMatrixWorld(true)
        return o.getWorldPosition(new (scene.position.constructor)()).toArray()
      }),
    [byName, scene],
  )

  useLayoutEffect(() => {
    scene.environment = envTexture
    return () => {
      scene.environment = null
    }
  }, [scene, envTexture])

  useLayoutEffect(() => {
    scene.environmentIntensity = preset.envIntensity
    gl.toneMappingExposure = preset.exposure
  }, [scene, gl, preset])

  // Soleil : ombres
  useLayoutEffect(() => {
    const l = sun.current
    const size = isMobile ? 1024 : 2048
    l.shadow.mapSize.set(size, size)
    Object.assign(l.shadow.camera, { left: -4.8, right: 4.8, top: 4.8, bottom: -4.8, near: 1, far: 40 })
    l.shadow.camera.updateProjectionMatrix()
    l.shadow.bias = -0.0004
    l.shadow.normalBias = 0.02
    l.shadow.radius = 3
    l.shadow.map?.dispose()
    l.shadow.map = null
  }, [isMobile])

  // Panneaux de ciel orientés vers l'intérieur de la pièce
  useLayoutEffect(() => {
    panels.current.forEach((p, i) => p && p.lookAt(panelPos[i][0], 1.0, 3))
  }, [panelPos])

  // Lampe : SpotLight du GLB (enfant de Lamp_Head) + matériaux émissifs, avec bascule animée.
  useEffect(() => {
    const light = byName.Lamp_Light
    if (!light?.isSpotLight) return console.warn('[lighting] Lamp_Light introuvable')
    const size = isMobile ? 512 : 1024
    light.color.set(LAMP.color)
    light.angle = LAMP.angle
    light.penumbra = LAMP.penumbra
    light.decay = LAMP.decay
    light.distance = 0
    light.castShadow = true
    light.shadow.mapSize.set(size, size)
    light.shadow.camera.near = 0.05
    light.shadow.camera.far = 5
    light.shadow.bias = -0.0005
    light.shadow.normalBias = 0.02

    const mats = {}
    scene.traverse((o) => {
      if (!o.isMesh) return
      ;(Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (m.name === 'Lamp_Bulb' || m.name === 'Lamp_ShadeInner') mats[m.name] = m
      })
    })
    const base = { bulb: preset.lamp.bulbEmissive, shade: mats.Lamp_ShadeInner?.emissiveIntensity ?? 0.5 }
    const state = { v: lamp.on ? 1 : 0 }
    const apply = () => {
      // la lumière reste "visible" (intensité 0) : changer `visible` recompilerait tous les shaders
      light.intensity = preset.lamp.intensity * state.v
      if (mats.Lamp_Bulb) mats.Lamp_Bulb.emissiveIntensity = base.bulb * state.v
      if (mats.Lamp_ShadeInner) mats.Lamp_ShadeInner.emissiveIntensity = base.shade * state.v
    }
    apply()
    const off = lamp.subscribe((on) => gsap.to(state, { v: on ? 1 : 0, duration: 0.5, ease: 'power2.out', onUpdate: apply }))
    return () => {
      off()
      gsap.killTweensOf(state)
    }
  }, [scene, byName, preset, isMobile])

  return (
    <>
      <directionalLight ref={sun} color={preset.sun.color} intensity={preset.sun.intensity} position={sunPosition} castShadow />
      {!isMobile &&
        WINDOWS.map((w, i) => (
          <rectAreaLight
            key={w.name}
            ref={(el) => (panels.current[i] = el)}
            args={[preset.sky.color, preset.sky.intensity, 1.9, 2.2]}
            position={[panelPos[i][0], panelPos[i][1], panelPos[i][2] + 0.02]}
          />
        ))}
      <hemisphereLight args={[preset.hemi.sky, preset.hemi.ground, preset.hemi.intensity]} />
      <directionalLight color={preset.bounce.color} intensity={preset.bounce.intensity} position={preset.bounce.position} />
    </>
  )
}
