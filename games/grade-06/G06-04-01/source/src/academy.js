export const LEVEL_ID = 'G06-04-01-L001';
export const TASK_ID = 'G06-04-01-L001-connect-school-clues';
export const CLASSROOM_LEVEL_ID = 'G06-04-01-L002';
export const CLASSROOM_TASK_ID = 'G06-04-01-L002-predict-classroom-activity';
export const VISITOR_LEVEL_ID = 'G06-04-01-L003';
export const VISITOR_TASK_ID = 'G06-04-01-L003-predict-visitor-guide';
export const LISTENING_LEVEL_ID = 'G06-04-01-L004';
export const LISTENING_TASK_ID = 'G06-04-01-L004-listen-for-main-topic';
export const DETAILS_LEVEL_ID = 'G06-04-01-L005';
export const DETAILS_TASK_ID = 'G06-04-01-L005-listen-for-details';
export const TRANSFER_LEVEL_ID = 'G06-04-01-L006';
export const TRANSFER_TASK_ID = 'G06-04-01-L006-independent-listening-details';
export const MEANING_LEVEL_ID = 'G06-04-01-L007';
export const MEANING_TASK_ID = 'G06-04-01-L007-check-classify-compare-listening-clues';
export const ERROR_CODES = Object.freeze({
  event: 'E_SCHOOL_EVENT_CONTEXT', evidence: 'E_SCHOOL_EVENT_EVIDENCE',
  classroomClue: 'E_CLASSROOM_PREDICTION_CLUE', classroomPrediction: 'E_CLASSROOM_PREDICTION',
  visitorClue: 'E_VISITOR_GUIDE_CLUE', visitorPrediction: 'E_ENG_6_1_L1_3',
  listeningTopic: 'E_ENG_6_1_L2_1', listeningDetail: 'E_ENG_6_1_L2_2',
  listeningTransfer: 'E_ENG_6_1_L2_3',
  listeningMeaning: 'E_ENG_6_1_L3_1',
});

export const ACTION = Object.freeze({
  USE_LAMP: 'use-desk-lamp',
  ASSEMBLY: 'choose-assembly',
  LIBRARY: 'choose-library',
  LUNCH: 'choose-lunch',
  FLAG_EVIDENCE: 'choose-flag-evidence',
  BOOK_EVIDENCE: 'choose-book-evidence',
  TRAY_EVIDENCE: 'choose-tray-evidence',
  HINT: 'show-clue-hint',
  START_CLASSROOM: 'start-classroom-prediction',
  PAIR_DESKS: 'select-paired-desks',
  QUESTION_CARDS: 'select-question-cards',
  FLAG_CLUE: 'select-national-day-flag',
  BOOK_CLUE: 'select-library-books',
  PREDICT_PAIR: 'predict-pair-survey',
  PREDICT_LIBRARY: 'predict-quiet-reading',
  PREDICT_ASSEMBLY: 'predict-assembly',
  CLASSROOM_HINT: 'show-classroom-clue-hint',
  START_VISITOR: 'start-visitor-prediction',
  HEAR_BELL: 'hear-school-bell',
  VISITOR_BADGE: 'select-visitor-badge',
  CAMPUS_MAP: 'select-campus-map',
  VISITOR_FLAG: 'select-visitor-flag',
  VISITOR_LUNCH: 'select-visitor-lunch',
  PREDICT_TOUR: 'predict-school-tour',
  PREDICT_VISITOR_ASSEMBLY: 'predict-visitor-assembly',
  PREDICT_VISITOR_LUNCH: 'predict-visitor-lunch',
  START_LISTENING: 'start-listening-main-topic',
  PLAY_ANNOUNCEMENT: 'play-school-announcement',
  ANNOUNCEMENT_HEARD: 'school-announcement-heard',
  PICK_TOPIC_ASSEMBLY: 'pick-topic-assembly',
  PICK_TOPIC_LIBRARY: 'pick-topic-library',
  PICK_TOPIC_LUNCH: 'pick-topic-lunch',
  START_DETAILS: 'start-guided-listening-details',
  PLAY_DETAILS_ANNOUNCEMENT: 'play-details-announcement',
  DETAILS_ANNOUNCEMENT_HEARD: 'details-announcement-heard',
  PICK_TIME_NINE: 'pick-time-nine',
  PICK_TIME_EIGHT: 'pick-time-eight',
  PICK_TIME_TEN: 'pick-time-ten',
  PICK_PLACE_HALL: 'pick-place-main-hall',
  PICK_PLACE_CLASSROOM: 'pick-place-classroom',
  PICK_PLACE_LIBRARY: 'pick-place-library',
  START_TRANSFER: 'start-independent-listening-transfer',
  PLAY_TRANSFER: 'play-republic-day-announcement',
  TRANSFER_HEARD: 'republic-day-announcement-heard',
  PICK_TRANSFER_TIME: 'pick-transfer-time-ten',
  PICK_TRANSFER_PLACE: 'pick-transfer-place-garden',
  PICK_TRANSFER_ITEM: 'pick-transfer-item-banner',
  START_MEANING: 'start-listening-meaning-model',
  PLAY_MEANING: 'play-republic-day-meaning-announcement',
  MEANING_HEARD: 'republic-day-meaning-announcement-heard',
  PREDICT_MEANING_CELEBRATION: 'predict-meaning-celebration',
  PREDICT_MEANING_LESSON: 'predict-meaning-lesson',
  PREDICT_MEANING_LUNCH: 'predict-meaning-lunch',
  CLASSIFY_MEANING_FLAG: 'classify-meaning-flag-team',
  CLASSIFY_MEANING_LIBRARY: 'classify-meaning-library-group',
  CLASSIFY_MEANING_ANTHEM: 'classify-meaning-national-anthem',
  CLASSIFY_MEANING_LUNCH: 'classify-meaning-lunch-tray',
  COMPARE_MEANING_CELEBRATION: 'compare-meaning-celebration-clues',
  COMPARE_MEANING_LIBRARY: 'compare-meaning-library-clue',
});

