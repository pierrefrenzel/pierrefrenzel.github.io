import { useLayoutEffect } from 'react'
import { gsap, ScrollTrigger } from '../utils/gsap'
import { experience } from '../state/experience'
import { SCROLL } from '../config/camera'

// Relie le scroll de la page à experience.progress (0 → 1), de façon réversible.
export function useScrollProgress(active) {
  useLayoutEffect(() => {
    if (!active) return
    const ctx = gsap.context(() => {
      gsap.to(experience, {
        progress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#scroll-space',
          start: 'top top',
          end: 'bottom bottom',
          scrub: SCROLL.scrub,
          invalidateOnRefresh: true,
        },
      })
    })
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [active])
}

// Bloque le scroll tant que le loader est affiché.
export function useScrollLock(locked) {
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    document.documentElement.classList.toggle('is-locked', locked)
    if (locked) window.scrollTo(0, 0)
    return () => document.documentElement.classList.remove('is-locked')
  }, [locked])
}
