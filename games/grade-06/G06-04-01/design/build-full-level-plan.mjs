import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../../../../', import.meta.url);
const dir = new URL('games/grade-06/G06-04-01/design/', root);
const registry = JSON.parse(await readFile(new URL('official-process-register.json', dir), 'utf8'));
const masalManifest = JSON.parse(await readFile(new URL('games/grade-06/G06-04-01/masal.json', root), 'utf8'));
const existingPlan = await readFile(new URL('full-level-plan.json', dir), 'utf8').then(JSON.parse).catch(() => ({}));
const teacherPlan = JSON.parse(await readFile(new URL('teacher-speaking-topics-levels.json', dir), 'utf8'));
const curriculumRecords = JSON.parse(await readFile(new URL('curriculum/grade-06/outcomes/ING.json', root), 'utf8'));
const curriculumByCode = new Map(curriculumRecords.map((row) => [row.official_code, row]));

const descriptors = {
  L1: ['prepare to listen and predict', 'read the scene before the clip; connect one known idea to a visual clue; predict the likely school or classroom event'],
  L2: ['comprehend a whole listening/watch item and locate details', 'listen to the complete fictional announcement, then replay once and identify its main event and two details'],
  L3: ['derive meaning from listening/watch evidence', 'classify two heard clues, compare them with the scene and infer what the character should do next'],
  L4: ['reflect on a listening/watch process', 'choose which evidence changed the initial prediction and communicate a supported reflection'],
  P1: ['notice, practise and select target pronunciation and intonation', 'listen to an original short line, repeat its target phrase to a teacher/partner, recognise the contour in a different context and use a short phrase in an in-person task; no recording or machine speech score'],
  R1: ['prepare to read', 'inspect the notice layout, pictures and familiar words; activate a related idea and predict its purpose'],
  R2: ['skim and scan for main components and details', 'skim the heading for purpose, then scan a separate notice for a named role, action, place or time'],
  R3: ['derive meaning from reading evidence', 'classify and compare text details, connect a clue to a consequence and support an inference'],
  R4: ['reflect, share and revise after reading', 'make a supported reflection about an original text and revise a small poster or message after checking its evidence'],
  V1: ['select and use contextual target vocabulary', 'connect a word to its scene, distinguish it from a near-miss and use it in a new school or classroom context'],
  G1: ['notice, recognise and use target grammar chunks in context', 'compare an original sentence with its time, role or place cue, then construct a new meaningful sentence without naming grammar rules'],
  W1: ['prepare for a writing task', 'recall relevant non-personal knowledge and identify who the fictional note is for and what it must communicate'],
  W2: ['understand the components of a writing model', 'inspect an original model card and identify its purpose, order and two details'],
  W3: ['research, draft and organise writing materials', 'gather details from a fictional source card, draft a message and arrange the supporting visual material'],
  W4: ['construct an individual written message', 'select a fitting format, order the information and compose a clear original message with target chunks'],
  W5: ['reconstruct information for a new written context', 'select useful facts from one source and reorganise them into a new message for a different reader'],
  W6: ['reflect on and revise writing', 'compare a first draft with an evidence checklist, explain one change and produce a revised version'],
  S1: ['prepare for a speaking-expression task', 'recall a fictional scene and identify the audience and purpose before planning a verbal message'],
  S2: ['use a model for planned verbal content', 'inspect a model and arrange its purpose, opening, evidence and closing; no microphone is used'],
  S3: ['organise new verbal content and supporting materials', 'select a message form, order its ideas and arrange supporting picture or word cards before presenting'],
  S4: ['construct clear verbal content', 'select accurate target chunks and organise a short original message; optional in-person delivery is teacher-reviewed, never recorded or machine-scored'],
  S5: ['reorganise information for a new communicative context', 'rebuild the same facts for a different fictional audience and choose which evidence belongs in the message'],
  S6: ['reflect on and communicate a thought about a speaking-expression process', 'connect a fictional task event to evidence and a supported reflection; teacher or peer sharing is in person and not recorded'],
};

const themes = {
  'School Life': {
    scene: 'school entry, corridors, assembly area and celebration board',
    examples: ['class leader', 'quiet entry', 'school assembly', 'visitor guide', 'Republic Day preparation', 'student responsibility'],
    grammar: 'articles, imperatives, present simple, frequency adverbs, object pronouns, there is/are and wh- questions',
  },
  'Classroom Life': {
    scene: 'classroom, study corner, group tables and class noticeboard',
    examples: ['study diary', 'pair task', 'group activity', 'classroom rule', 'cardinal numbers 100–500', 'ordinal numbers 1–50'],
    grammar: 'present progressive, simple vs progressive, question tags, possessive adjectives, adverb order and how often',
  },
};

const stages = [
  { name: 'Observe and model', phase: 'model', verb: 'inspect', mode: 'evidence hunt', difficulty: 1 },
  { name: 'Guided world action', phase: 'guided', verb: 'build', mode: 'touch-first construction', difficulty: 2 },
  { name: 'Independent new context', phase: 'independent_transfer', verb: 'transfer', mode: 'unseen open response', difficulty: 3 },
];

