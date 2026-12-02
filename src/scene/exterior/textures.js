import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { mulberry32 } from './rng'

// Carte de feuillage : feuilles de formes variées (lancéolées, ovales, rondes) en tons clairs ;
// la teinte réelle vient de la couleur d'instance. Fond transparent.
export function createLeafTexture() {
  const S = 256
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const r = mulberry32(5)
  const tones = ['#f2f6e6', '#dbe8c2', '#c6d8a6', '#e8efd2', '#b4c98f', '#d4dfb8']
  const leaf = (len, wid, kind) => {
    g.beginPath()
    if (kind === 0) {
      // lancéolée
      g.moveTo(-len / 2, 0)
      g.quadraticCurveTo(-len * 0.1, -wid, len / 2, 0)
      g.quadraticCurveTo(-len * 0.1, wid, -len / 2, 0)
    } else if (kind === 1) {
      // ovale
      g.ellipse(0, 0, len / 2, wid * 0.8, 0, 0, Math.PI * 2)
    } else {
      // ronde, légèrement pointue
      g.moveTo(-len * 0.35, 0)
      g.quadraticCurveTo(0, -len * 0.55, len * 0.4, 0)
      g.quadraticCurveTo(0, len * 0.55, -len * 0.35, 0)
    }
    g.fill()
  }
  for (let i = 0; i < 78; i++) {
    const x = 20 + r() * (S - 40)
    const y = 20 + r() * (S - 40)
    const kind = (r() * 3) | 0
    const len = kind === 0 ? 26 + r() * 16 : 18 + r() * 12
    const wid = 7 + r() * 6
    g.save()
    g.translate(x, y)
    g.rotate(r() * Math.PI * 2)
    g.fillStyle = tones[(r() * tones.length) | 0]
    leaf(len, wid, kind)
    g.strokeStyle = 'rgba(70,90,50,0.3)'
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(-len / 2, 0)
    g.lineTo(len / 2, 0)
    g.stroke()
    g.restore()
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Herbe : texture quasi neutre (la couleur vient des sommets du terrain) avec brins et taches fines.
export function createGrassTexture() {
  const S = 256
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')
  const r = mulberry32(21)
  g.fillStyle = '#c9cdb4'
  g.fillRect(0, 0, S, S)
  for (let i = 0; i < 3200; i++) {
    const l = 60 + r() * 34
    g.fillStyle = `hsla(${70 + r() * 40}, ${8 + r() * 12}%, ${l}%, 0.32)`
    g.fillRect(r() * S, r() * S, 1.5 + r() * 2.5, 2 + r() * 5)
  }
  for (let i = 0; i < 18; i++) {
    g.fillStyle = `hsla(${65 + r() * 30}, 14%, ${52 + r() * 14}%, 0.16)`
    g.beginPath()
    g.ellipse(r() * S, r() * S, 12 + r() * 26, 8 + r() * 18, r() * 3, 0, Math.PI * 2)
    g.fill()
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(38, 14)
  t.anisotropy = 4
  return t
}

// Petite fleur : disque clair avec cœur plus chaud.
export function createFlowerTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.beginPath()
  g.arc(16, 16, 13, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#e8c860'
  g.beginPath()
  g.arc(16, 16, 4, 0, Math.PI * 2)
  g.fill()
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}
