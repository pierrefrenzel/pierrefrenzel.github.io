// Panneau de lecture agrandi des activités sportives (ouvert depuis la montre).
let state = { open: null }
const subs = new Set()
export const sport = {
  subscribe: (f) => (subs.add(f), () => subs.delete(f)),
  getState: () => state,
  open: (id) => { state = { open: id }; subs.forEach((f) => f()) },
  close: () => { if (state.open) { state = { open: null }; subs.forEach((f) => f()) } },
}