const PHASE = 'model';
const CLASSROOM_PHASE = 'guided';
const SNAPSHOT_VERSION = 5;
const SAVE_INTERVAL_MS = 250;
const STAGES = ['find-lamp', 'match-event', 'match-evidence', 'complete', 'classroom-clues', 'classroom-predict', 'classroom-complete', 'visitor-clues', 'visitor-predict', 'visitor-complete', 'listening-topic-ready', 'listening-topic-playing', 'listening-topic-answer', 'listening-topic-complete', 'listening-details-ready', 'listening-details-playing', 'listening-details-time', 'listening-details-place', 'listening-details-complete', 'listening-transfer-ready', 'listening-transfer-playing', 'listening-transfer-time', 'listening-transfer-place', 'listening-transfer-item', 'listening-transfer-complete', 'listening-meaning-prediction', 'listening-meaning-ready', 'listening-meaning-playing', 'listening-meaning-classify-flag', 'listening-meaning-classify-anthem', 'listening-meaning-compare', 'listening-meaning-complete'];
const LISTENING_KEYS = ['announcementPlayed', 'announcementHeard', 'listeningMistakes'];
const SNAPSHOT_KEYS = ['_rng', 'seed', 'turn', 'log', 'lessonVersion', 'stage', 'mistakes', 'hintShown', 'supportUsed', 'predictionClues', 'classroomMistakes', 'visitorClues', 'visitorMistakes', 'visitorBellHeard', ...LISTENING_KEYS];
const V2_SNAPSHOT_KEYS = SNAPSHOT_KEYS.filter((key) => !['predictionClues', 'classroomMistakes', 'visitorClues', 'visitorMistakes', 'visitorBellHeard', ...LISTENING_KEYS].includes(key));
const V3_SNAPSHOT_KEYS = SNAPSHOT_KEYS.filter((key) => !['visitorClues', 'visitorMistakes', 'visitorBellHeard', ...LISTENING_KEYS].includes(key));
const V4_SNAPSHOT_KEYS = SNAPSHOT_KEYS.filter((key) => !LISTENING_KEYS.includes(key));

