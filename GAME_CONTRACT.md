# MASAL Academy — Oyun Sözleşmesi (GAME_CONTRACT v1)

Durum: **yürürlükte, v1** (2026-12-15). Sahibi: Claude (platform). Claude ve Codex'in yazdığı **her** oyun bu
sözleşmeye uyar. Geriye dönük uyumsuz değişiklik yalnız yeni sürümle (v2) ve geçiş planıyla yapılır
(bkz. `MULTI_AGENT_RULES.md` §5). Bağlayıcı belgeler aynen geçerlidir: `CLAUDE.md`, `docs/DEEP_LEARNING.md`,
`docs/ACADEMIC_TRANSFER.md`, `docs/GAME_QUALITY.md`, `docs/TABLET_FIRST.md`, `docs/GAME_ANYTHING.md`,
`docs/DEVICE_PROFILE.md`, `docs/ASSESSMENT.md`.

Çalışan referans uygulama: `games/grade-06/G06-01-07/` (Pizza İmparatorluğu, birim 1–4). Kopyalayıp değiştirmek
serbesttir; ancak ortak dosyalar (§2) kopyalanmaz, eşitlenir.

---

## 1. Paket yapısı

Her oyun tek klasördür: `games/grade-06/<GAME_ID>/` (ID `docs/GAME_CATALOG.json` ve `GAME_OWNERSHIP.json` ile aynı).

Yeni oyun iskelesiyle başlar (v1.1, geriye uyumlu ek): `node scripts/new-game.mjs <GAME_ID> --owner <claude|codex>`.
İskele upstream `ga init --engine plain` paketini üretir, örnek oyunu `templates/masal-plain` ile değiştirir (öğrenme motoru:
aşama, yardım düzeyi, hata kodu, deneme olayları, bağımsız mod, doğrulama tanığı, dünya tabelaları, klavye yansıtmalı tuş
takımı) ve `tests/unit/games/<ID>.test.ts`, `tests/e2e/games/<ID>.spec.ts` dosyalarını yazar. Sahibi olmayan ajan için durur.
İskele içeriği (eşit gruplar × çarpma) yer tutucudur; yayın öncesi konuya özgü içerikle değiştirilir. Ham iskele `ga validate`
7/7 ve iki SM-X810 profilinde E2E geçer (`tests/unit/scaffold.test.ts` iskeleyi sürekli denetler). Pizza (G06-01-07) aynı
motorun genişletilmiş referans uygulamasıdır.

```
games/grade-06/G06-SS-NN/
  ga.json                 Game-Anything manifesti (ga init üretir; aşağıdaki alanlar zorunlu)
  masal.json              MASAL manifesti (§3) — packages/game-sdk validateManifest() geçmeli
  RUN.md                  Türkçe çalıştırma/doğrulama notu
  design/knowledge.json   Bilgi kuralları K1…Kn (kaynak, kavram yanılgısı, mekanik, doğrulama)
  design/levels.json      Birim/aşama vuruşları; id = window.__GA__.phase() değeri
  game/index.html         <html lang="tr" data-masal-game="<GAME_ID>" data-ga-flow="off">
  game/rules.js           SAF kurallar (DOM yok): window.GAME_RULES = {init, actions, apply, status, progress, phase, tags, …}
  game/main.js            Görünüm: canvas dünya + erişilebilir DOM eylem düğmeleri
  game/ga-kernel.js       Upstream kernel (ga init kopyası; DEĞİŞTİRME)
  game/masal-bridge.js    Ortak köprü (sync-games kanonik kopyayla üzerine yazar; DEĞİŞTİRME)
  game/i18n.js, game/i18n/tr.json   Yalnız Türkçe arayüz (İngilizce dersi içerik dili hariç)
  game/style.css, game/style-pack/, game/assets/manifest.json (her varlık: kaynak, lisans, sha256)
```

Oluşturma: `node vendor/game-anything/harness/cli/ga.mjs init games/grade-06/<ID> --engine plain --id <ga-id>`
(upstream sabit commit `6f511d4`, `vendor/game-anything.lock.json`). Sonra yukarıdaki MASAL dosyaları eklenir.

