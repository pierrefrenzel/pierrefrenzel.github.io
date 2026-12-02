import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, Vector3, BackSide } from 'three'

const vertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const fragment = /* glsl */ `
varying vec3 vDir;
uniform vec3 uZenith; uniform vec3 uMid; uniform vec3 uHorizon; uniform vec3 uSun;
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 c = mix(uHorizon, uMid, smoothstep(-0.02, 0.22, h));
  c = mix(c, uZenith, smoothstep(0.18, 0.75, h));
  c = mix(c, uHorizon, smoothstep(0.0, -0.25, h));
  float glow = pow(max(dot(d, normalize(uSun)), 0.0), 10.0) * 0.16;
  c += vec3(1.0, 0.92, 0.75) * glow;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

// Dôme de ciel : dégradé horizon → zénith, centré sur la caméra, dessiné en premier, sans profondeur.
export default function Sky({ colors, sunDir }) {
  const mesh = useRef()
  const uniforms = useMemo(
    () => ({ uZenith: { value: new Color() }, uMid: { value: new Color() }, uHorizon: { value: new Color() }, uSun: { value: new Vector3() } }),
    [],
  )
  uniforms.uZenith.value.set(colors.zenith)
  uniforms.uMid.value.set(colors.mid)
  uniforms.uHorizon.value.set(colors.horizon)
  uniforms.uSun.value.set(-sunDir[0], -sunDir[1], -sunDir[2])

  useFrame(({ camera }) => mesh.current.position.copy(camera.position))

  return (
    <mesh ref={mesh} frustumCulled={false} renderOrder={-100}>
      <sphereGeometry args={[50, 32, 16]} />
      <shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} side={BackSide} depthWrite={false} depthTest={false} fog={false} />
    </mesh>
  )
}
