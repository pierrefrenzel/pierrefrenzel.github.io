import { gsap } from '../utils/gsap'
import { FOCUS_DURATION } from '../config/interactions'

// Machine d'état des vues : idle → entering → focused → leaving → idle.
//  - vue rapprochée (PC, carnet…) : `view.t` (0 → 1) est lu à chaque frame par CameraRig ;
//  - note du post-it : pas de mouvement caméra (active = 'postit', view.t reste à 0).
// Un contrôleur (registerController) peut animer l'objet à l'ouverture / fermeture de la vue (ex. carnet).
export const view = { t: 0 }

let snap = { active: null, phase: 'idle', hover: null, ready: false, note: null }
const listeners = new Set()
const set = (patch) => {
  snap = { ...snap, ...patch }
  listeners.forEach((l) => l())
}
const controllers = {}

export const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
export const getSnapshot = () => snap

export const setHover = (hover) => {
  const a = snap.hover
  if (a?.id === hover?.id && a?.label === hover?.label) return
  set({ hover })
}
export const setReady = (ready) => set({ ready })

export function registerController(id, controller) {
  controllers[id] = controller
  return () => {
    if (controllers[id] === controller) delete controllers[id]
  }
}

export function enter(id) {
  if (snap.phase !== 'idle') return
  set({ active: id, phase: 'entering', hover: null, ready: false })
  gsap.to(view, {
    t: 1,
    duration: FOCUS_DURATION.in,
    ease: 'power3.inOut',
    overwrite: true,
    onComplete: () => {
      set({ phase: 'focused' })
      controllers[id]?.open?.()
    },
  })
}

// Note du post-it : `origin` = position écran du post-it ({ x, y, w }) pour l'animation de décollage.
export function enterNote(origin) {
  if (snap.phase !== 'idle') return
  set({ active: 'postit', phase: 'focused', hover: null, ready: false, note: origin })
}
export const finishNote = () => set({ active: null, phase: 'idle', note: null })

export function leave() {
  if (snap.phase === 'idle' || snap.phase === 'leaving') return
  const id = snap.active
  set({ phase: 'leaving', ready: false })
  if (id === 'postit') return // l'overlay joue l'animation inverse puis appelle finishNote()
  const run = () =>
    gsap.to(view, { t: 0, duration: FOCUS_DURATION.out, ease: 'power3.inOut', overwrite: true, onComplete: () => set({ active: null, phase: 'idle' }) })
  const c = controllers[id]
  if (c?.close) Promise.resolve(c.close()).then(run)
  else run()
}
