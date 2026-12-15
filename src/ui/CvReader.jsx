import { useState, useSyncExternalStore } from 'react'
import { cvReader } from '../state/cvReader'
import './cvReader.css'

// Lecture nette du CV : image 300 ppp (2482 × 3510) en overlay DOM, ajustée à l'écran, clic pour zoomer / dézoomer.
export default function CvReader() {
  const { open } = useSyncExternalStore(cvReader.subscribe, cvReader.getState)
  const [zoom, setZoom] = useState(false)
  const base = import.meta.env.BASE_URL
  const close = () => { setZoom(false); cvReader.close() }
  return (
    <div className={`cvr${open ? ' is-on' : ''}`} aria-hidden={!open} onClick={close}>
      {open && (
        <>
          <div className={`cvr__scroll${zoom ? ' is-zoom' : ''}`} onClick={(e) => e.stopPropagation()} onWheel={(e) => e.stopPropagation()}>
            <img src={`${base}cv/cv-hd.webp`} alt="CV de Pierre Frenzel" width="2482" height="3510" decoding="async" draggable="false" onClick={() => setZoom(!zoom)} />
          </div>
          <div className="cvr__bar" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setZoom(!zoom)}>{zoom ? 'Ajuster à l’écran' : 'Zoom +'}</button>
            <a href={`${base}cv/CV_FRENZEL_PIERRE.pdf`} download="CV Pierre Frenzel.pdf">Télécharger le PDF</a>
            <button onClick={close}>Fermer ×</button>
          </div>
        </>
      )}
    </div>
  )
}
