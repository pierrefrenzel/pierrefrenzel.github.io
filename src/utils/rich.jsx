// Texte avec **gras** : renvoie des fragments React (<strong> pour les parties entre **).
export const rich = (t = '') => String(t).split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
// Version texte brut (sans les **), pour les aperçus.
export const plain = (t = '') => String(t).replaceAll('**', '')
