# Boussole

Diagnostic organisationnel d'après Watzlawick : cadrage de la demande, formulation, diagnostics,
recadrage, acteurs, boucles systémiques, ateliers, avec des agents IA (Claude).

- `compass/` : l'application, mise en ligne telle quelle.
- [DEPLOIEMENT.md](DEPLOIEMENT.md) : mise en ligne automatique sur l'hébergeur (Gandi) par SFTP, même mécanisme que le dépôt `yoga`, et réglage de la clé Anthropic.

Version : **V35.2026.12.06.02.14** (numéro de l'artefact)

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

L'artefact sur claude.ai reste la version de travail. Enregistrez son HTML (par exemple `artefact.html`), puis :

```bash
python3 outils/adapter-artefact.py artefact.html compass/index.html
```

Le script ajoute ce qui n'existe que sur le site, dont l'**Atelier indicateurs** (`outils/atelier-kpi/`), l'écran **CNV** (`outils/cnv/`), la **carte des territoires** (`outils/territoires/`), le **plateau des Constellations** (`outils/constel-plateau/`), la **mise en forme du Markdown** (`outils/markdown/`), la **grille SERA** (`outils/sera/`, icônes dans `compass/images/sera-*.png`), l'exercice **Angles morts** (`outils/angles/`), la page **Parcours et établi** (`outils/parcours/`), l'exercice **Habitus** (`outils/habitus/`), l'outil **Cartographier le client** (`outils/cartographie/`), l'éditeur de la **carte des acteurs** (`outils/carte-acteurs/`) et les ajouts de l'écran 16 (`outils/ecran-16/` : introduction, exemples d'atelier ; ordre des blocs et yin-yang dans le script) : appel de l'IA par `api/claude.php` (`SITE_PROXY`), photo et icônes,
fond à courbes de niveau, menu et bandeau en bleu, menu rangé en Écouter / Comprendre / Activer, boutons de l'accueil Écouter / Comprendre / Activer, bouton ← et navigation. Si l'artefact a trop changé pour qu'un de ces ajouts
trouve sa place, le script s'arrête et indique lequel.

## Fond « carte de randonnée »

Les courbes de niveau sont un dessin original, généré par `outils/fond-topo.py` (Python, numpy et contourpy) :

```bash
python3 outils/fond-topo.py compass/images
```

## Nouvelle version

Format : `VX.Année.mois.jour.heure.minute`. Depuis V33.2026.12.05.16.47, le site reprend le numéro de l'artefact
(affiché dans l'application). Changez-le en haut de ce README et ajoutez une ligne à l'historique.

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
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 23h38 | Cartographier le client : panneau d'édition placé au-dessus de la carte (hauteur fixe, la carte ne bouge plus), éléments et territoires déplaçables à la souris, au doigt et aux flèches du clavier (Maj : pas de 20) |
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 23h29 | Cartographier le client (boucles) : **Ctrl+Z / Ctrl+Y** et boutons Annuler / Rétablir (ajout, déplacement, redimensionnement, renommage, signe, couleur, suppression, exemple, vider), **renommage par double-clic** sur un territoire ou un élément |
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 23h24 | Cartes des acteurs : nouvel **éditeur de carte** (légende de Boussole) : acteurs et groupes, renommage (double-clic), taille selon le poids perçu, position + / 0 / −, enjeu ★, zone d'incertitude ◇ ; liens travail, alliance forte, faible, tension (zigzag), rupture, avec flèches ; **Ctrl+Z / Ctrl+Y** (et boutons Annuler / Rétablir) ; déplacement à la souris ou au doigt ; carte gardée par sujet actif, export SVG, ajout à la description de l'agent |
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 16h15 | Parcours et établi : sous-titre des artefacts du coach remplacé par « ce qui est utilisé par les coachs pendant la mission » |
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 15h57 | **Mise en page plus compacte** (feuille de style ajoutée après celle de l'artefact) : contenu plus large (jusqu'à 1400 px, pleine largeur sous 1000 px au lieu d'une colonne de 640 px centrée), pictogramme d'écran réduit et placé à gauche du titre, titres, cartes, encadrés et bandeau d'accueil moins espacés |
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 15h40 | Nouvel outil **Cartographier le client** : territoires (zones douces à déplacer et redimensionner, 6 couleurs), éléments à placer, liens + / − (signe inversable d'un toucher), **boucles R et B repérées automatiquement** et surlignables ; carte gardée par sujet actif, export image SVG, description copiable, envoi à l'agent « Identification des boucles », ajout à l'historique ; fonctionne à la souris et au doigt. Relié à l'établi, aux artefacts du coach, au menu (Boucles et figures) et à la carte des territoires (Systémique) |
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 15h28 | Page Parcours et établi : nouvelle partie **Les artefacts du coach** sous l'établi, 7 fiches avec dessin, description et liens vers les outils : carte des boucles, la demande (comme un cadeau), carte du pouvoir (zones d'incertitude, enjeux, marges de liberté), le dit et le pas dit (ombre et lumière, quatre espaces), les habitudes (loupe et vidéo), KPI du client, KPI de la mission |
| V35.2026.12.06.02.14 (artefact), site du 06/12 à 15h14 | Mise à jour depuis l'artefact V35 : nouveaux écrans **20 — Territoire HEC** (SERA et apports du programme, avec tableaux) et **21 — Pouvoir et capitaux** (Crozier et Bourdieu : se bat / se meut, avec tableaux) ; rangés dans le menu (La demande ; Acteurs) et placés sur la carte (Pouvoir et capitaux dans l'espace commun Crozier / Bourdieu, Territoire HEC sur Bourdieu) ; icône 🧳 pour l'exercice Habitus |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 02h06 | Nouvel exercice **Habitus — lire ce qui va de soi** (territoire Bourdieu, repère 🎓 sur la carte) : image de la boucle conditions d'existence → habitus → pratiques, six blocs (situation, ce qui va de soi, trajectoires et capitaux, champ et décalages, habitus de l'intervenant, pistes), règles de prudence, agent IA « Habitus », enregistrement dans le sujet actif ; menu (Acteurs) |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 02h01 | Menu : « Parcours et établi » ajouté aussi sous « Carte des territoires » (Écouter et comprendre) ; il reste en tête d'Activer |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h59 | Nouvelle page **Activer — le parcours et l'établi** (bouton « 3 · Activer » et tête du menu Activer) : un chemin sinueux en 4 étapes (arriver et cadrer, écouter et comprendre, mettre en mouvement, suivre et clore) avec 12 **modalités d'intervention** ; un **établi** avec 11 outils de **mise en mouvement** (boucles à gauche, relations à droite) ; pour chacun une fiche et une **check-list avant / pendant / après** (première version à valider), cochée par sujet actif, copiable, avec lien vers l'outil de Boussole ; liste de boutons sur téléphone. Icône 👁️ pour Angles morts |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h27 | Carte des territoires : « Comment lire cette carte ? » replié par défaut (le choix de la personne reste mémorisé) |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h26 | Nouvel exercice **Angles morts — ce qui est dit, ce qui n'est pas dit** (territoire Inconnu) : image de l'iceberg, quatre blocs (dit ; non-dit en hypothèses : sujets évités, absents, chiffres, émotions, règles implicites, surprises ; angle mort de l'observateur ; question ouverte pour vérifier), règles de prudence, synthèse, agent IA « Angles morts », enregistrement dans le sujet actif ; menu (Relire) et repère sur la carte |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h18 | Carte des territoires : nouveau territoire **Inconnu** (terra incognita) en bas à droite, en pointillés et sans courbes de niveau, avec sa mini-fiche ; Jung décalé, boussole de la carte déplacée dans la mer |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h15 | Nouvel exercice **Grille SERA** (Sens, Énergie, Relations, Apprentissages), repris de la présentation « Avancer ensemble » : image des 4 dimensions reliées, 10 questions d'entretien avec fait observé et hypothèse séparés, lecture ressource / tension / à explorer, synthèse, agent IA « SERA », enregistrement dans le sujet actif ; menu (La demande) et repère sur la carte des territoires |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h05 | Carte des territoires : nouveau territoire **Bourdieu** (champ, capital, habitus), à l'est de Crozier, avec un espace commun contesté entre les deux ; mini-fiche seule pour l'instant (pas encore d'outil) |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h03 | Résultats des agents IA mis en forme sur la même page (titres, gras, listes, tableaux, citations) au lieu du texte Markdown brut ; bloc « Markdown — compétence associée » : affichage « Mis en forme » ou « Texte Markdown » (copie et téléchargement inchangés) |
| V33.2026.12.05.16.47 (artefact), site du 06/12 à 01h01 | Constellations : le plateau (jetons et observations) est gardé sur l'appareil ; une fois envoyé à l'analyse, une copie du plateau reste affichée à côté de l'analyse « Cartes des acteurs » (à droite et fixe sur grand écran, au-dessus et repliable sur téléphone) |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 00h42 | Carte des territoires : le bloc « Comment lire cette carte ? » se replie et se déplie ; le choix est gardé sur l'appareil |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 00h32 | Carte des territoires : couleurs automnales et douces (miel, caramel, sauge, brique, olive, prune, vieux rose), mer et rivière gris-vert, repères aux couleurs adoucies |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 00h18 | Nouvelle page d'arrivée **Écouter et comprendre : la carte des territoires** (boutons 1 et 2 de l'accueil, et en tête du menu). Territoires aux contours doux, sans frontière tracée ; espaces communs hachurés comme des zones contestées : La demande (port d'arrivée), Watzlawick, Schütz, Crozier, Systémique, Jung, Ishikawa, Rosenberg, et l'île des Constellations dans la brume (zone ésotérique). 17 repères ouvrent les outils ; une mini-fiche par territoire |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 23h46 | Nouvel écran **CNV : du reproche à la demande** (Écouter et comprendre, rubrique Dialoguer), d'après la fiche CNV V2.2026.12.05.23.28 : l'essentiel de la CNV, deux boucles dessinées (Camille et Sam), étapes et questions, lecture Watzlawick et Jung, exercice en 10 étapes avec alertes non bloquantes, synthèse, enregistrement dans le sujet actif, agent IA « CNV », carte dans Toutes les cartes, aide |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 19h51 | Mode clair par défaut, même si l'ordinateur est réglé en sombre ; bouton 🌙 / ☀️ dans la barre du haut (choix gardé dans le navigateur) |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 19h48 | Fond de carte blanc (mode clair), comme une carte IGN, courbes de niveau conservées |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 18h40 | Écran 16 réorganisé : introduction illustrée, puis Série Enfant, Cartes archétypes, Personas en entreprise ; trois exemples d'atelier pour 25 personnes (grande entreprise, Star Wars, hôpital) ; grille 4 colonnes lue avec le yin et le yang |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 18h25 | Menu en deux temps : « Écouter et comprendre » (sous-titres La demande, Diagnostics, Acteurs, Boucles et figures, Relire) puis « Activer » ; nouvel **Atelier indicateurs** (KPI reliés aux acteurs contributeurs et impactés et aux boucles systémiques, carte et questions à poser, envoi à l'identification des boucles) ; atelier A6 · Nos indicateurs dans la série ; boutons de l'accueil : Comprendre → Identification des boucles, Activer → Série d'ateliers |
| V33.2026.12.05.16.47 (artefact), site du 05/12 à 16h59 | Menu rangé en trois phases : Écouter, Comprendre, Activer (répartition du schéma de l'accueil) ; boutons de l'accueil 1 · Écouter (Cadrage demande), 2 · Comprendre (Série d'ateliers), 3 · Activer (Boucles : actions) ; menu et bandeau du haut en bleu des couvertures IGN TOP RANDO 25 (#009DE0, relevé sur les visuels de la boutique IGN), texte foncé comme sur les couvertures |
| V33.2026.12.05.16.47 (artefact) | Nouvelle version de l'artefact : icônes sur toutes les cartes ; menu latéral bleu, comme le bord d'une carte IGN ; script `outils/adapter-artefact.py`. Le site suit désormais la numérotation de l'artefact |
| V35.2026.12.05.16.48 | Navigation : bouton ← (écran précédent), bouton Retour du navigateur et geste retour du téléphone, une adresse par écran (#formulation…) |
| V34.2026.12.05.16.37 | Ambiance carte de randonnée : courbes de niveau et quadrillage en fond, bandeau rouge de couverture, barre d'échelle sous les titres |
| V33.2026.12.05.16.33 | Photo de la boussole : icônes (onglet, écran d'accueil, logo) et image du bandeau d'accueil |
| V32.2026.12.05.16.17 | Le site devient l'application Boussole (artefact V31) ; agents IA via `api/claude.php` et le secret `ANTHROPIC_API_KEY` ; mot de passe d'accès facultatif |
| V2.2026.12.05.16.09 | Déploiement SFTP vers Gandi (même mécanisme que `yoga`) ; dossier `compass/` |
| V1.2026.12.05.15.51 | Première version (boussole magnétique, remplacée depuis) |
