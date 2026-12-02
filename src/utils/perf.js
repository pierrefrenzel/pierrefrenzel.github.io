// Chronométrage du chargement (affiché dans la console en dev : `window.__perf`).
const t = {}
export const perf = {
  start: (k) => (t[k] = { s: performance.now() }),
  end: (k) => {
    if (!t[k]) return
    t[k].e = performance.now()
    t[k].ms = Math.round(t[k].e - t[k].s)
  },
  report: () => {
    const rows = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, { début_ms: Math.round(v.s), durée_ms: v.ms ?? null }]))
    if (import.meta.env.DEV) console.table(rows)
    window.__perf = rows
    return rows
  },
}
