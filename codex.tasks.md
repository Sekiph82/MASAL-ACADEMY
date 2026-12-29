# Codex task ledger — authoritative continuation list

> **Required every time work starts and after every context compaction:** read this file from the top, inspect `git status --short --branch`, and read the evidence linked by the first unchecked task. Put the first open task in the continuation summary. Keep using this exact ledger; do not make a second list or restart completed work just because the conversation compacted. Change a checkbox only with the evidence described here. If new user evidence changes a closed conclusion, record the new evidence and reopen only that item.

## Operating rules

- Work on existing named branches/worktrees only. Do not create a parallel branch/worktree, do not delegate parallel edits, and do not force-push/reset. Current active workspace: `C:\Users\sekip\.codex\worktrees\gorev-planlayicisi\MASAL-ACADEMY`, branch `gorev-planlayicisi`.
- Keep one active game at a time in the assigned order. For this continuation, only GM-G06-03-08 is active. Do not author new levels in this game; review and improve already implemented Hivebound gameplay.
- Apply `docs/GAME_QUALITY.md`, `docs/ACADEMIC_TRANSFER.md`, `GAME_CONTRACT.md`, `docs/TABLET_FIRST.md`, `docs/GAME_ANYTHING.md`, `docs/DEVICE_PROFILE.md`, and `docs/DEEP_LEARNING.md`; invoke and follow `tools/skills/masal-fun-design/SKILL.md`, `tools/skills/masal-fun-review/SKILL.md`, and `tools/skills/masal-playtest/SKILL.md` before the relevant design/review/playtest stages.
- G6 acceptance is ≥75/100 and every category ≥3/5. Automated checks cannot establish fun, independent human review, student learning, teacher acceptance, or physical SM-X810 acceptance. Report each evidence class separately.
- Keep the 20 real MEB assessment questions separate from game tasks. No question is counted or labeled MEB until exact source, current curriculum mapping, and reuse rights are verified. No access-control bypass or invented MEB attribution.
- Preserve approved academic scope and shared curriculum ownership. The documented G6-TR-71/T.O.6.24 and T.K.6.19/T.Y.6.16 mismatches require source-owner reconciliation; do not silently edit shared `curriculum/` files.
- Keep the user’s approved original Hivebound dimensions as the visual reference. The “33% Chromium zoom caused it” explanation is withdrawn and must not be repeated as fact. Do not reopen sizing or create screenshot comparisons unless the user supplies a new mismatch or a changed source/build that makes the old evidence inapplicable. Do not open browser tabs just to repeat this settled investigation.
- Preserve the user’s Turkish UI choices, including Özlem Hoca, and translate player-facing strings, controls, popups, tooltips, menus, and accessible labels consistently.
- Before leaving a turn, update this ledger and `reports/status.md`. Record command, result, affected output, and test/evidence path. A failed check remains open with its result and next action.

## Current-session anti-repeat checklist — GM-G06-03-08

### C01 — Close the repeated display-size investigation

- **Status: done (closed).** The supplied screenshot sequence shows the same display-size subject being revisited several times after the user had already given the original Hivebound reference and approval. “33% zoom” was asserted without evidence that explains the shown difference and is withdrawn.
- **Evidence:** the user-provided original Hivebound screenshot, local screenshot, and paired farthest-zoom screenshots in the conversation; local/upstream `settings.ts` comparison already recorded in `reports/evidence/G06-03-08.md`.
- **Do not repeat:** do not re-open the same comparison, claim a browser zoom fix, or use headless screenshots as proof of matching the user’s screen.
- **Reopen only if:** the user supplies a new concrete visual mismatch or a changed source/build relevant to dimensions.

### C02 — Remove stale sizing claims from current records

- **Status: done.** `reports/status.md` and `reports/evidence/G06-03-08.md` now label the prior zoom diagnosis superseded/withdrawn and distinguish the source-settings comparison from actual visible-size acceptance.
- **Acceptance:** `rg` finds no unqualified assertion that 33% zoom was the cause or that setting 100% solved the issue; historical claims may remain only when explicitly described as false/withdrawn.
- **Do not:** take new screenshots, inspect browser zoom, alter `settings.ts`, CSS, UI scale, or camera dimensions for this task.

### C03 — Inspect current uncommitted state before any code edit

- **Status: done (2026-12-29).** Verified the current worktree is `gorev-planlayicisi`, `git status --short --branch` reports 685 ahead and 1 behind, and the Hivebound game directory is untracked while the old `tasks-codex.md` is deleted. Preserved all existing edits. Identified the concrete C04 defect: route evidence previously could include nectar harvested before route choice.
- **Evidence:** current `git status --short --branch`; source review in C04 below. No broad push, reset, or cleanup was run.

