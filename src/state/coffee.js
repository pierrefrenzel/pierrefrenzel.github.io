// État de la tasse : nombre de gorgées. Les animations sont dans scene/Coffee.jsx (qui écoute ce store).
export const SIPS_TO_EMPTY = 5

let sips = 0
let busy = false
const listeners = new Set()
const emit = (e) => listeners.forEach((l) => l(e))

export const coffee = {
  get sips() {
    return sips
  },
  get empty() {
    return sips >= SIPS_TO_EMPTY
  },
  get busy() {
    return busy
  },
  // Clic : une gorgée, ou remplissage si la tasse est vide. Ignoré pendant une animation.
  act() {
    if (busy) return
    busy = true
    emit({ type: sips >= SIPS_TO_EMPTY ? 'refill' : 'sip' })
  },
  done(next) {
    sips = next
    busy = false
    emit({ type: 'done' })
  },
  subscribe(l) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}
