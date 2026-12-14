// Fichiers chargés au démarrage. `bytes` = poids de repli si le serveur n'envoie pas Content-Length.
const BASE = import.meta.env.BASE_URL

export const ASSETS = {
  model: { url: `${BASE}models/portfolio_workspace.optimized.glb`, bytes: 1842676 },
  env: { url: `${BASE}env/studio_warm_512x256.hdr`, bytes: 27000 },
}

export const FONTS = {
  light: `${BASE}fonts/bricolage-400.woff`,
  regular: `${BASE}fonts/bricolage-400.woff`,
  semibold: `${BASE}fonts/bricolage-600.woff`,
  bold: `${BASE}fonts/bricolage-800.woff`,
}