### C04 — Verify the current first-request route selection

- **Status: done (2026-12-29 source fix + validation; playtest is separate C05).** The existing route selection is now tied to post-choice evidence. Selecting/switching stores baselines for nearby patches and sunflower nectar; old saves with a selected route and missing baselines treat existing harvest as pre-choice. Switching keeps nectar in the pouch while resetting only the new route’s evidence baseline. Both choices still require the original six-nectar bring goal. The existing depleted-patch condition remains in the same request.
- **Acceptance:** one specific source-level defect is fixed, or source review finds none and the task stays as a review result. Explain any no-loss route-switch behavior in game language. No new level/task is added.
- **Validation:** in `games/grade-06/G06-03-08/hivebound`, `npm run typecheck` — exit 0; `npm run build` — exit 0, Nuxt generated `.output/public`. Existing warnings remain: client chunk 1,096.43 kB, plugin timing, and Nitro external imports. These checks are not playtest evidence.

### C05 — Current-build focused playtest (once, not repeated old coverage)

- **Status: done for C04 focused behavior; broader game/device gates remain open.** Read `tools/skills/masal-playtest/SKILL.md`. Used isolated ephemeral Playwright contexts against existing `http://localhost:3001/`; did not open a visible tab or alter the user's live `localhost:3007` save. Short route: select before gathering, collect from two distinct meadow cells, observe 2/2, return, and observe 6/6 nectar delivered. Sunflower route in a separate clean context: select first, gather six sunflower nectar, return, and observe route 6/6 + delivered 6/6. A seeded v3 save with prior short-route harvest and no baseline loaded at 0/2; switching to sunflower showed 0/6 and switching back showed 0/2. Page errors: none. Screenshot evidence: `c05-route-start.png`, `c05-short-route-6-nectar-delivery.png`, `c05-sunflower-6-nectar-delivery.png`.
- **Limitations:** Playwright headless emulation against the current dev server is not a physical SM-X810 test, student/teacher test, full quest audit, accessibility acceptance, or G6/G7 review. It does not establish learning outcomes. Other routes, switching after real harvest, and the rest of the game were not runtime-tested.
- **Required route observations if the current route code changed:** choose short route before gathering; collect from two nearby patches; observe route counter; return and unload six nectar. In a separate clean test save/session, choose sunflower before gathering; travel to it, gather six nectar, return and unload. Confirm route switching behavior separately if supported. Do not reuse older-build gameplay as proof of current build.
- **Acceptance:** record actual actions, observed results, build identity/command, and evidence path; list every untested part. No student-learning claim.

### C06 — Existing quest inventory and game loop review

- **Status: done for source inventory; runtime coverage limitations explicit.** Re-read `reports/reviews/G06-03-08-existing-quest-inventory-2026-12-29.md` and `requests.ts`. All 16 story requests plus `littleWish()` have source-backed findings by action family; request 1 has current isolated route playtest C05, requests 2–16 and endless wishes are explicitly labeled not runtime-played. Shared progress/failure recovery and keyboard/touch controls were source-reviewed; they are not device accessibility acceptance. Repeated visit, dance and bulk-delivery families remain weak for academic variety. No curriculum/academic mapping or levels changed.
- **Evidence/limitations:** report records every row, the shared Goal/ready/talk path, input controls, repeated mechanics, and unplayed runtime coverage. This is not an all-quest runtime audit, child/teacher review, or G6 pass.

### C07 — Complete Turkish UI audit

