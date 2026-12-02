// Envoi du formulaire de contact. Aucun service n'est branché : tant que `endpoint` est vide,
// le formulaire valide les champs mais affiche clairement que l'envoi reste à connecter (aucune fausse réussite).
//
// Exemple (Formspree, Web3Forms, fonction serveur…) : endpoint: 'https://formspree.io/f/xxxxxxx'
// Le formulaire envoie en POST un JSON { name, email, subject, message }.
export const CONTACT = {
  endpoint: '',
}

export const LIMITS = { name: 2, subject: 5, message: 30, messageMax: 2000 }
