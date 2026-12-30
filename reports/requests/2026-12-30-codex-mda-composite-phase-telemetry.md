# Shared-platform integration request: composite level attempt phase

Owner boundary: My Daily Adventure is Codex-owned; `packages/**` and `apps/**` are shared files owned by the platform owner under `GAME_CONTRACT.md` §2. This is a request only; no shared file was edited.

## Observed behavior

MDA's newer school levels (L139–L150 and L157–L163) each emit one `level_started` event for the guided portion and another for the independent transfer, using the same `levelId`. Their `attempt` events do not carry a phase. `GamePlayer.tsx` currently stores each attempt through `toAttempt()`, which uses the single `game.levels[].phase` manifest value. One manifest row cannot distinguish guided attempts from independent transfer attempts for these composite levels.

## Requested change

Let the host persist the phase active for each `levelId` after `level_started` and apply that phase to subsequent `attempt` records until a new start phase is received, or add an optional validated `phase` field to `AttemptPayload` and have MDA emit it explicitly. Prefer the smallest backward-compatible protocol change with tests for guided → independent transitions on the same level ID.

## Acceptance evidence

1. Guided event stored as `guided` and `novel=false`.
2. Same-ID independent transfer event stored as `independent` and `novel=true`.
3. Existing games without explicit phase keep their current manifest fallback.
4. Protocol validation rejects unsupported phase values.

## MDA state

MDA's manifest now carries all 80 implemented level IDs and their curriculum registry outcome IDs/error mappings; the runtime `ready.levelIds` also includes the previously omitted L034–L061 and the 19 newer school IDs. The 19 composite levels use `guided` as their manifest fallback until the host can persist runtime phase. No MEB question rights, G6/G7, teacher/student, physical SM-X810, or publication gate is closed by this request.
