import Sky from './Sky'
import Ground from './Ground'
import Forest from './Forest'
import { LIGHTING } from '../../config/lighting'

// Extérieur vu par les fenêtres : ciel en dégradé, brume, terrain, collines, forêt sur trois profondeurs.
// `time` ('day' | 'night') choisit les couleurs dans config/lighting.js (la transition animée viendra plus tard).
export default function Exterior({ time = 'day', isMobile }) {
  const p = LIGHTING[time]
  return (
    <>
      <fogExp2 attach="fog" args={[p.fog.color, p.fog.density]} />
      <Sky colors={p.background} sunDir={p.sun.dir} />
      <Ground gain={p.exterior.groundGain} tint={p.exterior.groundTint} />
      <Forest isMobile={isMobile} gain={p.exterior.foliageGain} tint={p.exterior.foliageTint} haze={p.exterior.haze} />
    </>
  )
}