- **Status: done for current-source scan and isolated UI-language spot-check scope; one missed label was corrected 2026-12-29.** The Vue scan found and fixed one player-facing English tooltip (`Click to fly there` → `Uçmak istediğin yere dokun`). A later C11 accessible-label scan found the upgrade level label “Level n of m” in `HiveSheet.vue`; changed it to “Seviye n / m”. A fixed-string scan after the edit found no remaining old literal `Level ${hive.upgrades[id]} of`, and `npm run typecheck` passed. Dynamic names/descriptions in resources, species, POIs, keepsakes and requests are Turkish; `littleWish()` titles/asks are Turkish. Prior isolated Playwright checks cover startup/tutorial, route/task, Settings/control labels, Journal, Hive interior, Colony, Upgrades, save validation and reset confirmation. This turn rendered the Build menu and friendship-dance popup by setting temporary Pinia state in a fresh headless page; both showed Turkish text and no pageerror. Seven generated little-wish titles were rendered from the actual Queen store. `File.text()` rejection was deliberately simulated by overriding it in that isolated page; the catch message was Turkish.
- **2026-12-29 follow-up command:** fresh headless Playwright contexts against existing `http://localhost:3001/`. Invalid save text and invalid `.txt` content showed the Turkish format error. `Yeni yolculuğa başla` showed its second-tap warning without resetting data. The first direct gameplay attempt did not complete the 3D hive transition; that earlier note is superseded by the later controlled-state UI render below. Every completed run reported 0 page errors.
- **Scope boundary:** the added checks verify Vue/runtime rendering under controlled Pinia state; direct gameplay entry into the Hive was not established in the latest headless run, and the simulated file rejection is not an OS file-read failure. This is not full branch coverage, screen-reader usability, Android/tablet acceptance, student/teacher review, or G6/G7 acceptance. Exact output is in `reports/evidence/G06-03-08.md`.
- **Acceptance:** source scan plus isolated runtime rendering for previously missing UI families found no untranslated player-facing strings in the reviewed flows. Any new source/UI strings or changed rendering reopen C07. Do not change the user-approved sizing while doing language work.

- **Status: done for the current source/evidence pass; G6/G7 learning gates remain open.** The existing `sweet-start` gameplay remains consequential: collect from two distinct nearby meadows or get six sunflower nectar; route evidence starts when chosen; an actually depleted nearby patch gets a one-time explanation. `PlanChooser.vue` shows the capacity-based worked example before route choice. The request’s reflection now includes two different transfer structures: (1) one destination, compare 5 cards using 2-capacity nearby boxes versus one 5-capacity far box; (2) split 4 cards across each of two boards and compare four small-box visits with one limited-use large box plus two small-box visits. Both are within the existing request; no new level/request or shared curriculum change. The current route→delivery→reflection chain and transfer UI were documented separately; the latter is an isolated reflection-state run.
- **Structured checks:** transfer 1 requires near=3, far=1, choose far, and select the capacity reason. Transfer 2 requires four small-box trips for the all-small plan, two small-box trips after the one large box, choose the mixed plan, and select the distribution/capacity reason. Wrong counts/choice/reason produce corrective feedback; changing inputs invalidates previous passes. Final save requires both checks and written responses. The learner-written explanations are not semantically or automatically graded; UI says free-text responses are unscored. The structured checks do not establish mastery by themselves.
- **Validation:** latest Hivebound `npm run typecheck` PASS; `npm run build` PASS and generated static `.output/public` (largest minified JS 1,108.06 kB; Nitro external-import warnings remain); `git diff --check` PASS. Prior controlled Playwright checks verified transfer corrections and save gating. New focused Playwright run (2026-12-29, localhost:3001, 1280×800, isolated reflection state) verified second transfer absent initially; it appeared after the first answer passed; after passing the second, changing the first count cleared second-step fields/pass and removed its UI; correcting and rechecking the first answer reopened a blank second step. `pageerror=0`. Exact evidence is the last C08 section in `reports/evidence/G06-03-08.md`. This remains controlled UI validation, not student or physical-tablet evidence. Root Vitest remains unavailable (`vitest/config` unresolved); no dependency was changed.
- **Still open:** written reasoning remains unscored/unreviewed; staged fading is only partially evidenced from worked example to shorter route-choice guidance and now sequential transfer; repair/retry is controlled UI evidence. The new sequence change is after the last independent G6 score, so C10 must review this exact source/evidence before quoting a current score. Learner/teacher review and G7 error→teaching→fresh unseen assessment remain open. Current-source uninterrupted headless route evidence passes at 1280×800: DOM route choice, real minimap clicks to two nearby meadows, 3+3 nectar, route 2/2, H flight home, F hive entry and delivery (`queen.brought=6`, pouch 0), hive transition completion, four W moves to Özlem Hoca and F to open `showPlan=true`; pageerror 0. The unused 3 nectar exceeded starter storage and was reported to the nursery. A 2.76 FPS headless sample motivated increasing the GameScene `dt` cap from 50 to 500 ms; physical-device behavior remains unknown. No level/request was added.
- **Acceptance met for this pass:** worked example, guided gameplay, fading support, plan/evidence prompts, and two distinct structured transfer contexts are documented, with direct evidence boundaries. The transfer reasons are structured controls; the open-ended plan explanations are not scored. This closes the scoped source/evidence review only. C10/G7 and the human/device/curriculum gates remain open; do not treat this checkbox as G6/G7 acceptance.

### C09 — Official curriculum and rights gate

