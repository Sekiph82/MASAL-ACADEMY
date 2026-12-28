# My Daily Adventure curriculum scope audit

Status: source scope checked; level design and instructional acceptance remain open.

## Assigned official scope

`docs/GAME_CURRICULUM_MAP_2026.md` assigns G06-04-01 to ENG.6.1 School Life and ENG.6.2 Classroom Life. The current MEB 6th-grade English pages describe those themes and their content frames:

- [School Life (ENG.6.1)](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752): school roles, routines, national days and celebrations.
- [Classroom Life (ENG.6.2)](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753): daily and study routines, classroom learning activities, cardinal numbers 100–500 and ordinal numbers 1–50.

Each theme lists the same 23 outcome families: L1–L4, P1, R1–R4, V1, G1, W1–W6 and S1–S6. The official process-component suffix counts per theme are respectively 4, 2, 7, 2, 5, 4, 3, 6, 3, 7, 10, 2, 1, 3, 4, 2, 3, 1, 1, 5, 4, 2 and 2, totalling 83 per theme and 166 for this game's assigned scope.

## Draft inventory check

`level-outcome-matrix.json` contains 135 automatically drafted rows and marks all 135 `review_required`. Its process-code set has 164 entries because ENG.6.2.S6.a/b were absent. `reviewed-level-candidates.json` now contains RC01–RC17, including ENG.6.2.S6.a/b; the union of both files names all 46 assigned outcome codes and 166 distinct process-component codes. This is a structural scope check, not proof that each process is taught or assessed well.

The combined 152 records are not 152 accepted or demonstrably distinct levels. A direct action-text audit found only 66 normalized actions across the 135 automatically drafted rows. Forty-five of those rows point remediation back to themselves. The automated rows remain unaccepted; the 17 hand-authored records are design candidates only. Current accepted level count: 0. Current playable level count: 0. Current teacher-reviewed count: 0. The 150–180 target must not be marked met until every row has a distinct learning objective and meaningful game action, an accurate rubric, a non-circular remediation mapping, and an unseen independent task, followed by content review and implementation evidence.

The English teacher's ten user-supplied exam prompts are mapped in `teacher-speaking-topics-levels.json` as two optional five-level sequences with ten separate repair levels. These add 20 proposed rows to the 152-record draft inventory above; they are practice topics, not MEB questions, and no speech/audio is required. The official pages explicitly support the broad School Life and Classroom Life theme frames. The exact grammar chunks for asking permission and using must/mustn't are not explicitly confirmed by those pages; those rows remain teacher-review candidates and must be marked as prompt enrichment if the official language list does not confirm them.

## Next review

Compare every component letter in both JSON files against the two official theme pages, then inspect each candidate's learning objective, language accuracy, game mechanic, answer/rubric, error mapping and independent task. Resolve the circular/self-referencing remediation IDs before accepting any row. Keep actual MEB-question rights separate; there are currently 0 rights-verified questions toward the separate 20-question target.
