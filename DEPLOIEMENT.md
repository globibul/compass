# Déploiement de la Boussole (Gandi, SFTP)

L'application est dans le dossier `compass/`. Le fichier `.github/workflows/deploy.yml`
l'envoie automatiquement sur l'hébergeur, **par SFTP**, à chaque push sur `main`
qui modifie `compass/`. On peut aussi le lancer à la main : onglet **Actions** →
« Déployer la Boussole » → **Run workflow**.

C'est le même mécanisme que pour le dépôt `yoga`. L'envoi utilise l'outil `lftp`,
installé à chaque lancement sur la machine de GitHub.

Tant que les 4 secrets ci-dessous ne sont pas renseignés, le déploiement **échoue
(en rouge)** et n'envoie rien. L'étape « Diagnostic des réglages FTP » indique
quels secrets sont trouvés (`true`) ou absents (`false`), sans afficher leurs valeurs.

## 1. Réglages à faire une fois dans GitHub

Les secrets sont propres à chaque dépôt : ceux du dépôt `yoga` ne sont **pas**
visibles ici. Il faut les saisir à nouveau dans ce dépôt :
**Settings → Secrets and variables → Actions**.

### Onglet « Secrets » → section « Repository secrets »

| Nom | Valeur | Où la trouver |
|---|---|---|
| `FTP_SERVER` | Adresse du serveur **SFTP**, sans `sftp://` | La même que pour `yoga` |
| `FTP_USERNAME` | Identifiant SFTP | La même que pour `yoga` |
| `FTP_PASSWORD` | Mot de passe SFTP | Le même que pour `yoga` |
| `FTP_SERVER_DIR` | Dossier de destination sur le serveur, **terminé par `/`** | Le dossier du site, suivi du nom choisi pour la boussole (par exemple `compass/`) ; **différent** de celui du yoga |

Ne mettez jamais ces valeurs dans un fichier du dépôt, ni dans une conversation.

Attention : si `FTP_SERVER_DIR` pointe vers le dossier du yoga, les fichiers de la
boussole (`index.html`, `style.css`…) s'y ajouteront.

### Facultatif mais recommandé : `SFTP_KNOWN_HOSTS` (secret)

Sans lui, le déploiement accepte la clé que présente le serveur sans la vérifier
(un avertissement l'indique). Même valeur que dans le dépôt `yoga` si vous l'y avez
mise, sinon, depuis un ordinateur qui a OpenSSH :

```bash
ssh-keyscan -p 22 ADRESSE_DU_SERVEUR_SFTP
```

### Onglet « Variables » (facultatif)

| Nom | Valeur par défaut | Quand la changer |
|---|---|---|
| `FTP_PORT` | `22` | Si Gandi indique un autre port SFTP |

## 2. Préparer le serveur

Rien à faire : l'application n'utilise ni PHP, ni base de données, ni fichier de
configuration. Le site doit être servi en **https** : sans cela, les navigateurs
refusent l'accès aux capteurs et la boussole ne fonctionne pas.

## 3. Ce que le déploiement envoie

- **Envoyé :** le contenu de `compass/`, seulement les fichiers nouveaux ou modifiés.
- **Jamais envoyé :** `README.md`.
- **Rien n'est supprimé sur le serveur.** Un fichier retiré du dépôt reste en ligne :
  supprimez-le à la main (FileZilla) si besoin.

## 4. Vérifier un déploiement

Onglet **Actions** du dépôt : chaque déploiement y apparaît, en vert s'il a réussi,
en rouge sinon. Quelques pistes (le texte exact des messages peut varier) :

| Message | Cause probable |
|---|---|
| `Connection refused` / `connexion refusée` | Mauvaise adresse ou mauvais port |
| `Login failed` / `Permission denied` | Identifiant ou mot de passe incorrect |
| `Host key verification failed` | `SFTP_KNOWN_HOSTS` ne correspond pas au serveur |
| `Access failed` ou `No such file` | `FTP_SERVER_DIR` ne correspond pas au bon dossier |

## Sans déploiement automatique

Télécharger le dépôt (**Code → Download ZIP**), puis envoyer le contenu du dossier
`compass/` dans le dossier choisi sur le serveur avec FileZilla (SFTP).
