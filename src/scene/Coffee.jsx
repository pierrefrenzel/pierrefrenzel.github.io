import { useEffect, useMemo, useRef } from 'react'
import { createPortal, useFrame } from '@react-three/fiber'
import { CanvasTexture } from 'three'
import { useWorld } from './WorldContext'
import { gsap } from '../utils/gsap'
import { coffee, SIPS_TO_EMPTY } from '../state/coffee'

// Liquide du GLB : cône dont le pivot est l'apex (z = -259 mm sous le pied de la tasse), `Coffee_Liquid.scale = (s,s,s)`.
// Niveau (mm) = -259 + 321·s  (userData de Coffee_Root : plein 62 mm → s = 1 ; fond 15 mm → s = 0,8536).
// Le disque et la paroi suivent donc exactement l'intérieur conique de la tasse : le café reste DANS la tasse,
// la tasse ne bouge pas. Dernière gorgée : le niveau tombe au fond puis le film de café s'efface en fondu (opacité).
const S_FULL = 1
const S_MIN = 0.8536
const levelOf = (sips) => S_FULL - ((S_FULL - S_MIN) * Math.min(sips, SIPS_TO_EMPTY)) / SIPS_TO_EMPTY

function steamTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const r = g.createRadialGradient(32, 32, 2, 32, 32, 30)
  r.addColorStop(0, 'rgba(255,255,255,0.9)')
  r.addColorStop(0.5, 'rgba(255,255,255,0.35)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new CanvasTexture(c)
}

const N = 12

export default function Coffee() {
  const { byName } = useWorld()
  const liquid = byName.Coffee_Liquid
  const root = byName.Coffee_Root
  const fx = useMemo(() => ({ steam: 1 }), [])
  const sprites = useRef([])
  const tex = useMemo(steamTexture, [])

  useEffect(() => {
    if (!liquid || !root) return
    // Matériau propre au liquide (ne touche pas aux autres objets), transparent dès le départ : pas de recompilation
    // ni de changement de tri pendant le fondu. depthWrite reste actif : pas de problème de profondeur avec la tasse.
    const mats = (Array.isArray(liquid.material) ? liquid.material : [liquid.material]).map((m) => m.clone())
    liquid.material = Array.isArray(liquid.material) ? mats : mats[0]
    mats.forEach((m) => {
      m.transparent = true
      m.needsUpdate = true
    })
    const st = { s: levelOf(coffee.sips), a: coffee.empty ? 0 : 1 }
    const apply = () => {
      liquid.scale.setScalar(st.s)
      mats.forEach((m) => (m.opacity = st.a))
      liquid.visible = st.a > 0.004
    }
    apply()

    const run = (e) => {
      const from = coffee.sips
      const to = e.type === 'refill' ? 0 : from + 1
      const tl = gsap.timeline({ onComplete: () => coffee.done(to) })
      if (e.type === 'refill') {
        // remplissage : le café réapparaît au fond puis monte jusqu'au bord
        tl.set(st, { s: S_MIN, a: 0 }).eventCallback('onUpdate', apply)
        tl.to(st, { a: 1, duration: 0.6, ease: 'power1.out' }, 0)
        tl.to(st, { s: S_FULL, duration: 2.0, ease: 'power1.inOut' }, 0.15)
        tl.to(fx, { steam: 1.7, duration: 0.8, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.3)
      } else {
        tl.eventCallback('onUpdate', apply)
        tl.to(st, { s: levelOf(to), duration: 1.1, ease: 'power2.inOut' }, 0.1)
        tl.to(fx, { steam: 0.3, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
        if (to >= SIPS_TO_EMPTY) tl.to(st, { a: 0, duration: 0.9, ease: 'power1.inOut' }, 1.0)
      }
    }
    const off = coffee.subscribe((e) => e.type !== 'done' && run(e))
    return () => {
      off()
      gsap.killTweensOf(st)
      gsap.killTweensOf(fx)
      liquid.scale.setScalar(S_FULL)
      liquid.visible = true
    }
  }, [liquid, root, fx])

  // Vapeur : 12 volutes qui montent, grossissent et s'effacent ; atténuée pendant la gorgée, absente tasse vide.
  const smooth = useRef(1)
  useFrame(({ clock }, dt) => {
    smooth.current += ((coffee.empty ? 0 : 1) - smooth.current) * (1 - Math.exp(-3 * dt))
    const gain = smooth.current * fx.steam
    sprites.current.forEach((s, i) => {
      if (!s) return
      const t = (clock.elapsedTime * 0.16 + i / N) % 1
      const sway = Math.sin(t * 5 + i * 1.7) * 0.012 * t
      s.position.set(sway + Math.sin(i * 2.3) * 0.006, 0.07 + t * 0.15, Math.cos(i * 1.3) * 0.006)
      const size = 0.018 + t * 0.06
      s.scale.set(size, size, 1)
      s.material.opacity = Math.sin(Math.PI * t) ** 1.6 * 0.13 * gain
    })
  })

  if (!root) return null
  return createPortal(
    <group>
      {Array.from({ length: N }, (_, i) => (
        <sprite key={i} ref={(el) => (sprites.current[i] = el)} renderOrder={3}>
          <spriteMaterial map={tex} transparent opacity={0} depthWrite={false} color="#ffffff" />
        </sprite>
      ))}
    </group>,
    root,
  )
}
