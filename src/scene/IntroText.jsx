import { Suspense, useRef } from 'react'
import { createPortal, useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import { experience } from '../state/experience'
import { smoothstep } from '../utils/cameraPath'
import { SCROLL } from '../config/camera'
import { FONTS } from '../config/assets'
import { INTRO_LAYOUT } from '../config/introText'
import { useWorld } from './WorldContext'

const [FADE_START, FADE_END] = SCROLL.textFade
const clamp01 = (v) => Math.min(1, Math.max(0, v))

// Texte d'intro sur le mur de droite : enfant de Intro_Text_Anchor.
// Dans le GLB le repère de l'ancre est celui de l'export Blender : X = lecture, Y = normale, -Z = haut.
// Un groupe tourné de -90° autour de X redonne le repère de travail : X = lecture, Y = haut, Z = normale.
export default function IntroText({ onReady }) {
  const { anchors } = useWorld()
  const anchor = anchors.Intro_Text_Anchor
  if (!anchor) {
    console.warn('[intro] Intro_Text_Anchor introuvable')
    return null
  }
  return createPortal(
    <Suspense fallback={null}>
      <IntroContent anchor={anchor} onReady={onReady} />
    </Suspense>,
    anchor,
  )
}

function IntroContent({ anchor, onReady }) {
  const group = useRef()
  const texts = useRef([])
  const mats = useRef([])
  const arrow = useRef()
  const { zOffset, lines, divider, arrow: arrowCfg } = INTRO_LAYOUT

  useFrame(({ clock }) => {
    const fade = 1 - smoothstep(clamp01((experience.progress - FADE_START) / (FADE_END - FADE_START)))
    const o = experience.intro * fade
    group.current.visible = o > 0.001
    texts.current.forEach((t) => t && (t.fillOpacity = o))
    mats.current.forEach((m) => m && (m.opacity = o * 0.9))
    // Rebond lent et doux (sinus lissé), uniquement vertical, sous le texte.
    if (arrow.current) arrow.current.position.y = arrowCfg.y + (0.5 - 0.5 * Math.cos(clock.elapsedTime * arrowCfg.speed)) * -arrowCfg.bob
  })

  const content = (line) => {
    const raw = line.override ? undefined : anchor.userData?.[line.key]
    const str = typeof raw === 'string' && raw.trim() ? raw : line.fallback
    return str.replace(/\s*[↓⬇]\s*$/, '')
  }

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <group ref={group} position={[0, 0, zOffset]}>
        {lines.map((line, i) => (
          <Text
            key={line.key}
            ref={(el) => (texts.current[i] = el)}
            font={FONTS[line.weight]}
            fontSize={line.size}
            letterSpacing={line.spacing}
            color={line.color}
            anchorX="center"
            anchorY="middle"
            fillOpacity={0}
            position={[0, line.y, 0]}
            renderOrder={2}
            onSync={line.ready ? onReady : undefined}
          >
            {content(line)}
          </Text>
        ))}
        {/* Habillage d'affiche, même langage que l'accueil : disque citron, carte lavande, arc et croix en vert profond. */}
        <Deco mats={mats} index={4} color="#D9ED91" position={[1.12, 0.57, -0.001]}><circleGeometry args={[0.25, 64]} /></Deco>
        <Deco mats={mats} index={5} color="#C9C7F5" position={[-1.12, -0.46, -0.001]} rotation={-0.14}><planeGeometry args={[0.5, 0.3]} /></Deco>
        <Deco mats={mats} index={6} color="#243C36" position={[-1.0, 0.52, 0]}><ringGeometry args={[0.18, 0.192, 64, 1, 0.2, 4.2]} /></Deco>
        <Deco mats={mats} index={7} color="#243C36" position={[1.2, -0.46, 0]}><planeGeometry args={[0.16, 0.007]} /></Deco>
        <Deco mats={mats} index={8} color="#243C36" position={[1.2, -0.46, 0]} rotation={Math.PI / 2}><planeGeometry args={[0.16, 0.007]} /></Deco>
        <Bar mats={mats} index={0} color={divider.color} size={[divider.width, divider.height]} position={[0, divider.y, 0]} />
        <group ref={arrow} position={[0, arrowCfg.y, 0]}>
          <Bar mats={mats} index={1} color={arrowCfg.color} size={[0.0035, 0.034]} position={[0, 0.004, 0]} />
          <Bar mats={mats} index={2} color={arrowCfg.color} size={[0.0035, 0.016]} position={[-0.0058, -0.0095, 0]} rotation={0.785} />
          <Bar mats={mats} index={3} color={arrowCfg.color} size={[0.0035, 0.016]} position={[0.0058, -0.0095, 0]} rotation={-0.785} />
        </group>
      </group>
    </group>
  )
}

function Bar({ mats, index, color, size, position, rotation = 0 }) {
  return (
    <mesh position={position} rotation={[0, 0, rotation]} renderOrder={2}>
      <planeGeometry args={size} />
      <meshBasicMaterial ref={(m) => (mats.current[index] = m)} color={color} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function Deco({ mats, index, color, position, rotation = 0, children }) {
  return (
    <mesh position={position} rotation={[0, 0, rotation]} renderOrder={1}>
      {children}
      <meshBasicMaterial ref={(m) => (mats.current[index] = m)} color={color} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}