function short(code) { return code.slice(code.lastIndexOf('.', code.length - 2) + 1).replace(/\.$/, ''); }
function suffixesForStage(components, index) {
  if (components.length < 3) return [components[Math.min(index, components.length - 1)]];
  const base = Math.floor(components.length / 3);
  const remainder = components.length % 3;
  const sizes = [base + Number(remainder > 0), base + Number(remainder > 1), base];
  const start = sizes.slice(0, index).reduce((sum, size) => sum + size, 0);
  return components.slice(start, start + sizes[index]);
}
function numbered(id) { return `G06-04-01-L${String(id).padStart(3, '0')}`; }
function makeBaseLevel(outcome, stage, index, id) {
  const key = short(outcome.official_code);
  const [focus, defaultActionCore] = descriptors[key];
  const theme = themes[outcome.theme];
  const outcomeIndex = registry.outcomes.findIndex((row) => row.official_code === outcome.official_code);
  const example = key === 'L1' && outcome.theme === 'School Life'
    ? ['school assembly', 'class leader', 'visitor guide'][index]
    : theme.examples[(outcomeIndex * 2 + index) % theme.examples.length];
  const schoolListeningPrep = key === 'L1' && outcome.theme === 'School Life';
  const classroomListeningPrep = key === 'L1' && outcome.theme === 'Classroom Life';
  const actionCore = schoolListeningPrep
    ? [
        'recall familiar school-life knowledge silently and connect one known idea to a picture clue without translating it',
        'use the recognised relationship between two visual clues to make an initial prediction about the school announcement',
        'use several surrounding audio/visual clues to make a detailed prediction in a new school context before the content begins',
      ][index]
    : classroomListeningPrep
      ? [
          'silently connect the teacher gesture, seating arrangement and familiar classroom objects to one likely lesson activity',
          'use a timetable icon and desk arrangement to place an initial prediction token for the upcoming pair or group task',
          'combine board, material and seating clues to predict a new classroom task and mark the two clues that support the decision',
        ][index]
    : defaultActionCore;
  const components = suffixesForStage(outcome.process_components, index);
  const levelId = numbered(id);
  const curriculum = curriculumByCode.get(outcome.official_code);
  if (!curriculum?.description) throw new Error(`Missing official curriculum statement for ${outcome.official_code}`);
  const knowledge = `${curriculum.description} Scope: ${outcome.scope} Language context: ${theme.grammar}`;
  const skill = `${focus}: use ${example} evidence in ${theme.scene}, then distinguish the same idea in a fresh fictional context.`;
  const sceneVariant = `${theme.scene}; task focus: ${example}`;
  const mechanic = `${stage.mode}: ${stage.verb} a ${example} evidence path in ${sceneVariant}; ${actionCore}. The world state visibly changes only after the learner supplies the relevant clue or language choice.`;
  const studentAction = schoolListeningPrep
    ? [
        'After the book-and-shelf worked example, match the flag-and-gathered-students card to school assembly and select the two visual clues that support the match; do not speak or translate.',
        'Inspect a new school-arrival picture and notice, connect two familiar clues, then place an initial prediction token for what the announcement may concern.',
        'With hints hidden, inspect a different school visitor scene and its audiovisual cues, choose a detailed prediction and select the surrounding clues that support it.',
      ][index]
    : classroomListeningPrep
      ? [
          'Study a teacher pointing to paired desks beside open notebooks; choose the pair warm-up activity and tap both the gesture and seating clues that support it.',
          'Inspect a fresh timetable icon beside a rearranged desk map; place a first prediction token on pair task or group activity before revealing the instruction card.',
          'With hints hidden, inspect a new board, material tray and table layout; predict the class activity and mark two supporting clues before the lesson card appears.',
        ][index]
    : key === 'P1'
    ? index === 0
      ? `In the ${example} scene, listen to an original model, point to the positive/negative contour clue, then repeat its target phrase to a teacher or partner without any recording.`
      : index === 1
        ? `Practise a ${example} phrase with a teacher/partner, compare it with a new original context and choose which contour matches the intended statement.`
        : `In an unseen ${example} context, say one short target phrase to a teacher/partner and identify the evidence for its intonation; the app stores no audio.`
    : index === 0
      ? `Inspect the ${example} scene, select one visible or written clue and place a prediction token; then ${actionCore}.`
      : index === 1
        ? `Use the worked ${example} example, then ${actionCore}; complete each required choice or arrangement yourself and point to the clue supporting it.`
        : `With help hidden, solve an unseen ${example} situation in another part of the school day; ${actionCore} and explain the clue used.`;
  const rubric = schoolListeningPrep && index === 0
    ? 'Pass when the learner connects a familiar school-life idea to the matching picture clue without translating or speaking, then uses a second clue pair to justify the selected context. This demonstrates process components a/b only; the activity does not claim independent mastery.'
    : classroomListeningPrep && index === 0
      ? 'Pass when the learner predicts the pair warm-up from the teacher gesture and paired seating clues, then identifies both clues without speaking or translating. This is a guided model-stage task and does not claim independent mastery.'
    : key.startsWith('P')
    ? 'Pass when the selected intonation pattern matches the original model and a new context, and an in-person teacher/partner rubric confirms the learner repeated and used the target phrase understandably. The app records choices only, never audio; a non-voice accommodation is practice evidence and does not claim oral mastery.'
    : key.startsWith('S')
      ? 'Pass when the planned message has a clear purpose, coherent order, accurate target chunks and evidence that supports its meaning. Oral delivery, when a process component requires it, needs an in-person human rubric; it is never recorded or machine-scored.'
      : `Pass when the learner completes the ${focus} action, uses the ${example} clue correctly and gives a reason tied to the visible or written evidence. A lucky choice without the required evidence does not pass.`;
  const error = `E_${outcome.official_code.replaceAll('.', '_').replace(/_$/, '')}_${index + 1}`;
  return {
    level_id: levelId,
    section: `${outcome.theme} / ${outcome.topic} / ${stage.name} / ${example}`,
    official_outcome_code: outcome.official_code,
    process_component: components,
    knowledge,
    skill,
    game_mechanic: mechanic,
    student_action: studentAction,
    correct_answer_or_rubric: rubric,
    error_code: error,
    remediation_level_id: `${levelId}-R`,
    remediation: {
      id: `${levelId}-R`,
      counts_toward_primary_level_target: false,
      misconception: `The learner chose or arranged a response without checking the ${example} evidence for ${focus}.`,
      repair_action: `Show a new contrasting ${example} clue, animate the evidence-to-meaning link one step at a time, then ask for a fresh response before returning to ${levelId}.`,
      retry_rule: 'A repaired response does not award independent mastery; the learner later completes a separate unseen task.',
    },
    independent_application: schoolListeningPrep
      ? `Without a model, inspect an unseen ${example} situation in a new school area; use the event picture and two surrounding clues to make and justify a prediction without speaking or translating.`
      : classroomListeningPrep
        ? `Without a model, inspect a fresh ${example} classroom layout; use its objects, gestures and seating evidence to predict the activity and justify the choice with two clues.`
        : `Without a model, solve a new ${example} situation in a different ${outcome.theme.toLowerCase()} location; use new evidence to ${actionCore}. The learner must make the world decision and give one evidence-based reason.`,
    difficulty: `${stage.difficulty}/5 proposed; language and age review required`,
    official_source: outcome.official_theme_url,
    official_outcome_description: curriculum.description,
    source_registry_id: outcome.outcome_id,
    design_signature: `${outcome.official_code}|${stage.phase}|${theme.scene}|${example}|${key}`,
    voice_recording: 'not used',
    review_status: 'review_required',
  };
}

const levels = [];
for (const outcome of registry.outcomes) {
  stages.forEach((stage, index) => {
    levels.push(makeBaseLevel(outcome, stage, index, levels.length + 1));
  });
}

// L002 is the playable guided follow-up to L001, not another generic visual-match row.
const classroomPrediction = levels.find((row) => row.level_id === 'G06-04-01-L002');
Object.assign(classroomPrediction, {
  section: 'School Life / Listening preparation / Guided prediction / class leader in a classroom',
  knowledge: 'School roles and responsibilities; a class leader prepares a pair-survey activity. The learner predicts what the scene is preparing for from pictures and context, without speaking or translating.',
  skill: 'Use recognised relationships among classroom seating, activity cards and a class leader to predict a likely upcoming school activity.',
  game_mechanic: 'The player enters a bright 3D classroom, selects two related physical scene clues before seeing the prediction choices, then predicts the activity. Correct clue selections reveal the prediction step; an unsupported clue does not advance the task.',
  student_action: 'Select the two clues that belong together (two desks facing each other and school-activity question cards), then predict that the class leader is preparing students to ask and answer in pairs.',
  correct_answer_or_rubric: 'Pass when the learner first selects both the facing desks and activity question cards, then chooses “Ask and answer in pairs”. The student need not speak or record. A guess without the two clue selections does not pass.',
  error_code: 'E_CLASSROOM_PREDICTION',
  remediation_level_id: 'G06-04-01-L002-R',
  remediation: {
    id: 'G06-04-01-L002-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner predicts from one striking object or combines clues from unrelated school contexts.',
    repair_action: 'Contrast the paired seating and question cards with a celebration flag and a quiet-reading shelf; let the learner select the matching pair, then predict again from a fresh class-leader setup.',
    retry_rule: 'A repaired guided response is not independent mastery; a later unseen classroom prediction is required.',
  },
  independent_application: 'In an unseen school scene, inspect a visitor guide, a campus map and a quiet-entry sign; predict the likely next school action without hints and select two supporting clues.',
  design_signature: 'ENG.6.1.L1.|guided|classroom|class leader pair survey|L1',
});

// L003 is an unseen visitor-guide transfer task using both an original bell cue and entrance visuals.
const visitorPrediction = levels.find((row) => row.level_id === 'G06-04-01-L003');
Object.assign(visitorPrediction, {
  section: 'School Life / Listening preparation / Independent new context / visitor guide at the school entrance',
  knowledge: 'School routines and welcoming a visitor; use an audio bell cue together with visitor and map visuals before the announcement begins.',
  skill: 'Independently combine surrounding audio and visual evidence to predict a likely school visitor action in a new context.',
  game_mechanic: 'Enter a distinct 3D school entrance. On request, listen to a short school-bell sound; inspect a visitor badge and campus map among unrelated celebration and lunch clues; select the two supporting clues and make an unseen prediction without hints.',
  student_action: 'Without a hint, listen to the school bell, select the visitor badge and campus map, then predict that a student will show the visitor around school.',
  correct_answer_or_rubric: 'Pass only after the learner requests the sound cue, independently selects both the visitor badge and campus map, then predicts a school tour. A guess without both relevant visual clues does not pass.',
  error_code: 'E_ENG_6_1_L1_3',
  remediation_level_id: 'G06-04-01-L003-R',
  remediation: {
    id: 'G06-04-01-L003-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner predicts from the bell alone or selects celebration/lunch evidence instead of visitor evidence.',
    repair_action: 'Present a fresh entrance scene; contrast one audio cue with visitor, map, celebration and lunch visuals, then ask the learner to select a supported prediction.',
    retry_rule: 'The repair is scaffolded and cannot award independent mastery; use another unseen visitor scene for later independent evidence.',
  },
  independent_application: 'In a different school-area visitor scene, combine a new sound cue with unseen entrance/wayfinding evidence, select the two supporting clues and predict the visitor’s next action without a hint or spoken response.',
  design_signature: 'ENG.6.1.L1.|independent_transfer|school entrance|visitor guide with bell and map|L1',
});

// L004 practises whole-item topic comprehension; L005 separately targets careful repeat listening for details.
const announcementTopic = levels.find((row) => row.level_id === 'G06-04-01-L004');
Object.assign(announcementTopic, {
  section: 'School Life / Dinleme / Observe and model / school assembly announcement',
  process_component: ['ENG.6.1.L2.a'],
  knowledge: 'School roles and routines; understand the topic of one complete spoken school announcement before attending to individual details.',
  skill: 'Comprehend the topic of the whole listening item by listening to it as a whole.',
  game_mechanic: 'In the 3D classroom, listen to the complete school-intercom announcement, then route its message from the classroom board to one of three illustrated school stations: assembly, library or lunch. The selected route pin animates in the world; a wrong route stays open and explains why one time/place clue is not the whole topic. Accessible lesson-panel actions remain as an equivalent fallback.',
  student_action: 'Tap Play, listen to the whole fictional school announcement, then touch or click the matching illustrated station on the classroom dispatch board to route the announcement. No speaking or audio recording is requested.',
  correct_answer_or_rubric: 'Correct response: school assembly. Pass only after the full announcement ends and the learner identifies its whole-item topic; a choice made before listening does not count.',
  error_code: 'E_ENG_6_1_L2_1',
  remediation_level_id: 'G06-04-01-L004-R',
  remediation: {
    id: 'G06-04-01-L004-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner selects a time or place detail as if it were the topic of the whole announcement.',
    repair_action: 'Replay the complete announcement and contrast the school event with one time and one place detail, then ask the learner to choose the whole-item topic again.',
    retry_rule: 'The repaired model response does not count as independent mastery.',
  },
  independent_application: 'A later unseen school announcement in a different location will ask the learner to identify a new whole-item topic without a model.',
  design_signature: 'ENG.6.1.L2.a|model|classroom intercom|whole announcement main topic|L2',
});

const announcementDetails = levels.find((row) => row.level_id === 'G06-04-01-L005');
Object.assign(announcementDetails, {
  section: 'School Life / Dinleme / Guided world action / school assembly announcement',
  process_component: ['ENG.6.1.L2.b'],
  knowledge: 'After understanding the whole announcement topic, listen carefully again to locate significant time and place details.',
  skill: 'Recognise significant details and components within the whole current content by listening to it again carefully.',
  game_mechanic: 'Replay the same complete original school announcement, then build the event plan on the 3D classroom board: place the heard time in the WHEN slot, then the heard location in the WHERE slot. Wrong tokens stay available for another try and explain the detail category; correct tokens remain in the visible plan. Accessible lesson-panel actions remain an equivalent fallback.',
  student_action: 'Replay the complete announcement and place the 9 o’clock time token in WHEN, then place Main hall in WHERE. No speaking or recording is required.',
  correct_answer_or_rubric: 'Correct answers: 9 o’clock and main hall, in that order, after a complete replay. Pass requires both details; a correct guess before replay is not accepted.',
  error_code: 'E_ENG_6_1_L2_2',
  remediation_level_id: 'G06-04-01-L005-R',
  remediation: {
    id: 'G06-04-01-L005-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner confuses the announcement time or location with a plausible but unstated alternative.',
    repair_action: 'Replay the same complete item, direct attention to the relevant question word (when/where), and retry one detail at a time.',
    retry_rule: 'This guided repair does not award independent mastery; a later unseen announcement is required.',
  },
  independent_application: 'A later independent transfer level will use a different original announcement and require both a new time and location without hints.',
  design_signature: 'ENG.6.1.L2.b|guided|classroom intercom|replay time then place|L2',
});

