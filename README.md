# Boussole

Diagnostic organisationnel d'après Watzlawick : cadrage de la demande, formulation, diagnostics,
recadrage, acteurs, boucles systémiques, ateliers, avec des agents IA (Claude).

- `compass/` : l'application, mise en ligne telle quelle.
- [DEPLOIEMENT.md](DEPLOIEMENT.md) : mise en ligne automatique sur l'hébergeur (Gandi) par SFTP, même mécanisme que le dépôt `yoga`, et réglage de la clé Anthropic.

Version : **V35.2026.12.05.16.48**

## Contenu du dossier `compass/`

| Fichier | Rôle |
|---|---|
| `index.html` | L'application entière (page unique). Source : l'artefact « Boussole » sur claude.ai |
| `api/claude.php` | Relais vers l'API Anthropic : ajoute la clé gardée sur le serveur |
| `api/.htaccess` | Interdit l'accès web à `api/config.php` |
| `api/config.php` | **Absent du dépôt.** Écrit sur le serveur au déploiement (clé, mot de passe) |
| `images/` | Photo de la boussole de randonnée (bandeau d'accueil), icônes tirées de son cadran, fonds à courbes de niveau `topo-clair.svg` et `topo-sombre.svg` |
| `sw.js` | Désinstalle le service worker de l'ancienne version (boussole magnétique) |

## Comment l'IA est appelée

- **Dans Claude (artefact)** : par le lien Claude, comme avant.
- **Sur le site** : par `api/claude.php`, avec la clé du serveur. Si le secret `BOUSSOLE_PASSWORD` est défini, un mot de passe est demandé au premier appel.
- **Clé personnelle** : dans Réglages IA, une personne peut coller sa propre clé ; les appels partent alors directement du navigateur vers Anthropic, avec sa clé.

## Mettre à jour depuis l'artefact

L'artefact sur claude.ai reste la version de travail. Pour publier une nouvelle version, il faut reporter
dans `compass/index.html` le passage marqué « Site hébergé » (fonction `callAnthropicApi` et `SITE_PROXY`),
qui n'existe pas dans l'artefact.

## Fond « carte de randonnée »

Les courbes de niveau sont un dessin original, généré par `outils/fond-topo.py` (Python, numpy et contourpy) :

```bash
python3 outils/fond-topo.py compass/images
```

## Nouvelle version

Format : `VX.Année.mois.jour.heure.minute`. Changez le numéro dans `compass/index.html`
(`versionTag` et section « Nouveautés »), en haut de ce README, et ajoutez une ligne à l'historique.

## Aperçu sur votre ordinateur

```bash
cd compass && php -S localhost:8000
```

Puis ouvrir http://localhost:8000. Pour l'IA, créer `compass/api/config.php` (jamais à enregistrer dans Git) :

```php
<?php return ['anthropic_api_key' => 'VOTRE_CLÉ', 'password' => ''];
```

## Historique

| Version | Changements |
|---|---|
| V35.2026.12.05.16.48 | Navigation : bouton ← (écran précédent), bouton Retour du navigateur et geste retour du téléphone, une adresse par écran (#formulation…) |
| V34.2026.12.05.16.37 | Ambiance carte de randonnée : courbes de niveau et quadrillage en fond, bandeau rouge de couverture, barre d'échelle sous les titres |
| V33.2026.12.05.16.33 | Photo de la boussole : icônes (onglet, écran d'accueil, logo) et image du bandeau d'accueil |
| V32.2026.12.05.16.17 | Le site devient l'application Boussole (artefact V31) ; agents IA via `api/claude.php` et le secret `ANTHROPIC_API_KEY` ; mot de passe d'accès facultatif |
| V2.2026.12.05.16.09 | Déploiement SFTP vers Gandi (même mécanisme que `yoga`) ; dossier `compass/` |
| V1.2026.12.05.15.51 | Première version (boussole magnétique, remplacée depuis) |
