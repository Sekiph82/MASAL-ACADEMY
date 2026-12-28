# G06-04-01 — game-wide visual audit

Date: 2026-12-28
Scope: every image and rendered visual in My Daily Adventure, across implemented and planned levels.

## Binding target

`games/grade-06/G06-04-01/design/visual-consistency-contract.json` already sets the correct game-wide scope: 3D places, characters, props, textures, learning cards and diagrams, illustrations, icons, buttons, HUD, feedback, previews and thumbnails. Educationally relevant place and prop arrangements may change, while the full Cozy Room authored style, palette, materials, lighting, camera scale and interface family stay consistent. This is the acceptance target, not a requirement to make all levels show an identical scene.

## Evidence inspected

- Existing `qa/visual-consistency-review.json`: 10 implemented levels have opening and active captures at 1400x876; 0 levels are accepted. The review itself says it does not cover all animation frames, transient feedback, all resolutions, or asset provenance.
- `qa/level-L008-active-1400x876.png`: classroom furniture uses the shared warm wood palette, but its shape and grain differ from the rounded, lower-contrast source-bedroom furniture.
- Side-by-side qualitative review of `qa/source-baseline-1400x876.png` and the L008 active capture (both 1400x876): the warm wood palette and top-left glass HUD carry through, but the classroom has more angular/block-like desk and board silhouettes and a stronger, more repetitive wood grain than the softly rounded source-bedroom furniture. This is a real style-consistency gap, not a pixel-matched comparison: the screenshots show different rooms and camera views. The classroom's education-specific layout is valid variation; its shape language and surface-detail scale still need to be brought closer to the source art.
- Code confirms a likely source of the grain difference: `classroom.js` student desks/board use `addBox` with a default 0.012 radius; their shared `M.woodLight/M.woodMid/M.woodDark` maps in `materials.js` are generated at wood contrasts 0.95/1.0/1.1. Original `furniture.js` bedroom oak instead uses pale wood at contrast 0.58/0.62, with rounded bed/headboard forms (up to 0.05 radius). These values support the visual observation; they are not a substitute for a matched render after correction.
- Additional active captures L002 and L004-L010 show the same classroom base environment. Its angular desks/board and stronger wood grain are a shared gap across those eight implemented levels, not an L008-only issue. L003 is a separate gap: at 1400x876 its visitor-scene capture has a sparse table and two simple wall displays, with much lower authored prop detail than the Cozy Room source bedroom. L001's sampled states use the current bright-study teal palette and home-room material language; teal alone is not a style gap because it is also present in the matching Cozy Room bright-study art-direction reference. This supports only sampled states, not full-level acceptance.
- `source/src/learning.js`: lesson model strings include emoji markup, but `showModel()` immediately removes `.lesson-model-icon` before it can display; `addAction()` also strips pictographs from answer labels. Sampled runtime captures show no platform emoji. The earlier emoji-as-visible finding is withdrawn; retain this only as a code maintenance check if that removal behavior changes.
- Runtime path is confirmed: `game/index.html` loads `game/style.css` and `game/bundle.js`. `source/build.mjs` rebuilds only `game/bundle.js`; it does not copy a stylesheet. `source/src/main.js` does not import CSS, so `source/src/ui/style.css` is not on the current build path. That file differs from the runtime `game/style.css` in its visual tokens and choice-button treatments and is a stale/parallel maintenance risk, not the CSS currently rendered by `game/index.html`.
- `qa/record-visual-review.mjs` validates PNG signature/dimensions and hashes captures, but hard-codes every level to `consistent_with_shared_cozy_room_style` and the report to `captured_states_consistent_pending_human_quality_acceptance`. Rerunning it would overwrite the manual L002-L010 gap findings in `qa/visual-consistency-review.json`. Its output is capture inventory only; it is not a visual comparison/acceptance tool.

## Runtime visual source map

