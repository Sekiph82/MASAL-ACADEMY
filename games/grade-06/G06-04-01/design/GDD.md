# My Daily Adventure — G6 Game Design

Status: mechanic audit and revision in progress. This document records the current design direction; it is not a G6 acceptance claim.

## 1. Player role

Masal explores a familiar school day and helps classmates by noticing English clues in rooms, announcements, notices and classroom routines. Cozy Room supplies the home base; classroom and visitor areas add school contexts. The player acts on evidence instead of receiving a sequence of unrelated quiz questions.

## 2. Core loop

Explore a place or artefact → listen, read or inspect → connect evidence to meaning → act in the world → observe the result and explanation → try a fresh example with less help.

For listening, the learner can replay an announcement without a timer. An answer is unavailable before the required audio event. Incorrect responses explain the relevant distinction and keep the task available for repair.

## 3. Session structure

Keep sessions short and saveable. The current 61-level inventory moves through home, classroom, visitor and school-life contexts, then expands into reading, vocabulary, grammar, writing and speaking preparation. Progression must not treat a model or repaired route as independent mastery. Transfer uses new context and reduced help.

## 4. Mechanics in the current build

| Mechanic | Player action | Learning consequence | Current evidence / limit |
|---|---|---|---|
| Room object use and school-context routing | Find and activate the desk lamp, then inspect and select a topic card on the classroom dispatch board | Moves from the home-room discovery to a school scene; an incorrect topic remains retryable, while the supported choice advances to evidence checking | L001 first-action QA uses projected mouse clicks on the library and assembly cards; manual Chrome inspection confirms the scene transition and unobstructed board. Panel options remain an accessible fallback. This only improves the opening route; later panel-heavy levels and physical SM-X810 remain open. |
| Evidence selection and comparison | Select in-world classroom clue cards | Classifies details; comparison requires both clues | L007 mouse and Chromium touch-emulation route |
| Responsibility evidence and action | Select table-book and open-shelf clues, then apply the inference by selecting the shelf | Connects the spoken end-of-reading routine to visible evidence, then changes the classroom from books left out to ready | L008 desktop mouse and Chromium touch-emulation route passed; physical tablet and human play remain open |
| Class-leader evidence and readiness chain | Select the class-list and flag clues on the board, construct their duty sequence, then decide how to keep an unready classmate with the group | Connects details from an independent announcement to the class-leader role and visibly marks both selected clues | L009 desktop mouse and Chromium touch-emulation route passed; the full route's audio is simulated in QA; physical tablet and human play remain open |
| Evidence-linked reflection | Select both the class-list and ready-group clues on the same board before choosing a personal thought or feeling | Distinguishes a meaningful linked detail from a striking but insufficient flag colour; preserves learner choice without storing personal reflection | L010 mouse route rejects flag-only and list-only evidence, then requires both clues; panel alternative remains; physical tablet and student learning remain open |
| Quiet-entry listening evidence | After hearing the announcement, inspect four physical clue cards on classroom desks; select quiet entry and class-list evidence, while clock and flag distractors remain retryable | Compares the full spoken instruction with two distinct classroom clues; selected evidence gets a persistent green pin and a wrong clue gets a persistent red pin until leaving the stage | L011 projected Chromium mouse clicks plus touch-emulation continuation; wrong clock clue remains on the same stage and visibly turns red; simulated audio-ended event, not physical SM-X810 |
| Visitor-guide role and evidence | Inspect the visitor badge, school pennant and lunch tray to choose a role; then inspect the new-student badge and garden map together | Applies the announcement's two linked details to a real responsibility and checks the decision against two spatial clues; incorrect role/evidence remains retryable and receives a red world pin, correct evidence gets a green pin | L012 mouse and Chromium touch-emulation route, including wrong lunch/banner choices and correct badge/map; audio completion simulated, not a cold-start route or physical SM-X810 test |
| Permission-request model recognition | Listen to and inspect the classroom-board examples; choose the pair-work permission request, then see two desks move into a pair arrangement | Connects the teacher-provided speaking-exam prompt to a concrete classroom action. Routine and lunch-request distractors stay retryable with context feedback; no speech or microphone is required. Official mapping is ENG.6.1.S2.a model recognition only; the exact permission wording is supplemental, not claimed as an MEB chunk. | L013 mouse and Chromium touch-emulation route, including incorrect routine/lunch selections, panel fallback and pair-desk world consequence; audio end is simulated, not physical SM-X810 or teacher/student acceptance |
| Positive-statement contour and meaning | Listen to a classroom sentence, choose its falling or rising path on the board, then select the matching classroom-rule card | Makes the sound contour and its meaning visible; wrong question and permission choices remain retryable with red board marks; panel is an equivalent route. The official target is positive-statement intonation, while P1.d/e spoken use is not assessed. | L014 mouse/touch-emulation QA route, simulated audio end; no physical SM-X810 or student/teacher acceptance |
| School intercom dispatch | Listen to the full announcement, then route it to an illustrated assembly, library or lunch station | Applies whole-item topic comprehension; wrong route explains why one detail is not the topic | L004 mouse/touch-emulation route; panel controls remain an accessible equivalent |
| Announcement schedule board | Replay the announcement, then place the heard time in WHEN and location in WHERE | Separates time from place details; wrong tokens remain retryable and correct details stay visible on the board | L005 mouse and Chromium touch-emulation route; audio-ended event is simulated |
| Independent event-plan reconstruction | Listen to a new announcement and place time, location and requested item in three labelled slots | Transfers careful detail listening to an unseen event and leaves a visible evidence record; wrong categories remain open without revealing the answer | L006 mouse and Chromium touch-emulation route; audio-ended event is simulated |
| Sequence construction | Add, reorder or remove information parts, then check the order | Makes order tasks require a constructed sequence | Shared mechanic; not yet a distinct world loop for every relevant level |
| Evidence/message workbench | Retain selected evidence or assembled message parts | Makes decisions visible for review | Shared panel state; does not substitute for learner-authored transfer |
| Lesson-panel actions | Read, answer, replay, request a hint, or move to the next step | Accessible alternative and scaffolding | Still present across the inventory; overuse is a game-wide weakness |

## 5. Learning progression

Model → guided practice → reduced support → independent task → transfer to an unseen context → separate assessment. A learner must show the target method or evidence; a correct guess or assisted response does not establish mastery. The 20 real MEB assessment items remain a separate, rights-verified target; none is currently rights-verified.

## 6. Error feedback

Explain the misconception in plain Turkish while the English target remains readable. Keep the level active after a wrong choice. Give a contrasting clue or method cue, then require a fresh response; do not reveal the answer and award independent credit for a repaired attempt.

## 7. Discovery and replay

Use context clues in the world to invite inspection and comparison. Replay should change the evidence arrangement or context while preserving the official learning target and answer rules. Current evidence does not establish varied replay across all 61 levels.

## 8. Art and sound

Preserve the source Cozy Room's warm wood, textured paper, rounded furniture, soft lighting and readable contrast. Classroom and visitor assets may change by context but keep the same palette, edge language, finish and lighting. Use scene props as learning evidence. Keep the mute control available; do not depend on colour alone for state.

## 9. Transfer

Use a new school or classroom situation after guided play. Ask the learner to produce or assemble the target evidence or message without a complete answer menu. For speaking and writing outcomes, prepared-choice selection is not enough to claim independent production.

## 10. Safety and constraints

No timer pressure, advertising, purchases, open chat, forced streaks, student identity collection, speech recording or machine speech scoring. The lesson panel stays in its own left column; the game world remains on the right. Physical SM-X810 acceptance is still open.