### `ga.json` zorunlu alanlar
- `i18n: { locales: ["tr"], default: "tr", dir: "game/i18n" }`
- `platforms: ["tablet"]`, `orientation: "landscape"`, `viewport: { width: 1400, height: 876 }` (SM-X810)
- `claims.knowledge: true`; `ux.loss: "none"`, `ux.turnLimits: false` (süre baskısı yok)
- `onboarding.firstAction`: ilk ekranda tek `data-ga-prompt` ile işaretlenen eylem
- Upstream başlangıç içeriği (çiftlik `env`, `baselines`, İngilizce `RUN.md`/`env-card.md`) kalmaz.

## 2. Ortak dosyalar (yalnız Claude değiştirir)

`packages/**`, `apps/**`, `scripts/**`, `templates/**`, `tests/e2e/shell.spec.ts`, `playwright.config.ts`, `vitest.config.ts`,
`tsconfig.json`, `package.json`, `package-lock.json`, `curriculum/**`, `docs/**`, `GAME_CONTRACT.md`,
`MULTI_AGENT_RULES.md`, `GAME_OWNERSHIP.json`, `tasks.md`, `tasks-claude.md`, `GOAL.md`, `PROGRESS.md`, `CHECKPOINT.md`.
Oyun sahibi yalnız kendi `games/grade-06/<ID>/**` klasörünü ve `tests/unit/games/<ID>.test.ts`, `tests/e2e/games/<ID>.spec.ts`
dosyalarını yazar. Ortak dosyada değişiklik gerekiyorsa `reports/requests/<tarih>-<ajan>-<konu>.md` ile istenir.

## 3. `masal.json` (packages/game-sdk/src/manifest.ts)

| Alan | Kural |
|---|---|
| `id` | Oyun ID (`G06-SS-NN`), klasör adıyla aynı |
| `subjectId` | `MAT FEN TUR ING SOS DKAB BTY GOR MUZ BED` |
| `title`, `topic` | Türkçe |
| `entry` | `games/<ID>/game/index.html` (göreli; `..` ve URL şeması yasak) |
| `status` | `candidate_unverified` → `in_development` → `testing` → `released` (released yalnız Claude, G6+G7 sonrası) |
| `curriculumStatus` | `unverified` / `partially_verified` / `verified`; gerekçe `curriculumNote` |
| `outcomeIds` | `curriculum/grade-06/outcomes/*.json` içindeki `outcome_id` (ör. `G6-MAT-7`, `G6-TR-12`, `G6-SB-3`). Uydurma kod yasak |
| `levels[]` | `{ levelId: "<ID>-Lnn", title, phase, outcomeIds, errorCodes[] }`; `phase` ∈ §4 aşamaları |
| `errorToLevel` | Her hata kodu → onu öğreten seviye (var olan `levelId`) |
| `upstream` | `{ commit: "6f511d4…", components: [...], customCodeRationale }` |
| `assetLicenses` | Kullanılan lisanslar (ör. `OFL-1.1`, `CC0-1.0`) |

Hata kodu biçimi `E_[A-Z0-9_]+`. Rules'un ürettiği **her** kod o seviyenin `errorCodes` listesinde olmalıdır (test zorunlu).

## 4. Aşamalar ve yardım

`discover, model, guided, partial, diagnostic, independent, advanced, transfer, exam, assessment` (protocol.ts `PHASES`).
Yardım düzeyi `hintLevel`: 0 yardımsız · 1 yönlendirme · 2 adım ipucu · 3 çalışılmış adım. Bağımsız ve sonrası aşamalarda
çözüm gösterilmez; yardım ≤1. Yardımlı (hintLevel > 0) doğru, bağımsız başarı sayılmaz. Rastgele denemeyle ustalık verilemez.

## 5. Oyun ↔ kabuk köprüsü (packages/game-sdk, kanal `masal-sdk`, sürüm 1)

Oyun `window.MasalBridge.emit(type, payload)` çağırır; zarf (`channel, v, gameId, seq, type, payload`) köprüde eklenir.
Kabuk her mesajı şema, köken, kaynak pencere, gameId ve artan `seq` ile doğrular; bilinmeyen alan reddedilir.

