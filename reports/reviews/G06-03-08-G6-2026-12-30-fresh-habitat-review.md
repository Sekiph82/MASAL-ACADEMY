# G06-03-08 Görev Planlayıcısı — fresh habitat-change review

**Date:** 2026-12-30  
**Reviewer:** independent quality-auditor agent  
**Disposition:** REVISE  
**Review scope:** current source after the `three-habitats` goal and Journal disclosure change. This is a limited source/evidence review, not the full skill-required tablet Playwright playthrough: no server or browser was started in this review.

## Current-source findings

- `requests.ts` now requires one Bombus, one Çiy Arısı and one Marangoz Arısı, plus the existing honey/beebread delivery. `species.ts` associates those fictional game species with meadow, water and forest. `queen.goalLines()` already handles each `species` goal and reports that species' current friend count. This makes the request's habitat language correspond to three concrete existing game goals.
- The goal still does not ask the learner to define biodiversity, gather/check ecological information, or infer why diversity matters. The matching is a game-world prerequisite, not an `FB.6.7.1` assessment. `JournalPanel.vue` correctly says this and also leaves the official Science outcome unmeasured. The following generic “no approved official outcome mapping” notice is redundant but not materially misleading.
- The broader 180-request set still has no official outcome map, scoring rubric or independent assessment outside the existing first-request candidate. Changing a single request does not supply the missing instructional sequence, unseen transfer assessment or error-to-reteach evidence.
- `LEARNING_ASSESSMENT_MAP.md` records the live 2026–27 TYMM Science Unit 7 candidate screen and explicitly distinguishes this mechanic from an outcome assessment. No real MEB item is copied or labeled as MEB; the recorded rights-verified set remains 0/20.

## Rubric snapshot

The narrow change does not justify raising any category from the most recent scored review. Existing source and dated evidence support the same provisional category values, but this limited pass cannot certify a fresh full G6 score because there is no exact-current-source rendered playthrough.

| Category | Weight | Score (0–5) | Weighted points | Evidence and reason |
|---|---:|---:|---:|---|
| Teaching | 25% | 2 | 10 | One request now names three species/habitats as game goals, but no demonstrated concept explanation, guided-to-independent progression or performance review was added. |
| Academic accuracy and transfer | 15% | 2 | 6 | Habitat links are explicit in the game data; no scientific inference is assessed, no curriculum-owner mapping exists, and no independent unseen assessment/rubric is connected. |
| Fun / game loop | 20% | 4 | 16 | Existing exploration/collection/colony loop remains supported by earlier dated artifacts; this source-only change adds a concrete species goal but has no current hands-on fun/replay evidence. |
| Meaningful interaction | 15% | 4 | 12 | Three species-specific goals produce distinct discovery/befriending objectives in source. This review did not exercise them in the rendered game. |
| Art / animation | 10% | 4 | 8 | Prior source/screenshot evidence documents a cohesive 3D bee-world; this change does not alter scene rendering. No fresh visual/device check was made. |
| Sound / UI / accessibility | 10% | 3 | 6 | The Journal adds a concise learning-limit note in source. The exact current copy was not rendered or checked with assistive technology; physical Android acceptance remains absent. |
| Technical fluency | 5% | 3 | 3 | Producer evidence records `npm run typecheck` and `npm run build` as passing after this change (336 client modules, 3 prerender routes, 12 service-worker assets). This reviewer did not rerun those commands or the browser path. |
| **Total** | **100%** |  | **61/100** | **Provisional continuity score; not a new full-playthrough score.** |

## Gates

- User thread target: ≥60 and ≥3 in every category. The total is provisionally above 60, but teaching and academic accuracy/transfer are both 2/5, so the category rule is **not met**.
- Repository G6 gate: ≥75/100 and every category ≥3/5. **Not met.**
- G7, official curriculum approval, MEB use rights, Academy evaluation integration, real SM-X810, student and teacher acceptance: **not established**.

## Priority next work

1. If the owner approves the Science scope, turn the existing habitat/species interaction into an original choice-based observation/inference activity and record first response versus repair; keep it explicitly separate from MEB questions.
2. Validate the changed mission in a tablet Playwright current-build session and record actual rendered goal lines, availability of all three species, completion and partial-exit report. Then obtain the skill-required independent tablet play review.
3. Resolve curriculum-owner scope and Academy adapter/catalog separately; do not report habitat-goal completion as an official learning outcome.

No game or shared-platform edits were made by this reviewer.
