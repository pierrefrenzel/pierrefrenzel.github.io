import { scribbleTexture } from './postitScribble'
import { MeshBasicMaterial, DoubleSide, TextureLoader, SRGBColorSpace } from 'three'
import { CONTACT_SHADOW_OPACITY } from '../config/lighting'
import { createScreenTexture } from './screenTexture'

// Habillage Nouvelle Vague : teintes appliquées au runtime sur certains matériaux (le fichier GLB n'est pas modifié).
const TINT = { Room_Wall_OffWhite: '#cfe6d8', Room_Baseboard: '#F8F7F2', Notebook_Cover: '#243C36', PostIt_Paper: '#D9ED91', Pen_Navy: '#8f8ad8' }
const CONTACT = /ContactShadow$|PostIt_Shadow$/
const DISPLAY = /_DisplaySurface$/

const matsOf = (o) => (Array.isArray(o.material) ? o.material : [o.material])

function offset(m, f) {
  m.polygonOffset = true
  m.polygonOffsetFactor = f
  m.polygonOffsetUnits = f
  m.needsUpdate = true
}

// Réglages runtime du GLB (ombres, z-fighting). Ne modifie ni la géométrie, ni les noms, ni userData.
// Retourne un registre pour les futures interactions : ancres et objets par nom.
export function prepareScene(scene) {
  const anchors = {}
  const byName = {}

  scene.traverse((o) => {
    if (o.name && !byName[o.name]) byName[o.name] = o
    if (/_Anchor$/.test(o.name)) anchors[o.name] = o
    if (!o.isMesh) return

    const mats = matsOf(o)
    mats.forEach((m) => { if (TINT[m.name]) m.color.set(TINT[m.name]) })

    if (o.name === 'Laptop_Screen') {
      // Le matériau du GLB est quasi miroir (roughness 0.1) : il reflète tout l'environnement.
      // On le remplace par un matériau non éclairé (aucun reflet), prêt à recevoir l'interface.
      o.material = new MeshBasicMaterial({ map: createScreenTexture(), side: DoubleSide, name: 'Laptop_Screen_Matte' })
      o.castShadow = false
      o.receiveShadow = false
      o.renderOrder = 1
    } else if (CONTACT.test(o.name)) {
      o.raycast = () => {} // les quads d'ombre ne captent pas les clics
      o.castShadow = false
      o.receiveShadow = false
      o.renderOrder = 1
      mats.forEach((m) => {
        m.transparent = true
        m.depthWrite = false
        m.opacity = CONTACT_SHADOW_OPACITY
        offset(m, -2)
      })
    } else if (DISPLAY.test(o.name)) {
      if (o.name === 'PostIt_DisplaySurface') {
        // Gribouillis à l'encre : on comprend qu'un texte est écrit sur le post-it (texture créée au runtime, GLB inchangé).
        const tex = scribbleTexture()
        mats.forEach((m) => {
          m.map = tex
          m.color.set('#ffffff')
          m.needsUpdate = true
        })
      }
      if (o.name === 'CV_DisplaySurface') {
        // Vrai CV sur la feuille (convention glTF : flipY = false). Ratio 1414×2000 = page A4.
        const tex = new TextureLoader().load(`${import.meta.env.BASE_URL}cv/cv.webp`)
        tex.flipY = false
        tex.colorSpace = SRGBColorSpace
        tex.anisotropy = 8
        mats.forEach((m) => {
          m.map = tex
          m.needsUpdate = true
        })
        // Version 300 ppp (texte net en gros plan) : chargée après coup pour ne pas ralentir la scène
        setTimeout(() => {
          new TextureLoader().load(`${import.meta.env.BASE_URL}cv/cv-hd.webp`, (hd) => {
            hd.flipY = false
            hd.colorSpace = SRGBColorSpace
            hd.anisotropy = 16
            mats.forEach((m) => { m.map = hd })
            tex.dispose()
          })
        }, 3500)
      }
      o.castShadow = false
      o.receiveShadow = true
      o.renderOrder = 1
      mats.forEach((m) => offset(m, -2))
    } else {
      // Les vitres et l'extérieur ne doivent pas bloquer le soleil.
      const see = mats.some((m) => m.transparent || m.transmission > 0)
      o.castShadow = !see && !/^Ext_/.test(o.name)
      o.receiveShadow = true
    }
  })

  return { anchors, byName }
}
