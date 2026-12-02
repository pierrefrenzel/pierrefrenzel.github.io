import { EquirectangularReflectionMapping } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { ASSETS } from '../config/assets'
import { perf } from '../utils/perf'

// Store externe : progression réelle en octets (GLB + HDR), lu via useSyncExternalStore.
let snapshot = { progress: 0, assets: null, error: null }
let started = false
const listeners = new Set()

const emit = (patch) => {
  snapshot = { ...snapshot, ...patch }
  listeners.forEach((l) => l())
}
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0)

export const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const getSnapshot = () => snapshot

// Téléchargement en flux avec progression réelle ; le décodage est chronométré à part.
async function download(url, onBytes) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} : HTTP ${res.status}`)
  const total = Number(res.headers.get('Content-Length')) || 0
  const reader = res.body.getReader()
  const chunks = []
  let loaded = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    loaded += value.length
    onBytes(loaded, total)
  }
  const buf = new Uint8Array(loaded)
  let o = 0
  for (const c of chunks) {
    buf.set(c, o)
    o += c.length
  }
  return buf.buffer
}

export function startLoading() {
  if (started) return
  started = true

  const keys = Object.keys(ASSETS)
  const loaded = Object.fromEntries(keys.map((k) => [k, 0]))
  const total = Object.fromEntries(keys.map((k) => [k, ASSETS[k].bytes]))
  const bytes = (k) => (l, t) => {
    if (t) total[k] = t
    loaded[k] = Math.min(l, total[k])
    emit({ progress: Math.min(sum(loaded) / sum(total), 0.999) })
  }

  const gltfLoader = new GLTFLoader()
  gltfLoader.setMeshoptDecoder(MeshoptDecoder)

  const model = (async () => {
    perf.start('glb_téléchargement')
    const buf = await download(ASSETS.model.url, bytes('model'))
    perf.end('glb_téléchargement')
    perf.start('glb_décodage')
    const gltf = await gltfLoader.parseAsync(buf, '')
    perf.end('glb_décodage')
    return gltf
  })()

  const env = (async () => {
    perf.start('hdr_total')
    const buf = await download(ASSETS.env.url, bytes('env'))
    const url = URL.createObjectURL(new Blob([buf]))
    const tex = await new HDRLoader().loadAsync(url)
    URL.revokeObjectURL(url)
    tex.mapping = EquirectangularReflectionMapping
    perf.end('hdr_total')
    return tex
  })()

  Promise.all([model, env])
    .then(([gltf, envTex]) => emit({ progress: 1, assets: { gltf, envTex } }))
    .catch((error) => {
      console.error('[assets] chargement impossible', error)
      emit({ error })
    })
}
