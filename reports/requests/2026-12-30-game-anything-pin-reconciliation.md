# Request: Game-Anything upstream pin reconciliation for BK

Status: superseded 2026-12-30. Root verified the current fetched `origin/main` lock still authoritatively pins `6f511d44e692e95e66f89361a54db726387dbc5b` / v0.1.3. This request no longer blocks BK work. Retained below as historical context; do not change the shared pin.

- From: Basketbol Koçu (G06-10-02), 2026-12-30.
- Evidence: `vendor/game-anything.lock.json` pins `6f511d44e692e95e66f89361a54db726387dbc5b` / v0.1.3. The existing BK `SOURCE_AND_SCOPE.md` records a separately reviewed v0.1.4 HEAD `e6ae89180eda4937193448948601775b6346e087`. The local `vendor/game-anything` checkout is absent, and BK records no imported GA code/assets or completed GA/ERA graphics-kit integration.
- Historical reason: the branch had a separately reviewed v0.1.4 HEAD and did not have the locked v0.1.3 checkout. Root later verified the unchanged v0.1.3 `origin/main` lock and authorized use of that exact pin for this audit.
- Completed follow-up: checked out the exact pinned SHA in an isolated temporary clone, inspected the browser starter/kernel and relevant sports/grid-tactics templates, and recorded BK reuse/adapt/not-applicable decisions in `games/grade-06/G06-10-02/SOURCE_AND_SCOPE.md` and `qa/acceptance.md`. No shared lock was edited.
- Remaining work: bounded BK integration against the plain starter/API is still required; then run the pinned GA validator/tests. This is an implementation/validation gap, not a pin-choice request.
