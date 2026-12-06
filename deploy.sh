set -euo pipefail

REF="${1:-origin/main}"
APP_DIR="$HOME/DnD_Backend"
BACKEND_DIR="$/"
PORT="${PORT:-3000}"

export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"

cd "$APP_DIR"
PREV=$(git rev-parse HEAD)
echo "==> Versión actual: $PREV"

git fetch --all --prune
git reset --hard "$REF"
echo "==> Desplegando: $(git rev-parse --short HEAD)"

cd "$BACKEND_DIR"
npm ci
npx sequelize-cli db:migrate --env production

pm2 describe dnd-api >/dev/null 2>&1 \
  && pm2 restart dnd-api --update-env \
  || pm2 start server.js --name dnd-api --max-memory-restart 600M
pm2 save

for i in {1..15}; do
  if curl -fsS "http://127.0.0.1:${PORT}/health" >/dev/null; then
    echo "==> API saludable"
    exit 0
  fi
  sleep 2
done

echo "!! La API no respondió tras el despliegue (versión anterior: $PREV)"
pm2 logs dnd-api --lines 30 --nostream || true
exit 1