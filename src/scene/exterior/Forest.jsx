import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, CylinderGeometry, PlaneGeometry, MeshStandardMaterial, Float32BufferAttribute } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { buildForest } from './buildForest'
import { createLeafTexture, createFlowerTexture } from './textures'
import { WIND } from '../../config/exterior'

// Carte de feuillage : deux quads dos à dos, normales vers le haut (éclairage de canopée uniforme, pas de face sombre).
function leafGeometry() {
  const a = new PlaneGeometry(1, 1)
  const b = new PlaneGeometry(1, 1)
  b.rotateY(Math.PI)
  const g = mergeGeometries([a, b])
  const n = g.attributes.position.count
  g.setAttribute('normal', new Float32BufferAttribute(new Float32Array(n * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3))
  return g
}

// Forêt entière en 2 draw calls : troncs/branches + feuillage instancié, avec léger mouvement du vent dans le shader.
export default function Forest({ isMobile, gain = 1, tint = '#ffffff', haze }) {
  const trunks = useRef()
  const leaves = useRef()
  const flowers = useRef()
  const time = useMemo(() => ({ value: 0 }), [])
  const data = useMemo(() => buildForest(isMobile, haze), [isMobile, haze])

  const assets = useMemo(() => {
    const trunkGeo = new CylinderGeometry(0.55, 1, 1, 6, 1, true)
    trunkGeo.translate(0, 0.5, 0)
    const trunkMat = new MeshStandardMaterial({ color: '#ffffff', roughness: 1 })
    const leafMat = new MeshStandardMaterial({ map: createLeafTexture(), alphaTest: 0.45, roughness: 0.9, metalness: 0 })
    leafMat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = time
      sh.uniforms.uAmp = { value: WIND.amplitude }
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uAmp;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.27 + instanceMatrix[3].y * 0.5;
          transformed.x += sin(uTime * 1.5 + ph) * uAmp;
          transformed.z += cos(uTime * 1.2 + ph * 1.3) * uAmp;
          transformed.y += sin(uTime * 2.1 + ph * 0.7) * uAmp * 0.5;
          #endif`,
        )
    }
    leafMat.customProgramCacheKey = () => 'foliage-sway'
    const flowerGeo = new PlaneGeometry(1, 1)
    const flowerMat = new MeshStandardMaterial({ map: createFlowerTexture(), alphaTest: 0.5, roughness: 1 })
    return { trunkGeo, trunkMat, leafGeo: leafGeometry(), leafMat, flowerGeo, flowerMat }
  }, [time])

  useLayoutEffect(() => {
    data.trunkM.forEach((m, i) => {
      trunks.current.setMatrixAt(i, m)
      trunks.current.setColorAt(i, data.trunkC[i])
    })
    trunks.current.instanceMatrix.needsUpdate = true
    if (trunks.current.instanceColor) trunks.current.instanceColor.needsUpdate = true
    data.leafM.forEach((m, i) => {
      leaves.current.setMatrixAt(i, m)
      leaves.current.setColorAt(i, data.leafC[i])
    })
    leaves.current.instanceMatrix.needsUpdate = true
    leaves.current.instanceColor.needsUpdate = true
    trunks.current.computeBoundingSphere()
    leaves.current.computeBoundingSphere()
    if (flowers.current && data.flowerM.length) {
      data.flowerM.forEach((m, i) => {
        flowers.current.setMatrixAt(i, m)
        flowers.current.setColorAt(i, data.flowerC[i])
      })
      flowers.current.instanceMatrix.needsUpdate = true
      flowers.current.instanceColor.needsUpdate = true
    }
  }, [data])

  // Jour / nuit : gain (luminosité) et teinte (bleutée la nuit) appliqués aux matériaux partagés
  useEffect(() => {
    const c = new Color(tint).multiplyScalar(gain)
    assets.leafMat.color.copy(c)
    assets.trunkMat.color.set(tint).multiplyScalar(Math.min(gain, 1.1))
    assets.flowerMat.color.copy(c)
  }, [gain, tint, assets])

  useFrame((_, dt) => {
    time.value += dt * WIND.speed
  })

  return (
    <>
      <instancedMesh ref={trunks} args={[assets.trunkGeo, assets.trunkMat, data.trunkM.length]} frustumCulled={false} />
      <instancedMesh ref={leaves} args={[assets.leafGeo, assets.leafMat, data.leafM.length]} frustumCulled={false} />
      {data.flowerM.length > 0 && <instancedMesh ref={flowers} args={[assets.flowerGeo, assets.flowerMat, data.flowerM.length]} frustumCulled={false} />}
    </>
  )
}
