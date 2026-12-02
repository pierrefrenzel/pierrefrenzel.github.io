import { SCROLL } from '../config/camera'

// État partagé lu à chaque frame (hors React : pas de re-render).
// progress : 0 → 1, piloté par GSAP ScrollTrigger.  intro : apparition du texte (0 → 1).
export const experience = { progress: 0, intro: 0 }

export const isAtFinal = () => experience.progress >= SCROLL.finalThreshold
