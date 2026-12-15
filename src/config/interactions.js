// Objets cliquables. La clé = préfixe de la propriété personnalisée `<clé>_interactive` du GLB.
//  kind   : 'screen'   interface React sur l'écran (vue rapprochée)
//           'view'     vue rapprochée (approche caméra via l'ancre) ; un contrôleur peut animer l'objet (carnet)
//           'action'   action directe sur le bureau (lampe, tasse, casque)
//           'note'     note agrandie en superposition (post-it)
//  anchor : ancre caméra du GLB (position + `target_mm` + `up_local`), size = taille cadrée en mètres
//  fit    : part du cadre occupée (bureau / mobile)
//  label  : texte au survol (sinon `<clé>_hover_text` du GLB) ; une fonction permet un texte dépendant de l'état
//  marker : ancre 3D où s'affiche l'indicateur de survol
import { music } from '../state/music'

export const INTERACTIONS = {
  laptop:     { kind: 'screen', anchor: 'Laptop_Camera_Anchor',     size: [0.30, 0.19],   fit: [0.72, 0.92], title: 'Mes projets', marker: 'Laptop_Label_Anchor' },
  cv:         { kind: 'view',   anchor: 'CV_Camera_Anchor',         size: [0.21, 0.297],  fit: [0.8, 0.9],   title: 'Mon CV', marker: 'CV_Label_Anchor', download: { href: 'cv/CV_FRENZEL_PIERRE.pdf', name: 'CV Pierre Frenzel.pdf', label: 'Télécharger le CV (PDF)' } },
  // Carnet : la caméra cadre la page de droite (celle du formulaire), vue presque à la verticale.
  notebook:   { kind: 'view',   anchor: 'Notebook_Camera_Anchor',   size: [0.15, 0.215],  fit: [0.93, 0.96], title: 'Me contacter', noPanel: true,
                target_mm: [2, 0, 0], view_dir: [0, -0.2, 1], narrow: { size: [0.30, 0.215], shift: 0.3 }, marker: 'Notebook_Label_Anchor' },
  watch:      { kind: 'view',   anchor: 'Watch_Camera_Anchor',      size: [0.075, 0.075], fit: [0.55, 0.8],  title: 'Mes activités sportives', noPanel: true, marker: 'Watch_Label_Anchor' },
  photoframe: { kind: 'view',   anchor: 'PhotoFrame_Camera_Anchor', size: [0.2, 0.135],   fit: [0.72, 0.92], title: 'Mes photos', marker: 'PhotoFrame_Label_Anchor', placeholder: true },
  lamp:       { kind: 'action', marker: 'Lamp_Label_Anchor' },
  coffee:     { kind: 'action', marker: 'Coffee_Label_Anchor', label: 'Chaud' },
  hp:         { kind: 'action', marker: 'Headphones_Label_Anchor', label: () => (music.playing ? 'Mettre la musique en pause' : 'Écouter de la musique') },
  postit:     { kind: 'note',   marker: 'PostIt_Label_Anchor' },
}

export const FOCUS_FOV = 38          // champ vertical des vues rapprochées
export const FOCUS_DURATION = { in: 1.7, out: 1.3 }

export const PARALLAX = { yaw: 1.6, pitch: 0.9, damping: 3 }   // degrés max, lissage
