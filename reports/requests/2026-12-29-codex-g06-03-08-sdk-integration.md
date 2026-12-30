# Owner request: canonical GAME-ANYTHING / MASAL integration boundary

Date: 2026-12-29  
Game: GM-G06-03-08 Görev Planlayıcısı / Hivebound  
Status: awaiting platform owner decision; this is a local request record, not a message sent externally.

## Finding

The current game is a Nuxt 4 / TresJS application at `games/grade-06/G06-03-08/hivebound`. It currently builds static output under `.output/public`. The game folder does not contain the contract-required `ga.json` or `masal.json`; source search did not find `MasalBridge` or `window.__GA__`. Its current route/build shape is not the canonical `game/index.html` entry expected by `GAME_CONTRACT.md`.

## Locally resolved contract details

Read-only inspection of the in-repo contract and current reference game resolves these questions without a platform change:

- `GAME_CONTRACT.md` v1 defines `ga.json`, `masal.json`, the canonical `games/<ID>/game/index.html` entry, and the `MasalBridge` / `window.__GA__` v1 event and command shapes.
- `packages/game-sdk/src/manifest.ts` exports `validateManifest()` and requires non-empty `levels`, a phase, and error-to-level mapping. `packages/game-sdk/src/protocol.ts` and `src/host.ts` define the typed protocol and host validation.
- `packages/game-sdk/game/masal-bridge.js` is the canonical game-side bridge. `games/grade-06/G06-01-07/game/masal-bridge.js` and its `ga.json`, `masal.json`, and `game/index.html` are the in-repo working reference.
- The upstream vendor folder is not currently present (`vendor/game-anything` does not exist); the pinned upstream source/reuse evidence is in `reports/upstream-reuse.md` and `reports/evidence/M01-T02-upstream.md`.

## Local packaging finding (2026-12-30)

Repository review shows no new service is needed for the basic integration. G06-03-03 and G06-03-04 use game-local `masal.json`, `ga.json`, and `game/index.html`; the canonical SDK bridge transports v1 messages; `scripts/sync-games.mjs` copies eligible packages into the Academy PWA and generates `catalog.json`. `GamePlayer` stores `save` and `attempt` locally and opens the game-specific evaluation URL on exit. Their manifests say `in_development`; this is repo packaging evidence, not proof of live deployment.

Hivebound already builds a locally generated Nuxt static app with subpath-aware PWA behavior, so the next engineering step is game-local: expose the canonical entry at `games/G06-03-08/game/index.html`, include valid `masal.json` and `ga.json`, and implement the existing `MasalBridge` v1 events without editing shared Academy/SDK files. Then run local sync/build and verify the generated G06-03-08 catalog entry and game-specific partial evaluation with temporary local data. No live deployment is authorized or planned.

Owner input is still required for a truthful written-response status in the shared assessment view: v1 `AttemptPayload.correct` is binary and `toAttempt()` converts each such event into a binary learning-engine attempt. Do not send child prose to analytics or mark learner self-review as correct/incorrect mastery. Request a versioned assessment event or a local non-binary rubric-state mechanism for the 60 writing responses. Curriculum owners must also reconcile official outcome IDs/codes before those IDs are placed in the manifest. This is a local request record; no external message was sent.

## Work boundary

Until the game-local adapter and package are implemented and validated, describe Academy integration as absent. Do not edit shared SDK/contract files, mis-score written answers, claim release, or run live deployment. Physical SM-X810 acceptance remains a separate open gate.

## Academy evaluation integration request for the 180 Turkish task steps (2026-12-30)

The game-local `learning-tasks.json` now has one record per existing request ID: 60 candidate `T.O.6.26` read-and-match tasks, 60 candidate `T.D.6.24` listen-and-match tasks, and 60 `T.Y.6.16` short-written-response tasks. `T.K.6.19` is intentionally excluded by the user's latest scope. Each MC result needs one SDK `attempt` with stable `levelId=G06-03-08-Lnnn`, `taskId=<request.id>`, `stepId=solution`, `correct`, a response ID (`A/B/C`), and a specific `E_*` on error. Written tasks need a platform-supported non-binary rubric/pending-review event; do not convert learner self-review into an objectively correct/incorrect teacher score and do not transmit response text. `request_completed` or game resource goals must never generate the academic attempt.

