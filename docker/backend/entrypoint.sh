#!/bin/sh
set -e

cd /var/www/html

# Ensure Laravel has a .env (compose injects real values via environment)
if [ ! -f .env ]; then
  echo "==> Creating .env from environment..."
  cat > .env <<EOF
APP_NAME="${APP_NAME:-LoCoNet Admin}"
APP_ENV="${APP_ENV:-local}"
APP_KEY="${APP_KEY:-}"
APP_DEBUG="${APP_DEBUG:-true}"
APP_URL="${APP_URL:-http://localhost:8000}"
FRONTEND_URL="${FRONTEND_URL:-http://localhost:8080}"
SANCTUM_STATEFUL_DOMAINS="${SANCTUM_STATEFUL_DOMAINS:-localhost:8080,127.0.0.1:8080}"
DB_CONNECTION=mongodb
DB_HOST="${DB_HOST:-mongo}"
DB_PORT="${DB_PORT:-27017}"
DB_DATABASE="${DB_DATABASE:-loconet_admin}"
MONGODB_URI="${MONGODB_URI:-mongodb://mongo:27017}"
MONGODB_DATABASE="${MONGODB_DATABASE:-loconet_admin}"
SESSION_DRIVER=file
CACHE_STORE=file
QUEUE_CONNECTION=sync
FILESYSTEM_DISK=public
LOG_CHANNEL=stderr
EOF
fi

echo "==> Waiting for MongoDB at ${MONGODB_URI:-mongodb://mongo:27017} ..."
i=0
until php -r '
  $uri = getenv("MONGODB_URI") ?: "mongodb://mongo:27017";
  try {
    $manager = new MongoDB\Driver\Manager($uri);
    $manager->executeCommand("admin", new MongoDB\Driver\Command(["ping" => 1]));
    exit(0);
  } catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage() . PHP_EOL);
    exit(1);
  }
' 2>/dev/null; do
  i=$((i + 1))
  if [ "$i" -ge 60 ]; then
    echo "MongoDB did not become ready in time."
    exit 1
  fi
  sleep 2
done
echo "==> MongoDB is ready."

if [ -z "$APP_KEY" ]; then
  echo "==> Generating APP_KEY..."
  php artisan key:generate --force
fi

mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views \
  storage/logs storage/app/public/avatars bootstrap/cache
chmod -R 775 storage bootstrap/cache || true

php artisan config:clear || true
php artisan route:clear || true
php artisan view:clear || true

# Public disk for avatars (idempotent)
php artisan storage:link 2>/dev/null || true

if [ "${RUN_SEED:-true}" = "true" ]; then
  echo "==> Seeding database..."
  php artisan db:seed --force || true
fi

echo "==> Starting Laravel on 0.0.0.0:8000"
exec "$@"
