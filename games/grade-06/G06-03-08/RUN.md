# G06-03-08 local run and Academy package

The source game is `hivebound/`. The MASAL v1 static package is generated at `game/` so the existing Academy catalog/sync flow can load the canonical `game/index.html` entry.

## Rebuild the task manifest

From `games/grade-06/G06-03-08/`:

```sh
node design/package-masal-v1.mjs
```

## Generate the Academy subpath package

From `games/grade-06/G06-03-08/hivebound/`:

```powershell
$env:NUXT_APP_BASE_URL='/games/G06-03-08/game/'
$env:MASAL_OUTPUT_DIR='.output-masal-package'
npm run generate
Copy-Item .output-masal-package/public/* ../game/ -Recurse -Force
```

Then from the repository root, run `node scripts/sync-games.mjs` to create the local Academy catalog and copy the canonical MASAL v1 bridge. This is a local package step; it does not deploy the site.

## Integration limits

- The 180 task levels are sent as guided answer attempts. Their official outcome IDs remain empty because the shared Grade 6 Turkish outcome catalog has unresolved code/description mismatches. Do not infer official mastery from this draft.
- The 60 short-written responses stay inside the per-learner local game save. MASAL v1 has only a binary attempt result, so written responses and self-review are not submitted as scored attempts.
- Hivebound keeps its Nuxt/TresJS engine. The Game-Anything runtime validator has not accepted this package; the metadata records that no plain kernel reuse is claimed.
- Do not run the `deploy` package script for local integration work.
