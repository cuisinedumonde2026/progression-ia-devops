# Déploiement en production

Docker est réservé à la production. Chaque merge sur `main` construit les images `progression-api` et `progression-web` (GitHub Container Registry, tag = SHA court), puis, si le déploiement est activé, les installe sur le serveur par SSH.

```
Internet ─▶ reverse proxy HTTPS du serveur ─▶ web (nginx, 127.0.0.1:8081) ─▶ api (FrankenPHP) ─▶ database (PostgreSQL 16)
```

## Préparer le serveur (une seule fois)

```bash
mkdir -p ~/progression/jwt && cd ~/progression
# Copier deploy/.env.example en .env puis remplir les valeurs :
openssl rand -hex 24   # POSTGRES_PASSWORD
openssl rand -hex 32   # APP_SECRET
openssl rand -hex 32   # JWT_PASSPHRASE
chmod 600 .env

# Clés JWT (protégées par JWT_PASSPHRASE)
. ./.env
export JWT_PASSPHRASE
(umask 077 && openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:4096 -aes256 -pass env:JWT_PASSPHRASE -out jwt/private.pem)
openssl pkey -in jwt/private.pem -passin env:JWT_PASSPHRASE -pubout -out jwt/public.pem
```

Si les paquets GHCR sont privés : `docker login ghcr.io` avec un jeton GitHub limité à `read:packages`.

Le site écoute sur `127.0.0.1:8081`. Ajouter un nom de domaine dans le reverse proxy déjà présent sur le serveur, par exemple avec Caddy :

```
progression.example.com {
    reverse_proxy 127.0.0.1:8081
}
```

## Activer le déploiement automatique

Dans GitHub, **Settings → Secrets and variables → Actions** :

| Type | Nom | Valeur |
| --- | --- | --- |
| Secret | `DEPLOY_HOST` | adresse du serveur |
| Secret | `DEPLOY_USER` | utilisateur SSH (membre du groupe `docker`) |
| Secret | `DEPLOY_SSH_KEY` | clé privée SSH dédiée au déploiement |
| Secret | `DEPLOY_KNOWN_HOSTS` | empreinte du serveur : sortie de `ssh-keyscan <hôte>`, vérifiée avec `ssh-keygen -lf` contre `/etc/ssh/ssh_host_*.pub` du serveur |
| Variable | `DEPLOY_PATH` | dossier sur le serveur (défaut `~/progression`) |
| Variable | `DEPLOY_ENABLED` | `true` |

`deploy.sh` télécharge les images, applique les migrations Doctrine, vérifie que `/api/health` renvoie le nouveau SHA et revient à la version précédente sinon (les migrations ne sont pas annulées).

## Déploiement manuel

```bash
cd ~/progression && ./deploy.sh <sha-court>   # ou "latest"
```