const listeningTransfer = levels.find((row) => row.level_id === 'G06-04-01-L006');
Object.assign(listeningTransfer, {
  section: 'School Life / Listening / Independent transfer / new Republic Day assembly announcement',
  process_component: ['ENG.6.1.L2.b'],
  knowledge: 'A new complete school announcement contains a different time, place and requested object. Details must be found by listening carefully again, not recalled from the guided example.',
  skill: 'Independently locate and verify three significant details in a new whole listening item after replaying it carefully.',
  game_mechanic: 'In the same Cozy Room classroom art family, play a new original Republic Day announcement. Without worked answers or hints, replay the whole item if needed, then identify its time, place and requested object in sequence. Wrong choices keep the current question open and never reveal the answer.',
  student_action: 'Listen to the full new announcement, then select 10 in the morning, school garden and a blue class banner from three choices in each category. Replay is always available; speech and recording are not used.',
  correct_answer_or_rubric: 'Independent pass requires the full clip to finish and all three new details to be selected: 10 in the morning; school garden; blue class banner. A wrong response does not reveal the answer. Each answer must follow a completed play-through; optional replay returns to the first detail.',
  error_code: 'E_ENG_6_1_L2_3',
  remediation_level_id: 'G06-04-01-L006-R',
  remediation: {
    id: 'G06-04-01-L006-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner transfers the time, location or requested object from the earlier assembly example instead of locating the new detail.',
    repair_action: 'Use a separate future announcement with one category highlighted at a time and a worked question-word cue, then later return to an unseen independent announcement.',
    retry_rule: 'The current level does not count as independent mastery after remediation; use a new unseen clip for the independent recheck.',
  },
  independent_application: 'In a later unseen announcement with a different school event, independently replay the full item and identify a new time, place and requested object without hints.',
  difficulty: '3/5 proposed; English voice and age review required',
  official_source: 'https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752',
  official_outcome_description: curriculumByCode.get('ENG.6.1.L2.')?.description || '',
  source_registry_id: 'G6-ING-2',
  design_signature: 'ENG.6.1.L2.b|independent_transfer|new Republic Day announcement|time place object|L2',
  voice_recording: 'not used',
  review_status: 'review_required',
});

// L007 models the first three official L3 listening processes; it does not claim the later inference or transfer components.
const listeningMeaningModel = levels.find((row) => row.level_id === 'G06-04-01-L007');
Object.assign(listeningMeaningModel, {
  section: 'School Life / Listening / Observe and model / Republic Day preparation evidence',
  process_component: ['ENG.6.1.L3.a', 'ENG.6.1.L3.b', 'ENG.6.1.L3.c'],
  knowledge: 'Check an initial prediction against surrounding visual clues, classify significant heard details and compare those details in a Republic Day preparation context.',
  skill: 'Use one complete original announcement and the classroom scene to model checking a prediction, classifying details and comparing the evidence.',
  game_mechanic: 'In the shared Cozy Room classroom, inspect the Republic Day celebration clues and place an initial prediction. Listen to one complete original announcement, classify two heard celebration details, then compare them with the scene and the first prediction. Wrong choices keep the current step open and explain the conflicting clue.',
  student_action: 'Select the initial Republic Day preparation prediction from the flag and choir scene; listen to the whole original announcement; classify the flag-team and national-anthem details; then compare both with the first prediction. A library detail in the same announcement is a contrast case, not a celebration clue.',
  correct_answer_or_rubric: 'Model path is complete when the initial celebration prediction is checked, the flag-team and choir details are classified correctly, and the learner selects that both details support the prediction. This is a model demonstration of L3.a–c only and awards no independent mastery.',
  error_code: 'E_ENG_6_1_L3_1',
  remediation_level_id: 'G06-04-01-L007-R',
  remediation: {
    id: 'G06-04-01-L007-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner accepts the first prediction without checking the heard details, or classifies the library clue as part of the Republic Day preparation.',
    repair_action: 'Replay the whole announcement; mark the celebration details and the library contrast separately; compare the two celebration clues with the first scene prediction one step at a time.',
    retry_rule: 'This modeled repair does not award independent mastery. A later unseen task must be completed without the modeled answers.',
  },
  independent_application: 'Later guided and independent levels will use new school evidence and unseen content to connect related details, infer meaning and internalise the meaning without model answers.',
  difficulty: '1/5 proposed; audio and age review required',
  official_source: 'https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752',
  official_outcome_description: curriculumByCode.get('ENG.6.1.L3.')?.description || '',
  source_registry_id: 'G6-ING-3',
  design_signature: 'ENG.6.1.L3.|model|Republic Day prep classroom scene|check classify compare listening clues|L3',
  voice_recording: 'not used',
  review_status: 'review_required',
});

const teacherRows = teacherPlan.levels.filter((row) => !row.level_id.endsWith('-R'));
if (teacherRows.length !== 10) throw new Error(`Expected 10 teacher prompt levels, found ${teacherRows.length}`);
const teacherRepairRows = teacherPlan.levels.filter((row) => row.level_id.endsWith('-R'));
const promptLevels = teacherRows.map((row, index) => {
  const id = 139 + index;
  const levelId = numbered(id);
  const matchingRepair = teacherRepairRows.find((repair) => repair.teacher_prompt === row.teacher_prompt);
  return {
    ...row,
    level_id: levelId,
    correct_answer_or_rubric: row.answer_rubric,
    official_outcome_description: curriculumByCode.get(row.official_outcome_code)?.description || '',
    teacher_prompt_track: index < 5 ? 'Option 1 · School Life' : 'Option 2 · Classroom Life',
    prompt_source_type: 'user-provided English teacher exam topic; not an MEB question',
    design_signature: `teacher-prompt|${levelId}|${row.teacher_prompt}`,
    game_mechanic: row.game_mechanic,
    remediation_level_id: `${levelId}-R`,
    remediation: {
      id: `${levelId}-R`,
      counts_toward_primary_level_target: false,
      mechanic: matchingRepair?.game_mechanic || 'Show a new clue and a different visual response route.',
      student_action: matchingRepair?.student_action || 'Repair the specific misconception with a new fictional example, then retry the main prompt.',
      correct_answer_or_rubric: matchingRepair?.answer_rubric || 'Accept a coherent, evidence-supported response; no microphone, audio capture or speech scoring.',
    },
    voice_recording: 'not required',
    review_status: 'review_required',
  };
});

