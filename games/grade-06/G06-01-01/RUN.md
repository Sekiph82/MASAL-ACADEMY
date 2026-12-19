# Faktör Fabrikası (G06-01-01) — çalıştırma

İskele: `node scripts/new-game.mjs G06-01-01 --owner claude` (templates/masal-plain, Game-Anything ga init plain).
İçerik: `content/v9/math/factor-factory/` (SPEC, validate.py, build.py → tasks.json). Oyuna aktarım: `node games/grade-06/G06-01-01/tools/sync-content.mjs` (content-v9.js, masal.json seviyeleri/errorToLevel, design/levels.json üretir; elle kopya yok).
Görseller: `art/ART_BRIEF.md`, codex-imagegen manifesti `art/drafts/imagegen-20261219.json`, kesme `python art/cut/cut.py`, kaynak `art/source/PROVENANCE.md`.

Yerel: `python -m http.server 8771 --directory games/grade-06/G06-01-01/game` → http://localhost:8771/index.html (`?view=2d` teknik yedek, `?seed=N`, `?mute`).
Testler: `npx vitest run tests/unit/games/G06-01-01.test.ts`, `node scripts/verify-games.mjs G06-01-01`, `npm run build && npx playwright test tests/e2e/games/G06-01-01.spec.ts`.

Durum: testing. Öğretmen/öğrenci doğrulaması ve gerçek SM-X810 cihaz kabulü yok.