export const rules = Object.freeze({
  init() {
    return { lessonVersion: SNAPSHOT_VERSION, stage: 'find-lamp', mistakes: 0, classroomMistakes: 0, visitorMistakes: 0, visitorBellHeard: false, announcementPlayed: false, announcementHeard: false, listeningMistakes: 0, hintShown: false, supportUsed: false, predictionClues: [], visitorClues: [] };
  },
  actions(state) {
    if (state.stage === 'find-lamp') return [{ id: ACTION.USE_LAMP }];
    if (state.stage === 'match-event') {
      const options = [{ id: ACTION.ASSEMBLY }, { id: ACTION.LIBRARY }, { id: ACTION.LUNCH }];
      if (!state.hintShown) options.push({ id: ACTION.HINT });
      return options;
    }
    if (state.stage === 'match-evidence') {
      const options = [{ id: ACTION.FLAG_EVIDENCE }, { id: ACTION.BOOK_EVIDENCE }, { id: ACTION.TRAY_EVIDENCE }];
      if (!state.hintShown) options.push({ id: ACTION.HINT });
      return options;
    }
    if (state.stage === 'complete') return [{ id: ACTION.START_CLASSROOM }];
    if (state.stage === 'classroom-clues') {
      const selected = new Set(state.predictionClues);
      const options = [ACTION.PAIR_DESKS, ACTION.QUESTION_CARDS, ACTION.FLAG_CLUE, ACTION.BOOK_CLUE]
        .filter((id) => !selected.has(id)).map((id) => ({ id }));
      if (!state.hintShown) options.push({ id: ACTION.CLASSROOM_HINT });
      return options;
    }
    if (state.stage === 'classroom-predict') {
      const options = [{ id: ACTION.PREDICT_PAIR }, { id: ACTION.PREDICT_LIBRARY }, { id: ACTION.PREDICT_ASSEMBLY }];
      if (!state.hintShown) options.push({ id: ACTION.CLASSROOM_HINT });
      return options;
    }
    if (state.stage === 'classroom-complete') return [{ id: ACTION.START_VISITOR }];
    if (state.stage === 'visitor-clues') {
      if (!state.visitorBellHeard) return [{ id: ACTION.HEAR_BELL }];
      const selected = new Set(state.visitorClues);
      return [ACTION.VISITOR_BADGE, ACTION.CAMPUS_MAP, ACTION.VISITOR_FLAG, ACTION.VISITOR_LUNCH]
        .filter((id) => !selected.has(id)).map((id) => ({ id }));
    }
    if (state.stage === 'visitor-predict') return [
      { id: ACTION.PREDICT_TOUR }, { id: ACTION.PREDICT_VISITOR_ASSEMBLY }, { id: ACTION.PREDICT_VISITOR_LUNCH },
    ];
    if (state.stage === 'visitor-complete') return [{ id: ACTION.START_LISTENING }];
    if (state.stage === 'listening-topic-ready') return [{ id: ACTION.PLAY_ANNOUNCEMENT }];
    if (state.stage === 'listening-topic-playing') return [{ id: ACTION.PLAY_ANNOUNCEMENT }, { id: ACTION.ANNOUNCEMENT_HEARD }];
    if (state.stage === 'listening-topic-answer') return [
      { id: ACTION.PICK_TOPIC_ASSEMBLY }, { id: ACTION.PICK_TOPIC_LIBRARY }, { id: ACTION.PICK_TOPIC_LUNCH },
    ];
    if (state.stage === 'listening-topic-complete') return [{ id: ACTION.START_DETAILS }];
    if (state.stage === 'listening-details-ready') return [{ id: ACTION.PLAY_DETAILS_ANNOUNCEMENT }];
    if (state.stage === 'listening-details-playing') return [{ id: ACTION.PLAY_DETAILS_ANNOUNCEMENT }, { id: ACTION.DETAILS_ANNOUNCEMENT_HEARD }];
    if (state.stage === 'listening-details-time') return [
      { id: ACTION.PICK_TIME_NINE }, { id: ACTION.PICK_TIME_EIGHT }, { id: ACTION.PICK_TIME_TEN },
    ];
    if (state.stage === 'listening-details-place') return [
      { id: ACTION.PICK_PLACE_HALL }, { id: ACTION.PICK_PLACE_CLASSROOM }, { id: ACTION.PICK_PLACE_LIBRARY },
    ];
    if (state.stage === 'listening-details-complete') return [{ id: ACTION.START_TRANSFER }];
    if (state.stage === 'listening-transfer-ready') return [{ id: ACTION.PLAY_TRANSFER }];
    if (state.stage === 'listening-transfer-playing') return [{ id: ACTION.PLAY_TRANSFER }, { id: ACTION.TRANSFER_HEARD }];
    if (state.stage === 'listening-transfer-time') return [
      { id: ACTION.PICK_TRANSFER_TIME }, { id: 'pick-transfer-time-nine' }, { id: 'pick-transfer-time-eleven' }, { id: ACTION.PLAY_TRANSFER },
    ];
    if (state.stage === 'listening-transfer-place') return [
      { id: ACTION.PICK_TRANSFER_PLACE }, { id: 'pick-transfer-place-main-hall' }, { id: 'pick-transfer-place-classroom' }, { id: ACTION.PLAY_TRANSFER },
    ];
    if (state.stage === 'listening-transfer-item') return [
      { id: ACTION.PICK_TRANSFER_ITEM }, { id: 'pick-transfer-item-notebook' }, { id: 'pick-transfer-item-lunch-tray' }, { id: ACTION.PLAY_TRANSFER },
    ];
    if (state.stage === 'listening-transfer-complete') return [{ id: ACTION.START_MEANING }];
    if (state.stage === 'listening-meaning-prediction') return [
      { id: ACTION.PREDICT_MEANING_CELEBRATION }, { id: ACTION.PREDICT_MEANING_LESSON }, { id: ACTION.PREDICT_MEANING_LUNCH },
    ];
    if (state.stage === 'listening-meaning-ready') return [{ id: ACTION.PLAY_MEANING }];
    if (state.stage === 'listening-meaning-playing') return [{ id: ACTION.PLAY_MEANING }, { id: ACTION.MEANING_HEARD }];
    if (state.stage === 'listening-meaning-classify-flag') return [
      { id: ACTION.CLASSIFY_MEANING_FLAG }, { id: ACTION.CLASSIFY_MEANING_LIBRARY }, { id: ACTION.PLAY_MEANING },
    ];
    if (state.stage === 'listening-meaning-classify-anthem') return [
      { id: ACTION.CLASSIFY_MEANING_ANTHEM }, { id: ACTION.CLASSIFY_MEANING_LUNCH }, { id: ACTION.PLAY_MEANING },
    ];
    if (state.stage === 'listening-meaning-compare') return [
      { id: ACTION.COMPARE_MEANING_CELEBRATION }, { id: ACTION.COMPARE_MEANING_LIBRARY },
    ];
    if (state.stage === 'listening-meaning-complete') return [];
    return [];
  },
  apply(state, { id }) {
    switch (id) {
      case ACTION.USE_LAMP: state.stage = 'match-event'; state.hintShown = false; break;
      case ACTION.ASSEMBLY: state.stage = 'match-evidence'; state.hintShown = false; break;
      case ACTION.LIBRARY:
      case ACTION.LUNCH: state.mistakes += 1; break;
      case ACTION.FLAG_EVIDENCE: state.stage = 'complete'; break;
      case ACTION.BOOK_EVIDENCE:
      case ACTION.TRAY_EVIDENCE: state.mistakes += 1; break;
      case ACTION.HINT: state.hintShown = true; state.supportUsed = true; break;
      case ACTION.START_CLASSROOM: state.stage = 'classroom-clues'; state.hintShown = false; state.predictionClues = []; break;
      case ACTION.PAIR_DESKS:
      case ACTION.QUESTION_CARDS:
        state.predictionClues.push(id);
        if (state.predictionClues.length === 2) { state.stage = 'classroom-predict'; state.hintShown = false; }
        break;
      case ACTION.FLAG_CLUE:
      case ACTION.BOOK_CLUE: state.mistakes += 1; state.classroomMistakes += 1; break;
      case ACTION.PREDICT_PAIR: state.stage = 'classroom-complete'; state.hintShown = false; break;
      case ACTION.PREDICT_LIBRARY:
      case ACTION.PREDICT_ASSEMBLY: state.mistakes += 1; state.classroomMistakes += 1; break;
      case ACTION.CLASSROOM_HINT: state.hintShown = true; state.supportUsed = true; break;
      case ACTION.START_VISITOR: state.stage = 'visitor-clues'; state.visitorBellHeard = false; state.visitorClues = []; break;
      case ACTION.HEAR_BELL: state.visitorBellHeard = true; break;
      case ACTION.VISITOR_BADGE:
      case ACTION.CAMPUS_MAP:
        state.visitorClues.push(id);
        if (state.visitorClues.length === 2) state.stage = 'visitor-predict';
        break;
      case ACTION.VISITOR_FLAG:
      case ACTION.VISITOR_LUNCH: state.mistakes += 1; state.visitorMistakes += 1; break;
      case ACTION.PREDICT_TOUR: state.stage = 'visitor-complete'; break;
      case ACTION.PREDICT_VISITOR_ASSEMBLY:
      case ACTION.PREDICT_VISITOR_LUNCH: state.mistakes += 1; state.visitorMistakes += 1; break;
      case ACTION.START_LISTENING: state.stage = 'listening-topic-ready'; state.announcementPlayed = false; state.announcementHeard = false; state.hintShown = false; break;
      case ACTION.PLAY_ANNOUNCEMENT: state.stage = 'listening-topic-playing'; state.announcementPlayed = true; break;
      case ACTION.ANNOUNCEMENT_HEARD: if (state.stage === 'listening-topic-playing') { state.announcementHeard = true; state.stage = 'listening-topic-answer'; } break;
      case ACTION.PICK_TOPIC_ASSEMBLY: state.stage = 'listening-topic-complete'; break;
      case ACTION.PICK_TOPIC_LIBRARY:
      case ACTION.PICK_TOPIC_LUNCH: state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.START_DETAILS: state.stage = 'listening-details-ready'; state.announcementPlayed = false; state.announcementHeard = false; break;
      case ACTION.PLAY_DETAILS_ANNOUNCEMENT: state.stage = 'listening-details-playing'; state.announcementPlayed = true; break;
      case ACTION.DETAILS_ANNOUNCEMENT_HEARD: if (state.stage === 'listening-details-playing') { state.announcementHeard = true; state.stage = 'listening-details-time'; } break;
      case ACTION.PICK_TIME_NINE: state.stage = 'listening-details-place'; break;
      case ACTION.PICK_TIME_EIGHT:
      case ACTION.PICK_TIME_TEN: state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.PICK_PLACE_HALL: state.stage = 'listening-details-complete'; break;
      case ACTION.PICK_PLACE_CLASSROOM:
      case ACTION.PICK_PLACE_LIBRARY: state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.START_TRANSFER:
        state.stage = 'listening-transfer-ready'; state.announcementPlayed = false; state.announcementHeard = false; state.listeningMistakes = 0; break;
      case ACTION.PLAY_TRANSFER: state.stage = 'listening-transfer-playing'; state.announcementPlayed = true; break;
      case ACTION.TRANSFER_HEARD: if (state.stage === 'listening-transfer-playing') { state.announcementHeard = true; state.stage = 'listening-transfer-time'; } break;
      case ACTION.PICK_TRANSFER_TIME: state.stage = 'listening-transfer-place'; break;
      case 'pick-transfer-time-nine':
      case 'pick-transfer-time-eleven': state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.PICK_TRANSFER_PLACE: state.stage = 'listening-transfer-item'; break;
      case 'pick-transfer-place-main-hall':
      case 'pick-transfer-place-classroom': state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.PICK_TRANSFER_ITEM: state.stage = 'listening-transfer-complete'; break;
      case 'pick-transfer-item-notebook':
      case 'pick-transfer-item-lunch-tray': state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.START_MEANING:
        state.stage = 'listening-meaning-prediction'; state.announcementPlayed = false; state.announcementHeard = false; state.listeningMistakes = 0; break;
      case ACTION.PREDICT_MEANING_CELEBRATION: state.stage = 'listening-meaning-ready'; break;
      case ACTION.PREDICT_MEANING_LESSON:
      case ACTION.PREDICT_MEANING_LUNCH: state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.PLAY_MEANING: state.stage = 'listening-meaning-playing'; state.announcementPlayed = true; break;
      case ACTION.MEANING_HEARD: if (state.stage === 'listening-meaning-playing') { state.announcementHeard = true; state.stage = 'listening-meaning-classify-flag'; } break;
      case ACTION.CLASSIFY_MEANING_FLAG: state.stage = 'listening-meaning-classify-anthem'; break;
      case ACTION.CLASSIFY_MEANING_LIBRARY:
      case ACTION.CLASSIFY_MEANING_LUNCH: state.mistakes += 1; state.listeningMistakes += 1; break;
      case ACTION.CLASSIFY_MEANING_ANTHEM: state.stage = 'listening-meaning-compare'; break;
      case ACTION.COMPARE_MEANING_CELEBRATION: state.stage = 'listening-meaning-complete'; break;
      case ACTION.COMPARE_MEANING_LIBRARY: state.mistakes += 1; state.listeningMistakes += 1; break;
    }
  },
  status: () => 'playing',
  progress: (state) => STAGES.indexOf(state.stage) / (STAGES.length - 1),
  phase: () => PHASE,
  tags(_state, { id }) {
    if (id === ACTION.ASSEMBLY || id === ACTION.FLAG_EVIDENCE) return ['K1:follow'];
    if (id === ACTION.LIBRARY || id === ACTION.LUNCH || id === ACTION.BOOK_EVIDENCE || id === ACTION.TRAY_EVIDENCE) return ['K1:violate'];
    return [];
  },
});

function isSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return false;
  if (Object.keys(snapshot).length !== SNAPSHOT_KEYS.length ||
      !SNAPSHOT_KEYS.every((key) => Object.hasOwn(snapshot, key))) return false;
  const { _rng, seed, turn, log, lessonVersion, stage, mistakes, classroomMistakes, visitorMistakes, visitorBellHeard, announcementPlayed, announcementHeard, listeningMistakes, hintShown, supportUsed, predictionClues, visitorClues } = snapshot;
  const stageIndex = STAGES.indexOf(stage);
  return lessonVersion === SNAPSHOT_VERSION && stageIndex >= 0 &&
    Number.isInteger(seed) && seed > 0 && seed <= 0xffffffff && _rng === (Math.imul(seed, 2654435761) >>> 0) &&
    Array.isArray(log) && log.length === 0 && Number.isSafeInteger(turn) &&
    Number.isSafeInteger(mistakes) && mistakes >= 0 && Number.isSafeInteger(classroomMistakes) && classroomMistakes >= 0 && Number.isSafeInteger(visitorMistakes) && visitorMistakes >= 0 && Number.isSafeInteger(listeningMistakes) && listeningMistakes >= 0 && typeof visitorBellHeard === 'boolean' && typeof announcementPlayed === 'boolean' && typeof announcementHeard === 'boolean' && typeof hintShown === 'boolean' && typeof supportUsed === 'boolean' &&
    Array.isArray(predictionClues) && predictionClues.length <= 2 && new Set(predictionClues).size === predictionClues.length &&
    predictionClues.every((id) => id === ACTION.PAIR_DESKS || id === ACTION.QUESTION_CARDS) &&
    Array.isArray(visitorClues) && visitorClues.length <= 2 && new Set(visitorClues).size === visitorClues.length &&
    visitorClues.every((id) => id === ACTION.VISITOR_BADGE || id === ACTION.CAMPUS_MAP) &&
    (!['classroom-predict', 'classroom-complete'].includes(stage) || predictionClues.length === 2) &&
    (!['visitor-predict', 'visitor-complete'].includes(stage) || (visitorBellHeard && visitorClues.length === 2)) &&
    (!['listening-topic-playing', 'listening-topic-answer', 'listening-topic-complete', 'listening-details-playing', 'listening-details-time', 'listening-details-place', 'listening-details-complete', 'listening-transfer-playing', 'listening-transfer-time', 'listening-transfer-place', 'listening-transfer-item', 'listening-transfer-complete', 'listening-meaning-playing', 'listening-meaning-classify-flag', 'listening-meaning-classify-anthem', 'listening-meaning-compare', 'listening-meaning-complete'].includes(stage) || announcementPlayed) &&
    (!['listening-topic-answer', 'listening-topic-complete', 'listening-details-time', 'listening-details-place', 'listening-details-complete', 'listening-transfer-time', 'listening-transfer-place', 'listening-transfer-item', 'listening-transfer-complete', 'listening-meaning-classify-flag', 'listening-meaning-classify-anthem', 'listening-meaning-compare', 'listening-meaning-complete'].includes(stage) || announcementHeard) &&
    turn >= stageIndex + mistakes + Number(hintShown) &&
    (stage !== 'find-lamp' || (mistakes === 0 && !hintShown));
}

function isV2Snapshot(snapshot) {
  return !!snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) &&
    snapshot.lessonVersion === 2 && Object.keys(snapshot).length === V2_SNAPSHOT_KEYS.length &&
    V2_SNAPSHOT_KEYS.every((key) => Object.hasOwn(snapshot, key)) &&
    ['find-lamp', 'match-event', 'match-evidence', 'complete'].includes(snapshot.stage) &&
    Number.isInteger(snapshot.seed) && snapshot.seed > 0 && snapshot.seed <= 0xffffffff &&
    snapshot._rng === (Math.imul(snapshot.seed, 2654435761) >>> 0) && Array.isArray(snapshot.log) && snapshot.log.length === 0 &&
    Number.isSafeInteger(snapshot.turn) && Number.isSafeInteger(snapshot.mistakes) && snapshot.mistakes >= 0 &&
    typeof snapshot.hintShown === 'boolean' && typeof snapshot.supportUsed === 'boolean';
}

function isV3Snapshot(snapshot) {
  return !!snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) &&
    snapshot.lessonVersion === 3 && Object.keys(snapshot).length === V3_SNAPSHOT_KEYS.length &&
    V3_SNAPSHOT_KEYS.every((key) => Object.hasOwn(snapshot, key)) &&
    ['find-lamp', 'match-event', 'match-evidence', 'complete', 'classroom-clues', 'classroom-predict', 'classroom-complete'].includes(snapshot.stage) &&
    Number.isInteger(snapshot.seed) && snapshot.seed > 0 && snapshot.seed <= 0xffffffff &&
    snapshot._rng === (Math.imul(snapshot.seed, 2654435761) >>> 0) && Array.isArray(snapshot.log) && snapshot.log.length === 0 &&
    Number.isSafeInteger(snapshot.turn) && Number.isSafeInteger(snapshot.mistakes) && snapshot.mistakes >= 0 && Number.isSafeInteger(snapshot.classroomMistakes) && snapshot.classroomMistakes >= 0 &&
    Array.isArray(snapshot.predictionClues) && typeof snapshot.hintShown === 'boolean' && typeof snapshot.supportUsed === 'boolean';
}

function isV4Snapshot(snapshot) {
  return !!snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) &&
    snapshot.lessonVersion === 4 && Object.keys(snapshot).length === V4_SNAPSHOT_KEYS.length &&
    V4_SNAPSHOT_KEYS.every((key) => Object.hasOwn(snapshot, key)) &&
    STAGES.slice(0, 10).includes(snapshot.stage) && Number.isInteger(snapshot.seed) && snapshot.seed > 0 && snapshot.seed <= 0xffffffff &&
    snapshot._rng === (Math.imul(snapshot.seed, 2654435761) >>> 0) && Array.isArray(snapshot.log) && snapshot.log.length === 0 &&
    Number.isSafeInteger(snapshot.turn) && Number.isSafeInteger(snapshot.mistakes) && snapshot.mistakes >= 0 &&
    Number.isSafeInteger(snapshot.classroomMistakes) && snapshot.classroomMistakes >= 0 && Number.isSafeInteger(snapshot.visitorMistakes) && snapshot.visitorMistakes >= 0 &&
    typeof snapshot.visitorBellHeard === 'boolean' && Array.isArray(snapshot.predictionClues) && Array.isArray(snapshot.visitorClues) &&
    typeof snapshot.hintShown === 'boolean' && typeof snapshot.supportUsed === 'boolean';
}

