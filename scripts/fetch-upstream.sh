#!/usr/bin/env bash
# Game-Anything upstream'i sabitlenmiş commit'e getirir. Yerel geliştirme içindir; CI yok.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
COMMIT="$(node -e "console.log(JSON.parse(require('node:fs').readFileSync(process.argv[1], 'utf8')).commit)" "$ROOT/vendor/game-anything.lock.json")"
DIR="$ROOT/vendor/game-anything"
if [ ! -d "$DIR/.git" ]; then git clone https://github.com/HKUDS/Game-Anything "$DIR"; fi
git -C "$DIR" fetch --depth 200 origin
git -C "$DIR" checkout --detach "$COMMIT"
(cd "$DIR" && npm ci --no-audit --no-fund)
echo "Game-Anything @ $COMMIT hazır"
