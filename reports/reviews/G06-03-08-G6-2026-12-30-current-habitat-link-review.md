# G06-03-08 G6 current-source review — habitat link

**Result: REVISE — 65/100.** Repository gate: **FAIL** (requires ≥75 and every category ≥3; category floors pass). Conversation floor: **PASS** (≥60 and every category ≥3). This is a seeded headless UI review, not independent human play, student learning, teacher acceptance, curriculum-owner approval, or SM-X810 acceptance. G6 is **not accepted**.

## Scope and evidence inspected

Reviewed current source and current built output in `games/grade-06/G06-03-08/hivebound`, including the latest `three-habitats` purpose cue in `app/components/ui/QueenTracker.vue`, `JournalPanel.vue` status/questions, `app/stores/queen.ts` evidence model, `LEARNING_ASSESSMENT_MAP.md`, GDD, checklist, `reports/evidence/G06-03-08.md`, `docs/GAME_QUALITY.md`, `docs/ACADEMIC_TRANSFER.md`, `docs/GAME_ANYTHING.md`, and `docs/TABLET_FIRST.md`. The built `hivebound/.output-learning-map/public/index.html` was timestamped 2026-12-30 20:50:17.

A fresh isolated Chromium session served that built directory from an in-memory local HTTP server and used a 1280×800 mobile/touch context, Turkish locale, blocked service workers, and seeded local story progress (`queen.done=40`) to expose the existing habitat request and Journal check. It did not read or modify a user save. The HUD showed the purpose cue; Journal rendered five habitat checks and the exact partial-evidence/no-mastery/MEB 0/20 statements. No page errors or horizontal document overflow were observed. This was seeded emulation, not a clean-save playthrough or physical touch test.

**Terminal command/result:** inline `node --input-type=module -e` Playwright run from the repository root, importing the already-installed workspace Playwright and Chromium; **exit 0**, output: `checks=5`, `partial=true`, `noMastery=true`, `meb=true`, `errors=[]`, `overflow=0`. The temporary in-memory listener and browser were closed by the script. No package was installed and no visible tab was opened.

## Weighted criteria

| Criterion | Score / 5 | Weighted | Evidence and limit |
|---|---:|---:|---|
| Teaching (25%) | 3 | 15 | New HUD text now gives the habitat task a purpose and points to source/evidence checks. The Journal supplies five original, feedback-bearing choices and sourced summaries. It does not provide learner-led question generation, independent information gathering/accuracy checking, a report/performance rubric, or staged fading of help. The current view test confirms rendering only. |
| Academic accuracy and transfer (15%) | 3 | 9 | Current wording correctly calls this partial game evidence and denies official mapping/mastery. The learning map and Journal distinguish fictional habitat matching from real biodiversity claims and state the research limits. Full `FB.6.7.1` is not demonstrated; `FB.6.7.2/.4` are not measured; no independent unseen transfer or approved outcome mapping exists. |
| Fun / game loop (20%) | 3 | 12 | Existing Hivebound exploration, flight, gathering, hive-building and colony systems form a coherent playable loop; the habitat request makes three existing species/habitat goals relevant. The new cue/checks do not establish replay desire or age-11 enjoyment. No independent human play was performed. |
| Meaningful interaction (15%) | 4 | 12 | Habitat exploration requires distinct game species associated with meadow, water and forest; the Journal offers separate game observation, source inference, source-check, source comparison and evidence-limit controls with feedback/evidence states. Current runtime verified visibility/count, not answering every control or full game quest completion in this run. |
| Art / animation (10%) | 4 | 8 | Existing game sources and prior recorded evidence describe a procedural 3D island, species/terrain-specific scenes and original in-code visuals. This review did not freshly inspect animation sequences or all scenes; no new asset/license defect surfaced in scoped files. |
| Sound / UI / accessibility (10%) | 3 | 6 | The HUD cue and Journal status are understandable, and the five radio checks have labels/legends and 48px minimum button/label treatment in source. The current emulated page had zero horizontal overflow. No screen-reader, contrast, physical touch, orientation-range or real tablet test was conducted. Sound and mute behavior were not exercised. |
| Technical fluency (5%) | 3 | 3 | Latest recorded typecheck/build for `.output-learning-map` passed; current built page loaded in headless Chromium with no page errors. Reported build warnings include a ~1.225 MB client chunk and Nitro external-import notices. No SM-X810 FPS, thermal, memory, offline recovery or installed-PWA test. |
| **Total** |  | **65/100** | **REVISE.** Formal total is 10 points below repository gate. |

## Gates and remaining uncertainty

- **G6:** Not accepted: 65/100 is below the repository’s 75-point threshold, and mandatory independent human gameplay review plus real SM-X810 acceptance remain absent. The conversation floor is met by these category scores only; it does not override the formal gate or human/device requirements.
- **G7/learning:** The habitat flow is a guided, choice-based partial check. No independent academic transfer, learner-authored method/report, full error-to-remediation-to-new-independent-test loop, or outcome-owner approval is evidenced. No student pilot or measured learning effect exists.
- **Curriculum/MEB:** `FB.6.7.1` remains a candidate relationship, not official mapping or mastery. `FB.6.7.2/.4` remain unmeasured. MEB items remain 0/20 rights-verified; the five game-authored checks are not represented as MEB questions.
- **Licensing/upstream:** Inspected Hivebound `LICENSE` is MIT and README identifies the Nuxt/TresJS stack and procedural/synthesized original assets. Repo upstream register pins Game-Anything `6f511d44e692e95e66f89361a54db726387dbc5b` under MIT. The current Hivebound source contains no demonstrated Academy/Game-Anything runtime bridge/catalog entry; its own assessment map says no `ga.json`, `masal.json`, canonical entry or v1 bridge, so Academy transfer is not established. This review did not independently repeat upstream checkout/install tests.
- **Device/accessibility:** Android tablet emulation is not SM-X810 evidence. Current viewport check was 1280×800 only; no required multi-size suite, Android version, physical touch, assistive technology, offline, performance/thermal acceptance was performed here.

## Highest-priority work before acceptance

1. Close formal G6 with evidenced improvements to teaching and academic transfer, then a fresh exact-source score (current 65 → at least 75; no category below 3).
2. Keep `FB.6.7.1` explicitly partial until approved mapping and independent inquiry/report evidence exist; do not award mastery from these five choices.
3. Verify required tablet sizes and actual SM-X810, including touch, accessibility, offline and performance.
4. Complete Academy contract/catalog integration and verify it preserves partial/not-measured statuses; separately verify MEB question rights before adding any items.
5. Obtain independent human play and, separately, voluntary student/teacher evidence; do not treat this seeded emulation as either.

