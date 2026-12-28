import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../../../../', import.meta.url);
const outcomesPath = new URL('curriculum/grade-06/outcomes/ING.json', root);
const outputPath = new URL('games/grade-06/G06-04-01/design/official-process-register.json', root);
const outcomes = JSON.parse(await readFile(outcomesPath, 'utf8'));

const lettersByOutcome = {
  L1: 'abcd', L2: 'ab', L3: 'abcdefg', L4: 'ab', P1: 'abcde',
  R1: 'abcd', R2: 'abc', R3: 'abcdef', R4: 'abc', V1: 'abcdefg',
  G1: 'abcdefghij', W1: 'ab', W2: 'a', W3: 'abc', W4: 'abcd',
  W5: 'ab', W6: 'abc', S1: 'a', S2: 'a', S3: 'abcde', S4: 'abcd',
  S5: 'ab', S6: 'ab',
};

const themes = [
  {
    prefix: 'ENG.6.1.',
    name: 'School Life',
    url: 'https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752',
    scope: 'School roles and responsibilities; school routines; national days and celebrations.',
  },
  {
    prefix: 'ENG.6.2.',
    name: 'Classroom Life',
    url: 'https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753',
    scope: 'Daily and study routines; classroom learning activities; cardinal numbers 100–500; ordinal numbers 1–50.',
  },
];

const records = themes.flatMap((theme) => outcomes
  .filter((row) => row.official_code.startsWith(theme.prefix))
  .map((row) => {
    const shortCode = row.official_code.slice(theme.prefix.length).replace(/\.$/, '');
    const suffixes = lettersByOutcome[shortCode];
    if (!suffixes) throw new Error(`No official component pattern for ${row.official_code}`);
    return {
      outcome_id: row.outcome_id,
      official_code: row.official_code,
      topic: row.topic,
      theme: theme.name,
      scope: theme.scope,
      process_components: [...suffixes].map((letter) => `${row.official_code}${letter}`),
      official_theme_url: theme.url,
      official_program_pdf: row.source_url,
      official_program_pdf_sha256: row.source_hash,
      official_program_pdf_page: row.page,
      school_year: row.school_year,
      registry_metadata_status: row.verified ? 'source_registry_verified' : 'source_registry_unverified',
      game_level_ids: [],
      notes: 'Codes and component letters are curriculum metadata. Task coverage, language quality and assessment still require a distinct level review.',
    };
  }));

if (records.length !== 46) throw new Error(`Expected 46 assigned outcomes, found ${records.length}`);
const components = records.flatMap((row) => row.process_components);
if (components.length !== 166 || new Set(components).size !== 166) {
  throw new Error(`Expected 166 unique process components, found ${components.length} rows / ${new Set(components).size} unique`);
}

const matrix = JSON.parse(await readFile(new URL('games/grade-06/G06-04-01/design/level-outcome-matrix.json', root), 'utf8'));
const hand = JSON.parse(await readFile(new URL('games/grade-06/G06-04-01/design/reviewed-level-candidates.json', root), 'utf8'));
const represented = [...matrix.levels, ...hand.levels];
const representedOutcomes = new Set(represented.map((row) => row.official_outcome_code));
const representedComponents = new Set(represented.flatMap((row) => row.process_component || []));

const result = {
  game_id: 'G06-04-01',
  school_year: '2026-2027',
  status: 'official_scope_registry_complete_level_plan_incomplete',
  verified_at: '2026-12-28',
  official_theme_count: themes.length,
  official_outcome_count: records.length,
  official_process_component_count: components.length,
  official_components_are_unique: true,
  source_registry: 'curriculum/grade-06/outcomes/ING.json',
  source_registry_sha256: '38cc26d455c178e4366fdc0abf522c7ad6eb7883ebc8a8971fea390def2c2034',
  themes,
  outcomes: records,
  current_draft_coverage: {
    auto_matrix_rows: matrix.levels.length,
    auto_matrix_accepted_rows: matrix.accepted_level_count,
    auto_matrix_outcomes: new Set(matrix.levels.map((row) => row.official_outcome_code)).size,
    auto_matrix_components: new Set(matrix.levels.flatMap((row) => row.process_component || [])).size,
    hand_authored_candidate_rows: hand.levels.length,
    union_outcomes: representedOutcomes.size,
    union_components: representedComponents.size,
    missing_outcomes: records.map((row) => row.official_code).filter((code) => !representedOutcomes.has(code)),
    missing_components: components.filter((code) => !representedComponents.has(code)),
    status: 'review_required_not_a_complete_or_accepted_150_to_180_level_plan',
  },
  teacher_review: {
    voice_recording_required_for_teacher_prompt_tracks: false,
    permission_and_must_mustnt_chunk_alignment: 'teacher_review_required',
    teacher_prompts_are_meb_questions: false,
  },
  meb_question_rights_verified_count: 0,
  meb_question_rights_target: 20,
  outcomes_not_claimed_as_covered_by_prototype: true,
};

await writeFile(outputPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  outcomes: result.official_outcome_count,
  processComponents: result.official_process_component_count,
  autoMatrix: `${result.current_draft_coverage.auto_matrix_outcomes} outcomes / ${result.current_draft_coverage.auto_matrix_components} components`,
  candidatesUnion: `${result.current_draft_coverage.union_outcomes} outcomes / ${result.current_draft_coverage.union_components} components`,
  missingOutcomes: result.current_draft_coverage.missing_outcomes,
  missingComponents: result.current_draft_coverage.missing_components,
  output: outputPath.pathname,
}, null, 2));
