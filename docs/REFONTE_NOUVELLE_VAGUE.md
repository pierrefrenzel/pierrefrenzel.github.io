# Refonte « Nouvelle Vague » — documentation

Date : 14 décembre 2026. Référence avant refonte : tag git `avant-nouvelle-vague` (commit 49e2cf4). Retour arrière : `git checkout avant-nouvelle-vague`.

## 1. Problèmes identifiés (état avant)
- Site responsive correct mais direction artistique « maquette laboratoire » : héro texte + image classique, sections en cartes similaires.
- Compétences présentées en listes, sans démonstration réelle.
- Parcours absent de la page d'accueil, pas de narration.
- Navigation en barre classique, visite 3D peu intégrée visuellement au site.

## 2. Décisions de design
- Palette exclusive : crème #F8F7F2, menthe #D8EDDF, lavande #C9C7F5, citron #D9ED91, vert profond #243C36 (remplace le noir). Variables CSS dans `site.css`.
- Polices (2, libres) : Bricolage Grotesque (titres) et Manrope (texte), sous-ensemble latin en `public/fonts/`.
- Accueil = affiche graphique : « Pierre Frenzel » géant + widgets réels (fenêtre de code qui se tape, courbe de Bézier à poignées déplaçables, timeline de montage avec vrais noms de clips, courbe d'images-clés, icosaèdre fil de fer rotatif, miniature Trench Hero qui ouvre le projet).
- Scroll : l'affiche sort du cadre, le nom grossit, fond crème → menthe, sans bloquer le scroll.
- Projets : sélection éditoriale asymétrique de 5 projets + index typographique des 23 projets avec filtres et aperçu au survol.
- Compétences en 4 domaines : Développer / Concevoir / Animer / Expérimenter, avec démos (ouvertes d'office sur mobile).
- Parcours : avion en papier qui suit le scroll, étape Canada avec feuilles d'érable.
- À propos : texte existant, loisirs présentés comme loisirs, pas comme compétences pro.
- Dock flottant en bas (fond vert profond, actif citron) : Accueil / Projets / À propos / Contact + « Visite 3D » (desktop).
- Visite 3D : même palette (bouton, texte d'intro, murs teintés au runtime). Le GLB et le .blend ne sont pas modifiés.

## 3. Changements techniques
- Nouveaux : `src/site/Poster.jsx`, `src/site/widgets.jsx`, `public/fonts/*.woff`.
- Réécrits : `src/site/SiteApp.jsx`, `src/site/sections.jsx`, `src/site/site.css`.
- Modifiés : `data.js` (NAV, `GITHUB`, `JOURNEY`), `ProjectModal.jsx` (`data-cat`), `config/introText.js`, `scene/IntroText.jsx` (option `override`), `utils/prepareScene.js` (teintes runtime), `index.html` (theme-color, description).
- Aucune dépendance ajoutée. Widgets en canvas/SVG/CSS, pause hors écran (IntersectionObserver).
- Animations dans `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` ; en reduced-motion le contenu est affiché directement.
- Projets, médias et `src/data/projects.js` inchangés.

## 4. Captures
Dossier `docs/refonte/` : `fin_d_*` (desktop 1440×900), `fin_m_*` (mobile 390×844), `3d_visite.png` (visite 3D). Avant : voir le tag git.

## 5. Tests réalisés (Chrome headless, Playwright)
- Desktop 1440 et mobile 390 : toutes sections, aucun débordement horizontal.
- Fiche projet s'ouvre depuis la sélection et l'index, Echap ferme.
- Filtre « Motion design » → 2 lignes. Poignée Bézier déplaçable. Survol des compétences.
- Dock : clic Contact → actif Contact. Premier Tab → lien d'évitement.
- `prefers-reduced-motion` : texte du code affiché en entier, pas de transform.
- Visite 3D : chargement sans erreur JS.
- Console : aucune erreur.

## 6. Limites / non fait
- Pas de page dédiée par projet : fiches en modale, accent de couleur selon la catégorie.
- Visite 3D desktop uniquement (non obligatoire).
- Pas de photos Canada dans le parcours.
- Pas de routeur (site à page unique).
- Lien GitHub `https://github.com/pierrefrenzel` supposé : à vérifier.
- Dates et formulations du parcours reprises des données existantes : à relire.
- `LEGAL.host` non renseigné.
- Test réel sur appareils tactiles et Safari non fait.
- Audit de contraste fait à l'œil, pas avec un outil.

## 7. Ajustements après retour utilisateur (14 déc., 12h)
Retour : trop d'animations et d'éléments, barre de navigation pleine largeur, projets en grille.
- Projets : sélection éditoriale et index typographique remplacés par une grille uniforme des 23 projets (3 colonnes, 2 en tablette, 1 en mobile) avec filtres par catégorie. Fiche en modale inchangée.
- Navigation : barre pleine largeur collée en bas de l'écran (fond vert profond, actif citron, filet citron en haut).
- Animations : une seule animation d'apparition (fondu + glissement de 20 px). Supprimés : lettres animées, avion et feuilles au scroll, parallaxe souris, sortie de l'affiche au scroll, zooms et révélations des images.
- Éléments : affiche réduite à 3 widgets (code, Bézier, timeline). Retirés de l'affiche : images-clés, objet 3D fil de fer, miniature Trench Hero. Les démos fil de fer et images-clés restent dans la section compétences.
- Parcours : ligne et étapes statiques, sans avion ni feuilles.

## 8. Deuxième série d'ajustements (14 déc., 13h)
- Compétences : accordéon remplacé par une bibliothèque interactive. Quatre livres (Développer, Concevoir, Animer, Expérimenter) ouvrent la démo et les projets liés ; lampe à allumer, plante, livres « Projets » et « Contact », cube « Bureau 3D ».
- Affiche : taille du nom calculée avec la hauteur de la fenêtre, widget Bézier placé à droite de « Frenzel », plus de chevauchement testé de 390 à 1920 px.
- Titres coupés : `overflow: hidden` retiré des lettres animées.
- Visite 3D : police Bricolage Grotesque (instances statiques 400/600/800 dans `public/fonts/`) pour le texte 3D, Manrope pour l'interface.
- À propos : texte agrandi, bloc « Brevets et permis » (plongeur niveau 1, permis côtier, BNSSA, PSE2), chasse sous-marine et vélo de route ajoutés.

## 9. Bibliothèque 3D plein écran (14 déc., 13h30)
- La section « Ce que je sais faire » est maintenant une bibliothèque 3D plein écran (`src/site/Library3D.jsx`, React Three Fiber, chargée à la demande). Blender n'était pas joignable (serveur MCP à mettre à jour) : les modèles sont générés en code, dans la palette, sans fichier de modèle.
- Objets cliquables : 4 livres (fenêtre avec démo, outils, projets liés), lampe (allume l'étagère), plante, globe (vers le parcours), livres à plat Projets et Contact, appareil photo / manette / drone (fenêtre « En dehors des cours »), cube (visite 3D, ordinateur seulement).
- Responsive : le cadrage de la caméra s'adapte au format. Sans WebGL ou au clavier : liste de boutons équivalente.
- Post-it de la visite 3D : gribouillis à l'encre ajouté par texture au runtime (`src/utils/postitScribble.js`), le GLB n'est pas modifié.
- À propos : « Permis et brevets » détaillé (permis B, A2, côtier, plongeur niveau 1, BNSSA et PSE2 avec leur statut).

## 10. Troisième série d'ajustements (14 déc., 16h40)
- Accueil : fenêtre de code retirée (peu lisible pour un visiteur), remplacée par l'objet fil de fer. Trois éléments : fil de fer, courbe de Bézier, timeline.
- Bibliothèque : composition large sur ordinateur (meuble sur toute la largeur, livres de remplissage) et composition étroite sur téléphone. Les livres de compétences ne renvoient plus vers des projets.
- Parcours : défilement horizontal épinglé (GSAP ScrollTrigger). Un avion traverse l'écran pendant l'étape du Canada, avec des feuilles d'érable. Sans animation (reduced motion), simple bande défilante.
- Titres de Contact, À propos, Projets et Compétences réduits.
- Visite 3D : habillage d'affiche sur l'écran d'intro (disque citron, carte lavande, arc, croix).

## 11. Quatrième série (14 déc., 17h)
- Projets : l'interview de soi-même est retirée. Marathon MMI 2025 (prix de la meilleure production audiovisuelle) est ajouté, avec la miniature YouTube de la vidéo en aperçu (chargée depuis i.ytimg.com, qui autorise CORS ; `crossOrigin` est activé pour l'écran 3D).
- À propos : photo réduite à 340 px de large maximum, recadrée en 4:5, textes et titres plus petits.
- Parcours : défilement environ 1,8 fois plus long. Une boule roule sur une ligne descendante et indique la progression. Un avion de ligne traverse la section en diagonale, avec sa traînée, pendant l'étape du Canada. Les positions de défilement sont recalculées quand la page change de hauteur (polices, images, 3D), ce qui corrige le défilement qui ne marchait pas toujours.
- Blender : toujours injoignable (extension obsolète). La boule et l'avion sont faits en SVG et CSS.

## 12. Nouvel accueil (14 déc., 17h45)
- Nom centré en majuscules, au premier plan (z-index 5). Autour, quatre éléments en collage placés derrière le nom : carte de code, objet 3D en fil de fer dans un cercle menthe, courbe de Bézier sur carte citron, timeline de montage sur carte lavande.
- Les éléments sont positionnés par rapport au nom (unité `--fs`, la taille du nom). Ils grandissent donc avec lui et ne descendent jamais sur le texte du dessous.
- La taille du nom dépend de la largeur et de la hauteur de l'écran, sans plafond bas : le rendu reste proportionné jusqu'au 4K (vidéoprojecteur). Les textes de l'accueil grandissent aussi sur les très grands écrans.
- Sous 900 px de large, la timeline est retirée. Sur téléphone, le code et l'objet 3D passent au-dessus du nom.
- Vérifié sur 13 tailles, de 360×640 à 3840×2160 : aucun élément ne touche le texte, le logo ou la barre du haut, aucun débordement horizontal, et les boutons restent au-dessus de la barre de navigation.
