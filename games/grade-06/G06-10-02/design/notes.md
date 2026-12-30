# Basketbol Koçu — first playable direction

Owner approved the opening slice. The tactical board is the planning tutorial, not the entire game. Player-character court action with visible movement is required before the game can pass G6.

## First playable loop

1. Read the play: player 1 has the ball; identify a receiver whose pass line is not intercepted.
2. Choose movement space that is free of defenders and does not close a teammate's lane.
3. Apply the plan: the ball visibly travels, player 2 receives it, and the character runs into the open space.
4. Read the result and the reason. A blocked pass and a covered space explain different mistakes.

The first pass is guided and uses original inline vector athletes. After player 2 occupies the open lane, its visible label is hidden to avoid overlapping the avatar; the SVG button's accessible name stays present. Future work should preserve explicit strategy choices and visible on-court movement. Board-only levels cannot establish a complete basketball game experience. The virtual result is not a physical basketball assessment.

## Scope and evidence

Candidate official outputs only: BES.6.5.2, BES.6.5.3 and BES.6.5.4. The game's mapping is unconfirmed in the local ledger, so this prototype makes no official-outcome claim. No MEB question is included. See `../SOURCE_AND_SCOPE.md` for source, rights and device/test status.

## Five-on-five board and ERA opening

The first tactical board shows exactly five ERA players and five opponents. Each opponent is positioned beside one assigned ERA player, with a dashed marking link. Defender positions match the pass geometry: lines to players 3, 4 and 5 intersect defenders, while player 2's line stays open. The learner can inspect that evidence instead of guessing from an unexplained correct answer. Player figures are scaled to 72% while labels and jersey numbers remain legible; each ERA player has a larger transparent selection target. The ball marker follows the smaller figure after a receiver is selected.

The game begins with a short ERA Academy logo splash, then reveals the existing opening screen. It loads the exact project logo from the game-local `assets/era/logo-era.webp` path so a standalone export does not depend on an app-root URL. `game/assets/manifest.json` records the source and SHA-256. Reusable Codex game-opening convention: use the unchanged official local ERA logo on a brief loading screen before the game opening screen; include a portable copied asset and source/hash manifest entry.

Focused Chrome browser check at 1440×1000: splash was visible while the opening was hidden; after the 700 ms minimum the splash hid and opening showed; `brand-logo.complete === true`, `naturalWidth === 256`; clicking Start showed 5 `data-team=era` and 5 `data-team=opponent`. Current-board pointer play then used real mouse clicks: players 3–5 produced intercepted-pass feedback, player 2 produced safe-pass feedback, the covered and open lanes returned different feedback, and `Sahada uygula` animated the ball and receiver into the open lane. The current build includes five marking links. Account personalisation listens for the existing SDK `init.profile.nickname`, validates a first-name-like token, displays only that token in the current session, and does not save/log/send it. A pseudonymous placeholder is used when no profile is received. In-platform profile QA remains open; this is not physical Android Tab S9+ acceptance.

## Team color clarification (2026-12-29)
All ERA players share one light-blue jersey so the team identity reads consistently. The lime ring and route highlight show the current receiver/decision target. The initial green shirt was a per-player visual distinction and was removed because it could imply the selected player belonged to another team.
