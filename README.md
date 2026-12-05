# Boussole

- `compass/` : l'application (HTML, CSS, JavaScript, sans serveur ni base de données).
- [DEPLOIEMENT.md](DEPLOIEMENT.md) : mise en ligne automatique sur l'hébergeur (Gandi) par SFTP, même mécanisme que le dépôt `yoga`.

Version : **V2.2026.12.05.16.09**

## Fonctionnalités

- Cap en degrés et point cardinal (16 directions, en français)
- Rose des vents animée, lissage des mesures
- Prise en charge d'iOS (autorisation « Mouvement et orientation ») et d'Android
- Position GPS facultative (latitude, longitude, précision)
- Installable sur l'écran d'accueil et utilisable hors ligne (PWA)

## Limites

- Il faut un appareil équipé d'un magnétomètre (téléphone ou tablette) ; la plupart des ordinateurs n'en ont pas.
- La page doit être servie en **https**.
- Le cap est approximatif et peut être faussé par des objets métalliques ou un capteur mal calibré.

## Contenu du dossier `compass/`

| Fichier | Rôle |
|---|---|
| `index.html` | Page de l'application, numéro de version en bas |
| `style.css` | Mise en forme |
| `app.js` | Lecture des capteurs, calcul du cap, affichage |
| `sw.js` | Cache hors ligne (le nom du cache contient le numéro de version) |
| `manifest.webmanifest`, `icon.svg` | Installation sur l'écran d'accueil |

## Nouvelle version

Format : `VX.Année.mois.jour.heure.minute`. Changez le numéro à trois endroits :

1. `compass/index.html` (ligne « Version … » en bas de page)
2. `compass/sw.js` (constante `CACHE`, pour que les téléphones récupèrent la nouvelle version)
3. le haut de ce README, et ajoutez une ligne à l'historique.

## Aperçu sur votre ordinateur

```bash
cd compass && python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000 (un ordinateur n'aura en général pas de capteur de boussole).

## Historique

| Version | Changements |
|---|---|
| V2.2026.12.05.16.09 | Déploiement SFTP vers Gandi (même mécanisme que `yoga`) à la place de GitHub Pages ; dossier `site/` renommé `compass/` ; numéro de version affiché |
| V1.2026.12.05.15.51 | Première version : boussole, position GPS, hors ligne, déploiement GitHub Pages |