| Visible surface | Current source of truth | Review need |
|---|---|---|
| 3D renderer and camera | `source/src/core/renderer.js`, `source/src/main.js` | Match player scale, exposure, outline/shadow and framing across home/classroom/visitor locations and tablet resolutions. |
| Room, classroom and visitor environments | `source/src/world/room.js`, `classroom.js`, `visitor-hall.js`, `furniture.js`, `decor.js` | Compare material finish, prop detail and lighting against the original Cozy Room source reference in each location. |
| Shared geometry/material/texture vocabulary | `source/src/world/kit.js`, `materials.js`, `textures.js`, `lighting.js` | Inventory generated geometry and procedural textures as authored visuals; validate each visual family and its provenance. |
| Characters, plush props and animated feedback | `source/src/game/game.js` | Review normal movement, hidden/disabled states, turn motion, glow/confetti and success feedback in motion. |
| HUD and global game controls | `source/src/ui/hud.js`, runtime `game/style.css` | Review ERA logo, title/mood chip, sound/pause, control glyphs, focus/pressed states and small-screen scaling as one UI family. |
| Lesson panels, examples, answer choices and corrective feedback | `source/src/learning.js`, runtime `game/style.css` | Replace or explicitly style-match platform emoji; review wrong/correct/complete panels and text hierarchy against the 3D world. |
| Tablet movement and look controls | `source/src/tablet.js`, runtime `game/style.css` | Check icon language, touch sizing, pressed feedback, swipe hint placement and obstruction of lesson/world targets. |
| Standalone visual files | `game/assets/era/logo-era.webp`, `game/favicon.svg`; Quicksand WOFF2 in `source/src/ui/fonts/` | Record provenance and verify appearance in boot, HUD, browser tab and actual built page. |
| Runtime package | `game/index.html`, `game/bundle.js`, `game/style.css` | Capture/review the built and served files, not source modules alone; compare the hosted ERA hashes before claiming parity. |

The current game `assets/` directory contains the ERA logo image and audio files; the room furniture, plush characters, signs and many textures are built in code rather than separate image files. Therefore an image-file-only review would miss most of the visuals.

## Current conclusion

The game-wide contract already includes all visuals, but the evidence does not establish that all current visuals satisfy it. The prior `consistent_with_shared_cozy_room_style` result is limited to sampled opening/active captures and is not a whole-game visual acceptance. Keep accepted level count at 0 until the asset, UI, animation and runtime-state audit is complete.

| Captured scene family | Levels | Current visual verdict |
|---|---|---|
| Cozy Room bedroom | L001 | Sampled opening/active views fit the current bright-study Cozy Room palette and room language; no specific gap established in these states. Other runtime states and full-level quality remain unaccepted. |
| Classroom | L002, L004-L010 (8 levels) | Shared geometry/material gap: desks and board are more angular and wood grain is more prominent/repetitive. Rework and matched recapture needed. |
| Visitor scene | L003 | Current active camera view is sparse compared with the source room's authored detail density. Rework/scene-detail review and recapture needed. |
| Shared UI, effects and controls | All implemented levels | Captured in the opening/active pairs, but no complete state-by-state visual acceptance for errors, success, pause, transitions, animation or target resolutions. |
| Planned levels | L011 onward (170 candidates) | No runtime visual evidence; the binding contract alone is not acceptance. |

## Exact screenshot-state coverage

`qa/learning-touch.mjs` writes the current “opening/active” pairs at different lesson stages, so “active” is not one comparable interaction state. The verified screenshot points are:

| Level | Opening capture | Active capture | Extra capture |
|---|---|---|---|
| L001 | `find-lamp` | `match-event` | — |
| L002 | `classroom-clues` | `classroom-complete` | — |
| L003 | `visitor-clues` | `visitor-complete` | — |
| L004 | `listening-topic-ready` | `listening-topic-answer` | — |
| L005 | `listening-details-ready` | `listening-details-time` | — |
| L006 | `listening-transfer-ready` | `listening-transfer-time` | — |
| L007 | `listening-meaning-prediction` | `listening-meaning-compare` | — |
| L008 | `responsibility-ready` | `responsibility-infer` | — |
| L009 | `leader-ready` | `leader-order` | — |
| L010 | `reflection-thought` | `reflection-evidence` | `reflection-complete` |

The touch replay exercises mistakes and recovery in code, but does not save matched screenshots of wrong-answer feedback, pause/resume, transient effects or animation. Captures are useful scene evidence; they are not a complete visual-state gallery.

