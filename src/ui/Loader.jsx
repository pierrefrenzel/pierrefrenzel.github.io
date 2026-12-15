import { useEffect, useRef, useState } from 'react'
import SiteLoader, { LOGO_MS, loaderElapsed } from './SiteLoader'

// Loader de la visite 3D : progression réelle (octets GLB + HDR) lissée à l'écran, puis fondu quand la scène est prête.
export default function Loader({ progress, ready, error, onReveal }) {
  const shown = useRef(0)
  const target = useRef(0)
  const [value, setValue] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  target.current = ready ? 1 : progress * 0.92

  useEffect(() => {
    if (error) return
    let raf
    const tick = () => {
      shown.current += (target.current - shown.current) * 0.12
      if (target.current - shown.current < 0.001) shown.current = target.current
      setValue(shown.current)
      // On attend aussi la fin de l'animation du logo avant de révéler la scène.
      if (shown.current >= 1 && loaderElapsed() >= LOGO_MS) return setLeaving(true)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [error])

  useEffect(() => {
    if (leaving) onReveal()
  }, [leaving, onReveal])

  if (gone) return null
  return <SiteLoader value={value} error={error} leaving={leaving} onGone={() => setGone(true)} />
}
