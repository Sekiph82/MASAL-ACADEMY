export const LEVEL_ID = 'G06-04-01-L001';
export const TASK_ID = 'G06-04-01-L001-connect-school-clues';
export const ERROR_CODES = Object.freeze({ event: 'E_SCHOOL_EVENT_CONTEXT', evidence: 'E_SCHOOL_EVENT_EVIDENCE' });

export const ACTION = Object.freeze({
  USE_LAMP: 'use-desk-lamp',
  ASSEMBLY: 'choose-assembly',
  LIBRARY: 'choose-library',
  LUNCH: 'choose-lunch',
  FLAG_EVIDENCE: 'choose-flag-evidence',
  BOOK_EVIDENCE: 'choose-book-evidence',
  TRAY_EVIDENCE: 'choose-tray-evidence',
  HINT: 'show-clue-hint',
});

const PHASE = 'model';
const SNAPSHOT_VERSION = 2;
const SAVE_INTERVAL_MS = 250;
const STAGES = ['find-lamp', 'match-event', 'match-evidence', 'complete'];
const SNAPSHOT_KEYS = ['_rng', 'seed', 'turn', 'log', 'lessonVersion', 'stage', 'mistakes', 'hintShown', 'supportUsed'];

export const rules = Object.freeze({
  init() {
    return { lessonVersion: SNAPSHOT_VERSION, stage: 'find-lamp', mistakes: 0, hintShown: false, supportUsed: false };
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
    }
  },
  status: (state) => state.stage === 'complete' ? 'won' : 'playing',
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
  const { _rng, seed, turn, log, lessonVersion, stage, mistakes, hintShown, supportUsed } = snapshot;
  const stageIndex = STAGES.indexOf(stage);
  return lessonVersion === SNAPSHOT_VERSION && stageIndex >= 0 &&
    Number.isInteger(seed) && seed > 0 && seed <= 0xffffffff && _rng === (Math.imul(seed, 2654435761) >>> 0) &&
    Array.isArray(log) && log.length === 0 && Number.isSafeInteger(turn) &&
    Number.isSafeInteger(mistakes) && mistakes >= 0 && typeof hintShown === 'boolean' && typeof supportUsed === 'boolean' &&
    turn >= stageIndex + mistakes + Number(hintShown) &&
    (stage !== 'find-lamp' || (mistakes === 0 && !hintShown));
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
    if (!isSnapshot(snapshot)) return false;
    kernelRestore(snapshot);
    return true;
  };
  const kernelStep = api.step;
  api.step = (action) => !awaitingInit && !paused && kernelStep(action);
  api.structureWitness = () => ({
    version: 1,
    fill: LEVEL_ID,
    routes: [{ seed: api.state().seed, actions: [ACTION.USE_LAMP, ACTION.ASSEMBLY, ACTION.FLAG_EVIDENCE] }],
  });

  kernel.on((reason, action) => {
    if (reason === 'step') {
      const { id } = action;
      if (id === ACTION.USE_LAMP) {
        useDeskLamp();
        bridge.emit('level_started', { levelId: LEVEL_ID, phase: PHASE });
      }
      if (id === ACTION.HINT) bridge.emit('hint_used', { levelId: LEVEL_ID, taskId: TASK_ID, hintLevel: 2 });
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
          const finalState = api.state();
          const independentCorrect = finalState.mistakes === 0 && !finalState.supportUsed ? 2 : 0;
          bridge.emit('level_completed', { levelId: LEVEL_ID, phase: PHASE, tasksTotal: 2, tasksCorrect: 2, tasksIndependentCorrect: independentCorrect });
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
    if (startLevelId === LEVEL_ID) onStart();
    scheduleRender('init');
  });
  bridge.on('start', ({ levelId }) => {
    if (!awaitingInit && levelId === LEVEL_ID) onStart();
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
      bridge.emit('ready', { gaVersion: 1, levelIds: [LEVEL_ID] });
    },
  };
}
