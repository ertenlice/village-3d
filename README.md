# VILLAGE — Open World 3D

Jeu d'exploration 3D à la première personne, inspiré de la photo de village fournie : maisons en pierre et toits en tuiles, ruelles, place, commerces, mosquée, arbres, rivière et collines.

## Jouer
Le jeu est publié avec GitHub Pages. Ouvrir le site, cliquer dans l'image pour capturer la souris.
- **W A S D** : marcher
- **SHIFT** : courir
- **ESPACE** : sauter
- **F** : observer le lieu proche
- **ESC** : pause / libérer la souris

Three.js est chargé depuis jsDelivr : une connexion Internet est nécessaire.

## Publication GitHub Pages
Dans Settings → Pages, sélectionner Deploy from a branch, branche main, dossier /(root), puis Save. Le site sera disponible sur https://ertenlice.github.io/village-3d/.

## Développement
Le monde est généré dans src/game.js avec Three.js. Les styles HUD sont dans style.css.