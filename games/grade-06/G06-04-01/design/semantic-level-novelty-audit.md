# G06-04-01 semantic level novelty audit — first unimplemented segment

Date: 2026-12-29
Scope: first planned levels after the ten currently implemented; source `design/full-level-plan.json`.

## Finding

- L011 (guided) and L012 (independent) both target ENG.6.1.L4.b and ask the learner to identify which quiet-entry evidence changed an initial prediction and give a supported reflection. Their main difference is support level and context label. That may be a valid scaffolding sequence, but the current plan does not specify a distinct decision, artifact, evidence operation, or transfer criterion for L012. Do not count both as two proven unique playable levels until that difference is authored and demonstrated.
- L013 is a model-recognition task for the teacher-provided permission-request speaking topic, mapped only to official ENG.6.1.S2.a. Its evidence operation is listening to a model, inspecting classroom examples and changing the room arrangement; it does not claim speech or pronunciation mastery. English-teacher review remains required.
- Structural `unique_design_signatures: 180` is not semantic evidence: the plan builder combines phase, context, and task-focus labels into a signature. It can report uniqueness while neighboring tasks repeat the same learner decision.

## Next action

Before implementing beyond L010, review the remaining plan in outcome/process-component groups. For each neighboring candidate, compare the student's decision, evidence transformation, artifact/world consequence, misconception repair, and independent-transfer criterion. Keep true scaffolding pairs linked to one learning objective and do not inflate the distinct-level count. Then revise the plan and validator so phase/context substitutions alone do not pass novelty validation.

## Current gate state

This is a sample finding for L011–L013, not a completed 180-row semantic audit. Curriculum teacher review, 0/20 MEB rights, student/teacher pilot, actual SM-X810, and G0–G7 remain open.

## Validator follow-up

`node games/grade-06/G06-04-01/design/validate-full-level-plan.mjs` now emits a semantic novelty screen keyed by official outcome, process component, and normalized mechanic operation. It explicitly treats phase/context substitutions as insufficient novelty evidence. Result: 17 repeated-operation groups across 180 candidate rows; L011/L012 are the first group. This is a review queue, not a claim that every flagged pair is invalid. Curriculum coverage remains 46/46 outcomes and 166/166 components; implementation remains 10, acceptance 0.

## Phase-pair interpretation

A follow-up read of all 17 flagged groups shows the rows are laid out as model/guided/independent sequences (or guided→independent pairs). The validator therefore flags candidate-level operations for review; it does not declare the rows duplicates. The plan may retain distinct progression levels only where concrete evidence shows each stage adds a different learner action, world consequence, error repair, or unseen transfer demand. Current plan text alone does not prove that distinction for every flagged group, so no extra level is accepted based on phase labels.

## L012 plan revision (2026-12-29)

The novelty review redesigned L012 to require an independent visitor-guide responsibility choice plus an exact supporting clue from a new announcement; a plausible role with unrelated evidence fails. This differs from L011's guided quiet-entry evidence and reflection. The candidate count after conservative grouping is 158, not an acceptance count.

## L011–L012 runtime follow-up (2026-12-29)

- L011 is a guided quiet-entry listening task: identify the combined quiet-entry/class-list evidence, then select an evidence-linked reflection. It awards no independent mastery.
- L012 is an independent transfer operation: choose the visitor-guide responsibility, then select the exact announcement clue. Independent credit is awarded only when both decisions are correct on the first attempt.
- `qa/learning-l011-l012.mjs` passed both visible touch transitions, both audio asset loads, wrong-answer feedback, and completion rules with zero JS errors. Audio-ended events were simulated; the test resumes from a staged L010 completion and is not a full student route or physical Android test.
- L011/L012 opening and active screenshots were inspected. Both use the Cozy Room composition/material palette and shared lesson card; L012 visitor-room density remains an open visual-quality task.
- Implemented count is now 12 / 180 planned; accepted remains 0. Human curriculum/content/audio review, device verification, new unseen transfer, and G0–G7 remain open.
