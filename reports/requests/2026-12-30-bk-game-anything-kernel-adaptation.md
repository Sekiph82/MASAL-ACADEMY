# Request: bounded pinned Game-Anything kernel adaptation for BK

- Game: Basketbol Koçu (`G06-10-02`), existing `basketbol-kocu` branch.
- Upstream source: `HKUDS/Game-Anything` at lock commit `6f511d44e692e95e66f89361a54db726387dbc5b` / v0.1.3 / MIT. Exact checkout was verified under `%TEMP%\bk-game-anything-6f511d44-audit`.
- Applicable component: `modes/guided/starters/browser/game/ga-kernel.js` plus the plain browser package/runtime contract. Curling `templates/sports` and rover `templates/grid-tactics` do not match BK's five-on-five basketball pass/movement rules and were marked not applicable.

## Evidence for the gap

- `GAME_CONTRACT.md` specifies pure `game/rules.js` with `init`, `actions`, `apply`, `status`, `progress`, `phase`, and `tags`, plus a game-local upstream kernel copy that should not be modified.
- BK's `game/rules.js` currently exports frozen rules/scenario data; state and transition logic are coupled to the DOM/render flow in `game/game.js`.
- The local `window.__GA__` in `game/game.js` exposes `reset`, `snapshot`, `restore`, `actions`, `legalActions`, `apply`, `status`, `progress`, `phase`, and `tags`, but not upstream `step`, `state`, or `actionTags`. Its `status()` returns `{ stage, done }`, whereas the pinned kernel uses a status string and its `step()` accepts only a currently legal action.
- `packages/game-sdk/src/protocol.ts` defines the MASAL host messaging layer (ready, attempts, save, etc.); it does not replace the Game-Anything rules kernel.
- Therefore copying the kernel beside the current runtime or adding aliases would create a misleading compatibility claim. No current BK outcome, scoring, layout, or runtime behavior was changed during this audit.

## Requested bounded implementation

1. In BK-owned `game/rules.js`, extract a pure state/action lifecycle that can express the existing 5v5 decisions without DOM or rendering side effects. Preserve current state, candidate mappings, scoring, error codes, and learner feedback exactly.
2. Copy the exact pinned `ga-kernel.js` unchanged into the BK game package and wire the existing rendering/input code to its state and legal-action API. Keep MASAL learning events and offline-save bridge behavior intact.
3. Add focused unit and browser coverage for legal action, step result, snapshot/restore, deterministic reset, status/phase, and preservation of existing player-facing flows.
4. Run the pinned GA validator/verification relevant to plain browser packages after restoring the authorized checkout/dependencies. Record failures rather than weakening the contract.

This request does not authorize shared SDK, app, lock, curriculum, scoring, or other-game changes. The current package remains review-required and is not claimed as Game-Anything-integrated. No GA installation or test suite was run in the audit.
