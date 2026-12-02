// État de la lampe (interactive) : un store minimal, lu par Lighting.
let on = true
const listeners = new Set()
export const lamp = {
  get on() {
    return on
  },
  toggle() {
    on = !on
    listeners.forEach((l) => l(on))
  },
  subscribe(l) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}
