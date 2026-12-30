# Basketball Coach inventory gate after L09

**Decision:** no new academic level is added. Continue with an existing gameplay quality issue until a distinct, current source-backed objective is authorized.

## Inventory checked

- `docs/level-plans/GAME_LEVELS.json` contains 21 generic BK candidate entries, with `task_inventory_status: planned_not_authored` and an empty game-level `outcome_ids` list. The inventory is a design candidate list, not evidence of 21 approved curriculum levels.
- Entries 10–12 repeat “Top sürme kuralına uygun pozisyonu ayır” across guided, diagnostic, and independent phases. The game already has L02’s guided dribble route and L03’s changed-defender independent route. Adding another dribble entry now would extend a family already present without establishing a distinct source-backed target.
- Entries 13–16 broadly ask for tactical/rule reasoning in a new position. Existing L05 shot/pass choice, L07 tactic diagnosis and repair, and L08 independent pass/open-space reasoning already cover adjacent board decisions and rationales. The generic entries provide no official outcome ID, concrete new representation, accepted rubric, or distinct repair mapping that would establish a new objective.
- Entries 17–20 are broad mixed, repair, transfer, and retention prompts without an authored BK task specification or outcome mapping. Entry 21 is explicitly `pending_source_rights`; no MEB item or reproduction permission is recorded.
- The game-local `design/levels.json` ends at L09. L09 is recorded as a `candidate_partial` alignment to `G6-BES-17` / BES.6.5.4 because its original board task includes a visible tactical problem, a proposed reposition, an applied pass and line-based explanation. The generic global candidate inventory has no game-level outcome IDs; this local partial candidate does not claim accepted mapping or mastery.

## L10 recheck

The generic `G06-10-02-L10` candidate is labeled “Rehberli görev: Top sürme kuralına uygun pozisyonu ayır” with `task_status: planned_not_authored`; the parent game has no outcome IDs. It repeats the dribble family already represented by game L02 guided route and L03 independent changed-defender route, and it has no game-owned mechanic, task examples, answer/rubric, error mapping, or distinct authorized 2026–2027 outcome source. The authored game inventory and runtime ready list remain L01–L09. Therefore L10 is blocked from implementation/mapping by missing distinct scope and authored task evidence; no level or curriculum claim is added.

## Remaining post-L09 candidate rows

Re-read all `G06-10-02` rows 11–21. None has populated level `outcome_ids` or process/outcome identifiers, a verified answer/rubric, or specific error-to-repair mapping; each remains `planned_not_authored` except L21 (`pending_source_rights`). L11–L12 repeat the L02/L03 dribble family. L13–L16 say only “new position” strategy/rule reasoning and reuse generic model/guided/diagnostic/independent templates without a specified basketball state or distinct decision target; they overlap L05/L07/L08/L09. L17–L20 are generic mixed, repair, transfer and retention prompts with no task instances, rubric or official source. L21 cannot proceed until an authorized MEB source and item rights are documented. No post-L09 row currently meets the requested evidence gate.

Safe next steps: keep the authored game at L01–L09; request a distinct current 2026–2027 BES learning outcome with official source/version and process components from curriculum review; then author exact task variants, verified rubric, misconception/error-to-repair mapping, and independent transfer evidence against that objective. For L21, separately verify an authorized MEB assessment source and rights before reproducing any item. Physical Tab S9+, teacher/student and pilot acceptance gates remain independent of this source inventory.

## Current checkpoint

L09’s move/pass interaction now supports pointer, touch, and sequential keyboard activation. A Chromium E2E run initially reproduced `TypeError: group.click is not a function` when Enter activated the SVG teammate. Keyboard activation now invokes the same handler as pointer activation, and focus is handed to the next relevant control after each redraw. The full movement/pass/rationale/finish flow passed on all eight configured emulated tablet viewports. This is browser automation evidence, not screen-reader, Android device, student, or physical-skill evidence.

## Next gate

