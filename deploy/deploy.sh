#!/bin/sh
# Lancé sur le serveur par la CI : ./deploy.sh <tag>. Revient à la version précédente si /api/health échoue.
set -eu
cd "$(dirname "$0")"
set -a; . ./.env; set +a

TAG=$1
PREVIOUS=$(cat .tag 2>/dev/null || echo latest)
COMPOSE="docker compose -f docker-compose.prod.yml"

up() {
    export TAG=$1
    $COMPOSE pull -q web api
    $COMPOSE up -d --remove-orphans
}

healthy() {
    # Un tag SHA doit être celui renvoyé par l'API ; `latest` n'a pas de SHA connu d'avance.
    expected="\"version\":\"$1\""
    [ "$1" = latest ] && expected='"status":"ok"'
    for _ in 1 2 3 4 5 6 7 8 9 10; do
        curl -fsS "http://127.0.0.1:${HTTP_PORT:-8081}/api/health" | grep -q "$expected" && return 0
        sleep 3
    done
    return 1
}

up "$TAG"

if $COMPOSE exec -T api php bin/console doctrine:migrations:migrate -n --allow-no-migration && healthy "$TAG"; then
    echo "$TAG" > .tag
    docker image prune -f > /dev/null
    echo "Déployé : $TAG"
else
    echo "Échec des migrations ou du contrôle de santé, retour à $PREVIOUS" >&2
    up "$PREVIOUS"
    exit 1
fi
