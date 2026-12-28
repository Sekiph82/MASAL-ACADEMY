export const LEVEL_ID = 'G06-04-01-L01';
export const TASK_ID = 'G06-04-01-L01-light-switch';
export const ERROR_CODE = 'E_LIGHT_SWITCH_WINDOW';

export const ACTION = Object.freeze({
  USE_SWITCH: 'use-light-switch',
  ANSWER_SWITCH: 'answer-light-switch',
  ANSWER_WINDOW: 'answer-window',
  HINT: 'show-hint',
  IDLE: 'wait',
});

const PHASE = 'guided';
const SNAPSHOT_VERSION = 1;
const SAVE_INTERVAL_MS = 250;
const WORKED_EXAMPLE = 3;
const STAGES = ['find-switch', 'name-switch', 'complete'];
const SNAPSHOT_KEYS = ['_rng', 'seed', 'turn', 'log', 'lessonVersion', 'stage', 'mistakes', 'hintShown'];

export const rules = Object.freeze({
  init() {
    return { lessonVersion: SNAPSHOT_VERSION, stage: 'find-switch', mistakes: 0, hintShown: false };
  },
  actions(state) {
    const idle = { id: ACTION.IDLE, idle: true };
    if (state.stage === 'find-switch') return [{ id: ACTION.USE_SWITCH }, idle];
    if (state.stage === 'complete') return [];
    const choices = [{ id: ACTION.ANSWER_SWITCH }, { id: ACTION.ANSWER_WINDOW }];
    if (!state.hintShown) choices.push({ id: ACTION.HINT });
    return [...choices, idle];
  },
  apply(state, { id }) {
    switch (id) {
      case ACTION.USE_SWITCH: state.stage = 'name-switch'; break;
      case ACTION.ANSWER_SWITCH: state.stage = 'complete'; break;
      case ACTION.ANSWER_WINDOW: state.mistakes += 1; break;
      case ACTION.HINT: state.hintShown = true; break;
    }
  },
  status: (state) => state.stage === 'complete' ? 'won' : 'playing',
  progress: (state) => STAGES.indexOf(state.stage) / (STAGES.length - 1),
  phase: () => LEVEL_ID,
  tags(_state, { id }) {
    if (id === ACTION.ANSWER_SWITCH) return ['K1:follow'];
    if (id === ACTION.ANSWER_WINDOW) return ['K1:violate'];
    return [];
  },
});

function isSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return false;
  if (Object.keys(snapshot).length !== SNAPSHOT_KEYS.length ||
      !SNAPSHOT_KEYS.every((key) => Object.hasOwn(snapshot, key))) return false;
  const { _rng, seed, turn, log, lessonVersion, stage, mistakes, hintShown } = snapshot;
  const stageIndex = STAGES.indexOf(stage);
  return lessonVersion === SNAPSHOT_VERSION && stageIndex >= 0 &&
    Number.isInteger(seed) && seed > 0 && seed <= 0xffffffff && _rng === (Math.imul(seed, 2654435761) >>> 0) &&
    Array.isArray(log) && log.length === 0 && Number.isSafeInteger(turn) &&
    Number.isSafeInteger(mistakes) && mistakes >= 0 && typeof hintShown === 'boolean' &&
    turn >= stageIndex + mistakes + Number(hintShown) &&
    (stage !== 'find-switch' || (mistakes === 0 && !hintShown));
}

/** Scene input and presentation stay in Cozy Room; the upstream Game-Anything kernel owns lesson state. */
export function installAcademy({
  render,
  useLightSwitch,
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
    routes: [{ seed: api.state().seed, actions: [ACTION.USE_SWITCH, ACTION.ANSWER_SWITCH] }],
  });

  kernel.on((reason, action) => {
    if (reason === 'step') {
      const { id } = action;
      switch (id) {
        case ACTION.USE_SWITCH:
          useLightSwitch();
          bridge.emit('level_started', { levelId: LEVEL_ID, phase: PHASE });
          break;
        case ACTION.HINT:
          bridge.emit('hint_used', { levelId: LEVEL_ID, taskId: TASK_ID, hintLevel: WORKED_EXAMPLE });
          break;
        case ACTION.ANSWER_SWITCH:
        case ACTION.ANSWER_WINDOW: {
          const correct = id === ACTION.ANSWER_SWITCH;
          bridge.emit('attempt', {
            levelId: LEVEL_ID,
            taskId: TASK_ID,
            stepId: 'name-object',
            correct,
            errorCode: correct ? null : ERROR_CODE,
            hintLevel: WORKED_EXAMPLE,
            response: correct ? 'light-switch' : 'window',
          });
          break;
        }
      }
      if (id !== ACTION.IDLE) scheduleSave();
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
  bridge.on('pause', () => {
    paused = true;
    flushSave();
    onPause();
  });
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
