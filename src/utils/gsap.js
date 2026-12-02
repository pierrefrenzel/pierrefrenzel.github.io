import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
// Évite un recalcul à chaque variation de la barre d'adresse mobile.
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger }
