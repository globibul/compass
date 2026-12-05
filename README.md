# Boussole

Application web de boussole : elle affiche votre cap en temps réel grâce au magnétomètre du téléphone.

Site : https://globibul.github.io/compass/ (une fois GitHub Pages activé, voir plus bas)

## Fonctionnalités

- Cap en degrés et point cardinal (16 directions, en français)
- Rose des vents animée, lissage des mesures
- Prise en charge d'iOS (autorisation « Mouvement et orientation ») et d'Android
- Position GPS facultative (latitude, longitude, précision)
- Installable sur l'écran d'accueil et utilisable hors ligne (PWA)

## Limites

- Il faut un appareil équipé d'un magnétomètre (téléphone ou tablette) ; la plupart des ordinateurs n'en ont pas.
- La page doit être servie en HTTPS (c'est le cas de GitHub Pages).
- Le cap est approximatif et peut être faussé par des objets métalliques ou un capteur mal calibré.

## Structure

```
site/                      fichiers publiés
  index.html
  style.css
  app.js                   logique de la boussole
  sw.js                    service worker (hors ligne)
  manifest.webmanifest
  icon.svg
.github/workflows/pages.yml  déploiement automatique sur GitHub Pages
```

## Déploiement

Chaque push sur `main` publie le dossier `site/` via GitHub Actions.

Activation (une seule fois) : **Settings → Pages → Build and deployment → Source : GitHub Actions**.

## Tester en local

```bash
cd site && python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000 (les navigateurs considèrent `localhost` comme sécurisé, mais un ordinateur n'aura en général pas de capteur de boussole).
