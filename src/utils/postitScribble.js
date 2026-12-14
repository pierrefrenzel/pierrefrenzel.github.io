import { CanvasTexture, SRGBColorSpace } from 'three'

// Gribouillis à l'encre sur le papier, pour qu'on comprenne qu'un message est écrit dessus (texture créée au runtime, le GLB n'est pas modifié).
export function scribbleTexture() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 512
  const x = cv.getContext('2d')
  x.fillStyle = '#D9ED91'
  x.fillRect(0, 0, 512, 512)
  x.strokeStyle = 'rgba(36, 60, 54, 0.82)'
  x.lineCap = 'round'
  x.lineJoin = 'round'
  const line = (y, len, amp, w) => {
    x.lineWidth = w
    x.beginPath()
    x.moveTo(70, y)
    for (let px = 70; px <= 70 + len; px += 14) x.lineTo(px, y + Math.sin(px * 0.21 + y) * amp + Math.cos(px * 0.53) * amp * 0.5)
    x.stroke()
  }
  line(120, 330, 7, 12)
  line(190, 290, 8, 12)
  line(260, 340, 6, 12)
  line(330, 210, 8, 12)
  line(400, 120, 6, 12)
  x.lineWidth = 10
  x.beginPath() // petite flèche en bas à droite
  x.moveTo(300, 410)
  x.bezierCurveTo(330, 380, 370, 430, 410, 396)
  x.moveTo(392, 380); x.lineTo(412, 396); x.lineTo(388, 412)
  x.stroke()
  const t = new CanvasTexture(cv)
  t.colorSpace = SRGBColorSpace
  t.flipY = false
  t.anisotropy = 4
  return t
}