const integrations = [
  ['School arrival route', 'ENG.6.1.L1.', ['ENG.6.1.L1.c', 'ENG.6.1.L1.d'], 'Predict which entrance route fits a quiet-arrival picture and a short original bell cue; then verify against the scene.', 'Choose a route, inspect two clues and revise a prediction when the visual evidence conflicts.', 'Correct route matches both time and quiet-entry clues; changing after seeing evidence is credited.'],
  ['Who leads which duty?', 'ENG.6.1.V1.', ['ENG.6.1.V1.b', 'ENG.6.1.V1.c'], 'Sort fictional school roles by the responsibility evidence on their task cards.', 'Drag a leader, helper and visitor guide to different responsibility stations and connect each to a verb.', 'Each role must match its described action; a title alone is insufficient evidence.'],
  ['Before the assembly', 'ENG.6.1.G1.', ['ENG.6.1.G1.g', 'ENG.6.1.G1.h'], 'Build a short routine using before/regularly and a present-simple action.', 'Arrange a greeting, quiet entry and assembly action in the order shown by a fictional schedule.', 'Order and language chunk both match the schedule; no speed bonus.'],
  ['A school that has / does not have', 'ENG.6.1.G1.', ['ENG.6.1.G1.e', 'ENG.6.1.G1.i'], 'Use there is/there are to describe evidence on an unseen school map.', 'Place one singular and two plural facility tokens, then build a sentence for a visiting student.', 'Number agreement and mapped places are both correct.'],
  ['The visitor asks where', 'ENG.6.1.G1.', ['ENG.6.1.G1.h', 'ENG.6.1.G1.j'], 'Match a who/where/when question to the clue it requests.', 'Route three fictional questions to the matching notice detail and compose one new answer.', 'The chosen detail answers the requested question word and is supported by the notice.'],
  ['Republic Day evidence board', 'ENG.6.1.R3.', ['ENG.6.1.R3.b', 'ENG.6.1.R3.e'], 'Infer a celebration role from an original school poster and two evidence cards.', 'Compare a ceremony poster with a role card and connect the role to a supported action.', 'The inference follows the displayed evidence; the task does not assume a learner’s identity or beliefs.'],
  ['Celebration timeline', 'ENG.6.1.W3.', ['ENG.6.1.W3.a', 'ENG.6.1.W3.c'], 'Organise original, fictional celebration information into a readable timeline card.', 'Choose a date card, sequence three events and select one relevant drawing/icon for the final poster.', 'Date, sequence and visual all match the fictional source cards.'],
  ['Classroom pair-work choice', 'ENG.6.2.S3.', ['ENG.6.2.S3.a', 'ENG.6.2.S3.b'], 'Plan a short response comparing pair and group work from a fictional task situation.', 'Arrange a claim, one reason and a task clue into a message board; voice is not required for this teacher topic.', 'The preference is linked to a relevant task reason; accept either option when supported.'],
  ['Classroom routine versus now', 'ENG.6.2.G1.', ['ENG.6.2.G1.g', 'ENG.6.2.G1.h'], 'Distinguish a repeated study habit from a live classroom action.', 'Place diary and live-scene cards on HABIT and NOW tracks, then build their sentence chunks.', 'Time cue and grammar chunk agree for both events.'],
  ['How often study planner', 'ENG.6.2.G1.', ['ENG.6.2.G1.i', 'ENG.6.2.G1.j'], 'Ask and answer how often about a fictional study routine.', 'Place frequency markers on a weekly study board and build one supported question and answer.', 'Question asks frequency and response matches the board; no personal routine is requested.'],
  ['Class materials belong to whom?', 'ENG.6.2.G1.', ['ENG.6.2.G1.e', 'ENG.6.2.G1.g'], 'Use possessive adjectives with fictional classroom materials.', 'Match a student avatar to a diary, then choose the phrase that shows whose item it is.', 'Possessive adjective matches the fictional owner and noun.'],
  ['Adverb placement rail', 'ENG.6.2.G1.', ['ENG.6.2.G1.f', 'ENG.6.2.G1.h'], 'Arrange normally/firstly and action chunks into a clear routine sentence.', 'Move adverb tiles to the sentence rail and compare meaning before and after the move.', 'Word order is grammatical and preserves the intended routine meaning.'],
  ['Question-tag confirmation', 'ENG.6.2.G1.', ['ENG.6.2.G1.g', 'ENG.6.2.G1.h'], 'Choose a question tag that confirms a fictional habit or current action.', 'Pair a statement card with a matching tag and use a timeline clue to distinguish present from now.', 'Tag agrees with the statement and the time context.'],
  ['Numbers 100–500 in the resource room', 'ENG.6.2.V1.', ['ENG.6.2.V1.c', 'ENG.6.2.V1.f'], 'Use cardinal numbers in a fictional classroom resource inventory.', 'Count grouped books on shelves and select or arrange the matching written quantity.', 'Numeral and quantity match the visible groups; no time limit.'],
  ['Silent teacher instruction', 'ENG.6.2.R2.', ['ENG.6.2.R2.b', 'ENG.6.2.R2.c'], 'Scan an original classroom card to identify what students do while the teacher speaks.', 'Find the action phrase and place its icon on a quiet-listening scene.', 'Action matches the card; the task does not require a spoken answer.'],
  ['Safe classroom rules', 'ENG.6.2.G1.', ['ENG.6.2.G1.h', 'ENG.6.2.G1.i'], 'Choose a respectful classroom action from fictional rules.', 'Place do / do not action cards in a classroom scene and build the matching short rule.', 'Rule preserves the source meaning and attaches to the correct scene. Must/mustn’t is teacher-prompt enrichment pending approval.'],
  ['Study table reset', 'ENG.6.2.W4.', ['ENG.6.2.W4.a', 'ENG.6.2.W4.c'], 'Create a clear, short study reminder from a new classroom situation.', 'Select audience, order two actions and compose a readable note from original sentence tiles.', 'The note includes the required action and uses an appropriate target chunk.'],
  ['A schedule conflict', 'ENG.6.1.R3.', ['ENG.6.1.R3.c', 'ENG.6.1.R3.d'], 'Compare two school notices and infer which activity can happen first.', 'Overlay two event cards on the day timeline and identify the non-conflicting order.', 'The selected order respects both notices; the reason cites the time evidence.'],
  ['The missing helper', 'ENG.6.1.L3.', ['ENG.6.1.L3.e', 'ENG.6.1.L3.f'], 'Infer a helpful next action from a fictional assembly scene and audio cue.', 'Combine one heard cue and one visible task card to choose a suitable role action.', 'The action follows both clues; unsupported guesses do not pass.'],
  ['A respectful permission request', 'ENG.6.2.S3.', ['ENG.6.2.S3.b', 'ENG.6.2.S3.c'], 'Organise a permission request for a classroom situation using a visual sentence builder.', 'Arrange context, request and respectful closing cards; no microphone is needed.', 'The request is clear and context-appropriate. Exact permission chunk is teacher-review enrichment.'],
  ['Feedback from a classmate', 'ENG.6.2.W5.', ['ENG.6.2.W5.a', 'ENG.6.2.W5.b'], 'Reorganise a peer’s fictional study note into a useful message for a new reader.', 'Choose which details to retain and write a short hand-off card for a group task.', 'The new message keeps relevant facts and changes the order for its audience.'],
  ['A short Republic Day invitation', 'ENG.6.1.W4.', ['ENG.6.1.W4.b', 'ENG.6.1.W4.d'], 'Write an original, clear invitation using a fictional school celebration schedule.', 'Select who/when/where details and arrange them in an invitation layout.', 'All requested details are present and agree with source cards.'],
  ['Question the class notice', 'ENG.6.1.G1.', ['ENG.6.1.G1.g', 'ENG.6.1.G1.h'], 'Use who/what/where/when to ask for a missing notice detail.', 'Tap the missing field, select a matching question word and build one question tile.', 'Question word matches the missing information and the answer key is in the notice.'],
  ['Poster revision studio', 'ENG.6.1.W6.', ['ENG.6.1.W6.a', 'ENG.6.1.W6.c'], 'Revise an original school-routine poster after checking its evidence and clarity.', 'Compare draft and checklist, mark one justified improvement and produce a clean version.', 'The revised product improves an identified issue without changing supported facts.'],
  ['Class routine mini-game', 'ENG.6.2.W3.', ['ENG.6.2.W3.b', 'ENG.6.2.W3.c'], 'Design one original ordering challenge about classroom routines and numbers.', 'Choose three action cards, place ordinal markers and write a short rule for another player.', 'The rule allows a peer to solve the order and the numbers match the board.'],
  ['Classroom materials count', 'ENG.6.2.L3.', ['ENG.6.2.L3.b', 'ENG.6.2.L3.e'], 'Classify spoken number clues and infer which shelf needs a restock.', 'Listen to a fictional count, group item tokens and choose a shelf based on the total.', 'Grouping and shelf choice match the heard count; visual tally backs the inference.'],
  ['Review diary evidence', 'ENG.6.2.R4.', ['ENG.6.2.R4.a', 'ENG.6.2.R4.c'], 'Reflect on a fictional study diary and revise a short response using a text clue.', 'Choose one evidence phrase, draft a response and revise it after revealing a missing detail.', 'Reflection cites the diary and the revision fixes the stated gap.'],
  ['Build a class activity guide', 'ENG.6.2.W5.', ['ENG.6.2.W5.a', 'ENG.6.2.W5.b'], 'Turn two source cards into a clear guide for a different fictional group.', 'Select, reorder and rewrite the activity instructions for a new audience.', 'The guide preserves key steps and shares them in a useful sequence.'],
  ['Hear the negative statement contour', 'ENG.6.2.P1.', ['ENG.6.2.P1.a', 'ENG.6.2.P1.c'], 'Recognise negative-statement intonation in a fresh classroom line.', 'Listen to two original versions, select the negative contour and connect it to the written meaning.', 'Audio contour and negative meaning match; no speaking or recording is required.'],
  ['Try a new school day', 'ENG.6.1.W5.', ['ENG.6.1.W5.a', 'ENG.6.1.W5.b'], 'Transfer school-routine details from a timetable into an original message for a visitor.', 'Choose relevant details and create a brief visitor card for an unfamiliar school map.', 'The message uses accurate facts and adapts them for the visitor.'],
  ['Ordinal activity itinerary', 'ENG.6.2.V1.', ['ENG.6.2.V1.c', 'ENG.6.2.V1.g'], 'Use ordinal numbers to put a fictional classroom activity itinerary in the requested position.', 'Place five task cards on an ordinal route, then find a new requested position between first and fiftieth.', 'All placements count from the marked start and match the ordinal clues.'],
  ['A routine, a live action and a reason', 'ENG.6.2.G1.', ['ENG.6.2.G1.g', 'ENG.6.2.G1.i'], 'Integrate a routine and a current action in a fictional study scene.', 'Read a diary clue, inspect an animated now-action and build two sentences that preserve the difference.', 'Present simple matches the repeated routine, present progressive matches the current action, and each sentence uses its time evidence.'],
];

