# Basketbol Koçu — First playable design

## Status and player promise

This is a first playable slice, not a finished game or an accepted curriculum map. The approved screen and 5v5 board are the current presentation baseline.

**Player promise:** “Savunmacıların arasından güvenli pası seç, takım arkadaşına boş alan aç ve kararının sahada ne yaptığını gör.”

The tactical board is an active game surface. Players inspect a ball holder, five teammates, five opponents, visible marking links, pass routes and movement lanes. The game then animates the chosen pass and run. The virtual result does not claim to measure real basketball skill.

## First minute

1. **Opening:** the ERA Academy mark appears on a short loading screen, then the game explains the pass → movement → result loop and offers `Antrenmana başla`.
2. **Observe:** player 4 holds the ball; dashed links show which defender is marking which attacker.
3. **Model / hint:** `Örneği göster` demonstrates a safe route. The first hint asks the learner to compare a pass line with defender positions.
4. **Guided decision:** click an attacker. A line is drawn from the ball holder. A line crossing a defender is intercepted and explains why; player 8 is the open receiver for this scenario.
5. **Second decision:** select a movement lane. The covered lane explains the risk; the clear lane preserves space.
6. **Visible consequence:** `Sahada uygula` animates the ball, possession change and receiver's run into the selected lane. A result explains how the run creates another pass option.
7. **Recovery:** the learner can rebuild the route. This slice has no time limit, score penalty or random reward.

## Core and progression loops

- **30-second loop:** scan the court → predict an interception → choose a receiver → choose space → watch the play → compare the result with the prediction.
- **Current short session:** L01 guided play now leads through L02–L09: dribble, changed-defense route, screen/cut/pass, shot window, safety audit, tactical diagnosis/repair, an independent changed-arrangement pass/open-space task, and guided teammate repositioning to open a pass lane. L08 remains same-board near transfer. L09 is a candidate partial BES.6.5.4 alignment only; no mastery skip or accepted curriculum mapping is claimed.
- **Future progression constraint:** new stages must change the tactical problem (for example defender pressure, a moving teammate, or an obstructed lane) and preserve the student's ability to explain the choice. Replacing jersey numbers or coordinates alone is not a distinct level.

## Interaction and feedback

| Player action | World response | Learning feedback |
| --- | --- | --- |
| Select an attacker | Route line appears from the ball holder | Defender intersection is visible; an intercepted route explains that a defender can cut it |
| Select a movement zone | Movement route appears | A covered zone reports that the receiver would be pressured; an open zone advances the play |
| Apply the plan | Ball travels, player receives and runs | Result connects the pass and run to a new passing option |
| Rebuild the route | Initial tactical state returns | Learner can compare another attempt without loss or time pressure |

The board uses labeled teams, jersey numbers, dashed marking links and distinct route styles; meaning is not conveyed by color alone. Current feedback and progression are one guided task only.

## Art direction

- Keep a high-contrast, warm hardwood board against a deep teal interface. ERA attackers share one light-blue jersey; opponents are coral. Lime marks the current choice and successful route. Team membership remains readable from labels and placement even without color perception.
- Use small original vector athletes scaled to fit 5v5. Keep jersey numbers, labels, body silhouettes and touch targets readable at the target tablet size. Marking links must remain visible between opposing pairs without crossing through labels.
- Preserve the approved opening and layout. The first high-motion moment is the pass and run; the animation is localized and follows the actual chosen route. Reduced-motion mode completes the same state transition without prolonged motion.
- Further character styling is pending the owner's numbered avatar-presentation choice. Do not infer gender from a name or use the attached class roster.

## Curriculum, phases and acceptance gaps

- Candidate outcomes in `curriculum/learning-outcomes.md` are not accepted game mappings. The official 2026–2027 annual-plan page links a Grade 6 draft workbook; its draft status and 2025–2026 footer discrepancy remain review caveats.
- L03 and L04–L08 include independent same-board variants, but no unfamiliar-context transfer task or separate MEB assessment phase exists. L09 is guided board practice. Do not call the game G6/G7 accepted.
- There is no rights-cleared MEB item in this slice. Do not label authored tasks as MEB questions.
- Platform SDK profile behavior was tested with a synthetic same-origin profile only. Real platform, Android SM-X810, offline restoration of L08, audio, performance and student/teacher review remain separate gates.

## Fun check (current observation)

- First minute is playable with visible controls and a short loop: **yes for the current desktop preview**.
- Learner makes at least two meaningful decisions: **yes** (receiver and movement lane).
- Correct decisions visibly affect the world: **yes** (pass and run animation).
- Mistakes explain a tactical consequence: **yes for the current two rejection paths**.
- A repeat attempt creates a meaningfully different situation: **partial** (L03, L04–L08 use changed arrangements or tactical problems; L08 changes the player/defender placement).
- Independent play and transfer to a changed defensive pattern: **partial** (same-board changed-defense/arrangement attempts exist; unfamiliar-context transfer does not).
- Tablet acceptance and real student interest: **not verified**.

The game is not accepted as a full game on this evidence. The board is more than a question overlay because the tactical relationship drives the action, but replay depth, independent transfer, platform integration and human/device evidence are still missing.
