// Position normalisée de la souris (-1 → 1), pour la parallaxe. Ignorée au tactile.
export const pointer = { x: 0, y: 0, active: false }

if (typeof window !== 'undefined') {
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    pointer.active = true
  })
}