## Refreshed visual review after full local touch replay — 2026-12-28

The full `qa/learning-touch.mjs` route regenerated opening and active screenshots for L001-L010 from the current worktree build at `?q=low`, 1400x876, DPR 1. I inspected all 20 refreshed captures against `qa/source-baseline-1400x876.png`. `qa/visual-consistency-review.json` now records the refreshed hashes and current style findings; L001 is also marked as a gap. The test uses Chromium touch emulation and simulated audio timeline, not a physical Android tablet. Current local game sources are uncommitted and this is not the hosted ERA package.

The repeated class setting still carries the strongest grain and angularity gap across L002 and L004-L010; L003 remains sparse. L001's teal wall is not treated as drift because the current bright-study Cozy Room art-direction reference uses the same palette; the sampled home states fit the shared room language. The cream lesson card, warm choice buttons, purple touch controls and HUD form a consistent shared interface family across the captures. This review covers those 20 opening/active snapshots only: it does not accept unshown incorrect/correct feedback, pause, transient effects, animation, all device sizes, provenance or the 170 unimplemented candidates. Accepted level count remains 0.

## Required owner follow-up

1. Inventory every runtime visual source, including generated/inlined renderer geometry, textures/materials, SVG/emoji/icon sources, CSS, overlays, touch controls, success/error effects, previews and thumbnails.
2. Resolve the runtime `game/style.css` and currently unused `source/src/ui/style.css` ownership; either remove/update the unused duplicate under the game owner's normal change process, or make the build explicitly generate one canonical stylesheet. Verify the deployed ERA asset hash against the resulting worktree files.
3. Correct the capture-recording helper so it cannot assign a visual verdict from image presence/hash alone or erase a manually recorded gap. Keep screenshot integrity validation separate from visual review.
4. Review every implemented level at opening, active, incorrect answer, correct answer, completion, pause and touch interaction states. Capture matched tablet-landscape views and animation or moving footage where relevant.
5. Keep the source game's cozy 3D material language throughout. For classroom props, retain the teaching layout but compare against the source furniture's rounded edge profile and pale-oak contrast before adjusting classroom shape and grain scale. Profile roughness/shadow softness in the rendered shot instead of changing all material constants blindly. Give the visitor scene enough authored, textured detail to read as another Cozy Room location. Preserve strong readable contrast and more vivid age-appropriate accents without introducing an unrelated art pack.
6. Extend the asset provenance manifest and record per-level results only after the matched captures and human quality review. Do not infer visual acceptance for the other 170 planned levels from a shared contract.

## Authority and scope

The root project `AGENTS.md` says Claude Code is the sole game developer. This document is an audit/handoff only; it makes no gameplay, asset, CSS, bundle, commit or deployment changes.

## Live ERA opening view — 2026-12-28

Opened the hosted ERA route `https://era-academy.eraacademy.workers.dev/?oyun=G06-04-01` in Chromium and entered the game. The live opening lesson shows the desk-lamp room and the learning card/control UI together. Its visible instruction is “Turn on the desk lamp to reveal the school clues”; the screen also offers the tablet Use action and swipe-to-look guidance. This confirms the live route is showing the My Daily Adventure room lesson, but it is only a single opening scene and does not establish all-level or all-state visual consistency. The sampled live bedroom uses the cozy room look; the classroom and visitor scene gaps recorded above remain unresolved. No production files were changed.

Continued the live L001 flow: desk lamp activation revealed the guided example and clue-pair question; a wrong choice displayed explanatory text and kept the learner in a retry step. These live views show the cream lesson card, warm answer buttons, world HUD and room together. The 1280x720 live view has a card covering much of the left side of the room, so target visibility should also be reviewed at the binding tablet profile; this is an observation to assess, not a confirmed usability failure. These browser views were inspected but not saved as reproducible QA artifacts, and they cover neither L001 completion nor other levels' states.

## Hosted package parity — 2026-12-28