Keep L09 at candidate-partial status pending subject-specialist review. It is guided virtual board practice on one arrangement, not physical performance or independent unfamiliar-context transfer. Do not add a generic next level: the remaining inventory has no distinct authored task/outcome mapping. MEB assessment remains separate and requires item source and rights verification. Physical SM-X810 and student/teacher validation remain open.

## Official 2026–2027 source check for the post-L09 L10 row — 2026-12-30

The current official TYMM Grade 6 Theme 5 page lists four learning outcomes. For the global L10 candidate, the two plausible but distinct outcomes are:

- **BES.6.5.2 — Hücum oyunlarına ilişkin hareket kavramlarını uygulayabilme:** (a) distinguish movement concepts in offensive games; (b) connect movement skills to movement concepts; (c) move in accordance with the movement concept.
- **BES.6.5.3 — Hücum oyunlarına ilişkin hareket becerilerini sergileyebilme:** (a) perceive offensive-game movement skills; (b) show the steps of those skills; (c) apply them in different settings.

These are the official page’s process components, paraphrased; the official Theme 5 page is [MEB TYMM, Grade 6, Theme 5](https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/708). The official program PDF is marked 2025; local ledger hash is `dbec49dfc51314d41b49370c3ed0d1df43df6ba36672329debf842dc584bf708`. MEB’s official annual-plan page says the model applies to Grade 6 in 2026–2027 and labels the linked plans as drafts; its year applicability is verified, while draft/finalization caveats remain ([annual-plan page](https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim)).

The exact `GAME_LEVELS.json` L10 row is `G06-10-02-L10`, phase `guided`, `v7_level: 3`, task “Top sürme kuralına uygun pozisyonu ayır”, `task_target: 9`, and `task_status: planned_not_authored`. It carries no `outcome_ids`, task instance, answer key, analytic rubric, error codes, repair map, or transfer variant. The parent BK candidate has `outcome_ids: []` and `task_inventory_status: planned_not_authored`; the local outcome ledger lists BES.6.5.2 / `G6-BES-15` and BES.6.5.3 / `G6-BES-16`, but both have empty `game_level_ids` and `text_rights: unverified`.

The wording “dribble-compliant position” does not resolve whether L10 is about (i) movement-concept/position decision under BES.6.5.2 or (ii) observing and showing basketball dribble skill steps under BES.6.5.3. The current official source’s BES.6.5.3 teaching example gives detailed steps for a soccer pass, not a basketball dribble; transplanting those steps would be unsupported. Existing game L02/L03 already cover guided and changed-defense dribble routes, so a new runtime implementation also needs an authored distinction from that loop.

**Decision:** no exact L10 mapping, rubric, error-repair loop, transfer design, or runtime behavior is added. This is not because the official outcomes are absent; it is because the official source plus generic plan row do not specify which outcome/task relationship is intended or provide the basketball-specific criteria needed to verify a learner response. Next actionable request for the curriculum/PE specialist: choose BES.6.5.2 or BES.6.5.3 as the intended primary outcome (or state a source-backed relationship), verify the 2026–2027 applicability/caveats, and provide or approve the basketball-specific observable task steps, success/error rubric, repair routing, and genuinely different transfer context. Then populate the L10 row’s exact outcome ID and task evidence before runtime implementation. Do not add MEB assessment items without separate source-rights verification.

## Post-L09 candidate qualification matrix — 2026-12-30

Checked all twelve global candidate rows L10–L21 against `GAME_CONTRACT.md` (level `outcomeIds`, explicit error codes/error-to-level, phase and evaluation evidence), the Grade 6 Theme 5 source, the local BES outcome ledger and authored runtime design. **No row qualifies as the next implementation task.** Every global row has an empty/missing `outcome_ids`; 11 are `planned_not_authored`, and L21 is `pending_source_rights`.

