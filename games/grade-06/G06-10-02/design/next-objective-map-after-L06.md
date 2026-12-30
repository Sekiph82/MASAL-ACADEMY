# Next objective after L06 — L07 diagnostic tactic repair candidate

**Decision:** The next explicitly planned inventory item is L07, an error workshop for pass and safe open-space movement. It can be a distinct playable interaction only if its central loop is **compare → diagnose → repair → apply**. It must not collapse into another receiver/space selection tutorial. Mapping to BES.6.5.4 is a partial candidate; this is not a new outcome claim or mastery evidence.

## Inventory and official source

- `docs/level-plans/GAME_LEVELS.json`, game `G06-10-02`, level 7: “Hata atölyesi: Pas ve güvenli boş alan hareketini planla görevine ait biri doğru biri hatalı iki çözümü incele; hatalı adımı onar.” Phase `diagnostic`, source `original_design`, task target 6, status `planned_not_authored`, ID `G06-10-02-L07`. The shared plan has no official outcome ID. Its L07 content repeats the L01 tactical domain, so the added distinction must be the learner’s diagnosis-and-repair operation, not new jerseys or coordinates.
- **Official current Grade 6 Theme 5 page:** [MEB, Beden Eğitimi ve Spor Dersi 6. Sınıf, 5. Tema: Hücum Oyunları](https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/708), checked 2026-12-29. BES.6.5.4 requires learners to identify a given tactical problem, propose a solution, and apply the selected tactic/strategy (page lines 88–91 in the current page). The teaching guidance asks learners to identify a problem, develop their own solution, and apply it; it also prompts reflection on other groups’ tactics (lines 134–138). This supports a tactic-review and repair lesson. The published page does not identify the school year.
- **Official program PDF:** [Beden Eğitimi ve Spor Dersi Öğretim Programı (5, 6, 7 ve 8. sınıflar)](https://tymm.meb.gov.tr/assets/pdf/beden-egitimi-ve-spor-tegm.pdf), cover marked 2025, printed pages 54–56 for Grade 6 Theme 5. Local candidate `G6-BES-17` records BES.6.5.4, school year 2026–2027 and this PDF hash `dbec49dfc51314d41b49370c3ed0d1df43df6ba36672329debf842dc584bf708`; the PDF itself does not name 2026–2027. `text_rights` remains `unverified`; no official assessment item or game-level approval is recorded.

## Proposed board loop

**Player promise:** “Bir taktik planındaki sorunu kanıtıyla bulur, daha güvenli seçeneği kurar ve tahtada denerim.”

1. **Worked comparison:** show two plans for the same 5v5 tactical problem. One direct pass line crosses a defender; the other is open. Animate both and explain interception risk. Learner marks the invalid plan and taps the defender intersecting its line.
2. **Guided repair:** show a flawed plan with an intercepted pass and a receiver who would enter covered space. Learner marks the failed step, then changes the receiver or movement target on the board and applies the repaired play. A correct-looking final layout without diagnosing the original error earns no repair credit.
3. **Faded cue:** keep the same action sequence but remove the animated highlight and verbal “blocked” label; learner uses only the board and a short prompt to identify and repair the flaw.
4. **Independent changed-context attempt:** change the defender arrangement and the teammate positions, hide all solution labels, and provide a fresh pair of proposed plans. Learner independently identifies which plan fails, taps the actual blocker/covered area, edits the route, applies it, and explains the change. This remains same-board tactical near transfer, not unfamiliar-context transfer.

The key is deterministic from the authored board geometry. An accepted attempt must identify the flawed plan, cite the exact visible obstruction, produce a line clear of every defender, move into a free area, and apply the repaired sequence. No answer is selected by random chance. No MEB question is authored or copied.

## Rubric and repair routing

Use four binary criteria: (1) identify the flawed proposal; (2) locate the actual defender/covered-space evidence; (3) repair to an open pass and movement option; (4) apply the repaired tactic and give a matching rationale. Candidate independent correctness requires 4/4, no hint, and no earlier error in that attempt. A later correction can finish practice but does not erase its diagnostic error.

| Proposed error code | Meaning and player feedback | Repair route |
| --- | --- | --- |
| `E_REVIEW_CHOSE_VALID_PLAN` | The chosen plan is open; compare the other proposal’s line and space before calling it broken. | Reopen the two-plan comparison, then inspect defender intersections. |
| `E_REVIEW_MISLOCATED_BLOCKER` | The selected defender does not cross the flawed pass line. | Return to line-to-defender evidence on L01 with a new alignment. |
| `E_REVIEW_REPAIR_INTERCEPT` | The replacement pass still crosses a defender. | Rebuild the receiver choice on L01 with a changed defense. |
| `E_REVIEW_REPAIR_COVERED_SPACE` | The receiver’s movement target remains occupied/covered. | Recheck open-space choice on L01 with another arrangement. |
| `E_REVIEW_REASON` | The explanation does not match the failed step or its repair. | Compare the blocked line/covered space and the corrected route; repeat rationale with a new layout. |

All errors would route to this repair scene first, with the relevant L01 concept available as a prerequisite. Do not award independence after an error and repair within the same attempt.

## Duplicate check and implementation decision

L01 creates a pass and open-space plan from scratch. L02–L03 build a dribble route. L04 sequences screen, cut and pass. L05 selects a shot window or open teammate. L06 inspects and mitigates virtual environment hazards. L07’s planned **diagnose and repair of candidate plans** changes the board operation and learning evidence: learners inspect an existing strategy, identify its failing step, and edit/apply a repair. It still reuses L01’s tactical concepts, court representation and pass geometry. Therefore it is a distinct interaction candidate, not a new tactical topic or new official outcome.

**Implementation decision:** L07 keeps all four central operations in a required board sequence: compare two suggested pass lines, choose the flawed plan, tap the actual defender intersecting that plan, repair the receiver and movement area, apply the play, then explain. It is therefore a distinct diagnostic operation that reuses L01’s tactical domain rather than a second receiver-pick tutorial. Independent practice changes defender positions and hides the worked example and plan labels. Unit/Playwright evidence is recorded in `qa/acceptance.md` and `reports/status.md`.

**Limits:** L07 remains a partial BES.6.5.4 candidate, not accepted outcome mapping or mastery. The independent phase is same-board near transfer, not unfamiliar-context transfer. The source edition/year caveat remains: the current official page and PDF were checked, but the PDF is marked 2025 and separate 2026–2027 applicability was not verified. No MEB question, item-rights claim, student-learning evidence, physical basketball evidence or approval is recorded.