Fetched the live game's own `index.html`, then hashed the referenced `bundle.js` and `style.css` bytes against the current worktree package. CSS matches (`f8514da3e9503c39f0e58f58d81fccbb1463ec6d43643fb14149d746e8bb813d`). Bundle does not: local `fd7f3259e9590a01a80e59c42eb2295b968428f6302408d103ac9923deea20ae`; hosted `5bd31f453036280b4c08a1779f97520b300f32692b4acf083070631baf9fd5af`. The hosted hash is the earlier L007 live hash recorded in status history. Direct content-marker checks found local but not hosted strings for L008, L009, L010, `class-helper-book-duty-announcement`, and `class-leader-assembly-announcement`. Therefore current worktree and ERA are not the same game build; live hosting is behind the worktree bundle. No deployment was attempted. The current game-source diff is not included in this audit commit and root `AGENTS.md` assigns game implementation to Claude Code.

The requested style scope is game-wide: every environment and all characters, props, surfaces/materials, lesson visuals, icons/buttons, HUD, feedback/effects, previews and thumbnails should belong to the same Cozy Room art direction. Level-specific locations and learning evidence may vary, while palette, shape language, material finish, lighting, framing and UI treatment stay coherent. The current evidence still yields 10 reviewed levels / 0 accepted, with classroom L002 and L004–L010 plus visitor L003 requiring review/rework and matched recaptures by the game owner.

## Curriculum cross-check for the requested school/classroom topics — 2026-12-28

The official MEB School Life theme defines school roles/responsibilities, routines, and national days/celebrations; Classroom Life defines daily/study routines and classroom learning activities, among other content. The plan's L139–L143 and L144–L148 entries preserve the teacher's two five-question topic sequences. Their planned student actions are non-spoken (map/description ordering, clocks, matching, scene arrangement, phrase cards); they are not claimed as speaking-performance evidence. This matches the user's clarification that the exam topics should appear but students do not need to speak in-game. Official sources: School Life `https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752`; Classroom Life `https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753`. All ten rows remain `review_required`; plan presence is not implementation or teacher approval.

Read-only MEB HTML cross-check against the plan found 46 official parent outcome codes and 166 lettered process components across those two pages; the plan contains the same 46/166 sets with no missing or extra codes/components. This validates code-set coverage only. It does not prove that each planned action accurately teaches the process meaning; the 180 rows still require subject-matter review, and only 10 are implemented / 0 accepted.

## Targeted regression test — 2026-12-28

Command: `npm run test -- tests/unit/games/G06-04-01.test.ts` → 1 test file passed, 2 tests passed. These checks cover manifest level/error mapping and curriculum metadata. They do not test gameplay, rendered visuals, tablet acceptance, the full plan's semantic accuracy or hosted package parity.

## ERA Game Graphics Kit wiring — 2026-12-28

The game package copy `game/era-graphics.js` is byte-identical to the canonical `packages/game-sdk/game/era-graphics.js` (SHA-256 `0eaa…071b6f`). `source/src/main.js` imports and calls `configureRenderer`; `source/build.mjs` bundles `src/main.js` into `game/bundle.js`; and `game/index.html` loads that bundle. This is confirmed runtime wiring in the worktree. Other kit APIs such as `createMaterial`, `createNoiseMaps`, LOD, reflection and bloom are not called from this game's source; its `world/materials.js` still owns the material implementation. Kit presence/use therefore does not by itself prove kit-based material consistency or satisfy visual acceptance. The earlier classroom/visitor gaps and hosted bundle lag remain.

## Live playtest route and limits — 2026-12-28

Build under test: hosted `.../games/G06-04-01/game/index.html`, Chromium in-app browser at 1280x720; the iframe's current bundle hash is `5bd31f453036280b4c08a1779f97520b300f32692b4acf083070631baf9fd5af`. Input was scripted through accessible Playwright controls, not a physical touch device. Route: open `/?oyun=G06-04-01` → enter room → choose `Turn on the desk lamp` → on the clue-pair step choose `Kitaplar + sessiz raflar`. Observed: lamp interaction advances to a guided clue question; the incorrect pair yields an explanatory correction and a retry question. This confirms one correction path on the hosted L001 flow only. It is not a completion, full rules, persistence, stress or SM-X810 test. The 1280x720 screenshot shows the lesson card covering much of the left world view; assess target visibility at the required tablet profile before treating this as a defect. Hosted bundle lag remains the highest-priority integration issue because the current worktree's L008-L010 do not exist in this tested build.
