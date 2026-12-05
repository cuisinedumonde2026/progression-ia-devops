# Progression IA & DevOps

Application de suivi pour apprendre l'IA et le DevOps en partant de zéro, en parallèle, avec un objectif emploi et certifications.

- **Parcours** : 6 étapes par voie (≈ 6 mois à 10–20 h/semaine), notions à cocher avec ressources gratuites, un projet portfolio par étape.
- **Suivi** : temps passé par voie et par semaine, série de jours, projets (lien GitHub), certifications avec examens blancs, candidatures.
- **Compte** : données synchronisées entre PC et téléphone.

| Dossier | Rôle |
| --- | --- |
| `api/` | API Symfony 8 + PostgreSQL 16 (JWT + refresh token) |
| `web/` | Site React + Vite + Tailwind + TanStack Query |
| `deploy/` | Docker Compose de production, script de déploiement avec retour arrière |
| `.github/workflows/` | CI (tests API, lint/build web), images Docker et déploiement |

## Développement (sans Docker)

```bash
# API (PHP 8.4, PostgreSQL 16 locaux) : secrets dans api/.env.local
cd api && composer install
php bin/console lexik:jwt:generate-keypair --skip-if-exists
php bin/console doctrine:migrations:migrate -n
php -S 0.0.0.0:8000 -t public

# Site (Node 20)
cd web && npm install && npm run dev -- --host 0.0.0.0   # http://localhost:5173
```

Tests API : `cd api && php bin/phpunit`.

## Production

Voir [`deploy/README.md`](deploy/README.md).
