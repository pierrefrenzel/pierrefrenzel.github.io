"""Sélection des médias. images : (fichier, légende[, page PDF[, dpi]]) dans l'ordre d'affichage.
thumb : (source, 'cover'|'contain'[, point focal][, page PDF[, dpi]]) — source 'FRAME:fichier@sec' ou 'GRADIENT:teinte'."""
B = 'stage les buissonnets capestang/'
DS = B + 'DIAPO RAPPORT DE STAGE LES BUISSONNETS.pdf'
PAL = "Analyse d'un festival (palmarosa)/Dossier Palmarosa.pdf"
PC = 'affiche et moodboard pour le fetival du pate en croute/'
EV = 'EVOLUTION EN DEV - JEUX.pdf'
R314 = 'PDF Optimisation de site web/R314 TD4 FRENZEL PIERRE.pdf'
P = {
 'stage-buissonnets': dict(thumb=(B + 'plaquette collège.png', 'contain'), images=[
    (DS, 'Avant : supports hétérogènes et identité visuelle fragmentée', 6, 120),
    (DS, 'Les croquis de la recherche du logo', 11, 120),
    (B + 'logo.png', 'Le nouveau logotype des Buissonnets'),
    (DS, 'Le nouveau logo, décliné', 13, 120),
    (DS, 'Charte graphique', 14, 120),
    (DS, 'Flyer des journées portes ouvertes', 15, 120),
    (DS, 'Plaquette du collège (3 pages)', 16, 120),
    ('ABS:plaq-college.png', 'Plaquette du collège : couverture'),
    (DS, 'Plaquette du lycée (4 pages)', 17, 120),
    ('ABS:plaq-lycee.png', 'Plaquette du lycée : couverture'),
    (DS, 'Catalogue des formations refait de zéro', 18, 120),
    (DS, 'Flyer général de l’établissement', 19, 120),
    (DS, 'Bannières des formations', 20, 120),
    (DS, 'Refonte du site WordPress', 22, 120),
    (DS, 'Optimisation des images et extensions SEO', 23, 120)]),
 'marathon-gumover': dict(thumb=('FRAME:Marathon_2026_GumOver/INTERVIEW.mp4@12', 'cover'), images=[]),
 'broll-perroquet': dict(thumb=('BROLL/présentation broll.png', 'cover'), images=[
    ('BROLL/présentation broll.png', 'Le cocktail Perroquet, plan du B-Roll'), ('ABS:broll-extra1.jpg', 'Le décor et l’éclairage avant le tournage'),
    ('ABS:broll-extra2.jpg', 'Retour caméra : V-Log, f/2.8, ISO 400'), ('BROLL/éclairage.png', 'Mise en place de l’éclairage'),
    ('BROLL/filming in studio.png', 'Tournage en salle à l’IUT'), ('BROLL/using smoke in studio.png', 'Machine à fumée pour l’ambiance'),
    ('BROLL/timeline montage.png', 'Montage sous Premiere Pro')]),
 'pub-montre': dict(thumb=('PUB montre/img0.png', 'cover'), images=[
    ('PUB montre/img0.png', 'Tournage en salle de sport'), ('PUB montre/img1.png', 'Plan de la montre en studio'),
    ('PUB montre/storyboard en images.png', 'Storyboard en images'), ('PUB montre/storyboard.png', 'Storyboard dessiné')]),
 'kill-bill': dict(thumb=('kill bill/frenzel-pierre-moodboard.png', 'cover', (0.45, 0.4)), images=[
    ('kill bill/frenzel-pierre-moodboard.png', 'Moodboard Kill Bill')]),
 'paysage-sonore': dict(thumb=("création d'un paysage sonore/screenshot montage son.png", 'cover'), images=[
    ("création d'un paysage sonore/screenshot montage son.png", 'Montage son sous Premiere Pro')]),
 'interview': dict(thumb=('GRADIENT:200', ''), images=[]),
 'figma-kore': dict(thumb=('figma kore/accueil.png', 'cover'), images=[
    ('figma kore/accueil.png', 'Accueil'), ('figma kore/actus.png', 'Actualités gaming (API)'),
    ('figma kore/page E-sport.png', 'Calendrier e-sport'), ('figma kore/profil.png', 'Profil et favoris'),
    ('figma kore/screenshot_design_figma.png', 'Maquettes Figma'), ('figma kore/screenshot_prototype_figma.png', 'Prototype Figma')]),
 'figma-cegep': dict(thumb=('design figma cegep de st jerome/veille graphique.png', 'cover'), images=[
    ('design figma cegep de st jerome/veille graphique.png', 'Veille graphique'), ('design figma cegep de st jerome/wireframe ux.png', 'Wireframe UX'),
    ('design figma cegep de st jerome/wireframe ui.png', 'Wireframe UI'), ('design figma cegep de st jerome/utilisation de composants.png', 'Bibliothèque de composants')]),
 'figma-lucide': dict(thumb=('Maquette figma application1 - Lucide/screenshot maquette lucide.png', 'cover'), images=[
    ('Maquette figma application1 - Lucide/screenshot maquette lucide.png', 'Arborescence UX et écrans'),
    ('Maquette figma application1 - Lucide/screenshot_component et prototype wireframe.png', 'Composants et prototype')]),
 'phaserverse': dict(thumb=('OLD:projets/dev/phaserverse/phaserVerse.png', 'cover'), images=[
    ('OLD:projets/dev/phaserverse/screenshot1.png', 'PhaserVerse en jeu'), ('OLD:projets/dev/phaserverse/screenshot2.png', 'PhaserVerse en jeu'),
    (EV, 'Menu principal', 13), (EV, 'Carte de sélection des niveaux', 14), (EV, 'Menu des options', 17)]),
 'trench-hero': dict(thumb=('OLD:projets/dev/trench_hero/trench_hero.png', 'cover'), images=[
    ('ABS:trench-arcade.jpg', 'Trench Hero sur la borne d’arcade Planète MMI'),
    ('OLD:projets/dev/trench_hero/screenshot1.png', 'Choix d’un bonus entre deux vagues'), ('OLD:projets/dev/trench_hero/screenshot2.png', 'Combat en vue du dessus'),
    ('OLD:projets/dev/trench_hero/screenshot3.png', 'Niveau 2, vague 1/5'), ('OLD:projets/dev/trench_hero/screenshot4.png', 'Niveau 3 : le major allemand'),
    (EV, 'Images du jeu', 22)]),
 'je-filme-ma-formation': dict(thumb=('OLD:projets/audiovisuel/Je filme ma formation/img3.png', 'cover'), images=[
    ('OLD:projets/audiovisuel/Je filme ma formation/img1.png', 'Concours « Je filme ma formation » 2025'),
    ('OLD:projets/audiovisuel/Je filme ma formation/img2.png', 'Le montage'), ('OLD:projets/audiovisuel/Je filme ma formation/img3.png', 'Tournage sur fond vert'),
    ('OLD:projets/audiovisuel/Je filme ma formation/img4.png', '« Bienvenue en MMI »')]),
 'wordpress-mythologie': dict(thumb=('OLD:projets/dev/wordpress mythologie/mythologie.png', 'cover', (0.5, 0.1)), images=[
    ('OLD:projets/dev/wordpress mythologie/mythologie.png', 'Page d’accueil du site'), ('OLD:projets/dev/wordpress mythologie/screenshot1.png', 'Le Panthéon : articles par catégorie')]),
 'vr-spatiale': dict(thumb=('OLD:projets/dev/VR_SPATIALE/vr-spatiale.png', 'cover'), images=[
    ('OLD:projets/dev/VR_SPATIALE/screenshot1.png', 'Score, temps et combo en jeu')]),
 'affiche-vr': dict(thumb=('affiche-VR/affiche-vr.png', 'cover'), images=[
    ('affiche-VR/affiche-vr.png', 'L’affiche scannée avec un téléphone'), ('affiche-VR/screenshot1.png', 'Le « Musée des filières » en 3D'),
    ('affiche-VR/screenshot2.png', 'Un élément cliquable de l’affiche'), ('affiche-VR/Affiche_finale_couverture.png', 'L’affiche finale')]),
 'optimisation-web': dict(thumb=(R314, 'cover', (0.5, 0.62), 3, 130), images=[
    (R314, 'Avant optimisation, puis après correction du script', 3, 130), (R314, 'Après optimisation des images et du CSS', 4, 130)]),
 'europe-2100': dict(thumb=('Europe2100/europe2100_2.png', 'cover'), images=[
    ('Europe2100/europe2100_1.jpg', 'Le plateau de jeu'), ('Europe2100/europe2100_2.png', 'La carte de l’Europe en 2100'),
    ('Europe2100/cartes/carte_France.png', 'Carte de bloc : République Nationale Souveraine'),
    ('Europe2100/cartes/carte_Scandinavie.png', 'Carte de bloc : Scandinavie'), ('Europe2100/Europe 2100.pdf', 'Livret de règles (A2)', 1, 60)]),
 'palmarosa': dict(thumb=(PAL, 'contain', (0.5, 0.5), 1), images=[
    (PAL, 'Couverture du dossier', 1), (PAL, 'Analyse SWOT', 5), (PAL, 'Palma Quest, expérience « phygitale »', 17),
    (PAL, 'Annexes : affiches proposées', 30), (PAL, 'Annexes : maquette du site', 31)]),
 'pate-en-croute': dict(thumb=(PC + 'Frenzel_Pierre_Moodboard.pdf', 'cover', (0.5, 0.5), 1, 60), images=[
    (PC + 'Frenzel_Pierre_Affiche.pdf', 'Affiche A3', 1, 40), (PC + 'Frenzel_Pierre_Moodboard.pdf', 'Moodboard : ambiance et typographie', 1, 60),
    (PC + 'Frenzel_Pierre_Moodboard.pdf', 'Moodboard : visuels, citations, palette', 2, 60)]),
 'email-diamant': dict(thumb=('email_diamant/affiche_email_diamant.png', 'contain'), images=[('email_diamant/affiche_email_diamant.png', 'L’affiche finale')]),
 'rock-en-seine': dict(thumb=('RockEnSeine/depliant_res.png', 'cover'), images=[
    ('RockEnSeine/affiche_res.png', 'L’affiche « Paname on the beach »'), ('RockEnSeine/depliant_res.png', 'Le dépliant trois volets')]),
 'monde-onirique': dict(thumb=('Monde onirique/resultat obtenu.png', 'contain'), images=[('Monde onirique/resultat obtenu.png', 'Le résultat final')]),
}
import os
_O = os.path.expanduser('~/mnt/PORTFOLIO/projets/')
VPOSTERS = {
 'phaserverse': [('phaserverse', _O + 'dev/phaserverse/phaserVerse_VIDEO.mp4', 8)],
 'trench-hero': [('trench-hero', _O + 'dev/trench_hero/trench_hero_video.mp4', 20)],
 'je-filme-ma-formation': [('film', _O + 'audiovisuel/Je filme ma formation/maFormation_video.mp4', 30)],
 'vr-spatiale': [('vr', _O + 'dev/VR_SPATIALE/vr_spatiale_video.mp4', 6)],
 'marathon-gumover': [('tuto', 'Marathon_2026_GumOver/TUTORIEL MONTAGE.mp4', 8), ('interview', 'Marathon_2026_GumOver/INTERVIEW.mp4', 12)],
 'kill-bill': [('intro', 'kill bill/animation after effect kill bill.mp4', 6)],
 'europe-2100': [('presentation', 'Europe2100/Europe_2100.mov', 10)],
 'stage-buissonnets': [('taxe', B + "video bof réalsier en très peu de temps sur la taxe d'apprentissage.mp4", 6)],
}
SP = 'SPORT/'
S = {
 'course': [(SP + 'course/béziers urban trail/photo de moi qui cours.jpg', 'Béziers Urban Trail, devant la cathédrale'),
    (SP + 'course/béziers urban trail/photo de moi qui cours 2 avec le temps affiché.JPG', 'Béziers Urban Trail 2025'),
    (SP + 'course/béziers urban trail/photo de groupe.jfif', 'Avec l’IUT de Béziers'),
    (SP + 'course/béziers urban trail/photo avec notre professeur de gestion de projet.jpg', 'Avec notre professeur de gestion de projet'),
    (SP + 'course/semi marathon/depart semi marathon.HEIC', 'Départ du semi-marathon de Montpellier'),
    (SP + 'course/semi marathon/arrivée semi marathon.JPG', 'Arrivée du semi-marathon, 1 h 58'),
    (SP + 'course/photo courese random1.HEIC', 'Entraînement sur piste, de nuit')],
 'natation': [(SP + 'natation/moi dans la mer 2.JPG', 'En mer'), (SP + 'natation/entrainement secourisme.jpg', 'Entraînement de secourisme sur la plage'),
    (SP + 'natation/entrainement stage plage vendres.JPG', 'Stage sur la plage de Vendres'),
    (SP + 'natation/post insta la croix blanche bnssa.jpg', 'Formation BNSSA avec la Croix Blanche de Béziers'),
    (SP + 'natation/photo piscine.HEIC', 'La piscine'), (SP + 'natation/palme avec tags de mes amis qui nagaient avec moi 1 .heic', 'Une palme dédicacée par mes amis nageurs')],
 'escalade': [(SP + 'escalade/escalade1.JPG', 'La salle d’escalade'), (SP + 'escalade/escalade2.JPG', 'Les blocs')],
 'musculation': [(SP + 'musculation/photo salle de sport.HEIC', 'La salle')],
}
