# Basketbol Koçu — curriculum provenance and opening-slice mapping

**Status: candidate mapping for review; not accepted and not a completion claim.** L01–L09 are candidate alignments only. L08 adds an independent safe-pass/open-space application on a changed same-board arrangement; L09 is guided tactical reposition-and-pass practice. Neither is unfamiliar-context transfer. No MEB exam items or student information are included.

## Official source verification

- **Current official grade/subject/theme page:** [MEB Türkiye Yüzyılı Maarif Modeli — Beden Eğitimi ve Spor Dersi 6. Sınıf, 5. Tema: Hücum Oyunları](https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/708). Checked 2026-12-29. The official 6th-grade program index lists this as Grade 6 Theme 5; the theme page names BES.6.5.1–BES.6.5.4 and describes basketball as an example offensive game.
- **Official program PDF:** [Beden Eğitimi ve Spor Dersi Öğretim Programı (5, 6, 7 ve 8. sınıflar)](https://tymm.meb.gov.tr/assets/pdf/beden-egitimi-ve-spor-tegm.pdf), cover marked **2025**, 97 pages. Checked 2026-12-29; downloaded bytes SHA-256: `dbec49dfc51314d41b49370c3ed0d1df43df6ba36672329debf842dc584bf708` (matches the local BES ledger hash). Printed PDF pages 54–56 contain the Grade 6 Theme 5 outcomes and teaching guidance (PDF zero-based pages 53–55).
- **2026–2027 annual-plan page:** [TYMM 2026–2027 Temel Eğitim taslak çerçeve planları](https://tymm.meb.gov.tr/taslak-cerceve-planlari/temel-egitim) states that the model applies in grades 1, 2, 3 and 5, 6, 7 in 2026–2027 and links the BES annual-plan workbook.
- **Linked annual-plan workbook:** the official ZIP contains `BEDEN EGITIMI VE SPOR (5-8. SINIF) TASLAK CERCEVE YILLIK PLAN +++.xlsx`. Its Grade 6 sheet is titled for 2026–2027 and lists BES.6.5.4 with components (a) identify the tactical problem, (b) propose a solution, and (c) apply the chosen tactic/strategy. The workbook is explicitly a draft and a footer references the 2025–2026 calendar. Therefore the official page establishes 2026–2027 grade applicability, while the workbook's draft status and year-footer discrepancy remain review caveats.
- **Applicable year:** current scope is 2026–2027. The Grade 6 Theme 5 source and annual-plan link are official; precise workbook finalization and game-to-outcome acceptance remain open.

## Relevant outcomes and process components

| Official code | Official intent (paraphrased) | Fit to this opening slice |
| --- | --- | --- |
| **BES.6.5.1** | Identify risks in offensive games and take preventive steps. | Adjacent/conditional: relevant if the lesson teaches safe spacing, boundaries, or safe play. The present virtual board does not establish physical safety competence. |
| **BES.6.5.2** | Distinguish offensive-game movement concepts, connect concepts to movement skills, and move in accordance with them. | **Candidate partial fit.** The board makes court space, player position, pass direction and movement into open space visible. Planning on a screen alone does not demonstrate physical movement. |
| **BES.6.5.3** | Perceive offensive-game skills, show their steps, and apply skills in different settings. | **Candidate partial fit only.** Board pass/dribble/shot choices and animations represent steps and changed scenarios. They do not establish physical execution or technique. |
| **BES.6.5.4** | Identify a tactical problem, propose a solution, and apply a selected tactic or strategy. | **Candidate partial fit.** L09 presents a blocked pass and open-space problem, asks the learner to reposition a teammate, apply the pass, and explain the two visible lane outcomes. Subject-specialist review, independent unfamiliar-context transfer and physical-performance evidence remain necessary. |

The official Theme 5 page’s process components are (a) identify the given tactical problem, (b) propose a solution, and (c) apply the chosen tactic/strategy. Its teaching guidance explicitly includes creating and moving into open space, possession, quick attack, and defense; it recommends a “what would you do?” prompt, group solution generation, practice, and showing the strategy in play. The theme’s assessment examples are observation forms, holistic rubrics, checklists, self-assessment, and performance tasks. The virtual tutorial can support observation of decisions, but cannot stand in for observed physical performance.

## Local ledger comparison and academic-transfer requirements

`curriculum/grade-06/outcomes/BES.json` records school year 2026–2027 and the same official PDF URL/hash. Its candidate entries `G6-BES-14` through `G6-BES-17` correspond to **BES.6.5.1–BES.6.5.4**; the short descriptions align with the official codes, but omit their process components and instructional/assessment guidance. The ledger has empty `game_level_ids` and `question_ids`, and `text_rights: "unverified"`. Its `verified: true` is ledger metadata, not evidence that this game mapping or question rights are verified.

`docs/ACADEMIC_TRANSFER.md` requires a worked teaching example, guided practice with error-specific feedback, reduced-help practice, independent work, and a separate unseen-context transfer task; it also requires item-level outcome analysis, new-variant retesting, and a licensed MEB source before presenting any item as official. L03–L08 add changed-defense/layout candidates, not unseen-context transfer. For tactical/physical skills, assessment must not infer physical basketball ability from board choices or animations. No real MEB question is copied or proposed here; no question source or permission is recorded. Rights to reproduce curriculum wording or any MEB assessment items have **not** been established by this mapping.

## Unverified items / limits

- The four code links above are candidates based on subject/theme alignment, not an approved game-to-outcome mapping. No implemented level establishes full BES.6.5.2, BES.6.5.3, or BES.6.5.4 mastery.
- No rights-cleared MEB assessment item, item-level analysis, independent unseen transfer result, or retest is evidenced here.
- This research verifies source text and alignment only; it does not accept the game, verify learner learning, or establish physical-device/student/teacher assessment evidence.

## L06 implementation note — partial candidate only

L06 adds a distinct pre-play virtual environment audit mapped only as a **candidate partial** to local candidate `G6-BES-14` / official BES.6.5.1. In the board, the learner identifies an equipment item inside the play boundary, relocates it outside the board, identifies a simulated wet-floor patch, closes that area and reports it to an adult, then explains each risk/action match. A changed-layout independent phase uses a different position for both hazards and a safe decoy. Deterministic wrong-action codes distinguish false alarms, mismatched prevention, and mismatched rationale.

This activity represents two visible environment risks and does not cover weather, warm-up/cool-down, technique, equipment inspection beyond the illustrated item, personal boundaries, or physical risk perception. A screen result cannot verify that a real court is safe or that a learner can act safely in a physical setting. L06 therefore does not establish physical safety mastery, full BES.6.5.1 mastery, or accepted curriculum alignment. The program edition/year caveat above remains: the MEB PDF is marked 2025; a separate 2026–2027 edition was not verified. No MEB assessment item is included and item rights remain unverified.

## L07 implementation note — partial candidate only

L07 adds a tactical diagnostic operation based on the planned error-workshop inventory: compare two authored pass proposals, identify the flawed one, point to the actual defender intersecting its line, replace the receiver, choose an open movement area, apply the play, and explain why the repair addresses the observed problem. The worked example names the line-to-defender relation; guided comparison follows; independent practice changes defender positions and removes the model. Wrong-plan, wrong-defender, blocked-repair, covered-movement, and mismatched-explanation errors are separately routed back to the corresponding pass-lane or open-space comparison.

This is a candidate partial alignment to BES.6.5.4 because it requires problem identification, proposing a repair, and applying that tactic. It reuses L01’s pass and open-space concepts; its different operation is diagnosing a proposed strategy before revising it. Its independent phase is same-board near transfer with changed defenders, not unfamiliar-context transfer, accepted curriculum alignment, student evidence, or full BES.6.5.4 mastery. The official 2026–2027 annual-plan page and linked draft Grade 6 workbook now support the year scope; draft status and the footer's 2025–2026 calendar reference remain review caveats. No MEB assessment item is included and item rights remain unverified.

## L08 implementation note — partial candidate only

L08 removes the worked example, changes the 5v5 arrangement, and requires the learner to identify an unobstructed pass, select the open movement lane, apply the pass/run, then select a rationale tied to the visible line and destination. Errors for an intercepted lane, a covered lane, and unsupported rationale route to L08. The activity is an independent same-board changed-arrangement near transfer. Because the representation is still the same tactical board and the rationale is selected from two options, it is not unfamiliar-context transfer, a full explanation, accepted outcome alignment, or BES.6.5.4 mastery. No MEB question is used; question rights remain unverified.

## L09 implementation note — partial candidate only

L09 is original game-owned activity content and does not reproduce an MEB question or assessment item. The local authoritative Grade 6 Theme 5 source defines BES.6.5.4 components as identifying a given tactical problem, proposing a solution, and applying the selected tactic or strategy. The L09 board presents a defender-blocked pass and movement into open space; the learner repositions player 6, chooses and applies the newly opened pass, and explains the open and blocked line evidence. This supports only a **candidate partial** mapping to `G6-BES-17` / BES.6.5.4 because the task is a guided virtual board scenario with a single authored arrangement and does not demonstrate physical basketball performance or independent unfamiliar-context transfer. No MEB assessment item is part of L09; item source and rights remain separate and unverified.

## Post-L09 L10 proposal — candidate only, not ledger mapping

The current official MEB Grade 6 Theme 5 page names basketball among offensive games and, under BES.6.5.2, discusses position, space, defense, quick/correct decisions, and timing. Its official process components are (a) distinguish offensive-game movement concepts, (b) relate movement skills to those concepts, and (c) move in accordance with the concept. One distinct candidate is therefore proposed as a **partial** `G6-BES-15` / BES.6.5.2 alignment: a full-5v5 help-defense state where the learner advances the ball to cause a visible help shift, starts a teammate’s run before recovery closes, applies a pass, and explains both defenders’ positions. A separate, unfamiliar handball-diagram task is proposed as transfer. Exact candidate mechanics, rubric, and error repair are in `design/l10-candidate-plan.md`.

This proposal does not update `game_level_ids`, `question_ids`, or shared `GAME_LEVELS.json`; it is not an accepted mapping, MEB item, physical-performance assessment, or implemented level. The global L10 row still describes an unspecific dribble-position task. Curriculum/PE-specialist approval is needed before implementation. No MEB question is copied; rights remain unverified.

### Local implementation update — 2026-12-30

The separate help-defense candidate described above was subsequently implemented as a **local review-required prototype** in the BK runtime and manifest. Its outcome remains proposed `G6-BES-15` / BES.6.5.2 only; the shared outcome ledger still has no `game_level_ids`, and the global L10 row remains unchanged. The gameplay E2E, unit, syntax, JSON and scoped build evidence is in `../qa/acceptance.md`. The prototype emits zero task and independent credit. It is not an accepted curriculum mapping, physical-performance assessment, MEB question or mastery claim. A PE/curriculum specialist still needs to approve the mapping, timing geometry, rubric and handball transfer. MEB item rights remain unverified.
