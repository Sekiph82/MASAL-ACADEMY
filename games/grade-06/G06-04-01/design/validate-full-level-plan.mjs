import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../../../../', import.meta.url);
const dir = new URL('games/grade-06/G06-04-01/design/', root);
const plan = JSON.parse(await readFile(new URL('full-level-plan.json', dir), 'utf8'));
const registry = JSON.parse(await readFile(new URL('official-process-register.json', dir), 'utf8'));
const visualContract = JSON.parse(await readFile(new URL('visual-consistency-contract.json', dir), 'utf8'));
const expectedFields = [
  'level_id', 'section', 'official_outcome_code', 'process_component', 'knowledge', 'skill',
  'game_mechanic', 'student_action', 'correct_answer_or_rubric', 'error_code',
  'remediation_level_id', 'independent_application', 'difficulty', 'official_source',
];
const issues = [];
const levels = plan.primary_levels;
if (!visualContract.scope?.includes('Every image and rendered visual') || !visualContract.scope.includes('level previews and thumbnails')) {
  issues.push('visual contract must explicitly cover every visual asset across the game and all levels');
}
if (levels.length !== 180) issues.push(`expected 180 primary rows, found ${levels.length}`);
for (const [index, level] of levels.entries()) {
  const missing = expectedFields.filter((field) => {
    const value = level[field];
    return value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length);
  });
  if (missing.length) issues.push(`${level.level_id || `row-${index + 1}`} missing ${missing.join(', ')}`);
  if (level.visual_contract_id !== visualContract.id) issues.push(`${level.level_id || `row-${index + 1}`} does not bind to ${visualContract.id}`);
}
if (plan.visual_contract?.id !== visualContract.id || plan.visual_contract?.applies_to !== 'all 180 primary levels and their remediation scenes' ||
    !plan.visual_contract?.covers_assets?.includes('every rendered image and visual asset in every level')) {
  issues.push('plan-level visual consistency contract is missing or incomplete');
}

const officialCodes = new Set(registry.outcomes.map((row) => row.official_code));
const officialComponents = new Set(registry.outcomes.flatMap((row) => row.process_components));
const officialComponentsByOutcome = new Map(registry.outcomes.map((row) => [row.official_code, new Set(row.process_components)]));
const plannedCodes = new Set(levels.map((row) => row.official_outcome_code));
const plannedComponents = new Set(levels.flatMap((row) => row.process_component));
const missingCodes = [...officialCodes].filter((code) => !plannedCodes.has(code));
const missingComponents = [...officialComponents].filter((code) => !plannedComponents.has(code));
if (missingCodes.length) issues.push(`missing official outcomes: ${missingCodes.join(', ')}`);
if (missingComponents.length) issues.push(`missing official process components: ${missingComponents.join(', ')}`);
for (const level of levels) {
  const validForOutcome = officialComponentsByOutcome.get(level.official_outcome_code);
  if (!validForOutcome) continue;
  const misplaced = level.process_component.filter((component) => !validForOutcome.has(component));
  if (misplaced.length) issues.push(`${level.level_id} maps components outside ${level.official_outcome_code}: ${misplaced.join(', ')}`);
  if (String(level.student_action).trim().toLowerCase() === String(level.independent_application).trim().toLowerCase()) {
    issues.push(`${level.level_id} repeats its guided student action as the independent application`);
  }
}
const stageOrder = ['model', 'guided', 'independent_transfer'];
for (const code of officialCodes) {
  // The first 138 rows are the 46-outcome model/guided/transfer scaffold.
  // Later rows add curriculum detail and the separate teacher-prompt sequence.
  const rows = levels.slice(0, officialCodes.size * stageOrder.length)
    .filter((level) => level.official_outcome_code === code);
  if (rows.length !== 3) {
    issues.push(`${code} must have one planned model, guided and independent-transfer row; found ${rows.length}`);
    continue;
  }
  const phases = rows.map((row) => row.design_signature.split('|')[1]);
  if (phases.some((phase, index) => phase !== stageOrder[index])) {
    issues.push(`${code} does not have model → guided → independent-transfer rows in order`);
  }
}

const teacher = levels.filter((row) => row.teacher_prompt);
const expectedPrompts = [
  'Can you describe your school?',
  'What time does your school start and finish?',
  'What is your favourite school activity? Why?',
  'What are the rules at your school?',
  'What is your responsibility at school?',
  'Can you describe your classroom?',
  'Do you prefer working in pairs or in groups? Why?',
  'How do you ask your teacher for permission?',
  'What must students do when the teacher is speaking?',
  "What mustn't students do during the lesson?",
];
if (teacher.length !== 10) issues.push(`expected 10 teacher prompts, found ${teacher.length}`);
for (let i = 0; i < expectedPrompts.length; i += 1) {
  if (teacher[i]?.teacher_prompt !== expectedPrompts[i]) issues.push(`teacher prompt ${i + 1} is missing or out of order`);
  if (teacher[i]?.voice_recording !== 'not required') issues.push(`teacher prompt ${i + 1} must not require recording`);
}
if (plan.meb_assessment_slots.length !== 20) issues.push(`expected 20 separate MEB slots, found ${plan.meb_assessment_slots.length}`);
if (plan.meb_assessment_slots.some((slot) => slot.question_text || slot.answer_key || slot.status !== 'blocked_pending_official_source_and_republication_rights')) {
  issues.push('MEB slots must stay empty until official source and reproduction rights are verified');
}
if (!Number.isInteger(plan.implemented_primary_level_count) || plan.implemented_primary_level_count < 0 ||
    !Number.isInteger(plan.accepted_primary_level_count) || plan.accepted_primary_level_count < 0 ||
    plan.accepted_primary_level_count > plan.implemented_primary_level_count) {
  issues.push('accepted primary levels cannot exceed implemented primary levels');
}