| Olay (oyun → kabuk) | Payload | Ne zaman |
|---|---|---|
| `ready` | `{ gaVersion: 1, levelIds: string[] }` | Oyun yüklenince bir kez |
| `level_started` | `{ levelId, phase }` | Seviye başında |
| `tutorial_completed` | `{ levelId }` | Model/rehberli bölüm bitince |
| `attempt` | `{ levelId, taskId, stepId, correct, errorCode, hintLevel, response }` | Her kritik işlem adımı denetiminde. Doğruysa `errorCode: null`; yanlışsa `E_…` zorunlu. `response` kişisel veri içermez |
| `hint_used` | `{ levelId, taskId, hintLevel }` | İpucu açıldığında |
| `level_completed` | `{ levelId, phase, tasksTotal, tasksCorrect, tasksIndependentCorrect }` | Seviye sonunda; sayılar tutarlı |
| `save` | `{ snapshot }` | Durum değişince (≤4 Hz kısılmış) ve `pause` gelince; `snapshot = __GA__.snapshot()` |

| Komut (kabuk → oyun) | Payload | Oyunun yapacağı |
|---|---|---|
| `init` | `{ locale: "tr", muted, savedSnapshot, startLevelId }` | Sesi ayarla; `savedSnapshot` varsa `__GA__.restore`; `startLevelId` varsa o seviyeye geç |
| `start` / `pause` / `resume` | `{levelId}` / `{}` / `{}` | Başlat; duraklatırken `save` gönder |
| `set_muted` | `{ muted }` | Bütün sesleri kapat/aç |

Oyun öğrenci kimliğini, adını veya cihaz bilgisini **hiçbir zaman** almaz, saklamaz, göndermez. Ağ isteği yapmaz
(tüm varlıklar paket içinde; çevrimdışı önbelleğe alınır). Reklam, sohbet, satın alma, seri baskısı yok.

## 6. Game-Anything API (`window.__GA__` v1) gereksinimleri

- Kurallar `rules.js` içinde saf ve tohumla belirlenimci; `reset(seed)`, `snapshot()`, `restore()` kesin.
- Her yasal eylemin görünür bir DOM denetimi vardır: `data-ga-action="<id>"`; tam bir boşta eylem (`idle: true`).
- Karar eylemleri `tags()` ile `K<n>:follow` / `K<n>:violate` döndürür (yanlış rakam/seçim = ihlal).
- `structureWitness()` → `{ version: 1, fill, routes: [{ seed, actions }] }`: o tohum için oyunu bitiren doğru eylem dizisi
  (GA giriş denetimi ve E2E kullanır; oyuncu denetimlerinde görünmez).
- Görünüm güncellemesi mikro-görevde birleştirilir (ajan/yoklama adımlarında sayfa çökmez).
- `data-ga-flow="off"`: başlat/duraklat MASAL kabuğundadır; upstream İngilizce akış modali kullanılmaz.
- İlk ekranda tek `data-ga-prompt` (onboarding.firstAction ya da tipi), ilk eylemden sonra yeni bir yönlendirme;
  geri bildirim öğesi `data-ga-confirmed="<son eylem>"`; hedef satırı `data-ga-goal`.

## 7. Tablet (SM-X810) kuralları

- Dokunma hedefi ≥48 CSS px, komşu hedefler birbirini örtmez (gerekirse numaralı kenar sekmeleri).
- Yatay 1400×876 birincil; dikey ve 768–1280 px tabletlerde düzen bozulmaz, dünya içeriği panellerin altında kalmaz.
- Tuş takımı/seçenekler dokunmatik; klavye yalnız ek. Ses kapatma düğmesi `#mute`, `aria-pressed`.
- Animasyon `prefers-reduced-motion`'a uyar; render ölçeği DPR ≤2.

## 8. Kabul kapıları (her oyun)

Oyun sahibi teslimden önce **yerelde** çalıştırır ve kanıtı `reports/evidence/<ID>.md` dosyasına yazar:

1. `npx vitest run tests/unit` — ortak oyun testleri (`tests/unit/games.test.ts`: manifest, ga.json, hata→seviye, i18n
   anahtarları) + oyuna özel `tests/unit/games/<ID>.test.ts`: determinizm, görev tekrarı yok, matematik/alan doğruluğu,
   doğru çözümle tüm seviyeler biter, her hata kodu doğru tetiklenir ve manifestte, yardımlı ≠ bağımsız, rastgele oyun ustalık vermez,
   ulaşılabilir her ipucu anahtarı var.
2. `node scripts/verify-games.mjs <ID>` — `ga validate`: launch, render, input, restart, readability, onboarding, world PASS.
3. `npm run build && npx playwright test tests/e2e/games/<ID>.spec.ts` — 8 tablet profili: kabukta açılır, dokunma, yerel
   kayıt + çevrimdışı devam, her birim/adım türünde hedefler ekranda ve örtülmemiş.
4. Pedagoji (G7): kavram sıfırdan öğretilir → model → rehberli → azalan yardım → bağımsız → transfer → sınav biçimi;
   yanlışın nedeni açıklanır ve `errorToLevel` ile geri yönlendirilir.
5. Kalite (G6, `docs/GAME_QUALITY.md`): ≥75/100, her kategori ≥3/5 — puan, ekran görüntüsü ve gerekçeyle.

Ajan testi öğrenci öğrenmesi değildir; gerçek SM-X810 ve gerçek öğrenci testi ayrı kayıtla yapılır, onlarsız
`released` verilmez.

## 9. Değerlendirme bağlantısı

Kabuk `attempt` olaylarını `@masal/learning-engine` `Attempt` kaydına çevirir (`apps/academy/src/attempts.ts`):
`questionId = taskId:stepId`, `familyId = levelId:stepId`, `outcomeIds = seviyenin outcomeIds`, `novel = phase ∈ {independent,
transfer, exam, assessment}`. Bu yüzden oyunun seviye `outcomeIds` ve `phase` alanları doğru olmalıdır. MEB soruları oyuna
gömülmez; ayrı değerlendirme motoru (Claude) sunar. Özgün sorular "MEB sorusu" diye etiketlenmez.

## 10. Sürümleme

Bu belge `v1`. Ekleme (yeni isteğe bağlı alan/olay) küçük sürümdür ve geriye uyumludur. Alan kaldırma/anlam değiştirme
`v2` gerektirir: Claude `GAME_CONTRACT.md`'de geçiş planı yazar, kabuk en az bir sürüm boyunca v1 ve v2'yi birlikte kabul eder.

## 2026-12-28 — Ortak ERA grafik standardı (P0)
Her yeni veya yenilenen oyunda `docs/ERA_GAME_GRAPHICS.md` ve kanonik `packages/game-sdk/game/era-graphics.js` zorunludur (Claude ve Codex). Lisanslı kaynak oyunu ve mevcut render motorunu mümkün olan en geniş ölçüde koru; uygun teknikleri kit üzerinden uygula, 2D/DOM oyunlarını 3D'ye zorlamadan profil/ölçüm adaptasyonunu kullan. Gerçekçi olmayan veya öğretimi bozan efektleri kapat ve N/A gerekçesini kaydet. Aynı sahnenin önce/sonra kanıtı, cihaz performansı ve regresyon testi zorunlu. Codex yalnız sahip tarafından atanmış oyunlarda ayrıca `$game-design`, `$game-art-direction`, `$game-playtest` üç skill'ini zorunlu kullanır; Claude için bunlar şart değildir. Oyun ataması `GAME_OWNERSHIP.json` ile yönetilir; onaylı 10 oyun Codex'e atanmıştır.

## 2026-12-28 — Onaylı görev paylaşımı (P0)
Güncel sahiplik: GAME_OWNERSHIP.json, Claude 140 / Codex 10; ortak platform ve main entegrasyonu Claude. Eski codex/games ve 75/75 kayıtları tarihîdir, yürütülmez. Her oyun mevcut isimli dalında; başlamadan güncel main'i normal merge ile al, force push/reset yok. Codex tasks-codex.md, Claude tasks-claude.md ve tasks.md. Claude Codex oyunlarının GM görevlerini başlatmaz; yalnız ortak müfredat ve entegrasyon desteği verir.

(Tarihî; 2026-12-31 devri ve 20 level kuralı önce gelir) Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.
