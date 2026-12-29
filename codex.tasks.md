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

- **Status: in_progress.** Vue template text/attribute scan found one actual untranslated map-canvas tooltip (`Click to fly there`); changed it to `Uçmak istediğin yere dokun` in `app/components/ui/Minimap.vue`. Dynamic visible names/descriptions in resources, species, POIs, keepsakes and story requests were inspected and are Turkish. `littleWish()` uses the Turkish `WISH_TITLES` and `WISH_ASKS`; runtime variants remain unverified. `Enter` and `Esc` in the build menu are key names. Isolated current-dev Playwright spot checks observed Turkish startup/tutorial and task/route text, Settings/control labels, Journal, Hive interior, Colony, Upgrades, invalid save-code feedback, and the two-step new-journey warning (confirmation armed, reset not executed). `npm run typecheck` exit 0; sampled pageerror count 0.
- **2026-12-29 follow-up command:** `node --input-type=module` with Playwright against the already-running `http://localhost:3001/`, fresh headless contexts only. Settings → Kayıt yükle + invalid code and a text file containing `not a save` both showed `Bu, Hivebound kayıt koduna benzemiyor. Kod HIVEBOUND1: ile başlamalı.`; this verifies invalid file content feedback, **not** the actual `file.text()` rejection branch. Settings → Yeni yolculuğa başla showed `Yolculuğunu silmek için yeniden dokun`; the second destructive tap was not made. A second clean context pressed `F`; first-request tutorial/route remained visible, and no `Yapı seç…` button was reachable, so the Build menu was not runtime-verified. Each run reported 0 page errors.
- **Next:** obtain runtime evidence for the Build menu, actual file-read rejection, friendship-dance popup and generated little-wish variants if safely reachable in an isolated context; otherwise record the specific reachability limit. Do not interact with a user-visible tab or their save.
- **Remaining limits:** source checks and sampled screens do not cover every dynamic branch. The dance and wish variants are source-only; the file read rejection branch is source-reviewed but not induced; Build menu remains unplayed. No physical screen-reader or Android acceptance is claimed.
- **Acceptance:** source scan findings plus runtime spot-check evidence for each UI family; no untranslated player-facing strings left in tested flow. Do not change the user-approved sizing while doing language work.

### C08 — Academic mechanic and response quality

- **Status: in_progress.** Source review confirms `sweet-start` already makes route selection consequential: after choosing, learners must collect from two distinct nearby meadows or gather six sunflower nectar; route evidence starts at choice time, and empty nearby flower patches get a one-time explanation. Completion opens two learner-written reflection fields, but an eight-character minimum does not assess reasoning, there is no validated rubric, and no unseen-context transfer is present. Added a concise worked route example to the existing `PlanChooser.vue`, grounded in current resource rules (meadow tile maximum 3 nectar; sunflower tile maximum 8), and it disappears once the learner chooses a route. This adds modeling within the current task without adding a level or changing the outcome mapping.
- **Validation:** Hivebound `npm run typecheck` passed (exit 0). Isolated Playwright on current `localhost:3001`: `Örnek plan:` appeared before route choice; choosing `Kısa uçuş` set `aria-pressed=true` and removed the example; pageerror count 0. Root `npm test` could not start because this worktree lacks Vitest. Invoking the already-present CLI from the separate Desktop checkout also failed to load `vitest.config.ts` (`Could not resolve 'vitest/config'`); no dependency install or workspace linking was performed. Evidence in `reports/evidence/G06-03-08.md`.
- **Still open:** guided action and outcome are present, but fading support beyond hiding the model, explanation quality/rubric, a distinct unseen-context transfer task, and learner evidence are not established. Keep G7 open; no mastery/transfer claim. Next inspect a defensible in-task reflection/rubric and independent transfer option without changing shared curriculum mapping or adding a level.
- **Acceptance:** worked example/teacher demonstration, guided action, fading support, learner explanation with a defensible rubric, and a distinct unseen-context transfer task are evidenced. If one is missing, record it as an open G7 blocker rather than claiming transfer.

### C09 — Official curriculum and rights gate

- **Status: blocked for shared mapping resolution; local work remains possible.** Preserve `reports/requests/2026-12-29-codex-g06-03-08-curriculum-correction.md`. Verify the current official 2026–27 source before any curriculum claim. Keep the known T.O.6.24/T.O.6.26 and T.K.6.19/T.Y.6.16 mismatches visible until the curriculum owner reconciles them. Keep the separate 20-question MEB set at zero verified until each item has source/version/rights evidence.
- **Acceptance:** no silent shared-file edit and no protected question copied. Record external owner dependency and continue independent tasks.

### C10 — Independent G6 review

- **Status: todo, dependent on C04–C08 evidence.** Read the review skill; score the current complete game against the canonical G6 categories and weights, not only the new task. Prior 57/100 REVISE is historical evidence from before current route work and does not automatically transfer. Because this must be independent, do not write “independent review” for a self-score; obtain a separate eligible reviewer when allowed, or explicitly mark the independent review gate unavailable.
- **Acceptance:** dated rubric, concrete evidence per category, ≥75 total and ≥3 in each category, critical-issue check, and limitations. If a threshold fails, keep in revision and return only to the specific failed items.

### C11 — Transfer, platform, device and human gates

- **Status: todo / not yet evidenced.** Verify game integration, save behavior, offline/PWA and touch/accessibility requirements against the actual contract. Plan and perform Android Chrome install/touch validation on Samsung Galaxy Tab S9+ (SM-X810) only when that physical device and current Android version are available. Record student/teacher play separately. Agent or browser emulation is not physical-device or student evidence.
- **Acceptance:** explicit evidence for each gate; otherwise remain open and do not claim G7, device acceptance, or learning impact.

### C12 — Final status and evidence reconciliation

- **Status: todo.** Update `reports/status.md`, `reports/evidence/G06-03-08.md`, G6 review, `codex.tasks.md` (this file), and any relevant GDD/checklists so they agree on the latest build and task statuses. Remove superseded claims from current summaries and retain historical events with explicit superseded labels. The shared `tasks.md` still names `tasks-codex.md`; because project instructions reserve `tasks.md` edits to its owner, request that owner to change the pointer to this file instead of editing it here.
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

