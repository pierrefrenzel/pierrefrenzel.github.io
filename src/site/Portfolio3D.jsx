import { useEffect } from 'react'
import App from '../App.jsx'
import '../styles/global.css'
import { leave } from '../state/focus'
import { music } from '../state/music'

// Visite 3D : chargée à la demande (chunk séparé). Le site classique reste la page par défaut.
export default function Portfolio3D({ onExit }) {
  useEffect(() => {
    window.scrollTo(0, 0)
    return () => {
      leave()
      music.pause()
      document.documentElement.classList.remove('is-focus', 'is-locked')
      window.scrollTo(0, 0)
    }
  }, [])
  return (
    <>
      <App />
      <button className="tour-exit" onClick={onExit}>
        <span aria-hidden="true">←</span> Retour au site
      </button>
    </>
  )
}
