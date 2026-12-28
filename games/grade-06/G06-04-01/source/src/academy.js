export const LEVEL_ID = 'G06-04-01-L001';
export const TASK_ID = 'G06-04-01-L001-connect-school-clues';
export const CLASSROOM_LEVEL_ID = 'G06-04-01-L002';
export const CLASSROOM_TASK_ID = 'G06-04-01-L002-predict-classroom-activity';
export const ERROR_CODES = Object.freeze({
  event: 'E_SCHOOL_EVENT_CONTEXT', evidence: 'E_SCHOOL_EVENT_EVIDENCE',
  classroomClue: 'E_CLASSROOM_PREDICTION_CLUE', classroomPrediction: 'E_CLASSROOM_PREDICTION',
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
});

const PHASE = 'model';
const CLASSROOM_PHASE = 'guided';
const SNAPSHOT_VERSION = 3;
const SAVE_INTERVAL_MS = 250;
const STAGES = ['find-lamp', 'match-event', 'match-evidence', 'complete', 'classroom-clues', 'classroom-predict', 'classroom-complete'];
const SNAPSHOT_KEYS = ['_rng', 'seed', 'turn', 'log', 'lessonVersion', 'stage', 'mistakes', 'hintShown', 'supportUsed', 'predictionClues', 'classroomMistakes'];
const LEGACY_SNAPSHOT_KEYS = SNAPSHOT_KEYS.filter((key) => !['predictionClues', 'classroomMistakes'].includes(key));

export const rules = Object.freeze({
  init() {
    return { lessonVersion: SNAPSHOT_VERSION, stage: 'find-lamp', mistakes: 0, classroomMistakes: 0, hintShown: false, supportUsed: false, predictionClues: [] };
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
    }
  },
  status: (state) => state.stage === 'classroom-complete' ? 'won' : 'playing',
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
  const { _rng, seed, turn, log, lessonVersion, stage, mistakes, classroomMistakes, hintShown, supportUsed, predictionClues } = snapshot;
  const stageIndex = STAGES.indexOf(stage);
  return lessonVersion === SNAPSHOT_VERSION && stageIndex >= 0 &&
    Number.isInteger(seed) && seed > 0 && seed <= 0xffffffff && _rng === (Math.imul(seed, 2654435761) >>> 0) &&
    Array.isArray(log) && log.length === 0 && Number.isSafeInteger(turn) &&
    Number.isSafeInteger(mistakes) && mistakes >= 0 && Number.isSafeInteger(classroomMistakes) && classroomMistakes >= 0 && typeof hintShown === 'boolean' && typeof supportUsed === 'boolean' &&
    Array.isArray(predictionClues) && predictionClues.length <= 2 && new Set(predictionClues).size === predictionClues.length &&
    predictionClues.every((id) => id === ACTION.PAIR_DESKS || id === ACTION.QUESTION_CARDS) &&
    (!['classroom-predict', 'classroom-complete'].includes(stage) || predictionClues.length === 2) &&
    turn >= stageIndex + mistakes + Number(hintShown) &&
    (stage !== 'find-lamp' || (mistakes === 0 && !hintShown));
}

function isLegacySnapshot(snapshot) {
  return !!snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot) &&
    snapshot.lessonVersion === 2 && Object.keys(snapshot).length === LEGACY_SNAPSHOT_KEYS.length &&
    LEGACY_SNAPSHOT_KEYS.every((key) => Object.hasOwn(snapshot, key)) &&
    ['find-lamp', 'match-event', 'match-evidence', 'complete'].includes(snapshot.stage) &&
    Number.isInteger(snapshot.seed) && snapshot.seed > 0 && snapshot.seed <= 0xffffffff &&
    snapshot._rng === (Math.imul(snapshot.seed, 2654435761) >>> 0) && Array.isArray(snapshot.log) && snapshot.log.length === 0 &&
    Number.isSafeInteger(snapshot.turn) && Number.isSafeInteger(snapshot.mistakes) && snapshot.mistakes >= 0 &&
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
    if (isLegacySnapshot(snapshot)) snapshot = { ...snapshot, lessonVersion: SNAPSHOT_VERSION, predictionClues: [], classroomMistakes: 0 };
    if (!isSnapshot(snapshot)) return false;
    kernelRestore(snapshot);
    return true;
  };
  const kernelStep = api.step;
  api.step = (action) => !awaitingInit && !paused && kernelStep(action);
  api.structureWitness = () => ({
    version: 1,
    fill: CLASSROOM_LEVEL_ID,
    routes: [{ seed: api.state().seed, actions: [ACTION.USE_LAMP, ACTION.ASSEMBLY, ACTION.FLAG_EVIDENCE, ACTION.START_CLASSROOM, ACTION.PAIR_DESKS, ACTION.QUESTION_CARDS, ACTION.PREDICT_PAIR] }],
  });

  function beginClassroomDirect() {
    const current = api.state();
    if (current.stage === 'find-lamp') {
      kernelRestore({ ...current, stage: 'classroom-clues', predictionClues: [] });
      scheduleSave();
      scheduleRender('start-classroom-level');
    }
    ctxLocation('classroom');
    bridge.emit('level_started', { levelId: CLASSROOM_LEVEL_ID, phase: CLASSROOM_PHASE });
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
          flushSave();
          bridge.emit('game_completed', { gameId: 'G06-04-01' });
        }
      }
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
    if (api.state().stage.startsWith('classroom-')) ctxLocation('classroom');
    if (startLevelId === CLASSROOM_LEVEL_ID) beginClassroomDirect();
    else if (startLevelId === LEVEL_ID) onStart();
    scheduleRender('init');
  });
  bridge.on('start', ({ levelId }) => {
    if (!awaitingInit && levelId === LEVEL_ID) onStart();
    if (!awaitingInit && levelId === CLASSROOM_LEVEL_ID) beginClassroomDirect();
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
      bridge.emit('ready', { gaVersion: 1, levelIds: [LEVEL_ID, CLASSROOM_LEVEL_ID] });
    },
  };
}
