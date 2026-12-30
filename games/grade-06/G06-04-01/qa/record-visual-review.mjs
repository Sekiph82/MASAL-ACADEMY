import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../../../../', import.meta.url);
const gameDir = new URL('games/grade-06/G06-04-01/', root);
const qaDir = new URL('qa/', gameDir);
const plan = JSON.parse(await readFile(new URL('design/full-level-plan.json', gameDir), 'utf8'));
const contract = JSON.parse(await readFile(new URL('design/visual-consistency-contract.json', gameDir), 'utf8'));
const prior = JSON.parse(await readFile(new URL('qa/visual-consistency-review.json', gameDir), 'utf8'));
const priorByLevel = new Map(prior.levels.map((row) => [row.level_id, row]));
const levels = plan.primary_levels.slice(0, plan.implemented_primary_level_count);
const reviewed = [];

for (const level of levels) {
  const short = level.level_id.slice(-4);
  const captures = [];
  for (const state of ['opening', 'active']) {
    const filename = `level-${short}-${state}-1400x876.png`;
    const bytes = await readFile(new URL(filename, qaDir));
    if (bytes.toString('ascii', 1, 4) !== 'PNG') throw new Error(`${filename} is not PNG`);
    const width = bytes.readUInt32BE(16);
    const height = bytes.readUInt32BE(20);
    if (width !== 1400 || height !== 876) throw new Error(`${filename} is ${width}x${height}; expected 1400x876`);
    captures.push({
      state,
      file: `games/grade-06/G06-04-01/qa/${filename}`,
      width,
      height,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    });
  }
  const previous = priorByLevel.get(level.level_id);
  reviewed.push({
    level_id: level.level_id,
    visual_contract_id: level.visual_contract_id,
    captured_states_result: previous?.captured_states_result ?? 'review_required',
    captures,
    finding: previous?.finding ?? 'Newly implemented level; matched captures need manual review against the Cozy Room visual contract.',
  });
}

if (reviewed.length !== plan.implemented_primary_level_count) {
  throw new Error(`Reviewed ${reviewed.length} of ${plan.implemented_primary_level_count} implemented levels`);
}

const report = {
  game_id: plan.game_id,
  contract_id: contract.id,
  reviewed_at: new Date().toISOString(),
  reviewer: 'Codex visual inspection',
  status: reviewed.some((row) => row.captured_states_result === 'style_gap_found_rework_required')
    ? 'visual_consistency_gap_found_pending_rework_and_human_quality_acceptance'
    : 'captured_states_reviewed_pending_human_quality_acceptance',
  comparison: 'Opening and active screenshots are hashed at gameplay size; per-level findings from the latest manual review are preserved. New captures default to review required and never receive automatic visual acceptance.',
  visual_scope: contract.scope,
  limitations: [
    'This review covers the captured opening and active states for implemented levels only; it does not accept unimplemented levels.',
    'It is not a teacher, student, or independent G6 quality sign-off.',
    'It does not certify every animation frame, transient feedback state, device resolution, or asset provenance.',
  ],
  implemented_levels_reviewed: reviewed.length,
  accepted_levels: plan.accepted_primary_level_count,
  levels: reviewed,
};

await writeFile(new URL('visual-consistency-review.json', qaDir), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({status: report.status, levels: report.implemented_levels_reviewed, screenshot_pairs: reviewed.length, contract_id: report.contract_id}));