const independentTransfers = [
  'On a new arrival route, compare a different bell cue with two entrance signs and choose where the fictional helper should go first.',
  'Use three new role cards to assign a different set of school duties, then justify one assignment with its action clue.',
  'Rebuild an unfamiliar morning schedule from three shuffled routine cards and explain which language cue places the assembly last.',
  'Use a second fictional campus map with a missing facility to build one there is and one there are sentence from unseen clues.',
  'On a new visitor notice, choose whether who, where or when is missing, then write the matching question tile.',
  'Infer a different celebration helper role from a new poster and two conflicting evidence cards; discard the unsupported clue.',
  'Turn a new fictional celebration schedule into an event timeline with a different order and a relevant original icon.',
  'Given a different classroom task, choose pair or group work, then build a claim and reason from the new task constraints.',
  'Sort a new diary entry and live classroom snapshot into HABIT and NOW, then repair one deliberately swapped sentence.',
  'Read a new fictional weekly study board, place frequency markers and build a matching how-often question and answer.',
  'Match three new classroom objects to fictional owners, then rebuild one sentence after the avatar and item are swapped.',
  'Repair a new routine sentence by moving the adverb tile; use the scene sequence to explain why the new order fits.',
  'Pair a fresh classroom statement with its question tag, then use its time clue to decide whether it describes a habit or now.',
  'Count a differently grouped set of resource-room books and choose which shelf needs restocking from a new target quantity.',
  'Scan a different classroom instruction card and move the matching action icon into a new quiet-listening scene.',
  'Apply an unseen fictional class rule to a new scene and build either a positive or negative action tile that preserves its meaning.',
  'Write a new study reminder for a different audience, using only the actions required by the new classroom situation.',
  'Resolve a different pair of overlapping school notices by moving both events on a day timeline and citing the time clue.',
  'Hear a new original assembly cue, combine it with a different visible task card and choose the next helpful role action.',
  'Arrange a new classroom permission situation into context, request and closing cards, then select a respectful alternative route.',
  'Reorganise a different fictional peer note for a younger reader and remove one detail that no longer helps the task.',
  'Create a new invitation from an unseen schedule, then cross-check the who, when and where fields against the source.',
  'Find a different missing fact in a school notice, construct the question word that requests it and verify the answer.',
  'Revise a new routine poster by spotting a mismatch between its picture and text, then produce a corrected draft.',
  'Design a different classroom ordering puzzle for a peer using new action cards and ordinal markers.',
  'Listen to a new fictional resource count, group the tokens in another arrangement and choose a shelf using a tally.',
  'Review a new study diary response, identify one unsupported claim and rewrite it using a specific evidence phrase.',
  'Convert two new activity source cards into a guide for a different group; preserve the essential steps while reordering them.',
  'Compare a new pair of original classroom lines, identify the negative statement contour and match it to its written meaning.',
  'Build a visitor card from a different school day route, then remove details that do not help the visitor navigate.',
  'Place a new set of classroom activities on an ordinal route and locate a requested position from a different starting marker.',
  'In a new study scene, separate one repeated habit from one live action and build two sentences with evidence for each.',
];

const integrationLevels = integrations.map(([title, code, components, knowledge, action, rubric], index) => {
  const levelId = numbered(149 + index);
  const outcome = registry.outcomes.find((row) => row.official_code === code);
  if (!outcome || components.some((component) => !outcome.process_components.includes(component))) {
    throw new Error(`Invalid integration mapping for ${title}`);
  }
  const theme = themes[outcome.theme];
  return {
    level_id: levelId,
    section: `${outcome.theme} / integrated mission / ${title}`,
    official_outcome_code: code,
    process_component: components,
    knowledge,
    skill: `Combine the listed ${outcome.topic} process components with an original world action; preserve the evidence link and explain why the selected action fits.`,
    game_mechanic: `Integrated world mission: ${action} Scene reference: ${theme.scene}. This scene and its lesson interaction are planned, not implemented in the current prototype.`,
    student_action: action,
    correct_answer_or_rubric: rubric,
    error_code: `E_INT_${String(index + 1).padStart(2, '0')}`,
    remediation_level_id: `${levelId}-R`,
    remediation: {
      id: `${levelId}-R`, counts_toward_primary_level_target: false,
      misconception: 'The selected response is not supported by the current scene or source clue.',
      repair_action: 'Reveal one fresh contrast clue, have the learner compare both possibilities and retry with a different response path.',
      retry_rule: 'Do not award independent mastery from a repaired attempt.',
    },
    independent_application: independentTransfers[index],
    difficulty: `${Math.min(5, 3 + Math.floor(index / 12))}/5 proposed; teacher review required`,
    official_source: outcome.official_theme_url,
    official_outcome_description: curriculumByCode.get(code)?.description || '',
    source_registry_id: outcome.outcome_id,
    design_signature: `integrated|${title}|${code}|${components.join(',')}`,
    voice_recording: 'not used',
    review_status: 'review_required',
  };
});