/** Lesson state uses the upstream Game-Anything kernel; Cozy Room still owns scene interactions. */
export function installAcademy({
  render,
  useDeskLamp,
  setMuted,
  onStart = () => {},
  onPause = () => {},
  onResume = () => {},
  seed = 1,
  bridge = globalThis.MasalBridge,
  createKernel = globalThis.GAKernel,
}) {
  if (typeof createKernel !== 'function') throw new Error('Game-Anything kernel was not loaded');
  if (!bridge || typeof bridge.on !== 'function' || typeof bridge.emit !== 'function') throw new Error('MASAL bridge was not loaded');
  const kernel = createKernel(rules);
  const { api } = kernel;
  const kernelRestore = api.restore;
  let awaitingInit = bridge.embedded;
  let ready = false;
  let paused = false;
  let pendingRender = null;
  let saveTimer = null;
  let lastSaveAt = -Infinity;

  function scheduleRender(reason) {
    if (pendingRender === null) {
      queueMicrotask(() => {
        const latestReason = pendingRender;
        pendingRender = null;
        render(api.state(), { reason: latestReason, actions: api.legalActions() });
      });
    }
    pendingRender = reason;
  }

  function flushSave() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!bridge.embedded || awaitingInit) return;
    lastSaveAt = performance.now();
    bridge.emit('save', { snapshot: api.snapshot() });
  }

  function scheduleSave() {
    if (!bridge.embedded || awaitingInit || saveTimer !== null) return;
    const delay = SAVE_INTERVAL_MS - (performance.now() - lastSaveAt);
    if (delay <= 0) flushSave();
    else saveTimer = setTimeout(flushSave, delay);
  }

  api.restore = (snapshot) => {
    if (isV2Snapshot(snapshot)) snapshot = { ...snapshot, lessonVersion: SNAPSHOT_VERSION, predictionClues: [], classroomMistakes: 0, visitorClues: [], visitorMistakes: 0, visitorBellHeard: false, announcementPlayed: false, announcementHeard: false, listeningMistakes: 0 };
    else if (isV3Snapshot(snapshot)) snapshot = { ...snapshot, lessonVersion: SNAPSHOT_VERSION, visitorClues: [], visitorMistakes: 0, visitorBellHeard: false, announcementPlayed: false, announcementHeard: false, listeningMistakes: 0 };
    else if (isV4Snapshot(snapshot)) snapshot = { ...snapshot, lessonVersion: SNAPSHOT_VERSION, announcementPlayed: false, announcementHeard: false, listeningMistakes: 0 };
    if (!isSnapshot(snapshot)) return false;
    kernelRestore(snapshot);
    return true;
  };
  const kernelStep = api.step;
  api.step = (action) => !awaitingInit && !paused && kernelStep(action);
  api.structureWitness = () => ({
    version: 1,
    fill: MEANING_LEVEL_ID,
    routes: [{ seed: api.state().seed, actions: [ACTION.USE_LAMP, ACTION.ASSEMBLY, ACTION.FLAG_EVIDENCE, ACTION.START_CLASSROOM, ACTION.PAIR_DESKS, ACTION.QUESTION_CARDS, ACTION.PREDICT_PAIR, ACTION.START_VISITOR, ACTION.HEAR_BELL, ACTION.VISITOR_BADGE, ACTION.CAMPUS_MAP, ACTION.PREDICT_TOUR, ACTION.START_LISTENING, ACTION.PLAY_ANNOUNCEMENT, ACTION.ANNOUNCEMENT_HEARD, ACTION.PICK_TOPIC_ASSEMBLY, ACTION.START_DETAILS, ACTION.PLAY_DETAILS_ANNOUNCEMENT, ACTION.DETAILS_ANNOUNCEMENT_HEARD, ACTION.PICK_TIME_NINE, ACTION.PICK_PLACE_HALL, ACTION.START_TRANSFER, ACTION.PLAY_TRANSFER, ACTION.TRANSFER_HEARD, ACTION.PICK_TRANSFER_TIME, ACTION.PICK_TRANSFER_PLACE, ACTION.PICK_TRANSFER_ITEM, ACTION.START_MEANING, ACTION.PREDICT_MEANING_CELEBRATION, ACTION.PLAY_MEANING, ACTION.MEANING_HEARD, ACTION.CLASSIFY_MEANING_FLAG, ACTION.CLASSIFY_MEANING_ANTHEM, ACTION.COMPARE_MEANING_CELEBRATION] }],
  });

  function beginClassroomDirect() {
    const current = api.state();
    if (current.stage === 'find-lamp') {
      kernelRestore({ ...current, stage: 'classroom-clues', turn: Math.max(current.turn, STAGES.indexOf('classroom-clues')), predictionClues: [] });
      scheduleSave();
      scheduleRender('start-classroom-level');
    }
    ctxLocation('classroom');
    bridge.emit('level_started', { levelId: CLASSROOM_LEVEL_ID, phase: CLASSROOM_PHASE });
    onStart();
  }

  function beginVisitorDirect() {
    const current = api.state();
    if (current.stage === 'find-lamp' || current.stage === 'match-event' || current.stage === 'match-evidence' || current.stage === 'complete' || current.stage.startsWith('classroom-')) {
      kernelRestore({ ...current, stage: 'visitor-clues', turn: Math.max(current.turn, STAGES.indexOf('visitor-clues')), visitorClues: [], visitorBellHeard: false });
      scheduleSave();
      scheduleRender('start-visitor-level');
    }
    ctxLocation('visitor');
    bridge.emit('level_started', { levelId: VISITOR_LEVEL_ID, phase: 'independent' });
    onStart();
  }

  function beginListeningDirect() {
    const current = api.state();
    if (!['listening-topic-ready', 'listening-topic-playing', 'listening-topic-answer', 'listening-topic-complete'].includes(current.stage)) {
      kernelRestore({ ...current, stage: 'listening-topic-ready', turn: Math.max(current.turn, STAGES.indexOf('listening-topic-ready')), announcementPlayed: false, announcementHeard: false });
      scheduleSave(); scheduleRender('start-listening-main-topic');
    }
    ctxLocation('classroom');
    bridge.emit('level_started', { levelId: LISTENING_LEVEL_ID, phase: PHASE });
    onStart();
  }

  function beginDetailsDirect() {
    const current = api.state();
    if (!['listening-details-ready', 'listening-details-playing', 'listening-details-time', 'listening-details-place'].includes(current.stage)) {
      kernelRestore({ ...current, stage: 'listening-details-ready', turn: Math.max(current.turn, STAGES.indexOf('listening-details-ready')), announcementPlayed: false, announcementHeard: false });
      scheduleSave(); scheduleRender('start-listening-details');
    }
    ctxLocation('classroom');
    bridge.emit('level_started', { levelId: DETAILS_LEVEL_ID, phase: 'guided' });
    onStart();
  }

  function beginTransferDirect() {
    const current = api.state();
    if (!['listening-transfer-ready', 'listening-transfer-playing', 'listening-transfer-time', 'listening-transfer-place', 'listening-transfer-item', 'listening-transfer-complete'].includes(current.stage)) {
      kernelRestore({ ...current, stage: 'listening-transfer-ready', turn: Math.max(current.turn, STAGES.indexOf('listening-transfer-ready')), announcementPlayed: false, announcementHeard: false, listeningMistakes: 0 });
      scheduleSave(); scheduleRender('start-listening-transfer');
    }
    ctxLocation('classroom');
    bridge.emit('level_started', { levelId: TRANSFER_LEVEL_ID, phase: 'independent' });
    onStart();
  }

  function beginMeaningDirect() {
    const current = api.state();
    if (current.stage === 'listening-meaning-complete' || !STAGES.slice(STAGES.indexOf('listening-meaning-prediction')).includes(current.stage)) {
      kernelRestore({ ...current, stage: 'listening-meaning-prediction', turn: Math.max(current.turn, STAGES.indexOf('listening-meaning-prediction')), announcementPlayed: false, announcementHeard: false, listeningMistakes: 0 });
      scheduleSave(); scheduleRender('start-listening-meaning-model');
    }
    ctxLocation('classroom');
    bridge.emit('level_started', { levelId: MEANING_LEVEL_ID, phase: 'model' });
    onStart();
  }

  function ctxLocation(location) {
    globalThis.__ctx?.setLessonLocation?.(location);
  }

  kernel.on((reason, action) => {
    if (reason === 'step') {
      const { id } = action;
      if (id === ACTION.USE_LAMP) {
        useDeskLamp();
        bridge.emit('level_started', { levelId: LEVEL_ID, phase: PHASE });
      }
      if (id === ACTION.START_CLASSROOM) {
        ctxLocation('classroom');
        bridge.emit('level_started', { levelId: CLASSROOM_LEVEL_ID, phase: CLASSROOM_PHASE });
      }
      if (id === ACTION.START_VISITOR) {
        ctxLocation('visitor');
        bridge.emit('level_started', { levelId: VISITOR_LEVEL_ID, phase: 'independent' });
      }
      if (id === ACTION.HEAR_BELL) globalThis.__ctx?.game?.audio?.schoolBell?.();
      if (id === ACTION.HINT) bridge.emit('hint_used', { levelId: LEVEL_ID, taskId: TASK_ID, hintLevel: 2 });
      if (id === ACTION.CLASSROOM_HINT) bridge.emit('hint_used', { levelId: CLASSROOM_LEVEL_ID, taskId: CLASSROOM_TASK_ID, hintLevel: 1 });
      if ([ACTION.ASSEMBLY, ACTION.LIBRARY, ACTION.LUNCH, ACTION.FLAG_EVIDENCE, ACTION.BOOK_EVIDENCE, ACTION.TRAY_EVIDENCE].includes(id)) {
        const isEventChoice = [ACTION.ASSEMBLY, ACTION.LIBRARY, ACTION.LUNCH].includes(id);
        const correct = id === ACTION.ASSEMBLY || id === ACTION.FLAG_EVIDENCE;
        bridge.emit('attempt', {
          levelId: LEVEL_ID,
          taskId: TASK_ID,
          stepId: isEventChoice ? 'connect-prior-knowledge' : 'connect-visual-evidence',
          correct,
          errorCode: correct ? null : (api.state().stage === 'match-evidence' ? ERROR_CODES.evidence : ERROR_CODES.event),
          hintLevel: 0,
          response: id,
        });
        if (id === ACTION.FLAG_EVIDENCE) {
          // L001 is explicitly the model stage; success here is not independent-transfer evidence.
          bridge.emit('level_completed', { levelId: LEVEL_ID, phase: PHASE, tasksTotal: 2, tasksCorrect: 2, tasksIndependentCorrect: 0 });
        }
      }
      if ([ACTION.PAIR_DESKS, ACTION.QUESTION_CARDS, ACTION.FLAG_CLUE, ACTION.BOOK_CLUE].includes(id)) {
        const correct = id === ACTION.PAIR_DESKS || id === ACTION.QUESTION_CARDS;
        bridge.emit('attempt', {
          levelId: CLASSROOM_LEVEL_ID,
          taskId: CLASSROOM_TASK_ID,
          stepId: 'select-classroom-prediction-clue',
          correct,
          errorCode: correct ? null : ERROR_CODES.classroomClue,
          hintLevel: 0,
          response: id,
        });
      }
      if ([ACTION.PREDICT_PAIR, ACTION.PREDICT_LIBRARY, ACTION.PREDICT_ASSEMBLY].includes(id)) {
        const correct = id === ACTION.PREDICT_PAIR;
        bridge.emit('attempt', {
          levelId: CLASSROOM_LEVEL_ID,
          taskId: CLASSROOM_TASK_ID,
          stepId: 'predict-classroom-activity',
          correct,
          errorCode: correct ? null : ERROR_CODES.classroomPrediction,
          hintLevel: 0,
          response: id,
        });
        if (correct) {
          bridge.emit('level_completed', { levelId: CLASSROOM_LEVEL_ID, phase: CLASSROOM_PHASE, tasksTotal: 3, tasksCorrect: 3, tasksIndependentCorrect: 0 });
        }
      }
      if ([ACTION.VISITOR_BADGE, ACTION.CAMPUS_MAP, ACTION.VISITOR_FLAG, ACTION.VISITOR_LUNCH].includes(id)) {
        const correct = id === ACTION.VISITOR_BADGE || id === ACTION.CAMPUS_MAP;
        bridge.emit('attempt', { levelId: VISITOR_LEVEL_ID, taskId: VISITOR_TASK_ID, stepId: 'identify-audio-visual-visitor-clues', correct, errorCode: correct ? null : ERROR_CODES.visitorClue, hintLevel: 0, response: id });
      }
      if ([ACTION.PREDICT_TOUR, ACTION.PREDICT_VISITOR_ASSEMBLY, ACTION.PREDICT_VISITOR_LUNCH].includes(id)) {
        const correct = id === ACTION.PREDICT_TOUR;
        bridge.emit('attempt', { levelId: VISITOR_LEVEL_ID, taskId: VISITOR_TASK_ID, stepId: 'predict-before-listening-from-context', correct, errorCode: correct ? null : ERROR_CODES.visitorPrediction, hintLevel: 0, response: id });
      if (correct) {
          bridge.emit('level_completed', { levelId: VISITOR_LEVEL_ID, phase: 'independent', tasksTotal: 3, tasksCorrect: 3, tasksIndependentCorrect: 3 });
          flushSave();
        }
      }
    if ([ACTION.PICK_TOPIC_ASSEMBLY, ACTION.PICK_TOPIC_LIBRARY, ACTION.PICK_TOPIC_LUNCH].includes(id)) {
      const correct = id === ACTION.PICK_TOPIC_ASSEMBLY;
      bridge.emit('attempt', { levelId: LISTENING_LEVEL_ID, taskId: LISTENING_TASK_ID, stepId: 'identify-announcement-main-topic', correct, errorCode: correct ? null : ERROR_CODES.listeningTopic, hintLevel: 0, response: id });
      if (correct) bridge.emit('level_completed', { levelId: LISTENING_LEVEL_ID, phase: PHASE, tasksTotal: 1, tasksCorrect: 1, tasksIndependentCorrect: 0 });
    }
    if ([ACTION.PICK_TIME_NINE, ACTION.PICK_TIME_EIGHT, ACTION.PICK_TIME_TEN, ACTION.PICK_PLACE_HALL, ACTION.PICK_PLACE_CLASSROOM, ACTION.PICK_PLACE_LIBRARY].includes(id)) {
      const correct = id === ACTION.PICK_TIME_NINE || id === ACTION.PICK_PLACE_HALL;
      bridge.emit('attempt', { levelId: DETAILS_LEVEL_ID, taskId: DETAILS_TASK_ID, stepId: id.startsWith('pick-time-') ? 'identify-announcement-time' : 'identify-announcement-place', correct, errorCode: correct ? null : ERROR_CODES.listeningDetail, hintLevel: 0, response: id });
      if (id === ACTION.PICK_PLACE_HALL) bridge.emit('level_completed', { levelId: DETAILS_LEVEL_ID, phase: 'guided', tasksTotal: 2, tasksCorrect: 2, tasksIndependentCorrect: 0 });
    }
    if ([ACTION.PICK_TRANSFER_TIME, 'pick-transfer-time-nine', 'pick-transfer-time-eleven', ACTION.PICK_TRANSFER_PLACE, 'pick-transfer-place-main-hall', 'pick-transfer-place-classroom', ACTION.PICK_TRANSFER_ITEM, 'pick-transfer-item-notebook', 'pick-transfer-item-lunch-tray'].includes(id)) {
      const correct = [ACTION.PICK_TRANSFER_TIME, ACTION.PICK_TRANSFER_PLACE, ACTION.PICK_TRANSFER_ITEM].includes(id);
      const stepId = id.includes('time') ? 'identify-new-announcement-time' : id.includes('place') ? 'identify-new-announcement-place' : 'identify-new-announcement-item';
      bridge.emit('attempt', { levelId: TRANSFER_LEVEL_ID, taskId: TRANSFER_TASK_ID, stepId, correct, errorCode: correct ? null : ERROR_CODES.listeningTransfer, hintLevel: 0, response: id });
      if (id === ACTION.PICK_TRANSFER_ITEM) {
        bridge.emit('level_completed', { levelId: TRANSFER_LEVEL_ID, phase: 'independent', tasksTotal: 3, tasksCorrect: 3, tasksIndependentCorrect: 3 });
        flushSave();
      }
    }
    if ([ACTION.PREDICT_MEANING_CELEBRATION, ACTION.PREDICT_MEANING_LESSON, ACTION.PREDICT_MEANING_LUNCH, ACTION.CLASSIFY_MEANING_FLAG, ACTION.CLASSIFY_MEANING_LIBRARY, ACTION.CLASSIFY_MEANING_ANTHEM, ACTION.CLASSIFY_MEANING_LUNCH, ACTION.COMPARE_MEANING_CELEBRATION, ACTION.COMPARE_MEANING_LIBRARY].includes(id)) {
      const correct = [ACTION.PREDICT_MEANING_CELEBRATION, ACTION.CLASSIFY_MEANING_FLAG, ACTION.CLASSIFY_MEANING_ANTHEM, ACTION.COMPARE_MEANING_CELEBRATION].includes(id);
      const stepId = id.startsWith('predict-') ? 'check-first-scene-prediction' : id.startsWith('classify-') ? 'classify-heard-evidence' : 'compare-scene-and-listening-evidence';
      bridge.emit('attempt', { levelId: MEANING_LEVEL_ID, taskId: MEANING_TASK_ID, stepId, correct, errorCode: correct ? null : ERROR_CODES.listeningMeaning, hintLevel: 0, response: id });
      if (id === ACTION.COMPARE_MEANING_CELEBRATION) bridge.emit('level_completed', { levelId: MEANING_LEVEL_ID, phase: 'model', tasksTotal: 4, tasksCorrect: 4, tasksIndependentCorrect: 0 });
    }
    if (id === ACTION.START_LISTENING) {
      ctxLocation('classroom');
      bridge.emit('level_started', { levelId: LISTENING_LEVEL_ID, phase: PHASE });
    }
    if (id === ACTION.START_DETAILS) {
      ctxLocation('classroom');
      bridge.emit('level_started', { levelId: DETAILS_LEVEL_ID, phase: 'guided' });
    }
    if (id === ACTION.START_TRANSFER) bridge.emit('level_started', { levelId: TRANSFER_LEVEL_ID, phase: 'independent' });
    if (id === ACTION.START_MEANING) beginMeaningDirect();
    if (id === ACTION.PLAY_ANNOUNCEMENT || id === ACTION.PLAY_DETAILS_ANNOUNCEMENT) globalThis.__ctx?.lessonPlayAnnouncement?.();
    if (id === ACTION.PLAY_TRANSFER) globalThis.__ctx?.lessonPlayTransferAnnouncement?.();
    if (id === ACTION.PLAY_MEANING) globalThis.__ctx?.lessonPlayMeaningAnnouncement?.();
      scheduleSave();
    }
    if (reason === 'reset') scheduleSave();
    scheduleRender(reason);
  });

  bridge.on('init', ({ savedSnapshot, startLevelId, muted }) => {
    if (!awaitingInit) return;
    setMuted(!!muted);
    if (savedSnapshot !== null) api.restore(savedSnapshot);
    awaitingInit = false;
    if (api.state().stage.startsWith('classroom-') || api.state().stage.startsWith('listening-')) ctxLocation('classroom');
    else if (api.state().stage.startsWith('visitor-')) ctxLocation('visitor');
    if (startLevelId === LISTENING_LEVEL_ID) beginListeningDirect();
    else if (startLevelId === DETAILS_LEVEL_ID) beginDetailsDirect();
    else if (startLevelId === TRANSFER_LEVEL_ID) beginTransferDirect();
    else if (startLevelId === MEANING_LEVEL_ID) beginMeaningDirect();
    else if (startLevelId === CLASSROOM_LEVEL_ID) beginClassroomDirect();
    else if (startLevelId === VISITOR_LEVEL_ID) beginVisitorDirect();
    else if (startLevelId === LEVEL_ID) onStart();
    scheduleRender('init');
  });
  bridge.on('start', ({ levelId }) => {
    if (!awaitingInit && levelId === LEVEL_ID) onStart();
    if (!awaitingInit && levelId === CLASSROOM_LEVEL_ID) beginClassroomDirect();
    if (!awaitingInit && levelId === VISITOR_LEVEL_ID) beginVisitorDirect();
    if (!awaitingInit && levelId === LISTENING_LEVEL_ID) beginListeningDirect();
    if (!awaitingInit && levelId === DETAILS_LEVEL_ID) beginDetailsDirect();
    if (!awaitingInit && levelId === TRANSFER_LEVEL_ID) beginTransferDirect();
    if (!awaitingInit && levelId === MEANING_LEVEL_ID) beginMeaningDirect();
  });
  bridge.on('pause', () => { paused = true; flushSave(); onPause(); });
  bridge.on('resume', () => { paused = false; onResume(); });
  bridge.on('set_muted', ({ muted }) => setMuted(!!muted));

  api.reset(seed);
  globalThis.__GA__ = api;
  return {
    api,
    announceReady() {
      if (ready) return;
      ready = true;
      bridge.emit('ready', { gaVersion: 1, levelIds: [LEVEL_ID, CLASSROOM_LEVEL_ID, VISITOR_LEVEL_ID, LISTENING_LEVEL_ID, DETAILS_LEVEL_ID, TRANSFER_LEVEL_ID, MEANING_LEVEL_ID] });
    },
  };
}
