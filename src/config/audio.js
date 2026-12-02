// Musique du portfolio (casque). Aucun morceau n'est fourni : ajoute tes fichiers dans public/audio/
// (voir public/audio/README.md) puis déclare-les ici.
const BASE = import.meta.env.BASE_URL

export const TRACKS = [
  { title: 'Musique chill', src: `${BASE}audio/musique-chill.mp3` },
]

export const MUSIC = {
  volume: 0.55,   // volume final (0 → 1)
  fadeIn: 1.4,    // secondes
  fadeOut: 0.9,
}

export { BASE }
