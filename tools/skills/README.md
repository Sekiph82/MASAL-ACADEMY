# MASAL Academy Claude Code skill'leri (kanonik kopya)

Kanonik kaynak bu klasördür; Claude Code bunları `.claude/skills/` altından yükler (`.claude/` commit edilmez — yerel ayarlar içerir).

Eşitleme (repo kökünden):

```powershell
node tools/skills/sync.mjs
```

Düzenleme önce burada yapılır, sonra eşitlenir. Sır, kişisel veri veya yerel mutlak yol konmaz.

| Skill | Amaç |
|---|---|
| masal-art-bible | ortak görsel dil, codex-imagegen üretim hattı |
| masal-3d-kit | Three.js 3D görünüm katmanı (upstream starter + r187) |
| masal-fun-design | GDD + FUN_CHECKLIST (seviye planı sabit) |
| masal-game-builder | oyunu GAME_CONTRACT v1'e göre kurma |
| masal-playtest | otomatik oyun testi ve kanıt |
| masal-fun-review | bağımsız G6/G7 incelemesi (CLAUDE_PEER_REVIEW) |
| masal-game-pipeline | baştan sona orkestrasyon |

Kaynak: ScrubBots oturumu taslakları v0.1, MASAL oturumunda gözden geçirildi v0.2 (2026-12-19, sahip onayı).
