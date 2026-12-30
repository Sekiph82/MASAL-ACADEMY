import { GameHost } from '../../../../packages/game-sdk/src/host.ts';
import { openStore } from '../../../../apps/academy/src/storage.ts';

const gameId = 'G06-10-02';
const dbName = `masal-academy-basketbol-contract-test-${new URLSearchParams(location.search).get('db') || 'shared'}`;
const frame = document.querySelector('#game');
const state = document.querySelector('#state');
const store = await openStore(dbName);
let host;
let muted = false;
let snapshot = null;
const observed = [];

window.addEventListener('message', (event) => {
  if (event.data?.channel === 'masal-sdk') observed.push({ type: 'raw', sourceMatchesFrame: event.source === frame.contentWindow, origin: event.origin });
});

function say(message) { state.textContent = message; }
function send(type, payload) { return host?.send(type, payload) ?? false; }

frame.src = '../game/index.html';
host = new GameHost({
  gameId,
  origin: location.origin,
  target: () => frame.contentWindow,
  onReject: (reason) => say(`SDK rejected a message: ${reason}`),
});

host.on('ready', async (payload) => {
  observed.push({ type: 'ready', payload });
  snapshot = await store.loadGame(gameId);
  host.send('init', { locale: 'tr', muted, savedSnapshot: snapshot, startLevelId: null, profile: { nickname: 'Kurgu Koç', grade: 6 } });
  say(`SDK ready; ${payload.levelIds.length} levels; ${snapshot ? 'saved snapshot loaded' : 'new local run'}`);
});
host.on('save', async (payload) => {
  await store.saveGame(gameId, payload.snapshot);
  snapshot = await store.loadGame(gameId);
  observed.push({ type: 'save', levelId: snapshot?.levelId, stage: snapshot?.stage });
  say(`Snapshot saved locally · ${snapshot?.levelId ?? 'no level'}/${snapshot?.stage ?? 'no stage'}`);
});
for (const type of ['level_started', 'tutorial_completed', 'attempt', 'hint_used', 'level_completed', 'game_completed']) {
  host.on(type, (payload) => {
    observed.push({ type, payload });
    if (type === 'attempt') say(`Attempt: ${payload.errorCode ?? 'correct'} · hint ${payload.hintLevel}`);
  });
}

document.querySelector('#start-level').addEventListener('click', () => send('start', { levelId: `${gameId}-L02` }));
document.querySelector('#start-transfer').addEventListener('click', () => send('start', { levelId: `${gameId}-L03` }));
document.querySelector('#start-screen').addEventListener('click', () => send('start', { levelId: `${gameId}-L04` }));
document.querySelector('#start-shot').addEventListener('click', () => send('start', { levelId: `${gameId}-L05` }));
document.querySelector('#start-safety').addEventListener('click', () => send('start', { levelId: `${gameId}-L06` }));
document.querySelector('#start-safety-independent').addEventListener('click', () => send('start', { levelId: `${gameId}-L06`, phase: 'independent' }));
document.querySelector('#start-review').addEventListener('click', () => send('start', { levelId: `${gameId}-L07` }));
document.querySelector('#start-review-independent').addEventListener('click', () => send('start', { levelId: `${gameId}-L07`, phase: 'independent' }));
document.querySelector('#mute').addEventListener('click', () => {
  muted = !muted;
  send('set_muted', { muted });
  document.querySelector('#mute').textContent = muted ? 'Mute off' : 'Mute on';
});
document.querySelector('#pause').addEventListener('click', () => send('pause', {}));
document.querySelector('#resume').addEventListener('click', () => send('resume', {}));

window.__BK_HOST__ = {
  observed,
  get snapshot() { return snapshot; },
  get muted() { return muted; },
  send,
  readSaved: () => store.loadGame(gameId),
  close: () => { host.dispose(); store.close(); },
};
document.querySelector('#start-open-space-independent').addEventListener('click', () => send('start', { levelId: gameId + '-L08', phase: 'independent' }));
document.querySelector('#start-movement').addEventListener('click', () => send('start', { levelId: gameId + '-L09' }));
document.querySelector('#start-help').addEventListener('click', () => send('start', { levelId: gameId + '-L10' }));
document.querySelector('#start-help-transfer').addEventListener('click', () => send('start', { levelId: gameId + '-L10', phase: 'independent' }));
document.querySelector('#init-open-space-independent').addEventListener('click', () => send('init', { locale: 'tr', muted, savedSnapshot: null, startLevelId: gameId + '-L08', phase: 'independent' }));
document.querySelector('#init-movement').addEventListener('click', () => send('init', { locale: 'tr', muted, savedSnapshot: null, startLevelId: gameId + '-L09' }));
document.querySelector('#init-help').addEventListener('click', () => send('init', { locale: 'tr', muted, savedSnapshot: null, startLevelId: gameId + '-L10' }));