- **Status: blocked for shared mapping resolution; local work remains possible.** Preserve `reports/requests/2026-12-29-codex-g06-03-08-curriculum-correction.md`. Verify the current official 2026–27 source before any curriculum claim. Keep the known T.O.6.24/T.O.6.26 and T.K.6.19/T.Y.6.16 mismatches visible until the curriculum owner reconciles them. Keep the separate 20-question MEB set at zero verified until each item has source/version/rights evidence.
- **Acceptance:** no silent shared-file edit and no protected question copied. Record external owner dependency and continue independent tasks.

### C10 — Independent G6 review

- **Status: in_progress — latest independent result is REVISE.** A fresh quality-auditor reviewed the current sequential-transfer source and C08 evidence; result **65/100** (teaching 3, academic accuracy/transfer 3, fun 3, meaningful interaction 4, art/animation 4, sound/UI/accessibility 3, technical 3). The threshold is ≥75 and every category ≥3, so the total gate fails. Reviewer loaded the current page but did not reproduce the transfer UI in its own live session; detailed transfer behavior is from the latest recorded isolated run. No human/student/device acceptance is claimed.
- **Evidence:** `reports/reviews/G06-03-08-G6-2026-12-29.md`, newest section “C08 fade ve onarım/tekrar kanıtı sonrası bağımsız G6 recheck”; current evidence `reports/evidence/G06-03-08.md` C08 dated entries.
- **Next action:** address specific failures: a defensible written-reasoning rubric/process, a new unseen independent assessment after error repair, and shared outcome mapping with its owner. Keep human/teacher and physical SM-X810 evidence separate. Do not repeat the independent review without material evidence changes.
- **Acceptance:** dated rubric, concrete evidence per category, ≥75 total and ≥3 in each category, critical-issue check, and limitations. If a threshold fails, keep in revision and return only to the specific failed items.

### C11 — Transfer, platform, device and human gates

- **Status: in_progress.** Contract/PWA/save/touch source audit is recorded in `reports/evidence/G06-03-08.md`. Headless geometry check found and fixed the short-height 46 px movement targets to 48 px; measured target polygons do not overlap at 960×480 or 1280×560. Typecheck/build pass, but PWA installation/offline restore and real touch are not established. Missing `ga.json`, `masal.json`, `MasalBridge`, and `window.__GA__` are recorded with a concrete platform-owner request at `reports/requests/2026-12-29-codex-g06-03-08-sdk-integration.md`. The request is a local record, not sent externally.
- **Next actions:** continue independent accessibility and save/PWA source/runtime checks without changing shared SDK; resolve any defects with evidence. Keep integration adapter/entry, PWA offline restore, and SM-X810/student/teacher checks open until their required owner/device/human evidence exists. Do not repeat the completed target geometry check without a source or layout change.
- **Acceptance:** explicit evidence for each gate; otherwise remain open and do not claim G7, device acceptance, or learning impact.

### C12 — Final status and evidence reconciliation

- **Status: in_progress.** New sequential transfer evidence, current independent review (65/100 REVISE), GDD, FUN checklist, status report, and ledger now describe the same gate/reset behavior. Historical 57/62 results remain dated; earlier 65 is superseded by the current-source recheck. The shared `tasks.md` still names `tasks-codex.md`; request to its owner is recorded in `reports/requests/2026-12-29-codex-task-ledger-pointer.md`. Local `tasks-codex.md` is deleted; GitHub branch lookup returned 404, so it is already absent remotely.
- **Acceptance:** every done checkbox points to a real command/result/commit/output/evidence artifact; unresolved rights, curriculum, device, student/teacher, G6/G7, technical and unplayed-quest limitations remain visible.

## Codex’s ten assigned games — preserved order and current recorded state

Owner decision dated 2026-12-28: each of these games has a planning target of 150–180 genuinely different playable original tasks plus a separate set of 20 real MEB questions. These are targets, not permission to pad levels. No item is called MEB without current source/outcome/rights verification. Previous 165+15/180 plans are superseded. Do not start a later game until the preceding game’s actionable work is complete or its external blocker is explicitly recorded under the project’s sequencing rules.

