import { CanvasTexture, SRGBColorSpace } from 'three'
import { PROJECTS, CATEGORIES, CATEGORY_LABEL } from '../data/projects'

// Écran du PC en vue globale : la galerie de projets, dessinée avec les mêmes données et les mêmes cotes que
// l'interface React (ui/screens/ProjectsScreen + screens.css, 900 × 570 px). Quand on clique, la vraie interface
// apparaît en fondu exactement au même endroit : aucune rupture visuelle. Matériau non éclairé (aucun reflet).
const W = 900
const H = 570
const SCALE = 2 // résolution de la texture = 2× l'interface

const FONT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`
const rr = (g, x, y, w, h, r) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}
const hsl = (h, s, l) => `hsl(${h} ${s}% ${l}%)`

const IMAGES = new Map() // id → HTMLImageElement chargée

function draw(g) {
  g.setTransform(SCALE, 0, 0, SCALE, 0, 0)
  g.textBaseline = 'middle'

  // fenêtre
  g.fillStyle = '#f4f1ec'
  g.fillRect(0, 0, W, H)

  // barre de titre (44 px, bordure basse 1 px)
  g.fillStyle = '#e6e1d9'
  g.fillRect(0, 0, W, 44)
  g.fillStyle = '#d5cfc5'
  g.fillRect(0, 43, W, 1)
  g.fillStyle = '#c9c2b7'
  for (let i = 0; i < 3; i++) {
    g.beginPath()
    g.arc(23.5 + i * 18, 21.5, 5.5, 0, Math.PI * 2)
    g.fill()
  }
  g.fillStyle = '#1c1816'
  g.font = FONT(600, 15)
  g.letterSpacing = '0.3px'
  g.fillText('Projets', 18 + 47 + 16, 22)

  // onglets de catégories
  let x = 24
  const ty = 44 + 18
  CATEGORIES.forEach((cc, i) => {
    const c = cc.label
    g.font = FONT(400, 13)
    g.letterSpacing = '0px'
    const w = g.measureText(c).width + 28
    g.fillStyle = i === 0 ? '#1c1816' : '#e6e1d9'
    rr(g, x, ty, w, 30, 15)
    g.fill()
    g.fillStyle = i === 0 ? '#f4f1ec' : '#4a423c'
    g.fillText(c, x + 14, ty + 15.5)
    x += w + 8
  })

  // grille 3 colonnes
  const colW = (W - 48 - 36) / 3
  const thumbH = (colW * 9) / 16
  const top = 44 + 18 + 30 + 4 + 18
  PROJECTS.slice(0, 6).forEach((p, i) => {
    const cx = 24 + (i % 3) * (colW + 18)
    const cy = top + Math.floor(i / 3) * (thumbH + 6 + 13 + 6 + 18 + 18)
    g.fillStyle = '#d8d2c7'
    rr(g, cx, cy, colW, thumbH, 8)
    g.fill()
    const im = IMAGES.get(p.id)
    if (im) {
      // object-fit: cover, coins arrondis
      const k = Math.max(colW / im.naturalWidth, thumbH / im.naturalHeight)
      const dw = im.naturalWidth * k, dh = im.naturalHeight * k
      g.save()
      rr(g, cx, cy, colW, thumbH, 8)
      g.clip()
      g.drawImage(im, cx + (colW - dw) / 2, cy + (thumbH - dh) / 2, dw, dh)
      g.restore()
    }

    g.fillStyle = '#7a6f66'
    g.font = FONT(400, 11)
    g.letterSpacing = '0.66px'
    g.fillText(CATEGORY_LABEL[p.cats[0]].toUpperCase(), cx, cy + thumbH + 6 + 6.5)
    g.fillStyle = '#1c1816'
    g.font = FONT(600, 15)
    g.letterSpacing = '0px'
    let t = p.title
    while (t.length > 1 && g.measureText(t).width > colW) t = t.slice(0, -1)
    if (t !== p.title) t = t.trimEnd() + '…'
    g.fillText(t, cx, cy + thumbH + 6 + 13 + 6 + 9)
  })
}

export function createScreenTexture() {
  const c = document.createElement('canvas')
  c.width = W * SCALE
  c.height = H * SCALE
  const g = c.getContext('2d')
  draw(g)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.flipY = false // convention glTF
  t.anisotropy = 8
  // Redessine quand Inter est chargée (la première passe utilise la police de secours)
  if (document.fonts?.load) {
    Promise.all([document.fonts.load(FONT(400, 13)), document.fonts.load(FONT(600, 15))]).then(() => {
      draw(g)
      t.needsUpdate = true
    })
  }
  // Couvertures des projets visibles à l'écran : redessine à chaque image chargée
  PROJECTS.slice(0, 6).forEach((p) => {
    if (!p.thumb) return
    const im = new Image()
    im.crossOrigin = 'anonymous' // miniatures YouTube (CORS autorisé)
    im.onload = () => {
      IMAGES.set(p.id, im)
      draw(g)
      t.needsUpdate = true
    }
    im.src = p.thumb
  })
  return t
}