| Rows | Current plan operation | Qualification result |
| --- | --- | --- |
| L10–L12 | Dribble compliant position: guided, diagnostic, independent | No exact BES outcome or basketball step/task/rubric/error mapping. Repeats current L02 guided and L03 changed-defense dribble routes. L10’s candidate outcome could be .5.2 or .5.3; no specialist selection. |
| L13–L16 | Generic new-position strategy/rule: model, guided, diagnostic, independent | No specified court state, decision target, official outcome/process ID, verified rubric or error-to-repair path; overlaps L05, L07, L08 and L09 board decisions. |
| L17 | Generic mixed independent task | No concrete task instance, included-rule selection, outcome ID or analytic rubric. |
| L18 | Generic repair lab | No authored misconception, wrong attempt, verified correction, outcome or return-level mapping. |
| L19–L20 | Generic transfer and retention | No unseen context/task stimulus, response product, scoring rubric, scheduled delay or outcome ID. They cannot substantiate academic transfer as currently written. |
| L21 | MEB assessment | Explicitly pending source rights; no source item, item-level outcome mapping, key, rights record or equivalent retest. |

The outcome ledger has candidate entries G6-BES-14 through G6-BES-17 for official BES.6.5.1–.5.4, but `game_level_ids` is empty and text rights are unverified for each. Game-local L09 has only a `candidate_partial` BES.6.5.4 reference; it is not accepted mapping and does not authorize the global plan rows. The current runtime/design list remains L01–L09.

**Action to reopen:** curriculum/PE specialist must identify the exact primary official outcome and component(s) for a distinct post-L09 task, verify applicability for 2026–2027, and supply an approved concrete task, solution criteria/rubric, misconception/error-to-repair route and novel transfer variant. The owner then records the outcome ID in the plan and local design and checks its distinction against L01–L09. L21 separately requires item source and reproduction-rights evidence. Until those inputs exist, keep post-L09 rows blocked/planned and do not implement or claim mapping.

## Official 2026–2027 MEB clarification recheck — 2026-12-30

Reopened the exact L10 task against the current MEB Theme 5 page and current annual-plan page. The current 6th-grade Theme 5 lists BES.6.5.2 (distinguish offensive movement concepts; relate skills to concepts; move accordingly) and BES.6.5.3 (perceive offensive movement skills; show their steps; apply them in different settings). Theme 5's BES.6.5.2 teaching guidance explicitly includes basketball, positioning/space use, defense, decision and timing. Thus L10's phrase “Top sürme kuralına uygun pozisyonu ayır” has a stronger surface fit to BES.6.5.2 than to BES.6.5.3. This is a candidate interpretation only: the global L10 row remains a generic `planned_not_authored` template with empty `outcome_ids`, no specified legal/illegal board states for the supposed dribble rule, no basketball-specific success/error rubric, no repair loop and no independent transfer. BES.6.5.3 instead calls for skill-step performance and application in different settings; its page example describes soccer passing steps, not the proposed basketball task. The official 2026–2027 annual-plan page states Grade 6 implementation but labels its plans drafts. Source pages: https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/708 and https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim.

Decision remains blocked. The official text narrows the likely candidate toward BES.6.5.2 but does not make the generic row an authorized game-level mapping or define the basketball task/rubric. A PE/curriculum specialist must select/confirm the primary outcome and approve the observable dribble-position examples, success/error criteria, repair mapping and a distinct transfer task; then the plan row can be populated before implementation. No MEB assessment item or rights claim is involved. No L10 code or mapping was added.

## Source-backed alternative L10 proposal — 2026-12-30

The previous section remains accurate for the generic dribble-position row: it is not implementable as written. A separate candidate is now documented in [`l10-candidate-plan.md`](l10-candidate-plan.md): a full-5v5 help-defense timing decision, proposed as a **candidate partial** alignment to `G6-BES-15` / BES.6.5.2. The current official Theme 5 page names basketball and its BES.6.5.2 guidance includes timing, position, space and defense; the outcome components are distinguishing movement concepts, relating skills to concepts, and moving accordingly. The proposal adds a distinct turn-based help-commitment/recovery-window action and a handball-diagram transfer candidate. This is design-only, not an accepted mapping or an authorized runtime task. The shared L10 row, outcome ledger, and runtime remain unchanged. Curriculum owner and basketball/PE specialist approval of the outcome, deterministic state, rubric, and transfer is required before implementation. The annual-plan page confirms Grade 6 applicability for 2026–2027; the linked annual plans remain drafts.
