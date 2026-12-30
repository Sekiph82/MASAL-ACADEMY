# Basketbol Koçu — progression and remaining tactical levels

**Status:** L02 is a guided candidate; L03 is a changed-defender near-transfer candidate with a required explanation; L04–L05 have guided and same-board changed-context independent candidates; L06 implements a separate virtual pre-play hazard audit. None is accepted. Same-board changes are near transfer, not unfamiliar-context transfer. Outcome links are candidates only, based on `curriculum/learning-outcomes.md`; no full outcome mastery is claimed.

## Inventory boundary after L06

The generic `GAME_LEVELS.json` L06 pass/open-space task duplicates L01 and remains unimplemented. The distinct G6-BES-14/BES.6.5.1 candidate was used for this game-local L06 instead, explicitly partial: it represents equipment and wet-floor risks on a virtual board, without claiming physical safety mastery. Current MEB source-year and rights caveats remain in `curriculum/learning-outcomes.md`.

## Promise and progression

“Okuduğum savunmaya göre topu ilerletir, takım arkadaşlarıma yeni bir yol açar ve ne zaman şut atacağımı gerekçelendiririm.”

| Level | Distinct world mechanic | Candidate outcome(s) | Required evidence |
| --- | --- | --- | --- |
| L02 — Baskıdan uzak top sürme | Stepwise ball-handler path through defender reach | BES.6.5.2, BES.6.5.3, BES.6.5.4 | Guided legal continuous route; each tap is a separate board action |
| L03 — Yeni savunmaya göre yol kur | Changed defender arrangement; hidden worked route; independent adjacent-cell route | BES.6.5.2, BES.6.5.3, BES.6.5.4 | New arrangement route succeeds with no prior error; error maps back to L02 practice |
| L04 — Perde ve kat | Place a screen, route a cutter, then pass through the created window | BES.6.5.2, BES.6.5.3, BES.6.5.4 | Guided and independent changed-defender board actions with reason; faded cues and unfamiliar-context transfer remain |
| L05 — Şut penceresi | Read a close-out and choose a shot path or pass to an open teammate | BES.6.5.3, BES.6.5.4 | Guided and changed-close-out independent board decision with reason; physical shot technique remains unassessed |
| L06 — Oyun öncesi saha denetimi | Inspect a board, relocate equipment, close/report a wet-floor patch, and match each prevention to its risk; independent hazards move and include a safe decoy | BES.6.5.1 candidate partial (`G6-BES-14`) | 3-point rubric: detect both hazards/skip decoy, apply both matching actions, explain both matches. Virtual only; not physical safety evidence |

Each level follows **worked example → learner-produced guided actions → faded prompts → independent task → changed-context transfer**. Model stages animate every decision and its consequence. Guided stages request each critical action separately. Faded stages remove one overlay or cue after success. Independent and transfer stages show no solution, allow at most hint 1, and require action evidence plus a reason. Transfer starts with a plain unfamiliar diagram or short description without the game court, characters, answer buttons, or familiar labels. A correct final tap does not erase an illegal intermediate step. A hinted attempt is not independent mastery.

All state and answer checking are deterministic. Touch targets are planned at ≥48 CSS px; tap selects, drag traces/places, and a clearly labeled apply button commits the play. Routes use line patterns and labels as well as color. There is no timer, random shot outcome, or penalty for repair. Each miss explains its cause and routes to a specific teaching step with a fresh arrangement. These are proposed controls and acceptance requirements; Android SM-X810 interaction is unverified.

## L01 — Bir pas, bir boşluk (guided candidate)

The learner compares actual 5v5 pass lines, chooses a receiver and open movement zone, and applies the plan so the pass and run animate on the court. The activity now ends with two sequential evidence choices: the learner first identifies that the pass line does not intersect a defender, then explains that the receiver's run enters open space and creates another option. Each shortcut misconception emits `E_PASS_REASON`, explains the missing evidence, and allows retry; the rationale is assembled from the learner's two choices rather than one prewritten combined sentence. The progress indicator counts receiver, movement space, apply, pass-line evidence and open-space consequence in one monotonic five-step sequence. A prior error still prevents clean task credit under the existing single-task scoring rule. This closes the guided explanation gap described by game plan 10 without changing L01's candidate outcome IDs or claiming an accepted mapping. A separate independent variant and unfamiliar-context transfer remain open; L08 is a separate same-board candidate, not evidence of L01 mastery or approved transfer.