| Order | ID / game | Existing branch | Reference project | Recorded state at ledger creation |
|---:|---|---|---|---|
| 1 | G06-04-01 My Daily Adventure | `my-daily-adventure` | `kiuckhuang/cozy-room` (Hollowmere) | in progress; 61 implemented / 0 accepted in last record; G6 50/100 REVISE; 180-row plan needs review; no physical SM-X810/student/teacher gate; 0/20 MEB rights verified. Commits 84edd6f, fde1177, 0b4ad81; not deployed. Recheck current state before acting. |
| 2 | G06-03-08 Görev Planlayıcısı | `gorev-planlayicisi` | `zernonia/hivebound` (Atlantis) | in progress; see C01–C12 above. |
| 3 | G06-04-15 Shopping Challenge | `shopping-challenge` | `brepre109/brick-mart` (Atlantis) | todo; inspect existing branch, ownership, curriculum, source license, and assets before work. |
| 4 | G06-02-02 Gölge Avcısı | `golge-avcisi` | `DophinL/solar-eclipse-2026-simulator` (STRATA) | todo; inspect current source/runtime/rights before work. |
| 5 | G06-04-11 Time Machine | `time-machine` | `Haseeb35/Shadow-Game` (The Fifteenth Bell) | todo; curriculum candidate ENG.6.8 is a note, not approval; verify before design. |
| 6 | G06-03-20 Hikâye Stüdyosu | `hikaye-studyosu` | `Kirilllive/tuesday-js` (Briarwake / Hollowmere) | todo; inspect existing branch and verify curriculum/rights before design. |
| 7 | G06-04-19 English Traveller | `english-traveller` | `kreezii/jsgam` (Hollowmere) | todo; inspect current scope and verify English curriculum before design. |
| 8 | G06-04-09 Career Town | `career-town` | `nazariitaran/tiny-town-threejs-game` (Brightwater II) | todo; inspect branch and verify curriculum/rights before design. |
| 9 | G06-02-10 Beyin Komuta Merkezi | `beyin-komuta-merkezi` | `rsamwilson2323-cloud/open-world-tower-defense` (Tabletop Defense) | todo; inspect branch and verify curriculum/rights before design. |
| 10 | G06-10-02 Basketbol Koçu | `basketbol-kocu` | `mike007jd/vibebasketball` (Drive 28 · Pocket) | in progress in its separate assigned worktree; last record: local BES candidate outputs BES.6.5.2–.4 unconfirmed, `outcome_ids` empty; upstream is 3D 1v1/dribble/shooting, not a passing/tactics game; initial opening/pass-space mission in progress; no prototype or acceptance evidence. Recheck current worktree before acting. |

### Per-game execution checklist (run once per game, after reading its actual current state)

1. Verify assigned branch/worktree, `git status`, owner, current commits, open tasks, user changes, and evidence. Never clone into a second worktree or overwrite existing work.
2. Read current mandatory project standards and all three MASAL skills; inspect applicable GDD, game plan, level inventory, platform contract, and prior review. Record the concrete current gap before code changes.
3. Verify the upstream project and exact commit, license, engines, runnable setup, tests, reusable modules/assets/audio, and Game-Anything compatibility. Keep an evidence-backed reuse matrix; do not force an unsuitable template.
4. Verify current 2026–27 grade-six curriculum and outcome by official source/version. Preserve shared ownership and label unverified candidates; do not infer outcomes from game themes.
5. Inventory only already approved/current gameplay and tasks. Keep original learning content and mappings; do not generate repetition to satisfy numeric targets. For an existing game, stop level authoring and adapt current mechanics unless the user explicitly changes scope.
6. Review player loop, actual choice/agency, exploration/experimentation, interactive instruction, worked example, feedback, error repair, varied tasks, independent explanation and new-context transfer. Make the smallest game-mechanic change that addresses an evidenced defect.
7. Audit Turkish UI, accessibility, touch, audio controls, offline saves, privacy, UI states and technical quality. Do not assume these pass from source presence alone.
8. Run only relevant local checks after changes; play the current build using real controls where available. Record exact command, result, build identity, observed actions, screenshots/video paths and limitations. Automation cannot prove fun or learning.
9. Complete G0–G7 evidence and independent G6 review. G6 requires ≥75/100 and every category ≥3/5. G7 transfer requires unseen-context independent performance and the complete error→repair→new assessment loop.
10. Keep the separate 20 MEB items rights-gated; record item-level source, version, outcome and license. No rights means no reproduction and a visible unresolved gate.
11. Update this file, `reports/status.md`, game evidence and review so all status statements agree. Use `todo`, `in_progress`, `testing`, `done`, `blocked`, or `owner approval`; only mark done with the specified evidence. Commit only small coherent changes; push only when it will not push unrelated history.

## Change log

- 2026-12-29: Replaced the former `tasks-codex.md` with this single Codex ledger at the user’s request. Added mandatory session-start/context-compaction protocol and anti-repeat closeout for the repeatedly revisited display-size investigation. The actual game quality work remains open; this file does not mark acceptance.