const generatedPrimaryLevels = [...levels, ...promptLevels, ...integrationLevels];
// Keep reviewed hand-authored rows when rebuilding the candidate scaffold. A generated
// template must never erase more detailed level work that already exists on this branch.
const existingLevelsById = new Map((existingPlan.primary_levels || []).map((row) => [row.level_id, row]));
const primaryLevels = generatedPrimaryLevels.map((row) => ({ ...row, ...existingLevelsById.get(row.level_id) }));
// These two existing listening levels have a reviewed, implemented mechanic revision.
// Apply only these fields after preservation so regeneration cannot revert them.
const listeningMechanicRevisions = new Map([
  ['G06-04-01-L004', {
    game_mechanic: 'In the 3D classroom, listen to the complete school-intercom announcement, then route its message from the classroom board to one of three illustrated school stations: assembly, library or lunch. The selected route pin animates in the world; a wrong route stays open and explains why one time/place clue is not the whole topic. Accessible lesson-panel actions remain as an equivalent fallback.',
    student_action: 'Tap Play, listen to the whole fictional school announcement, then touch or click the matching illustrated station on the classroom dispatch board to route the announcement. No speaking or audio recording is requested.',
  }],
  ['G06-04-01-L005', {
    game_mechanic: 'Replay the same complete original school announcement, then build the event plan on the 3D classroom board: place the heard time in the WHEN slot, then the heard location in the WHERE slot. Wrong tokens stay available for another try and explain the detail category; correct tokens remain in the visible plan. Accessible lesson-panel actions remain an equivalent fallback.',
    student_action: 'Replay the complete announcement and place the 9 o’clock time token in WHEN, then place Main hall in WHERE. No speaking or recording is required.',
  }],
  ['G06-04-01-L006', {
    game_mechanic: 'Listen independently to a new Republic Day announcement, then reconstruct its event plan on the 3D classroom board by placing the heard time in WHEN, location in WHERE and requested object in BRING. The scene keeps correct details visible as the learner builds the plan; a wrong token leaves that category open without exposing the answer. Accessible lesson-panel actions remain an equivalent fallback.',
    student_action: 'Listen to the new announcement and independently place 10 in the morning, School garden and Blue class banner into the matching WHEN, WHERE and BRING slots. No speaking or recording is required.',
  }],
]);
for (const row of primaryLevels) {
  const revision = listeningMechanicRevisions.get(row.level_id);
  if (revision) Object.assign(row, revision);
}
const visualContractId = 'G06-04-01-COZY-ROOM-VISUALS-v1';
for (const row of primaryLevels) row.visual_contract_id = visualContractId;
const leaderTransfer = primaryLevels.find((row) => row.level_id === 'G06-04-01-L009');
Object.assign(leaderTransfer, {
  section: 'School Life / Listening / Independent new-context transfer / class-leader assembly readiness',
  process_component: ['ENG.6.1.L3.f', 'ENG.6.1.L3.g'],
  knowledge: 'Interpreting a school announcement about class-leader responsibilities, assembly preparation, and the condition for the group to leave together.',
  skill: 'Construct the detailed meaning of a whole listening item from classified clues and their order, then internalise the role-responsibility relationship in a new situation.',
  game_mechanic: 'Independent evidence-chain construction: listen to a new class-leader assembly announcement, interact with the class-list and flag evidence on the classroom board, build the duty sequence, and apply the meaning to a new readiness problem. The Cozy Room classroom remains the setting and changes to a ready-for-assembly state after the final decision; equivalent lesson-panel controls remain available.',
  student_action: 'Without a worked model or hint, listen to an original school announcement; tap or click the class-list clue and then the flag clue on the classroom board (or select their accessible panel equivalents), arrange checking the list before taking the flag and helping the group line up, then decide what to do when one classmate is not ready. No speech or recording is required.',
  correct_answer_or_rubric: 'Independent evidence requires four steps: classify the class list as the attendance clue; classify the school flag as the assembly item; construct the order check list → take flag → help the group line up; apply the responsibility by waiting and helping the unready classmate join before leaving. Record every attempt. Any wrong first attempt prevents independent mastery credit for this level even if repaired; a fresh unseen assessment is required later.',
  error_code: 'E_ENG_6_1_L3_3',
  remediation_level_id: 'G06-04-01-L009-R',
  remediation: {
    id: 'G06-04-01-L009-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner did not combine the class-list, flag and readiness clues into the class leader’s meaning.',
    repair_action: 'Use a separate fictional departure announcement with a new role and new objects. Let the learner classify relevant details, order the duties, and make a fresh group-readiness decision.',
    retry_rule: 'A repaired response never awards independent mastery for L009. Require a different unseen task for later independent reassessment.',
  },
  independent_application: 'After hearing a new assembly announcement, independently use the relevant details to construct the class leader’s duty sequence and decide how to keep the whole group together when one learner is not ready. Show the evidence chain through the ordered choices; no speech or microphone is required.',
  difficulty: '3/5 proposed; language, listening and age review required',
  design_signature: 'ENG.6.1.L3.|independent_transfer|classroom and assembly departure|class-list flag group-readiness chain|L3.f-g',
  voice_recording: 'not used',
  review_status: 'review_required',
});