## L02 — Baskıdan uzak top sürme (implemented guided candidate)

**Question:** “Top bende kalırken baskı alanından hangi komşu boşluğa ilerleyebilirim?” The player moves the ball-handler token through adjacent court cells. Defender reach and the sideline are visible. Each move changes the court: pressure blocks a lane and a legal move advances possession. This is a path-building action, not receiver selection followed by a movement-lane choice.

**Current implementation key.** The SVG court starts the ball-handler at `(130,280)` and target at `(790,280)`. The worked route is `mid-left → middle-a → middle-b → middle-c → middle-d → east-center → target`. Each step is within 150 viewBox units, in court bounds, and outside all five 58-unit pressure areas. The ball-handler and traced route move on every accepted tap; tapping the holder's current cell is now rejected with `E_DRIBBLE_DISCONNECTED` feedback and does not count as a step. This fixed arrangement is a guided rehearsal only.

**Rubric (4 points):** (1) stays in bounds; (2) avoids defender reach; (3) makes a continuous adjacent route; (4) explains which pressure or boundary risk the route avoids. Independent mastery requires 4/4, hint 0, and every required step. For a variant, derive the key from its board geometry; moving labels alone does not make a new task.

**Current path:** example route is shown on request; guided learner taps one adjacent cell at a time; pressure and disconnected choices explain the error and allow repair. L03 removes the example and changes a defender position for independent practice. A distinct unfamiliar plain-gym transfer is still required.

| Error | Feedback | Repair route |
| --- | --- | --- |
| `E_DRIBBLE_BOUNDARY` | “Top oyun alanı dışına çıktı; sınırı geçmeden boşluğu yeniden bağla.” | Revisit boundary model; new orientation |
| `E_DRIBBLE_PRESSURE` | “Savunmacı bu hücreye uzanıyor; bir önceki boş komşu hücreyi bul.” | Pressure overlay model; one-step guided reroute |
| `E_DRIBBLE_DISCONNECTED` | “Bu hamle komşu hücreye ulaşmıyor; yolu ara boşluktan sürdür.” | Adjacency animation; rebuild on another board |
| `E_DRIBBLE_REASON` | “Yol geçerli; hangi baskı veya sınır riskini önlediğini belirt.” | Compare two traces; explain a new independent variant |

## L03 — Yeni savunmaya göre yol kur (implemented independent candidate)

L03 moves one defender into the former safe lane, hides the worked route, and asks the learner to independently build an adjacent path to the target. A movement step is unsafe if either its destination or its travel segment enters a defender's 58-unit pressure radius. The original north-mid → middle-b segment crossed opponent 7's pressure area even though both endpoint cells were safe; the route was changed to an eight-step path through the south lane that stays outside every defender radius. Pressure and disconnected moves emit `E_TRANSFER_PRESSURE` or `E_TRANSFER_DISCONNECTED` and route to L02 guided practice. Reaching the target opens a required two-choice explanation: the correct reason is that each step remained adjacent and outside pressure rings. The shortcut misconception emits `E_TRANSFER_REASON` and explains both constraints before allowing repair. Any earlier error persists in the attempt record, so recovery can finish the route but does not count as independent correctness.

**Deterministic evidence:** legal steps use bounds, positive travel distance ≤150, an unoccupied destination, and a travel segment that stays outside each 58-unit defender pressure radius; the explanation key is `safe`. The independent rubric currently records one completed task only when the route and reason are correct without an error. This changed defender arrangement is a near transfer within the same board representation, not an unfamiliar context or proof of outcome mastery. A plain court diagram transfer and independent retest remain unimplemented.

## L04 — Perde ve kat (implemented guided candidate)

