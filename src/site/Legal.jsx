import { useEffect } from 'react'
import { CONTACT_INFO, LEGAL } from './data'

// Mentions légales (identification de l'éditeur et de l'hébergeur) et informations sur les données personnelles.
export default function Legal({ onClose }) {
  useEffect(() => {
    document.documentElement.classList.add('site-lock')
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => { window.removeEventListener('keydown', k); document.documentElement.classList.remove('site-lock') }
  }, [onClose])
  const h = LEGAL.host
  return (
    <div className="pm" onClick={onClose}>
      <article className="pm__box pm__legal" role="dialog" aria-modal="true" aria-label="Mentions légales" onClick={(e) => e.stopPropagation()}>
        <button className="pm__close" onClick={onClose} aria-label="Fermer">×</button>
        <h2>Mentions légales</h2>
        <h3>Éditeur et directeur de la publication</h3>
        <p>{LEGAL.publisher}. {LEGAL.status}<br />Contact : <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a></p>
        <h3>Hébergement</h3>
        {h.name ? <p>{h.name}{h.address && <>, {h.address}</>}{h.phone && <> — {h.phone}</>}</p> : <p>Les coordonnées de l’hébergeur seront précisées à la mise en ligne du site.</p>}
        <h3>Données personnelles</h3>
        <p>Ce site n’utilise ni cookies, ni outil de mesure d’audience, et ne conserve aucune donnée sur ses visiteurs. Le formulaire de contact ouvre votre messagerie : le message n’est envoyé qu’à votre initiative, depuis votre propre compte, et n’est pas enregistré par le site.</p>
        <p>Les vidéos YouTube ne se lancent qu’après un clic, via le mode sans cookie de YouTube ; l’affichage de leur miniature charge toutefois une image depuis les serveurs de YouTube (Google). Vous pouvez demander la suppression de toute donnée vous concernant en écrivant à l’adresse ci-dessus.</p>
        <h3>Propriété intellectuelle</h3>
        <p>Les créations présentées (graphismes, vidéos, textes, code) sont mes travaux réalisés en formation ou à titre personnel ; certaines sont des projets d’équipe, dont les participants sont mentionnés lorsque c’est utile. Les marques, logos et œuvres citées appartiennent à leurs propriétaires respectifs. Pour toute demande de retrait ou de correction, contactez-moi.</p>
      </article>
    </div>
  )
}
