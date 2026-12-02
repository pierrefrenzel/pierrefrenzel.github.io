import { TRACKS, MUSIC } from '../config/audio'

// Lecteur de musique global (casque + mini-lecteur) : lecture / pause / stop avec fondu (Web Audio), lecture en boucle.
// Jamais de lecture automatique : tout démarre sur un geste de l'utilisateur. La musique appartient à ce module,
// pas à la scène : changer de caméra, ouvrir ou fermer une interaction ne la touche jamais.
//  - pause : conserve la position ; stop : arrête et revient au début ; fin de piste : repart (boucle).
let state = { playing: false, started: false, title: TRACKS[0]?.title ?? '', hasTracks: TRACKS.length > 0, toast: null }
const listeners = new Set()
const set = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}
let toastTimer
const toast = (text) => {
  clearTimeout(toastTimer)
  set({ toast: { text, id: Date.now() } })
  toastTimer = setTimeout(() => set({ toast: null }), 3200)
}

let ctx, gain, audio, index = 0, token = 0

function ensure() {
  if (audio) return
  audio = new Audio()
  audio.preload = 'auto'
  audio.loop = TRACKS.length === 1 // une seule piste : boucle native, sans coupure
  audio.addEventListener('ended', () => {
    // plusieurs pistes : enchaînement circulaire
    index = (index + 1) % TRACKS.length
    audio.src = TRACKS[index].src
    audio.play().catch(() => {})
    set({ title: TRACKS[index].title })
  })
  audio.addEventListener('error', () => {
    fade(0, 0, true)
    set({ playing: false })
    toast(`Fichier audio introuvable : ${TRACKS[index]?.src ?? ''}`)
  })
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  gain = ctx.createGain()
  gain.gain.value = 0
  ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination)
  audio.src = TRACKS[index].src
}

function ramp(to, seconds) {
  const t = ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(gain.gain.value, t)
  gain.gain.linearRampToValueAtTime(to, t + seconds)
}

// Fondu sortant puis pause (position conservée) ; `rewind` : retour au début (stop).
function fade(to, seconds, rewind) {
  const my = ++token
  if (!audio) return
  ramp(to, seconds)
  setTimeout(() => {
    if (my !== token) return // une lecture a repris entre-temps
    audio.pause()
    if (rewind) audio.currentTime = 0
  }, seconds * 1000 + 60)
}

export const music = {
  get playing() {
    return state.playing
  },
  play() {
    if (!TRACKS.length) return toast('Aucune musique configurée · voir src/config/audio.js')
    if (state.playing) return
    ensure()
    ++token
    ctx.resume()
    audio
      .play()
      .then(() => {
        ramp(MUSIC.volume, MUSIC.fadeIn)
        set({ playing: true, started: true, title: TRACKS[index].title })
      })
      .catch(() => toast('Lecture impossible'))
  },
  pause() {
    if (!state.playing) return
    set({ playing: false })
    fade(0, MUSIC.fadeOut, false)
  },
  stop() {
    if (!audio) return
    set({ playing: false, started: false })
    fade(0, MUSIC.fadeOut * 0.7, true)
  },
  // Clic sur le casque : lecture ↔ pause
  toggle() {
    if (!TRACKS.length) return toast('Aucune musique configurée · voir src/config/audio.js')
    if (state.playing) {
      this.pause()
      toast('Musique en pause')
    } else {
      this.play()
      toast(`♪ ${TRACKS[index].title}`)
    }
  },
  subscribe(l) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  getState: () => state,
}
