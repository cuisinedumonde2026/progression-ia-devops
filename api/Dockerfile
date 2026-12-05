# Image de production uniquement : en développement, PHP est installé sur la machine.
FROM dunglas/frankenphp:1-php8.4-alpine

RUN install-php-extensions pdo_pgsql intl opcache \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/php.ini $PHP_INI_DIR/conf.d/zz-app.ini
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# HTTP seul : l'API n'est joignable que par le conteneur web (nginx), sur le réseau Docker.
ENV APP_ENV=prod APP_DEBUG=0 SERVER_NAME=:80
WORKDIR /app

COPY composer.json composer.lock symfony.lock ./
RUN --mount=type=cache,target=/root/.composer/cache \
    composer install --no-dev --no-scripts --no-autoloader --prefer-dist --no-progress --no-interaction

COPY . .
RUN composer dump-autoload --no-dev --classmap-authoritative \
    && composer dump-env prod \
    && php bin/console cache:warmup \
    && rm /usr/bin/composer

# Version renvoyée par /api/health (vérification de déploiement).
ARG DEPLOY_SHA=dev
RUN printf '%s' "$DEPLOY_SHA" > /app/.deploy-sha