The shared assessment page's row limit was already removed for G06-03-08 only. The missing work is the contract-approved game adapter/manifest/catalog and assessment-page rendering for these three outcomes and writing-review status. Keep all records under G06-03-08; never reuse Supermarket's `G06-01-09` manifest, outcome IDs, or attempts. If the current v1 binary `AttemptPayload.correct` cannot honestly represent a written response awaiting rubric review, request a versioned platform extension instead of falsely setting it true/false as mastery.

This request records required work but is not an external message. The common Academy result flow is not yet receiving Hivebound rows.

## Evidence

- `GAME_CONTRACT.md` §§3, 5–8
- `docs/GAME_ANYTHING.md`
- `docs/TABLET_FIRST.md`
- `reports/evidence/G06-03-08.md`, section “C11 contract, PWA/save, and touch-control source audit”

## MEB in-game assessment integration request (2026-12-30)

This request also records the required MEB assessment route for Hivebound. The user wants 20 MEB questions to appear only in the currently signed-in child's own game session. The shared implementation already used by other games is the central, session-gated assessment pause: `apps/academy/public/giris/meb-oyun.js` selects a game theme, `meb-eslesme.json` maps that game's question IDs and repair destinations, and `packages/game-sdk/game/masal-bridge.js` opens the pause between `level_completed` and `level_started`. Question material is served by the central student page; it is not copied into each game's assets. Hivebound currently has no game ID entry in either central theme configuration or the mapping, and it does not yet implement the canonical bridge/entry contract described above.

### Requested platform-owner work

1. Platform owner: define or approve a versioned, non-binary written-response assessment status that does not send child prose to analytics. Until then, keep the 60 writing outcomes local and explicitly pending review.
2. Add a central Hivebound theme configuration and a `G06-03-08` mapping in the shared MEB files. Keep question data in the existing central signed-in student flow; do not make it publicly browseable or place item text/images in this game repository.
3. After the C09 curriculum owner resolves the current official outcome mapping, review the exact candidate questions item by item against the 2026–2027 outcome and the game's repair destinations. The requested count is 20 distinct, verified items; do not fill the count with merely related Turkish questions or duplicate items.
4. Record each chosen item's official source/version, exact item ID, outcome alignment, answer-key verification, repair destination, and reuse-rights basis. The existing central theme/mapping files demonstrate implementation precedent, but do not themselves establish permission for this game's use.
5. Keep the item set blocked until rights for use/display in this signed-in child-specific digital flow are documented. The official ÖDSGM use-rights notice describes question use as contract-based, limited, and time-bounded; an authenticated or private student page does not by itself establish that permission. Public availability of a source PDF and permission to republish/display its question are separate facts.

### Current evidence and limits