**Question:** “Savunmacı topu izlerken takım arkadaşım için nasıl yeni pas penceresi yaratırım?” The learner places a stationary screen marker, draws the cutter’s route around it, then passes. The defender visibly reacts: the screen delays its direct tracking line and the cut opens a window. This is an ordered multi-player tactic, different from dribbling a continuous path.

**Current deterministic state and key.** In the SVG scenario, opponent 7 shadows player 3. `screen-window` at `(310,370)` lies within 18 units of the defender-to-cutter tracking segment and is at least 30 units from both endpoints, so it is legal. `screen-open` at `(310,280)` is a visible decoy and emits `E_SCREEN_ILLEGAL`. Placement moves opponent 7 to a delayed position. The curved `screen-cut` action moves player 3 to `(430,280)` around the marker; the red straight shortcut emits `E_CUT_THROUGH_SCREEN`. Selecting player 3 (jersey 12) opens the pass step; choosing another teammate emits `E_PASS_COVERED`. Applying the pass animates the ball and completes the guided candidate. The geometry and action order are deterministic.

**Current rubric (guided and independent candidates):** legal screen placement; cut around (not through) the screen; select player 3 and apply the pass; explain that the defender is delayed, the cutter exits around the screen, then the pass follows. L04 independent completion requires all four actions/responses without prior error and no hint. Repaired attempts are playable but are recorded with prior error and receive no independent-correct credit. This remains a same-board changed-defender near transfer, not unfamiliar-context transfer or accepted mastery.

**Current path:** guided board shows the defender-to-cutter tracking relation and two neutral A/B screen candidates; their styling and accessible names do not disclose which spot is legal. The learner compares the tracking line, places the screen, sees the defender delayed, takes the cut-around action, selects the cutter and applies the pass. A wrong candidate explains why the line was not interrupted and permits repair. L04 then opens an independent attempt with a moved defender and hidden screen-location labels; all four actions/reason are required. Any error remains disqualifying for independent-correct credit. A faded cue stage and an unfamiliar unbranded diagram transfer remain to build.

| Error | Feedback | Repair route |
| --- | --- | --- |
| `E_SCREEN_ILLEGAL` | “Bu konum perdeye izin vermiyor; sınır ve oyuncu alanlarını açık bırak.” | Legal/illegal placement model; changed board |
| `E_SCREEN_NO_SEPARATION` | “Savunmacının takip çizgisi hâlâ açık; ekran ile çizgiyi karşılaştır.” | Placement model; choose a fresh legal cell |
| `E_CUT_THROUGH_SCREEN` | “Perde engel oluşturuyor; kat eden oyuncu çevresinden dolaşmalı.” | Route-around animation; redraw without ghost path |
| `E_PASS_BEFORE_CUT` | “Pas penceresi henüz oluşmadı; önce katı uygula, sonra savunmayı yeniden oku.” | Cut/pass ordering practice with new defenders |
| `E_SCREEN_REASON` | “Sonucu gördün; ekranın takipçiyi nasıl etkilediğini açıkla.” | Compare before/after tracking lines; new independent state |

## L05 — Şut penceresi (implemented guided and independent candidate)

**Question:** “Baskı altındayken şut penceresi açık mı, yoksa pasla yeni fırsat mı kurmalıyım?” The learner reads a defender close-out and either draws a shot arc through an open window or passes to an unmarked teammate. The court animates that selected option. This is option evaluation and shot/pass choice, not route construction or screen sequencing.

**Current deterministic state and key.** Player 4 holds the ball at `(550,160)`. The guided close-out is at `(650,200)` with a 54-unit window reach: low `(650,200)` is closed and high `(650,80)` is open. A pass to player 5 at `(550,400)` is accepted only when `passBlockers` finds no defender within the shared pass radius. Either the high shot or clear pass is viable, so the key accepts both when paired with the matching reason. Independent L05 moves the close-out to `(650,80)`, so high is now closed and low is open; the example is hidden. This changes the tactical answer while retaining the board representation.

**Current rubric:** identifies a viable choice by selecting an open shot window or an unblocked teammate; applies the shot/pass animation; selects a reason that matches the actual strategy and visible close-out. Independent credit requires the changed-close-out choice and matching reason at hint 0, with no prior error. Covered-window, blocked-pass and wrong-reason attempts explain why and allow retry, but any prior error disqualifies independent correctness. Animating a shot does not assess physical technique or score probability.

