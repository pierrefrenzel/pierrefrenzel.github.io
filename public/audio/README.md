# Musique du portfolio

1. Copie tes fichiers audio ici (MP3, OGG ou M4A — de la musique dont tu détiens les droits).
2. Déclare-les dans `src/config/audio.js`, dans le tableau `TRACKS` :

```js
{ title: 'Nom du morceau', src: `${BASE}audio/mon-morceau.mp3` },
```

Tant que `TRACKS` est vide, le casque affiche « Aucune musique configurée » et aucun son n'est lu.
La musique ne démarre jamais toute seule : seulement après un clic sur le casque.
