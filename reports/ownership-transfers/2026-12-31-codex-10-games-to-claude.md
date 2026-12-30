# Ownership transfer: Codex 10 games to Claude

Date: 2026-12-31

The user reassigned all 10 formerly Codex-owned games to Claude. The ownership registry now records all 150 games as Claude-owned and zero Codex-owned. Game IDs, named branches, existing commits, quality gates, curriculum requirements, source/right checks, and unfinished work remain intact. This ownership change does not mark any game complete.

## Transferred games

| Game ID | Name | Branch | State at transfer |
|---|---|---|---|
| G06-04-01 | My Daily Adventure | my-daily-adventure | Existing pushed work retained; latest verified commit `c621545787046cb2514a63a97ecc9fd13c46d1cd`; acceptance gates remain open. |
| G06-03-08 | Görev Planlayıcısı | gorev-planlayicisi | Other agent reported remote HEAD `e933afa69f0e1016da84b3485f2c22a78b99ea31`, with Hivebound/MASAL v1 package commit `302ccc781c242c95fad4a61a0cbe4f905e081126`. The report and manifest were supplied at `reports/evidence/G06-03-08.md` and `games/grade-06/G06-03-08/masal.json`. |
| G06-10-02 | Basketbol Koçu | basketbol-kocu | Existing pushed work retained; latest verified commit `a8c7151faf69b2921f86b61cc8fdf5778f7bfb80`; curriculum, transfer and quality gates remain open. |
| G06-04-15 | Shopping Challenge | shopping-challenge | Todo. |
| G06-02-02 | Gölge Avcısı | golge-avcisi | Todo. |
| G06-04-11 | Time Machine | time-machine | Todo. |
| G06-03-20 | Hikâye Stüdyosu | hikaye-studyosu | Todo. |
| G06-04-19 | English Traveller | english-traveller | Todo. |
| G06-04-09 | Career Town | career-town | Todo. |
| G06-02-10 | Beyin Komuta Merkezi | beyin-komuta-merkezi | Todo. |

The detailed active ledger is `tasks-claude.md`; `tasks.md` remains the master source. `tasks-codex.md`, `START_CODEX_PROMPT.md`, and `docs/CODEX_GAME_PRODUCTION.md` are marked retired. The applicable game-quality and academic requirements remain active for transferred work.

## Worktree cleanup boundary

The three game worktrees are removable after their branch commits are confirmed in the remote. Only the worktree directories and project-related temporary artifacts are cleanup targets. Do not remove the Desktop main checkout, unrelated worktrees, remote game branches, or permanent branch commits. The ownership-transfer worktree is temporary and may be removed after its documentation commit is preserved on its own branch.
