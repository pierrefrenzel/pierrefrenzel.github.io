let state = { open: false }
const subs = new Set()
const set = (open) => { if (state.open !== open) { state = { open }; subs.forEach((f) => f()) } }
export const cvReader = { subscribe: (f) => (subs.add(f), () => subs.delete(f)), getState: () => state, open: () => set(true), close: () => set(false) }