const listeningReflection = primaryLevels.find((row) => row.level_id === 'G06-04-01-L010');
Object.assign(listeningReflection, {
  section: 'School Life / Listening reflection / Model a personal evidence-based reflection',
  process_component: ['ENG.6.1.L4.a'],
  knowledge: 'A class leader checks the attendance list, carries the assembly flag and helps the class line up. A listener may revise an initial thought after hearing the full announcement.',
  skill: 'Convey a personally selected thought or feeling about the listening process by naming the evidence that changed or confirmed an initial prediction.',
  game_mechanic: 'Modelled reflection in the Cozy Room classroom: inspect the first-thought card, listen to the whole class-leader announcement, connect the class-list and group-readiness evidence by selecting both authored world clues, then choose an evidence-linked thought or feeling. Tapping, not speech or recording, communicates the reflection.',
  student_action: 'Read a worked first thought, listen to the complete class-leader announcement, tap/click the class-list and ready-group clues in the classroom scene (or their panel equivalents), then choose a personal reflection card that explains what is understood or how the listener feels and why.',
  correct_answer_or_rubric: 'Complete the model when the learner identifies the attendance and group-readiness evidence as relevant and selects an evidence-linked reflection. The reflection may express a supported thought or feeling; do not score the learner’s personal feeling as right or wrong. This modeled process gives no independent mastery credit.',
  error_code: 'E_ENG_6_1_L4_1',
  remediation_level_id: 'G06-04-01-L010-R',
  remediation: {
    id: 'G06-04-01-L010-R',
    counts_toward_primary_level_target: false,
    misconception: 'The learner reflects on a striking object without connecting the thought to evidence heard in the complete announcement.',
    repair_action: 'Replay a different short fictional school announcement, place the initial thought beside one heard clue, and model a new evidence-linked reflection card. Do not assess or persist the learner’s personal feeling.',
    retry_rule: 'A repaired model does not count as independent mastery; later reflection uses an unseen announcement and a fresh scene.',
  },
  independent_application: 'After a later unseen announcement in a different school setting, independently select a meaningful heard clue and communicate one thought or feeling linked to it through a non-recorded tap choice.',
  difficulty: '1/5 proposed; language, listening and age review required',
  design_signature: 'ENG.6.1.L4.|model|class leader announcement|initial thought to heard evidence to personal reflection|L4.a',
  voice_recording: 'not used',
  review_status: 'review_required',
});
if (primaryLevels.length !== 180) throw new Error(`Expected exactly 180 primary levels, found ${primaryLevels.length}`);
if (new Set(primaryLevels.map((row) => row.level_id)).size !== 180) throw new Error('Duplicate primary level IDs');
if (new Set(primaryLevels.map((row) => row.design_signature)).size !== 180) throw new Error('Duplicate design signatures');

const plannedCodes = new Set(primaryLevels.map((row) => row.official_outcome_code));
const plannedComponents = new Set(primaryLevels.flatMap((row) => row.process_component));
const missingCodes = registry.outcomes.map((row) => row.official_code).filter((code) => !plannedCodes.has(code));
const missingComponents = registry.outcomes.flatMap((row) => row.process_components).filter((code) => !plannedComponents.has(code));
if (missingCodes.length || missingComponents.length) throw new Error(`Coverage gap: ${missingCodes.join(', ')} ${missingComponents.join(', ')}`);

const plan = {
  ...existingPlan,
  game_id: 'G06-04-01',
  title: 'My Daily Adventure',
  school_year: '2026-2027',
  status: 'full_draft_plan_review_required_partially_implemented',
  primary_level_target: 180,
  primary_level_count: primaryLevels.length,
  implemented_primary_level_count: masalManifest.levels?.length || 0,
  accepted_primary_level_count: existingPlan.accepted_primary_level_count ?? 0,
  visual_contract: {
    id: visualContractId,
    source: 'games/grade-06/G06-04-01/design/visual-consistency-contract.json',
    applies_to: 'all 180 primary levels and their remediation scenes',
    covers_assets: 'every rendered image and visual asset in every level, including characters, props, textures, learning cards, diagrams, icons, buttons, HUD, feedback, previews and thumbnails',
    status: 'binding_plan_rule; visual acceptance remains per implemented level',
  },
  teacher_approved_count: existingPlan.teacher_approved_count ?? 0,
  student_validated_count: existingPlan.student_validated_count ?? 0,
  player_promise: 'Explore an ordinary school day, use evidence to make a helpful choice, and build English messages that still work in a new school or classroom.',
  play_loop: ['explore a place or artefact', 'notice a language or evidence clue', 'make a meaningful world change', 'repair a misconception with a new example', 'apply the idea without hints in a different context'],
  plan_rules: [
    'All 180 rows are primary planned levels, not implemented levels or student-learning evidence.',
    'The generated rows are planning candidates only. Distinct signatures do not prove distinct gameplay; repeated or generic actions remain review-required until an expert checks the actual task and independent-transfer evidence.',
    'The ten user-provided teacher prompts form a consecutive optional sequence L139–L148: five School Life levels followed by five Classroom Life levels. They are not MEB questions, need no microphone and do not require speech.',
    'The 20 MEB question slots are separate from the 180 primary levels and have no invented question text. Source and reproduction rights are pending.',
    'L001 is a model-stage visual-clue task and cannot award independent mastery. L002 is a guided classroom-prediction task. L003 is an independent new-context visitor-guide prediction with an audio bell cue and two supporting visual clues. L004 models ENG.6.1.L2.a whole-item topic comprehension; L005 guides ENG.6.1.L2.b repeat listening for details; L006 independently transfers detail listening to a new announcement. L007 models ENG.6.1.L3.a-c by checking a first prediction, classifying two details and comparing them with the scene. L008 guides ENG.6.1.L3.d-e by recognising connected routine, book and shelf clues, then inferring the class helper action. L009 independently constructs the detailed meaning of a new class-leader announcement from classified and ordered evidence, then applies it to a new group-readiness situation for ENG.6.1.L3.f-g. Any wrong first attempt prevents L009 independent mastery credit; later reassessment must use an unseen task. Model/guided levels do not provide independent mastery. Accepted count remains 0 until semantic, academic, tablet and G0-G7 review passes.',
    'Speaking-expression and pronunciation components that require oral evidence cannot be proven by text assembly alone. Any oral delivery is in-person, optional in teacher-prompt tracks, never recorded or machine-scored, and requires a qualified human rubric.',
    'Teacher-prompt permission and must/mustn’t content remains enrichment until the English teacher confirms those exact chunks against the intended course materials.',
    'Every remediation node is a distinct support branch that does not count toward the 180 primary-level target. A repaired attempt never awards independent mastery.',
  ],
  source_register: 'games/grade-06/G06-04-01/design/official-process-register.json',
  primary_levels: primaryLevels,
  meb_assessment_slots: existingPlan.meb_assessment_slots?.length === 20 ? existingPlan.meb_assessment_slots : Array.from({ length: 20 }, (_, index) => ({
    slot_id: `G06-04-01-MEB-${String(index + 1).padStart(2, '0')}`,
    status: 'blocked_pending_official_source_and_republication_rights',
    source_url: null,
    question_text: null,
    answer_key: null,
    learning_outcome_code: null,
    note: 'Do not fill with an original question and call it an MEB question. Add only a source- and rights-verified real item.',
  })),
  summary: {
    official_outcomes_covered_in_draft: plannedCodes.size,
    official_process_components_covered_in_draft: plannedComponents.size,
    unique_level_ids: new Set(primaryLevels.map((row) => row.level_id)).size,
    unique_design_signatures: new Set(primaryLevels.map((row) => row.design_signature)).size,
    rights_verified_meb_questions: 0,
    next_gate: 'content expert language review, rights review, playable implementation and G0-G7 evidence',
  },
};

await writeFile(new URL('full-level-plan.json', dir), `${JSON.stringify(plan, null, 2)}\n`, 'utf8');
console.log(JSON.stringify(plan.summary, null, 2));