**Current path:** guided copy explains how to compare each candidate with the close-out, without naming the answer. Windows use visually and accessibly neutral A/B labels; learners choose and apply a shot/pass, then explain the choice. Independent changes which window the defender closes, uses unlabeled ? candidates, and requires a matching explanation. A faded cue stage and unfamiliar unbranded court-sketch transfer remain to build.

| Error | Feedback | Repair route |
| --- | --- | --- |
| `E_SHOT_COVERED_WINDOW` | “Savunmacı bu pencereyi kapatıyor; açık alanı yeniden tara.” | Compare arcs; new defender orientation |
| `E_SHOT_MISSED_TARGET` | “Pencere açık ama çizdiğin yol hedefe ulaşmıyor; başlangıç ve bitişi kontrol et.” | Endpoint model; new start/hoop position |
| `E_PASS_COVERED` | “Pas çizgisi savunmacıdan geçiyor; başka açık seçeneği tara.” | Revisit L02 pass-lane comparison; new teammate layout |
| `E_SHOT_REASON` | “Kararını savunmacının kapattığı veya açık bıraktığı pencereye bağla.” | Compare annotated close-outs; new independent state |

## Scope, task budget, and assessment boundary

These are three mechanic families, not a claim to meet the game-wide content target. Treat 150–180 original tasks as a planning ceiling only: inventory genuinely different action structures, tactical relations, representations and explanation demands first. A task counts only when a meaningful decision or required reasoning changes. Repeating the same layout with new jersey IDs or nudged coordinates is not variety. Each future variant needs a checked key or accepted-solution rubric, error code and repair route. MEB items are separate from original tasks.

The defensible Theme 5 scope is virtual offensive-game reasoning: movement/space, dribble/pass/shot choices, and proposing/applying tactics. BES.6.5.2 and BES.6.5.4 are the strongest candidates. BES.6.5.3 is only partial where the simulation models skill steps and a changed setting; animation does not establish physical execution. BES.6.5.1 fits narrowly if an on-board boundary/collision-risk choice is explicitly taught; it cannot establish real-world injury prevention or safe physical play. Otherwise keep .5.1 outside the game mapping. These are candidates, not accepted game mappings or mastery claims.

No rights-cleared MEB assessment items or use permission are recorded in the curriculum note. Do not invent or relabel items. MEB assessment is a separate post-game gate requiring source and rights review, item-level outcome mapping, and a different retest. Until then use clearly labeled original practice and report the MEB coverage gap. Physical pass/dribble/shot technique, group communication/behavior and real-world performance rubrics require suitable teacher observation or another assessment; board input cannot establish them.

## Acceptance evidence still required

## L06 — Oyun öncesi saha denetimi (implemented candidate partial)

The worked example asks the learner to tap a loose ball bag inside the boundary, compare two possible responses, then move it to the marked storage area. Guided practice uses a second equipment hazard plus a simulated wet patch: equipment must move outside the play area; wet floor requires closing the area, stopping play, and notifying an adult. The learner separately explains how each response addresses the visible risk. Independent practice hides the model, changes both hazard positions, and adds a safe dry-floor/boundary decoy. No timer or random answer selection is used.

Deterministic rubric: 1 point for identifying both hazards and rejecting the decoy; 1 for matching both preventive actions; 1 for matching both rationales. Candidate independent credit requires 3/3, no hint, and no earlier error in that attempt. `E_SAFETY_FALSE_ALARM` routes to re-inspect visible evidence; `E_SAFETY_ACTION_MISMATCH` routes to compare hazard kind with the prevention; `E_SAFETY_REASON` routes to match rationale with risk. Corrections keep the attempt's error flag.

This is a candidate partial BES.6.5.1 activity, not a validated MEB task. It models two visible environmental hazards only. It does not verify physical-world hazard detection, adult supervision, equipment condition, weather, warm-up, technique, or a safely prepared real court. The 2025-marked source / 2026–2027 edition caveat and unverified MEB item rights remain open.

