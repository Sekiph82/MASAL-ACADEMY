# Next playable objective after L05 — candidate map

**Decision:** Implemented as L06, a distinct board-based **candidate partial** for BES.6.5.1. This remains a mapping proposal, not an accepted outcome mapping, physical-safety assessment, or mastery claim.

## Official source and scope

- **Outcome:** BES.6.5.1 — “Hücum oyunlarında güvenli ortam oluşturabilme.” Process components: (a) identify risks that can occur while playing offensive games, and (b) take preventive measures against those risks.
- **Official Grade 6 Theme 5 page:** [MEB Türkiye Yüzyılı Maarif Modeli — Beden Eğitimi ve Spor Dersi 6. Sınıf, 5. Tema: Hücum Oyunları](https://tymm.meb.gov.tr/beden-egitimi-ve-spor-temel-egitim/unite/708). The current page names BES.6.5.1 and describes observing safe/unsafe situations, identifying risks, and defining preventive measures. Checked 2026-12-29.
- **Official program edition:** [Beden Eğitimi ve Spor Dersi Öğretim Programı (5, 6, 7 ve 8. sınıflar)](https://tymm.meb.gov.tr/assets/pdf/beden-egitimi-ve-spor-tegm.pdf), cover marked 2025. Grade 6 Theme 5 appears at printed pages 54–56. The repository BES ledger records school year 2026–2027 and the same source hash, `dbec49dfc51314d41b49370c3ed0d1df43df6ba36672329debf842dc584bf708`; the PDF itself does not state that school year.
- **Local candidate ID:** `G6-BES-14` in `curriculum/grade-06/outcomes/BES.json`; `text_rights` is `unverified` and its `game_level_ids` and `question_ids` are empty.

## Implemented board objective

“Oyun öncesi saha denetimi” asks the learner to inspect a top-down board, tap a visible equipment hazard and move it to storage, then tap a simulated wet-floor patch and close/report it. The learner matches each response to a rationale. The independent phase changes both hazard positions and adds a safe decoy. The proposed converging-route hazard is outside this implementation.

This is an environment-check and hazard-removal mechanic. It does not move the ball, create a pass, dribble, place a screen, choose a shot window, or assess real-world body technique. It should avoid suggesting that a virtual clearance proves the physical court is safe; actual activity still requires an adult’s inspection and judgment.

## Deterministic candidate rubric

Score the board artifact with three binary criteria (0/1 each):

1. **Detection:** mark every illustrated hazard and no safe decoy. Use distinct shape, line pattern and a text label as well as color.
2. **Prevention:** apply the matching action to each marked hazard (remove/relocate equipment; separate or redirect converging routes; block the simulated floor hazard and require it to be cleared before start).
3. **Evidence:** explain which visible risk each action addresses. A correct final layout with an unexplained or mismatched action does not earn this point.

Candidate independent credit requires 3/3 with no earlier error or hint. Wrong detection, mismatched action, and missing rationale have separate error codes; a repair does not erase an earlier error from that attempt. No MEB question or item bank is authored.

## Duplicate check and limits

L01 is safe-pass and open-space tactical planning; L02–L03 are dribble paths; L04 is screen→cut→pass; L05 is shot-window/pass evaluation. None inspects a pre-play environment or removes a hazard, so this objective is mechanically distinct from L01–L05. The generic GAME_LEVELS L06 pass/open-space task duplicates L01 and remains unimplemented.

The fit is **partial candidate alignment** only. The official process requires identifying risks and taking preventive measures, and its teaching guidance includes floor, equipment, weather, warm-up/cool-down, correct technique, material quality, and respect for personal boundaries. A board can represent selected visible environment risks; it cannot establish physical risk perception, technique, weather judgment, boundary-respecting behavior, or a safely prepared real court. A teacher/subject specialist must review the narrow scope before outcome mapping is accepted. No MEB question is reproduced, proposed, or described as rights-cleared.
