#!/bin/bash
# Lance la boutique VELOURS : double-clique sur ce fichier dans le Finder.
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

# charge Node.js installé avec nvm, s'il existe
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js n'est pas installé. Télécharge-le sur https://nodejs.org puis relance ce fichier."
  read -r -p "Appuie sur Entrée pour fermer…"; exit 1
fi
echo "Node $(node -v) · npm $(npm -v)"

# ouvre le projet dans VS Code
open -a "Visual Studio Code" "$DIR" 2>/dev/null || echo "(VS Code introuvable, ouvre le dossier à la main)"

echo "=== Installation du back-end ==="
cd "$DIR/backend" && npm install || { read -r -p "Erreur npm. Entrée pour fermer…"; exit 1; }
echo "=== Installation du front-end ==="
cd "$DIR/frontend" && npm install || { read -r -p "Erreur npm. Entrée pour fermer…"; exit 1; }

echo "=== Démarrage de l'API (http://localhost:5050) ==="
cd "$DIR/backend"
npm run dev > "$DIR/backend/api.log" 2>&1 &
API_PID=$!
trap 'kill $API_PID 2>/dev/null' EXIT

# attend que l'API réponde (le premier lancement télécharge MongoDB, ça peut prendre 1 à 2 minutes)
for i in $(seq 1 180); do
  curl -s http://localhost:5050/api/health >/dev/null && break
  sleep 1
done
curl -s http://localhost:5050/api/health >/dev/null && echo "API prête." || { echo "L'API ne répond pas, voir backend/api.log :"; tail -20 "$DIR/backend/api.log"; }

echo "=== Démarrage du site (http://localhost:5173) ==="
cd "$DIR/frontend"
( sleep 4; open http://localhost:5173 ) &
npm run dev