This is a design proposal only. Implementation still needs complete task inventory records, verified answer/rubric coverage, error-to-level wiring, Android tablet/SM-X810 touch evidence, unseen independent transfer and retest, and student/teacher review. No script or test was run for this design-only task.

## L07 — Taktiği incele ve onar (implemented candidate partial)

**Candidate mapping:** G6-BES-17 / BES.6.5.4, partial only. The official page/PDF/year and rights caveat is recorded in `curriculum/learning-outcomes.md`; this level adds no MEB question. It is a diagnostic-and-repair action that follows the existing L01 pass/open-space domain, so its distinction is comparing a proposed strategy, finding the actual blocker, and repairing/applying it before explaining the evidence.

**Worked example → guided:** the board shows a proposed pass crossing a defender and describes why that defender can interrupt the line. The learner then compares two actual board lines, chooses the flawed proposal and taps the defender that intersects it. The model hint is removed from the comparison and repair stages.

**Repair and application:** select a replacement receiver whose pass line avoids defenders, choose an open movement zone, then run the pass and movement animation. The visible board state changes as the ball and player move. The learner explains both the original blocker and the repaired open movement option.

**Independent same-board changed-defender attempt:** use a different defender arrangement, hide the worked example and plan labels, then require the same compare → identify evidence → repair pass → choose open space → apply → explain sequence. This is near transfer on the tactical board, not unfamiliar-context transfer.

**Deterministic rubric:** four criteria, each pass/fail: identify the flawed proposal, identify an actual defender intersecting its line, repair to an unblocked pass and open movement zone, apply the repair and explain it using both pieces of evidence. Independent credit requires 4/4 at hint 0 with no previous error in the attempt. A correction can complete practice but does not clear the error flag.

| Error | Feedback / repair route |
| --- | --- |
| `E_REVIEW_CHOSE_VALID_PLAN` | “Bu önerinin pas çizgisi açık. Diğer planı ve savunmacıların konumunu karşılaştır.” Retry the two-line comparison. |
| `E_REVIEW_MISLOCATED_BLOCKER` | “Bu rakip yakında olsa da seçilen pas hattına girmiyor.” Reinspect the exact top-to-receiver segment. |
| `E_REVIEW_REPAIR_INTERCEPT` | “Yeni pas çizgisi savunmacıya yaklaşıyor.” Rebuild the safe receiver choice using L01’s line comparison. |
| `E_REVIEW_REPAIR_COVERED_SPACE` | “Alıcı kapalı alana koşarsa takım alan kazanmaz.” Recheck movement-space choice with L01’s open/covered evidence. |
| `E_REVIEW_REASON` | “İlk çizgiyi kesen rakibi ve yeni açık hareket alanını birlikte açıkla.” Recompare both before/after board states. |

L07 remains an implemented candidate partial, not accepted BES.6.5.4 mapping or mastery. It does not demonstrate physical basketball performance or unfamiliar-context transfer.

## L02 prototype and source reconciliation

The game-local L02 dribble loop is a review-required candidate prototype: the learner selects adjacent open court cells, reads defender pressure, and builds a continuous route. Focused browser emulation verifies the authored interaction only. The global `docs/level-plans/GAME_LEVELS.json` row with the same ID is a generic guided pass/open-space task and remains `planned_not_authored`; the parent candidate has no outcome IDs. These two records are not treated as an accepted mapping. Current-year outcome/process validation, PE-specialist review of the basketball-specific dribble criteria, unfamiliar-context transfer, physical-skill evidence, MEB item rights, and device/learner gates remain open.

## L03 readable pressure evidence

The L03 5v5 board now places blocked-cell jersey badges away from the nearest player/opponent number and name labels. This was based on a reproduced overlap in the pre-fix L03 capture. The badge is tied to the same defender and cell; gameplay decisions and scoring are unchanged. Focused landscape touch E2E checks the non-overlap, changed defender, hidden route, rejection feedback, independent route and explanation; the L02 dribble prototype remains green. See `qa/acceptance.md` for commands and captures. Candidate only; mapping, unfamiliar transfer, SM-X810, learner/teacher and G6/G7 remain open.