- `apps/academy/public/giris/meb-eslesme.json` currently has mappings for other Turkish games (`G06-03-03`, `G06-03-04`) but no `G06-03-08` entry. The adjacent games' central integration is the mechanism to reuse.
- `docs/MEB_ESLEME.md` says the question set it inventories is from 2022–2023 and reports selected item IDs, not per-game proof of reuse rights. It cannot be treated as the requested 2026–2027 outcome approval.
- `reports/requests/2026-12-29-codex-g06-03-08-curriculum-correction.md` records an unresolved shared-ledger mismatch (`G6-TR-71` is labeled `T.O.6.24` while its description says problem solving; official `T.O.6.26` is problem solving). Choosing 20 questions/repair targets before this is resolved risks a false official alignment.
- The official 2026–2027 Turkish Grade 6 “Lider Ruhlar” page lists `T.O.6.26` as problem solving from a text. The official ÖDSGM use-rights notice states that question use rights are granted to public/private institutions under contract for a limited period. Sources: [TYMM 6. Tema: Lider Ruhlar](https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/282) and [ÖDSGM question-use rights notice](https://odsgm.meb.gov.tr/www/merkezi-sistem-sinavlari-ile-protokollu-sinavlarin-desifre-olmus-sorularinin-kullanim-hakki-duyurusu/icerik/150).

### User-local MEB source-folder review (2026-12-30)

Read-only inventory of `C:\Users\sekip\Desktop\MASAL-ACADEMY\yerel\MEB-kaynak` found relevant local material:

- `sorular/index.json` identifies the 6th-grade Turkish question bank as **ÖDSGM 6. Sınıf Beceri Temelli Sorular (2022–2023)**. It includes per-item source IDs, answer letters, page numbers and extracted item metadata/text; the associated Turkish unit PDFs are local in `odsgm-6-beceri-2223`.
- The local index contains **163 Turkish item metadata rows**. This is a source inventory count, not a count of eligible or licensed questions.
- An initial keyword scan found 14 possible problem/decision/solution-related Turkish item IDs: `TUR-3-06`, `TUR-4-01`, `TUR-4-09`, `TUR-4-17`, `TUR-4-19`, `TUR-5-03`, `TUR-5-04`, `TUR-5-15`, `TUR-6-06`, `TUR-7-16`, `TUR-8-04`, `TUR-8-09`, `TUR-8-11`, `TUR-8-20`. This is a search shortlist only; keyword matches are not yet an item-level learning-outcome decision, and some may belong to other Turkish games or measure a different skill.
- Cross-check against the shared current map shows `TUR-4-17` already mapped to `G06-03-03`, and `TUR-5-03` plus `TUR-6-06` already mapped to `G06-03-04`. Avoid double-assigning those items to Hivebound unless the shared assessment owner deliberately approves reuse.
- `cikmis/katalog.json` includes three 2026 Grade 6 common Turkish written-assessment PDFs (`ortak-2026-turkce`, `-ogle`, `-mazeret`), each with eight item slots and `key:false`; the PDFs exist locally in `cikmis/`, but their item content, answer validity, current-outcome mapping and permission have not yet been reviewed. `bursluluk-2026` is also cataloged with a key, but the local per-question extracted images reviewed so far do not include Turkish items for that source.
- `sorular/EK` has extracted Turkish items from several `kavrama-turk-*` sources, but the local folder structure alone does not establish which exact edition/version or reuse right applies to each image. These need the source catalog and per-item review before selection.

The local folder therefore contains a usable research starting point, including newer 2026 materials, but it does not by itself establish 20 approved T.O.6.26 questions or digital display rights. Continue the item review from the local source inventory; do not copy its question text or images into the game or publish it as MEB integration before the central route and rights gates are closed.

### Ownership boundary

This is a prepared local owner request, not a platform-owner decision or a sent message. Do not edit shared MEB integration files from the Hivebound game task. The Hivebound story-request expansion is separate and does not satisfy, duplicate, or replace the 20-question MEB assessment set.

## Partial-run outcome assessment request (2026-12-30)

The user explicitly requires learning outcomes, assessment evidence, and the student's report when a run is left unfinished to be connected to Hivebound. Local research and code inspection found:

- Candidate only: official Grade 6 Turkish `T.O.6.26` for the existing `sweet-start` route-planning mission. Guided/multiple-choice evidence is not owner-approved and is not independent mastery evidence. No official outcome is assigned to the other 179 story requests.
- The Academy evaluation page derives outcomes from catalog/manifest outcome IDs and saved SDK attempts. `GamePlayer` asks the game to `pause` and send `save` on exit and stores `attempt` events. Hivebound currently has no catalog entry, manifest, canonical entry, or bridge, so it cannot produce a truthful Hivebound attempt/outcome report. Unknown game IDs currently fall back to the first catalog game and may show unrelated data.
- Required exit behavior: retain the active request, observed task progress and resume snapshot; show the run as incomplete; distinguish observed/guided evidence from independent evidence; label outcomes with insufficient evidence `not measured`; never convert movement, gathering, or guided/corrected choices into mastery. Resume must continue from saved progress without claiming the game is complete.
- Required assessed flow: connect each verified outcome to a game task ID, independent answer/rubric, error codes, repair, retry, and a fresh transfer item. Keep multiple-choice child responses where requested, but do not claim that answer options alone satisfy speaking/writing outcomes.

The research-backed candidate map and exact limits are in `games/grade-06/G06-03-08/LEARNING_ASSESSMENT_MAP.md`. Shared Academy/SDK/curriculum/MEB files remain untouched pending owner integration. MEB questions remain 0/20 verified until source, answer, outcome, repair, and rights are documented per item.