function duplicateGroups(field) {
  const groups = new Map();
  for (const level of levels) {
    const text = String(level[field] || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!text) continue;
    const ids = groups.get(text) || [];
    ids.push(level.level_id);
    groups.set(text, ids);
  }
  return [...groups.entries()].filter(([, ids]) => ids.length > 1).map(([value, ids]) => ({
    count: ids.length,
    level_ids: ids,
    sample: value.slice(0, 180),
  }));
}

const repeatedActions = duplicateGroups('student_action');
const repeatedApplications = duplicateGroups('independent_application');
function coreMechanic(level) {
  const mechanic = String(level.game_mechanic || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const templated = mechanic.match(/task focus: [^;]+; (.+?)\. the world state visibly changes only after/s);
  return (templated?.[1] || mechanic)
    .replace(/^(touch-first construction|unseen open response|evidence hunt): /, '')
    .replace(/build|transfer|inspect|a fresh|an unseen/g, '')
    .replace(/\s+/g, ' ').trim();
}
const semanticMechanicGroups = new Map();
for (const level of levels) {
  const operation = coreMechanic(level);
  const key = `${level.official_outcome_code}|${[...(level.process_component || [])].sort().join(',')}|${operation}`;
  const rows = semanticMechanicGroups.get(key) || [];
  rows.push(level.level_id);
  semanticMechanicGroups.set(key, rows);
}
const sameCoreMechanicGroups = [...semanticMechanicGroups.entries()]
  .filter(([, ids]) => ids.length > 1)
  .map(([signature, level_ids]) => ({ signature, level_ids }));
const result = {
  status: issues.length ? 'invalid_draft_structure' : 'structurally_complete_review_required',
  primary_levels: levels.length,
  official_outcomes: { planned: plannedCodes.size, expected: officialCodes.size, missing: missingCodes },
  process_components: { planned: plannedComponents.size, expected: officialComponents.size, missing: missingComponents },
  teacher_prompt_sequence: teacher.map((row) => ({ level_id: row.level_id, prompt: row.teacher_prompt })),
  visual_contract: {
    id: visualContract.id,
    planned_levels_bound: levels.filter((row) => row.visual_contract_id === visualContract.id).length,
    planned_levels_total: levels.length,
    acceptance_note: 'Plan binding is not per-level visual acceptance; implemented levels still need matched gameplay-size review evidence.',
  },
  meb_items: { separate_slots: plan.meb_assessment_slots.length, rights_verified: plan.summary.rights_verified_meb_questions },
  implementation_and_acceptance: { implemented: plan.implemented_primary_level_count, accepted: plan.accepted_primary_level_count },
  duplicate_text_audit: {
    repeated_student_action_groups: repeatedActions.length,
    repeated_student_action_rows: repeatedActions.reduce((sum, group) => sum + group.count, 0),
    repeated_independent_application_groups: repeatedApplications.length,
    repeated_independent_application_rows: repeatedApplications.reduce((sum, group) => sum + group.count, 0),
    sample_repeated_actions: repeatedActions.slice(0, 5),
    sample_repeated_applications: repeatedApplications.slice(0, 5),
  },
  semantic_novelty_screen: {
    method: 'Same outcome + process component + normalized game-mechanic operation; phase labels, task-focus labels, and build/transfer verbs do not establish distinctness.',
    same_core_mechanic_groups: sameCoreMechanicGroups.length,
    rows_in_flagged_groups: sameCoreMechanicGroups.reduce((sum, group) => sum + group.level_ids.length, 0),
    extra_rows_beyond_one_per_group: sameCoreMechanicGroups.reduce((sum, group) => sum + group.level_ids.length - 1, 0),
    candidate_count_after_conservative_group_collapse: levels.length - sameCoreMechanicGroups.reduce((sum, group) => sum + group.level_ids.length - 1, 0),
    review_required_groups: sameCoreMechanicGroups,
    acceptance_note: 'A matching group is a human-review flag, not an automatic duplicate verdict. Different phase/context is not sufficient evidence of unique play.'
  },
  issues,
};
await writeFile(new URL('full-level-plan-validation.json', dir), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(result, null, 2));
if (issues.length) process.exitCode = 1;
