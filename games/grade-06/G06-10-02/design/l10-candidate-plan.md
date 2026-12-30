# L10 candidate plan — help-defense timing

**State: local review-required runtime prototype implemented; curriculum/PE approval remains open.** This prototype replaces the generic L10 dribble-position prompt, which overlaps L02/L03. The local manifest calls it `candidate_partial_review_required`; it does not populate the shared level inventory, accept a mapping, or claim mastery.

## Official source and proposed outcome

- Proposed partial candidate: local `G6-BES-15` / official **BES.6.5.2**, Grade 6 Beden Eğitimi ve Spor, 2026–2027, Theme 5 Hücum Oyunları.
- Official process components, paraphrased: (a) distinguish offensive-game movement concepts; (b) connect movement skills to movement concepts; (c) move in accordance with the concept.
- The current official Theme 5 page names basketball among offensive games and its BES.6.5.2 guidance includes position, space use, defense, quick/correct decisions and timing. This proposal isolates **timing movement and a pass around a help-defense shift**. It does not assess physical passing technique.
- MEB states that the Türkiye Yüzyılı Maarif Model applies to Grade 6 during 2026–2027. Its linked annual plans are drafts, so that caveat remains.
- Sources: [MEB Grade 6 Theme 5: Hücum Oyunları](https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/708), [MEB 2026–2027 Basic Education draft annual plans](https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim), [official PE and Sport programme PDF](https://tymm.meb.gov.tr/assets/pdf/beden-egitimi-ve-spor-tegm.pdf). Local source SHA-256: `dbec49dfc51314d41b49370c3ed0d1df43df6ba36672329debf842dc584bf708`.

## Distinction from L01–L09

L01/L08 compare pass geometry and open space in a static board state; L02/L03 trace a dribble path around pressure; L04 sequences a cut around a stationary screen; L05 compares shot/pass choices against a close-out; L07 diagnoses and repairs a proposed tactic; L09 repositions a teammate to open a pass. L10 instead makes **a moving defensive help response create and close a temporal movement window**. A learner must read a state change, trigger an off-ball movement in the window, and apply the pass. It is not another static safe-line choice.

## Player promise and guided mechanic

**Player promise:** “Savunma topa yardıma geldiğinde takım arkadaşımın koşusunu ne zaman başlatıp pası hangi anda vermeliyim?”

Retain the full 5v5 board, all ten visible/labeled players, and turn-based controls; no countdown or reflex requirement. The authored half-court scenario has a ball handler with one legal advance, a weak-side receiver, one defender who can help toward the ball, and a second defender who can recover toward the receiver.

1. **Worked example:** show three frozen board states: before help, after the help defender commits to the ball, and after the recovery defender closes the lane. Demonstrate that the useful interval is after help commits but before recovery closes. Explain the helper’s changed position and the receiver’s newly available movement line.
2. **Guided action:** the learner advances the ball handler one legal space. The help defender visibly shifts to contain the ball while the weak-side receiver remains guarded.
3. **Timing action:** the learner starts the receiver’s cut during the open interval, selects that receiver, and applies a lead pass. A successful attempt animates both the run and pass.
4. **Reason:** the learner marks the helper’s shift and the recovery defender’s position, then writes or draws a brief explanation. A correct route with an incompatible explanation is not clean credit.
5. **Independent transfer candidate:** remove the model and labels. Give a new unbranded overhead **handball** 3v2 diagram with a different orientation and geometry. Ask the learner to mark the help cue, start the off-ball run, draw the pass route, and explain why the chosen moment lies between help commitment and recovery. This transfers the movement/timing concept to a different offensive game; it does not assess handball rules or physical skill. Handball is named among the offensive-game examples on the official Theme 5 page.

## Candidate rubric

Four pass/fail criteria (4 total). Independent credit requires 4/4 with no hint or prior error:

1. Identifies the help commitment from the defender’s changed position, not from color or an answer label.
2. Starts the receiver’s movement after the help cue and before the recovery defender closes the lane.
3. Applies a pass through the resulting open lane and produces the visible receiver/pass consequence.
4. Explains both evidence points: the helper committed and the recovery defender had not yet closed the route.

The candidate answer key must be deterministic: test fixtures must establish that the early state is covered, the middle state open, and the late state covered. A basketball/PE specialist must review the state geometry and accepted explanation before this can be treated as a verified key.

## Candidate errors and repair

| Code | Observable mistake | Feedback and repair |
| --- | --- | --- |
| `E_HELP_CUE_MISREAD` | Treats a nearby defender as help without observing that defender shift toward the ball. | Freeze before/after states; ask which defender changed position; replay with no answer glow. |
| `E_HELP_CUT_EARLY` | Starts the receiver’s run while the helper still covers the lane. | Show the route crossing coverage; compare before-help and commitment frames; retry the same state. |
| `E_HELP_CUT_LATE` | Waits until the recovery defender has closed the route. | Show the recovery position blocking the lane; compare commitment and recovery frames; retry with cues, then fade them. |
| `E_HELP_REASON_REVIEW` | Executes the middle-window action but does not give a usable reason that connects both defenders. | Keep the result; prompt separate evidence marks for helper and recovery, then request a fresh reason. Repaired attempts retain the error flag. |

## Authorization boundary

This is original task design, not a copied or proposed MEB question. `G6-BES-15` currently has no `game_level_ids`; the parent BK candidate remains `candidate_unverified`; shared `GAME_LEVELS.json` L10 remains `planned_not_authored` and describes a different dribble-position task. The runtime was added only as an explicitly review-required local prototype; these shared records remain unchanged until the curriculum owner and basketball/PE specialist confirm the outcome and approve this task, geometry, rubric and transfer. The handball transfer also needs specialist review.

Prototype evidence is recorded in `qa/acceptance.md`: unit checks cover the early/available/late geometry in both diagrams; one landscape Playwright flow uses touch to advance, cut, pass and complete both candidate phases; the Vite build succeeds. Host completion events deliberately award zero task and independent credit. Separate open gates: specialist review of geometry/rubric/transfer, accepted curriculum mapping and year applicability, MEB assessment source/rights, teacher/student review, physical SM-X810 touch/performance/offline, Game-Anything/SDK integration, and G6/G7 acceptance.
