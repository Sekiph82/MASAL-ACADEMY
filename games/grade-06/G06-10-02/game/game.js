import './rules.js';
import * as ERA from './era-graphics.js';

const eraReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const eraGraphicsProfile = ERA.profile('HIGH', { reducedMotion: eraReducedMotion });
document.documentElement.dataset.eraQuality = eraGraphicsProfile.name;
document.documentElement.dataset.eraReducedMotion = String(eraGraphicsProfile.reducedMotion);
const eraFrameTimes = [];
let eraLastFrame = 0;
function sampleEraFrame(timestamp) {
  if (eraLastFrame) eraFrameTimes.push(timestamp - eraLastFrame);
  eraLastFrame = timestamp;
  if (eraFrameTimes.length < 120) requestAnimationFrame(sampleEraFrame);
  else window.__ERA_GRAPHICS__ = { version: ERA.VERSION, profile: eraGraphicsProfile, frameSummary: ERA.summarizeFrameTimes(eraFrameTimes) };
}
requestAnimationFrame(sampleEraFrame);

const { DRIBBLE_CELLS, DRIBBLE_EXAMPLE_ROUTE, DRIBBLE_START, DRIBBLE_TARGET, DRIBBLE_TRANSFER_DEFENDERS, DRIBBLE_TRANSFER_ROUTE, PASS_BLOCK_RADIUS, PRESSURE_RADIUS, SCREEN_SPOTS, SCREEN_CUT_TARGET, SCREEN_DEFENDERS, SCREEN_TRANSFER_SPOTS, SCREEN_TRANSFER_DEFENDERS, SHOT_START, SHOT_TARGET, SHOT_WINDOWS, SHOT_DEFENDERS, SHOT_TRANSFER_DEFENDERS, SAFETY_SCENARIOS, SAFETY_DECOYS, SAFETY_STORAGE, REVIEW_TRANSFER_DEFENDERS, MOVEMENT_PLAYERS, MOVEMENT_DEFENDERS, MOVEMENT_TARGETS, HELP_TARGET, HELP_GUIDED_PLAYERS, HELP_GUIDED_STATES, HELP_TRANSFER_TARGET, HELP_TRANSFER_PLAYERS, HELP_TRANSFER_STATES, HELP_ERROR_CODES, helpMovementBlocker, helpPassBlockers, isCorrectSafetyAction, isCorrectSafetyRationale, distanceToSegment, dribbleBlocker, movementZoneBlocker, dribbleSegmentBlocker, isAdjacentStep, isInBounds, isLegalScreen, isShotWindowOpen, isReviewPassBlocked, passBlockers } = window.GAME_RULES;

const $ = (id) => document.getElementById(id);
const opening = $('opening');
const brandLoading = $('brand-loading');
const brandLogo = $('brand-logo');
const training = $('training');
const complete = $('complete');
const playersLayer = $('players');
const defendersLayer = $('defenders');
const markingLayer = $('marking-layer');
const zonesLayer = $('zones');
const routeLayer = $('route-layer');
const ballLayer = $('ball');
const dribbleLayer = $('dribble-layer');
const screenLayer = $('screen-layer');
const shotLayer = $('shot-layer');
const hazardLayer = $('hazard-layer');
const reviewLayer = $('review-layer');
const movementLayer = $('movement-layer');
const helpLayer = $('help-layer');
const helpActions = $('help-actions');
const reasonCheck = $('reason-check');
const safetyActions = $('safety-actions');
const safetyReasons = $('safety-reasons');
const feedback = $('feedback');
const feedbackText = $('feedback-text');
const progressLabel = $('progress-label');
const progressFill = $('progress-fill');
const GAME_ID = 'G06-10-02';
const LEVEL_ID = `${GAME_ID}-L01`;
const DRIBBLE_LEVEL_ID = `${GAME_ID}-L02`;
const TRANSFER_LEVEL_ID = `${GAME_ID}-L03`;
const SCREEN_LEVEL_ID = `${GAME_ID}-L04`;
const SHOT_LEVEL_ID = `${GAME_ID}-L05`;
const SAFETY_LEVEL_ID = `${GAME_ID}-L06`;
const REVIEW_LEVEL_ID = `${GAME_ID}-L07`;
const OPEN_SPACE_LEVEL_ID = `${GAME_ID}-L08`;
const MOVEMENT_LEVEL_ID = `${GAME_ID}-L09`;
const HELP_LEVEL_ID = `${GAME_ID}-L10`;
const TASK_ID = `${GAME_ID}-T01`;
const DRIBBLE_TASK_ID = `${GAME_ID}-T02`;
const TRANSFER_TASK_ID = `${GAME_ID}-T03`;
const SCREEN_TASK_ID = `${GAME_ID}-T04`;
const SHOT_TASK_ID = `${GAME_ID}-T05`;
const SAFETY_TASK_ID = `${GAME_ID}-T06`;
const REVIEW_TASK_ID = `${GAME_ID}-T07`;
const OPEN_SPACE_TASK_ID = `${GAME_ID}-T08`;
const MOVEMENT_TASK_ID = `${GAME_ID}-T09`;
const HELP_TASK_ID = `${GAME_ID}-T10`;
const PHASE = 'guided';
let currentPhase = PHASE;
const isDribbleLevel = (levelId = activeLevelId) => levelId === DRIBBLE_LEVEL_ID || levelId === TRANSFER_LEVEL_ID;
const isScreenLevel = (levelId = activeLevelId) => levelId === SCREEN_LEVEL_ID;
const isShotLevel = (levelId = activeLevelId) => levelId === SHOT_LEVEL_ID;
const isSafetyLevel = (levelId = activeLevelId) => levelId === SAFETY_LEVEL_ID;
const isReviewLevel = (levelId = activeLevelId) => levelId === REVIEW_LEVEL_ID;
const isOpenSpaceLevel = (levelId = activeLevelId) => levelId === OPEN_SPACE_LEVEL_ID;
const isMovementLevel = (levelId = activeLevelId) => levelId === MOVEMENT_LEVEL_ID;
const isHelpLevel = (levelId = activeLevelId) => levelId === HELP_LEVEL_ID;
const isHelpTransfer = (levelId = activeLevelId) => isHelpLevel(levelId) && currentPhase === 'independent';
const dribbleTaskId = (levelId = activeLevelId) => levelId === TRANSFER_LEVEL_ID ? TRANSFER_TASK_ID : DRIBBLE_TASK_ID;

const layout = {
  players: [
    { id: 'player-1', name: 'Oyuncu 1', short: '1', number: '4', x: 130, y: 280, role: 'holder' },
    { id: 'player-2', name: 'Oyuncu 2', short: '2', number: '8', x: 350, y: 160 },
    { id: 'player-3', name: 'Oyuncu 3', short: '3', number: '12', x: 350, y: 400 },
    { id: 'player-4', name: 'Oyuncu 4', short: '4', number: '6', x: 550, y: 160 },
    { id: 'player-5', name: 'Oyuncu 5', short: '5', number: '15', x: 550, y: 400 },
  ],
  defenders: [
    { id: 'opponent-1', x: 130, y: 205, name: 'Rakip 1', number: '2', marks: 'player-1' },
    { id: 'opponent-2', x: 407, y: 100, name: 'Rakip 2', number: '5', marks: 'player-2' },
    { id: 'opponent-3', x: 295, y: 360, name: 'Rakip 3', number: '7', marks: 'player-3' },
    { id: 'opponent-4', x: 470, y: 183, name: 'Rakip 4', number: '10', marks: 'player-4' },
    { id: 'opponent-5', x: 470, y: 377, name: 'Rakip 5', number: '11', marks: 'player-5' },
  ],
  zones: [
    { id: 'open', x: 790, y: 280, name: 'BOŞ ALAN', safe: true },
    { id: 'covered', x: 470, y: 240, name: 'KAPALI', safe: false },
  ],
};
const initialPlayers = layout.players.map((player) => ({ ...player }));
const initialDefenders = layout.defenders.map((defender) => ({ ...defender }));
let stage = 'receiver';
let activeLevelId = LEVEL_ID;
let selected = null;
let done = false;
let routeReady = false;
let selectedZone = null;
let soundOn = true;
let audioContext;
let playerGroups = new Map();
let playToken = 0;
let learnerFirstName = '';
let hintLevel = 1;
let levelStarted = false;
let taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
let dribbleMoves = 0;
let dribbleTrace = [];
let completedLevelIds = new Set();
let screenPoint = null;
let screenAnimation = null;
let activeScreenSpots = SCREEN_SPOTS;
let selectedShotWindow = null;
let shotStrategy = null;
let safetyHazards = [];
let safetyDecoy = null;
let selectedHazardId = null;
let safetyReasonsGiven = new Set();
let safetyExampleApplied = false;
let reviewPlan = null;
let reviewBlocker = null;
let movementTargetId = null;
let movementDrag = null;
let movementSuppressClick = false;
let helpMoment = 'before';
let helpEvidence = { helper: null, recovery: null };
let helpExplanation = '';
let helpActionBusy = false;

const OPEN_SPACE_PLAYERS = Object.freeze([
  { id: 'player-1', name: 'Oyuncu 1', short: '1', number: '4', x: 145, y: 280, role: 'holder' },
  { id: 'player-2', name: 'Oyuncu 2', short: '2', number: '8', x: 390, y: 125 },
  { id: 'player-3', name: 'Oyuncu 3', short: '3', number: '12', x: 390, y: 435 },
  { id: 'player-4', name: 'Oyuncu 4', short: '4', number: '6', x: 640, y: 140 },
  { id: 'player-5', name: 'Oyuncu 5', short: '5', number: '15', x: 640, y: 420 },
]);
const OPEN_SPACE_DEFENDERS = Object.freeze([
  { id: 'opponent-1', x: 145, y: 185, name: 'Rakip 1', number: '2', marks: 'player-1' },
  { id: 'opponent-2', x: 280, y: 130, name: 'Rakip 2', number: '5', marks: 'player-2' },
  { id: 'opponent-3', x: 350, y: 395, name: 'Rakip 3', number: '7', marks: 'player-3' },
  { id: 'opponent-4', x: 560, y: 165, name: 'Rakip 4', number: '10', marks: 'player-4' },
  { id: 'opponent-5', x: 555, y: 390, name: 'Rakip 5', number: '11', marks: 'player-5' },
]);
const OPEN_SPACE_ZONES = Object.freeze([
  { id: 'open', x: 785, y: 280, name: 'Hareket alanı adayı A' },
  { id: 'covered', x: 500, y: 390, name: 'Hareket alanı adayı B' },
]);

function svgNode(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  return el;
}

function announce(message, tone = 'info', actionId = '') {
  feedback.dataset.tone = tone;
  if (actionId) feedback.dataset.gaConfirmed = actionId;
  else delete feedback.dataset.gaConfirmed;
  $('feedback-icon').textContent = tone === 'error' ? '!' : tone === 'success' ? '✓' : 'i';
  feedbackText.textContent = message;
  if (tone === 'success') ping(740);
  if (tone === 'error') ping(240);
}

function ping(frequency) {
  if (!soundOn) return;
  try {
    audioContext ??= new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.12, audioContext.currentTime + .02);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .19);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + .2);
  } catch { /* Ses desteği olmadan da oynanır. */ }
}

function drawBoard() {
  const safetyMode = isSafetyLevel();
  document.querySelector('.board-legend').hidden = safetyMode || isHelpTransfer();
  $('court').classList.toggle('handball-board', isHelpTransfer());
  $('court').classList.toggle('help-board', isHelpLevel());
  playersLayer.replaceChildren();
  defendersLayer.replaceChildren();
  markingLayer.replaceChildren();
  dribbleLayer.replaceChildren();
  screenLayer.replaceChildren();
  shotLayer.replaceChildren();
  hazardLayer.replaceChildren();
  reviewLayer.replaceChildren();
  movementLayer.replaceChildren();
  helpLayer.replaceChildren();
  zonesLayer.replaceChildren();
  routeLayer.replaceChildren();
  ballLayer.replaceChildren();
  for (const layer of [playersLayer, defendersLayer, markingLayer, zonesLayer, ballLayer]) layer.setAttribute('display', safetyMode ? 'none' : '');
  playerGroups = new Map();

  for (const defender of layout.defenders) {
    const markedPlayer = layout.players.find((player) => player.id === defender.marks);
    if (markedPlayer) markingLayer.append(svgNode('line', {
      class: 'marking-link', x1: defender.x, y1: defender.y, x2: markedPlayer.x, y2: markedPlayer.y,
    }));
  }
  if (isMovementLevel() && ['move-position', 'move-receiver'].includes(stage)) {
    for (const defender of layout.defenders) {
      markingLayer.append(svgNode('circle', { class: 'pressure-ring', cx: defender.x, cy: defender.y, r: PASS_BLOCK_RADIUS, 'data-lane-pressure': defender.id }));
    }
  }
  if (isHelpLevel() && ['help-reason', 'complete'].includes(stage)) {
    for (const defender of layout.defenders) markingLayer.append(svgNode('circle', { class: 'pressure-ring', cx: defender.x, cy: defender.y, r: PASS_BLOCK_RADIUS, 'data-help-pressure': defender.id }));
  }
  if ((isOpenSpaceLevel() || activeLevelId === LEVEL_ID) && stage === 'space') {
    for (const defender of layout.defenders) {
      markingLayer.append(svgNode('circle', { class: 'pressure-ring', cx: defender.x, cy: defender.y, r: PRESSURE_RADIUS, 'data-zone-pressure': defender.id }));
    }
  }

  for (const defender of layout.defenders) {
    const evidenceTarget = isHelpLevel() && stage === 'help-reason';
    const selectedEvidence = helpEvidence.helper === defender.id || helpEvidence.recovery === defender.id;
    const group = svgNode('g', { class: `defender ${evidenceTarget && selectedEvidence ? 'help-evidence-selected' : ''}`, role: evidenceTarget ? 'button' : 'img', ...(evidenceTarget ? { tabindex: '0', 'data-help-evidence-player': defender.id } : {}), 'data-team': 'opponent', 'data-player': defender.id, 'data-marks': defender.marks, 'aria-label': evidenceTarget ? `${defender.name}, savunma kanıtı seç` : `${defender.name}, rakip takım, forma ${defender.number}`, transform: `translate(${defender.x} ${defender.y})` });
    drawAthlete(group, { ...defender, short: defender.number, shirt: '#f17355', skin: '#9d6850', hair: '#172c38' }, 'defender');
    if (evidenceTarget) {
      group.addEventListener('click', () => chooseHelpEvidence(defender.id));
      group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseHelpEvidence(defender.id); } });
    }
    defendersLayer.append(group);
  }
  for (const [index, zone] of layout.zones.entries()) {
    const neutralCandidate = isOpenSpaceLevel() || (activeLevelId === LEVEL_ID && stage === 'space');
    const candidateLabel = `Hareket alanı adayı ${index === 0 ? 'A' : 'B'}`;
    const group = svgNode('g', {
      class: `zone ${neutralCandidate ? 'candidate-neutral' : zone.safe ? '' : 'covered'}`,
      role: 'button', tabindex: '0',
      'aria-label': neutralCandidate ? candidateLabel : `${zone.name} hareket alanı`,
      'data-zone': zone.id, 'data-ga-action': `zone-${zone.id}`,
    });
    group.append(svgNode('circle', { cx: zone.x, cy: zone.y, r: 51 }));
    const selectedResultZone = activeLevelId === LEVEL_ID && zone.id === selectedZone?.id && ['plan-reason-pass', 'plan-reason-space', 'complete'].includes(stage);
    const label = svgNode('text', { x: zone.x, y: zone.y + (selectedResultZone ? -60 : 75) }); label.textContent = neutralCandidate ? (index === 0 ? 'A' : 'B') : zone.name; group.append(label);
    group.addEventListener('click', () => chooseZone(zone));
    group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseZone(zone); } });
    zonesLayer.append(group);
  }
  if (isDribbleLevel() && stage === 'dribble') {
    const holder = layout.players.find((player) => player.role === 'holder');
    const pressureLabelOffsets = [
      { x: 0, y: -44 }, { x: 31, y: -31 }, { x: 44, y: 0 }, { x: 31, y: 31 },
      { x: 0, y: 44 }, { x: -31, y: 31 }, { x: -44, y: 0 }, { x: -31, y: -31 },
    ];
    const athleteLabelPoints = [...layout.players, ...layout.defenders].flatMap((athlete) => [
      { x: athlete.x, y: athlete.y },
      { x: athlete.x, y: athlete.y - 7 },
      { x: athlete.x, y: athlete.y - 43 },
      { x: athlete.x, y: athlete.y + 22 },
      { x: athlete.x, y: athlete.y + 54 },
    ]);
    const placedPressureLabels = [];
    for (const defender of layout.defenders) {
      dribbleLayer.append(svgNode('circle', { class: 'pressure-ring', cx: defender.x, cy: defender.y, r: PRESSURE_RADIUS }));
    }
    for (const cell of DRIBBLE_CELLS) {
      const adjacent = isAdjacentStep(holder, cell);
      const endpointBlocker = dribbleBlocker(cell, layout.defenders);
      const pathBlocker = adjacent ? dribbleSegmentBlocker(holder, cell, layout.defenders) : null;
      const blocker = endpointBlocker ?? pathBlocker;
      const stationary = holder.x === cell.x && holder.y === cell.y;
      const group = svgNode('g', {
        class: `dribble-cell ${blocker ? 'pressure' : ''} ${adjacent ? 'reachable' : ''}`,
        role: 'button', tabindex: '0',
        'aria-label': endpointBlocker ? `Baskı hücresi, rakip forma ${endpointBlocker.number} yakınında` : pathBlocker ? `Hareket çizgisi rakip forma ${pathBlocker.number} baskı alanından geçiyor` : stationary ? 'Top taşıyıcının bulunduğu hücre; aynı yere dokunmak yeni bir hamle oluşturmaz' : adjacent ? `Boş komşu hücre, ${cell.id}` : `Boş hücre, ${cell.id}; bir hamlede fazla uzakta`,
        'data-cell': cell.id,
        ...(blocker ? { 'data-ga-diagnostic': `cell-${cell.id}` } : { 'data-ga-action': `cell-${cell.id}` }),
        transform: `translate(${cell.x} ${cell.y})`,
      });
      group.append(svgNode('circle', { class: 'dribble-hit', cx: 0, cy: 0, r: 52 }));
      group.append(svgNode('circle', { class: 'dribble-highlight', cx: 0, cy: 0, r: 32, 'aria-hidden': 'true' }));
      if (!adjacent) group.append(svgNode('circle', { class: 'dribble-cell-node', cx: 0, cy: 0, r: 10, 'aria-hidden': 'true' }));
      const marker = svgNode('text', { x: 0, y: 5 });
      if (blocker && adjacent) {
        const labelPosition = pressureLabelOffsets
          .map((offset) => ({ x: cell.x + offset.x, y: cell.y + offset.y }))
          .filter((point) => point.x >= 72 && point.x <= 848 && point.y >= 60 && point.y <= 476)
          .map((point) => ({
            ...point,
            clearance: Math.min(...athleteLabelPoints.map((obstacle) => Math.hypot(point.x - obstacle.x, point.y - obstacle.y)),
              ...placedPressureLabels.map((obstacle) => Math.hypot(point.x - obstacle.x, point.y - obstacle.y))),
          }))
          .sort((a, b) => b.clearance - a.clearance)[0];
        if (labelPosition) {
          marker.setAttribute('x', String(labelPosition.x - cell.x));
          marker.setAttribute('y', String(labelPosition.y - cell.y + 5));
          placedPressureLabels.push(labelPosition);
        }
      }
      marker.textContent = !adjacent ? '' : blocker ? `R${blocker.number}` : '·'; group.append(marker);
      group.addEventListener('click', () => moveDribbler(cell));
      group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); moveDribbler(cell); } });
      dribbleLayer.append(group);
    }
    const goal = svgNode('g', { class: 'dribble-goal', 'aria-hidden': 'true' });
    goal.append(svgNode('circle', { cx: DRIBBLE_TARGET.x, cy: DRIBBLE_TARGET.y, r: 40 }));
    const goalText = svgNode('text', { x: DRIBBLE_TARGET.x, y: DRIBBLE_TARGET.y + 5 }); goalText.textContent = 'HEDEF'; goal.append(goalText);
    dribbleLayer.append(goal);
  }
  for (const player of layout.players) {
    const group = svgNode('g', { class: `player ${selected === player.id ? 'selected' : ''}`, role: 'button', tabindex: '0', 'data-team': 'era', 'aria-label': `${player.name}, ERA takımı, forma ${player.number}${player.role === 'holder' ? ', top onda' : ''}`, 'data-player': player.id, 'data-ga-action': player.role === 'holder' ? '' : `receiver-${player.number}`, transform: `translate(${player.x} ${player.y})` });
    drawAthlete(group, player, 'player');
    group.append(svgNode('circle', { class: 'athlete-hit', cx: '0', cy: '-12', r: '56' }));
    const activate = () => {
      if (movementSuppressClick) { movementSuppressClick = false; return; }
      if (isMovementLevel()) stage === 'move-receiver' ? chooseMovementReceiver(player) : chooseMovementPlayer(player);
      else chooseReceiver(player);
    };
    group.addEventListener('click', activate);
    group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); } });
    if (isMovementLevel() && player.id === 'player-4' && stage === 'move-position') {
      group.classList.add('movement-draggable');
      group.addEventListener('pointerdown', (event) => beginMovementDrag(event, player));
      group.addEventListener('pointermove', updateMovementDrag);
      group.addEventListener('pointerup', finishMovementDrag);
      group.addEventListener('pointercancel', cancelMovementDrag);
      group.addEventListener('lostpointercapture', cancelMovementDrag);
    }
    playersLayer.append(group);
    playerGroups.set(player.id, group);
  }
  const holder = layout.players.find((p) => p.role === 'holder');
  const ball = svgNode('circle', { class: 'ball-dot', cx: holder.x + 21, cy: holder.y - 26, r: 8 });
  ballLayer.append(ball);
  if (isDribbleLevel() && dribbleTrace.length > 1) {
    for (let i = 1; i < dribbleTrace.length; i++) addRoute(dribbleTrace[i - 1], dribbleTrace[i], 'route-move');
  }
  // The selectable dribble cells must receive taps above nearby athlete sprites.
  if (isDribbleLevel() && stage === 'dribble') {
    $('court').append(dribbleLayer);
    const athleteTextRects = [...playersLayer.querySelectorAll('.name, .athlete-number'), ...defendersLayer.querySelectorAll('.name, .athlete-number')].map((label) => label.getBoundingClientRect());
    for (const node of dribbleLayer.querySelectorAll('.dribble-cell-node')) {
      const nodeRect = node.getBoundingClientRect();
      const overlapsAthleteText = athleteTextRects.some((labelRect) => {
        return nodeRect.left < labelRect.right && nodeRect.right > labelRect.left && nodeRect.top < labelRect.bottom && nodeRect.bottom > labelRect.top;
      });
      if (overlapsAthleteText) node.setAttribute('visibility', 'hidden');
    }
  }
  if (isScreenLevel()) {
    if (stage === 'screen-place') {
      for (const spot of activeScreenSpots) {
        const legal = isLegalScreen(spot, layout.defenders.find((d) => d.id === 'opponent-3'), layout.players.find((p) => p.id === 'player-3'));
        const candidateLabel = currentPhase === 'independent' ? '?' : activeScreenSpots.indexOf(spot) === 0 ? 'A' : 'B';
        const candidateName = currentPhase === 'independent' ? 'Gizli perde yeri adayı' : `Perde yeri adayı ${candidateLabel}`;
        const group = svgNode('g', { class: 'screen-spot neutral', role: 'button', tabindex: '0', 'aria-label': candidateName, 'data-screen': spot.id, ...(legal || currentPhase === 'independent' ? { 'data-ga-action': `screen-${spot.id}` } : { 'data-ga-diagnostic': `screen-${spot.id}` }) });
        group.append(svgNode('circle', { cx: spot.x, cy: spot.y, r: 38 }));
        const label = svgNode('text', { x: spot.x, y: spot.y + 5 }); label.textContent = candidateLabel; group.append(label);
        group.addEventListener('click', () => placeScreen(spot));
        group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); placeScreen(spot); } });
        screenLayer.append(group);
      }
    } else if (screenPoint) {
      screenLayer.append(svgNode('rect', { class: 'screen-marker', x: screenPoint.x - 18, y: screenPoint.y - 18, width: 36, height: 36, rx: 8 }));
      if (stage === 'cut-route') {
        const target = svgNode('g', { class: 'screen-spot neutral', role: 'button', tabindex: '0', 'aria-label': 'Kat yolu adayı A', 'data-screen-cut': 'true', 'data-ga-action': 'screen-cut' });
        target.append(svgNode('circle', { cx: SCREEN_CUT_TARGET.x, cy: SCREEN_CUT_TARGET.y, r: 40 }));
        const label = svgNode('text', { x: SCREEN_CUT_TARGET.x, y: SCREEN_CUT_TARGET.y + 5 }); label.textContent = 'A'; target.append(label);
        target.addEventListener('click', moveCutterAroundScreen);
        target.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); moveCutterAroundScreen(); } });
        screenLayer.append(target);
        const shortcut = svgNode('g', { class: 'screen-spot neutral', role: 'button', tabindex: '0', 'aria-label': 'Kat yolu adayı B', 'data-screen-shortcut': 'true', 'data-ga-action': 'screen-shortcut' });
        shortcut.append(svgNode('circle', { cx: 430, cy: 390, r: 34 }));
        const shortcutLabel = svgNode('text', { x: 430, y: 395 }); shortcutLabel.textContent = 'B'; shortcut.append(shortcutLabel);
        shortcut.addEventListener('click', attemptCutShortcut);
        shortcut.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); attemptCutShortcut(); } });
        screenLayer.append(shortcut);
      }
    }
    $('court').append(screenLayer);
  }
  if (isShotLevel() && stage === 'shot-choice') {
    for (const window of SHOT_WINDOWS) {
      const open = isShotWindowOpen(window, layout.defenders);
      const candidateLabel = currentPhase === 'independent' ? '?' : SHOT_WINDOWS.indexOf(window) === 0 ? 'A' : 'B';
      const candidateName = currentPhase === 'independent' ? 'Şut penceresi adayı' : `Şut penceresi adayı ${candidateLabel}`;
      shotLayer.append(svgNode('path', {
        class: 'shot-candidate-line',
        d: `M ${SHOT_START.x} ${SHOT_START.y} Q ${window.x} ${SHOT_START.y} ${window.x} ${window.y} Q ${(window.x + SHOT_TARGET.x) / 2 + 20} ${window.y - 10} ${SHOT_TARGET.x} ${SHOT_TARGET.y}`,
        'data-shot-line': window.id,
      }));
      const group = svgNode('g', { class: 'shot-window neutral', role: 'button', tabindex: '0', 'aria-label': candidateName, 'data-shot-window': window.id, ...(open || currentPhase === 'independent' ? { 'data-ga-action': `shot-${window.id}` } : { 'data-ga-diagnostic': `shot-${window.id}` }) });
      group.append(svgNode('circle', { cx: window.x, cy: window.y, r: 36 }));
      const label = svgNode('text', { x: window.x, y: window.y + 5 }); label.textContent = candidateLabel; group.append(label);
      group.addEventListener('click', () => chooseShotWindow(window));
      group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); chooseShotWindow(window); } });
      shotLayer.append(group);
    }
    $('court').append(shotLayer);
  } else if (isShotLevel() && stage === 'shot-apply') {
    $('court').append(shotLayer);
    if (shotStrategy === 'shot' && selectedShotWindow) {
      shotLayer.append(svgNode('path', { class: 'shot-preview', d: `M ${SHOT_START.x} ${SHOT_START.y} Q ${selectedShotWindow.x} ${selectedShotWindow.y - 30} ${selectedShotWindow.x} ${selectedShotWindow.y} Q ${(selectedShotWindow.x + SHOT_TARGET.x) / 2 + 20} ${selectedShotWindow.y - 10} ${SHOT_TARGET.x} ${SHOT_TARGET.y}` }));
    }
  } else if (isShotLevel() && ['reason', 'complete'].includes(stage) && shotStrategy === 'shot' && selectedShotWindow) {
    $('court').append(shotLayer);
    shotLayer.append(svgNode('path', { class: 'shot-preview shot-result', d: `M ${SHOT_START.x} ${SHOT_START.y} Q ${selectedShotWindow.x} ${selectedShotWindow.y - 30} ${selectedShotWindow.x} ${selectedShotWindow.y} Q ${(selectedShotWindow.x + SHOT_TARGET.x) / 2 + 20} ${selectedShotWindow.y - 10} ${SHOT_TARGET.x} ${SHOT_TARGET.y}` }));
    const resultBall = ballLayer.querySelector('.ball-dot');
    resultBall?.setAttribute('cx', String(SHOT_TARGET.x));
    resultBall?.setAttribute('cy', String(SHOT_TARGET.y));
  }
  if (safetyMode) drawSafetyBoard();
  if (isReviewLevel() || isMovementLevel()) drawReviewBoard();
  if (isHelpLevel()) {
    drawHelpBoard();
    // Evidence selection must remain reachable when an attacker overlaps a
    // defender's tactical hit area after the pass result.
    if (stage === 'help-reason') $('court').append(defendersLayer);
  }
}

function drawHelpBoard() {
  const templates = isHelpTransfer() ? HELP_TRANSFER_STATES : HELP_GUIDED_STATES;
  const target = isHelpTransfer() ? HELP_TRANSFER_TARGET : HELP_TARGET;
  const receiver = layout.players.find((player) => player.id === (isHelpTransfer() ? 'player-2' : 'player-4'));
  const holder = layout.players.find((player) => player.role === 'holder');
  if (isHelpTransfer()) {
    helpLayer.append(svgNode('rect', { class: 'handball-court-outline', x: 42, y: 42, width: 816, height: 476, rx: 12 }));
    helpLayer.append(svgNode('line', { class: 'handball-center-line', x1: 450, y1: 42, x2: 450, y2: 518 }));
    helpLayer.append(svgNode('path', { class: 'handball-goal-area', d: 'M 42 190 A 90 90 0 0 1 42 370 M 858 190 A 90 90 0 0 0 858 370' }));
  }
  helpLayer.append(svgNode('circle', { class: `help-target ${helpMoment === 'window' || helpMoment === 'cut' || helpMoment === 'pass' ? 'help-target-open' : ''}`, cx: target.x, cy: target.y, r: 38, 'data-help-target': 'true' }));
  const label = svgNode('text', { class: 'help-target-label', x: target.x, y: target.y + 5 }); label.textContent = 'KOŞU'; helpLayer.append(label);
  if (receiver && stage !== 'complete') helpLayer.append(svgNode('path', { class: 'help-run-preview', d: `M ${receiver.x} ${receiver.y} L ${target.x} ${target.y}` }));
  if (holder && ['help-window', 'help-late', 'help-cut', 'help-pass', 'help-reason', 'complete'].includes(stage)) {
    helpLayer.append(svgNode('path', { class: 'help-pass-preview', d: `M ${holder.x} ${holder.y} L ${target.x} ${target.y}` }));
  }
  const helperId = isHelpTransfer() ? 'opponent-2' : 'opponent-4';
  const recoveryId = isHelpTransfer() ? 'opponent-1' : 'opponent-5';
  if (helpMoment !== 'before') {
    const before = templates.before.defenders.find((defender) => defender.id === helperId);
    const current = layout.defenders.find((defender) => defender.id === helperId);
    if (before && current) helpLayer.append(svgNode('path', { class: 'help-defender-shift', d: `M ${before.x} ${before.y} L ${current.x} ${current.y}`, 'data-help-shift': 'helper' }));
  }
  if (helpMoment === 'late') {
    const before = templates.before.defenders.find((defender) => defender.id === recoveryId);
    const current = layout.defenders.find((defender) => defender.id === recoveryId);
    if (before && current) helpLayer.append(svgNode('path', { class: 'help-defender-shift help-recovery-shift', d: `M ${before.x} ${before.y} L ${current.x} ${current.y}`, 'data-help-shift': 'recovery' }));
  }
  $('court').append(helpLayer);
}

function reviewPlanLine(player) {
  const holder = layout.players.find((item) => item.id === 'player-1');
  return `M ${holder.x} ${holder.y} L ${player.x} ${player.y}`;
}

function drawReviewBoard() {
  const model = stage === 'review-model';
  if (!isMovementLevel() && !['review-model', 'review-compare', 'review-evidence'].includes(stage)) return;
  const good = layout.players.find((player) => player.id === 'player-2');
  const flawed = layout.players.find((player) => player.id === 'player-3');
  const addPlan = (key, player, label, choice) => {
    const group = svgNode('g', {
      class: `review-plan ${choice === 'flawed' ? 'flawed' : 'valid'} ${stage === 'review-compare' ? 'compare-choice' : ''} ${reviewPlan === choice ? 'chosen' : ''}`,
      ...(model ? { 'aria-hidden': 'true' } : { role: 'button', tabindex: '0', 'aria-label': `${label} pas önerisi`, 'data-review-plan': choice, 'data-ga-action': `review-plan-${choice}` }),
    });
    group.append(svgNode('path', { d: reviewPlanLine(player) }));
    group.append(svgNode('circle', { cx: (130 + player.x) / 2, cy: (280 + player.y) / 2, r: 24 }));
    const text = svgNode('text', { x: (130 + player.x) / 2, y: (280 + player.y) / 2 + 5 }); text.textContent = model ? '×' : label; group.append(text);
    if (!model) {
      const select = () => chooseReviewPlan(choice);
      group.addEventListener('click', select);
      group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } });
    }
    reviewLayer.append(group);
  };
  if (model || stage === 'review-compare') {
    if (model) {
      addPlan('model-bad', flawed, 'HATALI', 'flawed');
      const caption = svgNode('text', { class: 'review-caption', x: 450, y: 70 }); caption.textContent = 'ÖRNEK: ÇİZGİ SAVUNMACIDAN GEÇİYOR'; reviewLayer.append(caption);
    } else {
      addPlan('candidate-a', good, 'A', 'valid');
      addPlan('candidate-b', flawed, 'B', 'flawed');
    }
  }
  if (stage === 'review-evidence') {
    for (const defender of layout.defenders) {
      const ring = svgNode('circle', { class: `review-evidence-ring ${defender.id === 'opponent-3' ? 'evidence-candidate' : ''}`, cx: defender.x, cy: defender.y, r: 50, role: 'button', tabindex: '0', 'aria-label': `Rakip ${defender.number}: planlanan pası kesen savunmacı mı?`, 'data-ga-action': `review-defender-${defender.id}` });
      ring.addEventListener('click', () => selectReviewBlocker(defender.id));
      ring.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectReviewBlocker(defender.id); } });
      reviewLayer.append(ring);
    }
    const caption = svgNode('text', { class: 'review-caption', x: 450, y: 72 }); caption.textContent = 'PAS ÇİZGİSİNİ KESEN SAVUNMACIYI SEÇ'; reviewLayer.append(caption);
  }
  $('court').append(reviewLayer);
  if (isMovementLevel()) {
    if (stage === 'move-position') {
      const holderNow = layout.players.find((player) => player.role === 'holder');
      for (const target of MOVEMENT_TARGETS) {
        const midpoint = { x: (holderNow.x + target.x) / 2, y: (holderNow.y + target.y) / 2 - 10 };
        movementLayer.append(svgNode('path', { class: 'lane-candidate-line', d: `M ${holderNow.x} ${holderNow.y} L ${target.x} ${target.y}`, 'data-lane-preview': target.id }));
        movementLayer.append(movementLabel(target.label, midpoint.x, midpoint.y, 'candidate'));
        const group = svgNode('g', {
          class: 'lane-target neutral',
          role: 'button', tabindex: '0',
          'aria-label': `Konum adayı ${target.label}. 6 numarayı bu noktaya taşı.`,
          'data-move-target': target.id,
          'data-ga-action': `move-slot-${target.id}`,
          'transform': `translate(${target.x} ${target.y})`,
        });
        group.append(svgNode('circle', { r: 42 }));
        const label = svgNode('text', { y: 5 }); label.textContent = target.label; group.append(label);
        group.addEventListener('click', () => placeMovementTarget(target));
        group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); placeMovementTarget(target); } });
        movementLayer.append(group);
      }
    } else {
      const mover = layout.players.find((player) => player.id === 'player-4');
      const holderNow = layout.players.find((player) => player.role === 'holder');
      const blocked = layout.players.find((player) => player.id === 'player-3');
      if (movementTargetId) addRoute(MOVEMENT_PLAYERS.find((player) => player.id === 'player-4'), mover, 'route-move');
      for (const [index, receiver] of [mover, blocked].entries()) {
        const label = index === 0 ? 'A' : 'B';
        const midpoint = { x: (holderNow.x + receiver.x) / 2, y: (holderNow.y + receiver.y) / 2 - 10 };
        movementLayer.append(svgNode('path', { class: 'lane-candidate-line', d: `M ${holderNow.x} ${holderNow.y} L ${receiver.x} ${receiver.y}`, 'data-lane-preview': receiver.id }));
        movementLayer.append(movementLabel(label, midpoint.x, midpoint.y - (index === 0 ? 44 : 0), 'candidate'));
      }
    }
    $('court').append(movementLayer);
  }
}

function movementLabel(text, x, y, tone) {
  const label = svgNode('text', { class: `movement-label ${tone}`, x, y });
  label.textContent = text;
  return label;
}

function addHazardMarker(hazard, { example = false, interactive = false, inStorage = false } = {}) {
  const prefix = example ? 'Örnek: ' : '';
  const group = svgNode('g', {
    class: `safety-hazard ${hazard.kind}${interactive ? ' actionable' : ''}`,
    ...(interactive ? { role: 'button', tabindex: '0', 'data-hazard': hazard.id, 'data-ga-action': example ? 'hazard-example-equipment' : `hazard-${hazard.id}` } : { 'aria-hidden': 'true' }),
    'aria-label': `${prefix}${hazard.label}`,
    transform: `translate(${hazard.x} ${hazard.y})`,
  });
  if (interactive) group.append(svgNode('rect', { class: 'hazard-hit', x: -50, y: -42, width: 100, height: 84, rx: 16 }));
  if (hazard.kind === 'equipment') {
    group.append(svgNode('rect', { class: 'hazard-body', x: -35, y: -27, width: 70, height: 54, rx: 10 }));
    group.append(svgNode('path', { class: 'hazard-body', d: 'M -20 -5 H20 M -16 7 H16' }));
    const label = svgNode('text', { x: 0, y: 46 }); label.textContent = inStorage ? '' : example ? 'ÇANTA' : 'EKİPMAN'; group.append(label);
  } else {
    group.append(svgNode('path', { class: 'hazard-body', d: 'M -36 2 Q -20 -12 -4 2 T28 2 M -28 15 Q -12 1 4 15 T36 15' }));
    group.append(svgNode('path', { d: 'M -21 -18 Q -21 -28 -12 -34 Q -3 -28 -3 -18 A9 9 0 0 1 -21 -18Z' }));
    const label = svgNode('text', { x: 0, y: 46 }); label.textContent = 'ISLAK'; group.append(label);
  }
  if (interactive) {
    group.addEventListener('click', () => inspectSafetyHazard(hazard.id));
    group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); inspectSafetyHazard(hazard.id); } });
  }
  hazardLayer.append(group);
  return group;
}

function drawSafetyBoard() {
  hazardLayer.append(svgNode('rect', { class: 'safety-storage', x: 790, y: 438, width: 88, height: 82, rx: 12 }));
  const storageLabel = svgNode('text', { class: 'safety-storage-label', x: 834, y: 511 }); storageLabel.textContent = 'SAKLAMA'; hazardLayer.append(storageLabel);
  if (stage === 'safety-model' || stage === 'safety-model-action' || stage === 'safety-model-result') {
    const sample = { id: 'example-equipment', kind: 'equipment', x: 400, y: 215, label: 'Top çantası oyun alanında' };
    if (safetyExampleApplied) {
      addHazardMarker({ ...sample, x: SAFETY_STORAGE.x, y: SAFETY_STORAGE.y }, { example: true, inStorage: true });
      const storedLabel = svgNode('text', { class: 'safety-state-label', x: SAFETY_STORAGE.x, y: SAFETY_STORAGE.y + 65 }); storedLabel.textContent = 'OYUN ALANI DIŞINDA'; hazardLayer.append(storedLabel);
    } else addHazardMarker(sample, { example: true, interactive: stage === 'safety-model' });
    if (stage === 'safety-model-action') {
      const selectedLabel = svgNode('text', { class: 'safety-state-label', x: sample.x, y: sample.y + 72 }); selectedLabel.textContent = 'ÖRNEK RİSK'; hazardLayer.append(selectedLabel);
    }
    return;
  }
  for (const hazard of safetyHazards) {
    if (hazard.status === 'moved') {
      addHazardMarker({ ...hazard, x: SAFETY_STORAGE.x, y: SAFETY_STORAGE.y }, { example: true, inStorage: true });
      const label = svgNode('text', { class: 'safety-state-label', x: SAFETY_STORAGE.x, y: SAFETY_STORAGE.y + 65 }); label.textContent = 'SAKLANDI'; hazardLayer.append(label);
    } else {
      addHazardMarker(hazard, { interactive: hazard.status === 'open' && stage === 'safety-inspect' });
      if (hazard.status === 'isolated') {
        hazardLayer.append(svgNode('rect', { class: 'safety-barrier', x: hazard.x - 54, y: hazard.y - 48, width: 108, height: 96, rx: 12 }));
        const label = svgNode('text', { class: 'safety-state-label', x: hazard.x, y: hazard.y + 66 }); label.textContent = 'KAPALI · YETİŞKİNE BİLDİR'; hazardLayer.append(label);
      }
    }
  }
  if (stage === 'safety-inspect') {
    const decoy = svgNode('g', { class: 'safety-decoy', role: 'button', tabindex: '0', 'aria-label': safetyDecoy.label, 'data-hazard-decoy': safetyDecoy.id, 'data-ga-action': 'hazard-decoy', transform: `translate(${safetyDecoy.x} ${safetyDecoy.y})` });
    decoy.append(svgNode('circle', { r: 30 }));
    const label = svgNode('text', { x: 0, y: 5 }); label.textContent = '✓'; decoy.append(label);
    decoy.addEventListener('click', () => inspectSafetyHazard(safetyDecoy.id));
    decoy.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); inspectSafetyHazard(safetyDecoy.id); } });
    hazardLayer.append(decoy);
  }
}

// Original inline vector athletes: one consistent ERA-blue kit, with distinct
// hair, skin and number details. Selection is shown by the lime halo, not a
// different jersey color, so team identity remains clear during a play.
// All geometry is authored here; no downloaded art or third-party sprite is used.
function drawAthlete(group, athlete, kind) {
  const eraBlue = '#b9dce8';
  const teamStyles = {
    'player-1': { shirt: eraBlue, skin: '#b97856', hair: '#243443', number: '4' },
    'player-2': { shirt: eraBlue, skin: '#d49970', hair: '#422c26', number: '8' },
    'player-3': { shirt: eraBlue, skin: '#e0ac81', hair: '#33251e', number: '12' },
    'player-4': { shirt: eraBlue, skin: '#87573f', hair: '#201c1b', number: '6' },
    'player-5': { shirt: eraBlue, skin: '#c58663', hair: '#362620', number: '15' },
  };
  const style = kind === 'defender' ? athlete : (teamStyles[athlete.id] || teamStyles['player-1']);
  const figure = svgNode('g', { class: 'athlete-figure', transform: 'scale(.72)' });
  figure.append(svgNode('ellipse', { class: 'athlete-shadow', cx: '0', cy: '22', rx: '24', ry: '8' }));
  figure.append(svgNode('circle', { class: 'athlete-halo', cx: '0', cy: '-13', r: '38' }));
  figure.append(svgNode('path', { class: 'athlete-leg leg-left', d: 'M -10 12 L -13 35', fill: 'none' }));
  figure.append(svgNode('path', { class: 'athlete-leg leg-right', d: 'M 10 12 L 13 35', fill: 'none' }));
  figure.append(svgNode('path', { class: 'athlete-shoe', d: 'M -19 37 Q -13 31 -7 37 L -4 41 L -24 41 Z' }));
  figure.append(svgNode('path', { class: 'athlete-shoe', d: 'M 7 37 Q 13 31 19 37 L 24 41 L 4 41 Z' }));
  figure.append(svgNode('path', { class: 'athlete-arm arm-left', d: 'M -15 -24 Q -27 -19 -23 -4', fill: 'none' }));
  figure.append(svgNode('path', { class: 'athlete-arm arm-right', d: 'M 15 -24 Q 27 -18 23 -4', fill: 'none' }));
  figure.append(svgNode('path', { class: 'athlete-jersey', d: 'M -14 -31 L -22 -25 L -17 -13 L -13 -16 L -12 6 Q 0 12 12 6 L 13 -16 L 17 -13 L 22 -25 L 14 -31 L 8 -27 L -8 -27 Z', fill: style.shirt }));
  figure.append(svgNode('path', { class: 'athlete-shorts', d: 'M -12 4 Q 0 9 12 4 L 15 18 L 4 20 L 0 12 L -4 20 L -15 18 Z', fill: style.shirt }));
  figure.append(svgNode('circle', { class: 'athlete-neck', cx: '0', cy: '-29', r: '6', fill: style.skin }));
  figure.append(svgNode('circle', { class: 'athlete-head', cx: '0', cy: '-43', r: '14', fill: style.skin }));
  figure.append(svgNode('path', { class: 'athlete-hair', d: 'M -14 -42 Q -14 -58 -1 -58 Q 12 -58 14 -45 L 8 -48 L 4 -53 L 0 -48 L -9 -49 Z', fill: style.hair }));
  const num = svgNode('text', { class: 'athlete-number', x: '0', y: '-7' }); num.textContent = style.number; figure.append(num);
  group.append(figure);
  const name = svgNode('text', { class: 'name', x: '0', y: '54' }); name.textContent = kind === 'defender' ? `R${athlete.number}` : athlete.name; group.append(name);
  if (kind === 'player') {
    if (athlete.role === 'holder') figure.append(svgNode('circle', { class: 'held-ball', cx: '24', cy: '-26', r: '8' }));
  }
}

function addRoute(from, to, kind = 'route-pass') {
  const path = svgNode('path', { class: kind, d: `M ${from.x} ${from.y} L ${to.x} ${to.y}` });
  routeLayer.append(path);
}
function drawRoute(from, to, kind = 'route-pass') { routeLayer.replaceChildren(); addRoute(from, to, kind); }

function updateInstruction() {
  if (isHelpLevel()) {
    safetyActions.hidden = true; safetyReasons.hidden = true; reasonCheck.hidden = true;
    $('task-title').textContent = isHelpTransfer() ? 'Hentbol diyagramında zamanlamayı aktar' : 'Yardım savunmasını okuyup zamanla';
    $('court').setAttribute('aria-label', isHelpTransfer() ? 'Yeni hentbol 3’e 2 hücum diyagramı. Savunmanın yardıma gelişini ve geri dönüşünü oku.' : 'Beşe beş basketbol sahası. Topa gelen yardım savunmasını ve takım arkadaşının koşu anını oku.');
    $('court').dataset.gaGoal = 'Yardım savunması topa yöneldikten sonra, geri savunma koşu alanını kapatmadan hareket edip pası uygula.';
    const transferSteps = {
      'help-read': ['BAĞIMSIZ · HENTBOL DİYAGRAMI', 'Savunma ne zaman yardıma geldi?', 'Örneksiz bu yeni yerleşimi gözle. Her savunmacının konumu ve işaretleme çizgisini karşılaştır; koşuyu hangi anda başlatacağını kendin belirle.'],
      'help-window': ['YARDIM SAVUNMASI DEĞİŞTİ', 'Koşu aralığını değerlendir', 'Savunmacı 2 topa doğru geldi. Takım arkadaşının koşusunu şimdi başlatabilir ya da savunmanın bir sonraki hareketini gözleyebilirsin.'],
      'help-late': ['GERİ DÖNÜŞÜ GÖZLE', 'Savunma alanı kapattı', 'Geri dönen savunmacı koşu alanına ulaştı. Önceki ve şimdiki yerini karşılaştır; aynı durumu yeni deneme için sıfırlayabilirsin.'],
      'help-pass': ['PAS ZAMANI', 'Açılan koşu alanına pas ver', 'Alıcının topa doğru başlayan koşusunu, açık koridora giden pasla tamamla.'],
      'help-reason': ['KANITI İŞARETLE', 'Hangi savunmacılar kararını gösteriyor?', 'Yardım savunmacısını ve geri dönen savunmacıyı tahtadan seç. Sonra zamanlama gerekçeni kısaca yaz.'],
      complete: ['AKTARIM GÖREVİ TAMAMLANDI', 'Zamanlama kararını yeni oyunda uyguladın', 'Bu yeni hentbol diyagramı bir aktarım adayıdır; fiziksel beceri veya kabul edilmiş müfredat ustalığı ölçmez.'],
    };
    const guidedSteps = {
      'help-read': ['YARDIM SAVUNMASINI OKU', 'Koşuyu ne zaman başlatmalı?', 'Örnekte üç savunma anını gör. Bu tam beşe beş düzende top taşıyıcıyı bir adım ilerlet; savunmanın kime yöneldiğini gözle. Koşuyu daha erken başlatmayı da deneyebilirsin.'],
      'help-window': ['YARDIM SAVUNMASI GELDİ', 'Koşu aralığını değerlendir', 'Rakip 10 topa doğru yer değiştirdi. Takım arkadaşının koşusunu şimdi başlatabilir ya da savunmanın bir sonraki hareketini gözleyebilirsin.'],
      'help-late': ['GERİ DÖNÜŞÜ GÖZLE', 'Savunma alanı kapattı', 'Rakip 11 koşu alanına geri döndü. Önceki ve şimdiki yerini karşılaştır; aynı durumu yeni deneme için sıfırlayabilirsin.'],
      'help-pass': ['PAS ZAMANI', 'Açılan koşu alanına pas ver', '6 numaranın koşusunu, açık koridora giden pasla tamamla.'],
      'help-reason': ['KANITI İŞARETLE', 'Hangi savunmacılar kararını gösteriyor?', 'Yardım savunmacısını ve geri dönen savunmacıyı tahtadan seç. Sonra zamanlama gerekçeni kısaca yaz.'],
      complete: ['TAKTİK TAMAMLANDI', 'Hareket aralığını kullandın', 'Bu L10, BES.6.5.2 için gözden geçirme bekleyen sanal bir adaydır; fiziksel beceri veya kabul edilmiş müfredat ustalığı ölçmez.'],
    };
    const steps = (isHelpTransfer() ? transferSteps : guidedSteps)[stage] || ['TAKTİK', 'Tahtadaki hamleyi seç.', ''];
    $('step-tag').textContent = steps[0]; $('instruction-title').textContent = steps[1]; $('instruction').textContent = steps[2];
    $('rule-title').textContent = stage === 'help-read' ? 'Savunmanın hareketi' : 'Zamanlama kanıtı';
    $('rule-copy').textContent = stage === 'help-read' ? 'Topa yaklaşan yardım savunmacısının konumu değişir; takım arkadaşının hareket alanı buna göre açılabilir.' : 'Yardım savunması geldiğinde alan açılır; geri savunma yetiştiğinde yeniden kapanır.';
    $('coach-tip').innerHTML = `<span class="tip-kicker">${isHelpTransfer() ? 'BAĞIMSIZ · ÖRNEK YOK' : 'TAKTİK TAHTASI · ADIM ADIM'}</span><span>${isHelpTransfer() ? 'Zamanı sayı sayarak değil, iki savunmacının konumlarını karşılaştırarak seç.' : 'Süre baskısı yok. Bir savunma anı ilerlet, sonra görünür konum değişikliğine göre koşuyu seç.'}</span>`;
    $('ball-label').textContent = stage === 'help-read' ? (isHelpTransfer() ? 'Hücumcu A top taşıyor' : 'Top 4 numarada') : stage === 'help-window' ? 'Yardım savunması topa geldi' : stage === 'help-late' ? 'Geri savunma alanı kapattı' : ['help-pass', 'help-reason', 'complete'].includes(stage) ? 'Pas alıcıya ulaştı' : 'Koşu hareketi başladı';
    const progress = stage === 'help-read' ? 0 : ['help-window', 'help-late'].includes(stage) ? 1 : ['help-cut', 'help-pass'].includes(stage) ? 2 : ['help-reason', 'complete'].includes(stage) ? 3 : 0;
    $('progress-label').textContent = `${progress} / 3`; progressFill.style.width = `${progress / 3 * 100}%`;
    helpActions.hidden = false;
    helpActions.querySelector('[data-help-action="advance"]').hidden = stage !== 'help-read';
    helpActions.querySelector('[data-help-action="cut"]').hidden = !['help-read', 'help-window', 'help-late'].includes(stage);
    helpActions.querySelector('[data-help-action="wait"]').hidden = stage !== 'help-window';
    helpActions.querySelector('[data-help-action="retry"]').hidden = !(stage === 'help-late' && taskAttempts.hadError);
    helpActions.querySelector('[data-help-action="apply-pass"]').hidden = stage !== 'help-pass';
    $('help-reason-entry').hidden = stage !== 'help-reason';
    $('help-reason-text').value = helpExplanation;
    $('help-submit-reason').hidden = stage !== 'help-reason';
    $('help-submit-reason').disabled = !helpEvidence.helper || !helpEvidence.recovery || helpExplanation.trim().length < 12 || helpActionBusy;
    helpActions.querySelector('[data-help-action="cut"]').textContent = stage === 'help-read' ? 'Takım arkadaşını şimdi koştur' : stage === 'help-late' ? 'Koşuyu şimdi başlat' : 'Takım arkadaşının koşusunu başlat';
    $('next').hidden = stage !== 'complete'; $('next').disabled = false; $('next').dataset.gaAction = 'finish'; $('next').textContent = 'Görevi tamamla ↗';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    return;
  }
  helpActions.hidden = true;
  if (isMovementLevel()) {
    safetyActions.hidden = true; safetyReasons.hidden = true;
    $('task-title').textContent = 'Hareketle pas hattı aç';
    $('court').setAttribute('aria-label', 'Beşe beş basketbol tahtası. Altı numarayı sürükleyerek boş hatta taşı; sonra açık pas hattını kontrol et.');
    $('court').dataset.gaGoal = 'Bir takım arkadaşını hareket ettirerek güvenli pas hattı aç ve savunmanın kapattığı diğer hattı karşılaştır.';
    const steps = {
      'move-position': ['KONUM ADAYLARINI KARŞILAŞTIR', '6 numara için bir hedef seç', '6 numarayı A veya B konumuna sürükle ya da önce oyuncuya, sonra adaya dokun. Top ile hedef arasındaki çizgiyi savunmacıların erişim halkalarıyla karşılaştır.'],
      'move-receiver': ['İKİ HATTI KARŞILAŞTIR', 'Yeni pas yolunu doğrula', 'İki pas çizgisini savunmacı erişim halkalarıyla karşılaştır; topun güvenle ulaşabileceği oyuncuyu seç.'],
      'move-apply': ['PASI UYGULA', 'Açılan hattı kullan', 'Topu, hareket ederek boş hattı açan 6 numaraya gönder.'],
      'move-running': ['SAHADA UYGULA', 'Pas yola çıktı', 'Topun yeşil hattı izleyişini gör.'],
      'move-reason': ['BAĞIMSIZ · AÇIKLA', 'Hareket neden pası açtı?', 'Oyuncunun yeni konumunu, açık pas çizgisini ve kapalı kalan diğer hattı birlikte kanıtla.'],
      complete: ['TAKTİK TAMAMLANDI', 'Hareket yeni bir pas seçeneği açtı', 'Bu serbest taktik tahtası alıştırmasının doğrulanmış bir MEB eşlemesi yoktur.'],
    }[stage] || ['TAKTİK', 'Tahtadaki hamleyi seç.', ''];
    $('step-tag').textContent = steps[0]; $('instruction-title').textContent = steps[1]; $('instruction').textContent = steps[2];
    $('rule-title').textContent = stage === 'move-position' ? 'Sürükle veya dokun' : 'Çizgi kanıtı';
    $('rule-copy').textContent = stage === 'move-position' ? 'Bir takım arkadaşı hareket edince pas hattı da değişir. İki aday çizgisinin savunmacı erişim halkalarını kesip kesmediğini karşılaştır.' : 'Top ile her hedef arasındaki çizgiyi, savunmacıların erişim halkalarıyla karşılaştır.';
    $('coach-tip').innerHTML = '<span class="tip-kicker">TAKTİK TAHTASI · EK ALIŞTIRMA</span><span>Bu hareket görevi resmi MEB değerlendirmesi değildir; 5’e 5 tahtada güvenli alanı kurup gözlemle.</span>';
    $('ball-label').textContent = stage === 'move-position' ? 'Top 4 numarada · 6’yı taşı' : stage === 'move-receiver' ? 'Pas adaylarını karşılaştır' : stage === 'move-apply' || stage === 'move-running' ? 'Pas yola çıktı' : 'Hareketle hat açıldı';
    const progress = stage === 'move-position' ? 0 : stage === 'move-receiver' ? 1 : stage === 'move-apply' || stage === 'move-running' ? 2 : 3;
    $('progress-label').textContent = `${Math.min(progress, 3)} / 3`; progressFill.style.width = `${Math.min(100, progress / 3 * 100)}%`;
    reasonCheck.hidden = stage !== 'move-reason';
    if (stage === 'move-reason') {
      $('reason-title').textContent = 'Hareket hangi pas seçeneğini açtı?';
      reasonCheck.querySelector('[data-reason="safe"]').textContent = '6 numara boş hatta ilerledi; ona giden çizgi açık, 12 numaraya giden çizgi Rakip 7 tarafından kesiliyor.';
      reasonCheck.querySelector('[data-reason="shortcut"]').textContent = 'Oyuncu hareketinin yönü fark etmez; en yakın arkadaş her zaman açık pas olur.';
    }
    $('next').hidden = !['move-apply', 'complete'].includes(stage);
    $('next').disabled = stage === 'move-running';
    $('next').textContent = stage === 'complete' ? 'Görevi tamamla ↗' : 'Açık pası uygula ↗';
    $('next').dataset.gaAction = stage === 'complete' ? 'finish' : 'apply-plan';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    return;
  }
  if (isOpenSpaceLevel()) {
    const phaseText = stage === 'receiver' ? ['HEDEFSİZ AÇIK PAS', 'Yeni saha düzeninde açık takım arkadaşını kendin bul', 'Top ile alıcı arasındaki çizgiyi her savunmacıyla karşılaştır.']
      : stage === 'space' ? ['BOŞ KANAT', 'Alıcının hareket edeceği boş kanadı seç', 'Savunmacının kapattığı köşeyi değil, serbest kalan alanı kullan.']
        : stage === 'execute' ? ['UYGULA VE GÖZLE', 'Pas ve hareket planını uygula', 'Alıcı boş kanada geçince takım yeni bir seçenek kazanmalı.']
          : stage === 'open-space-reason' ? ['BAĞIMSIZ · GEREKÇE', 'Bu hareket neden alan açtı?', 'Pas çizgisini ve alıcının vardığı boş alanı birlikte düşün.']
          : ['PLAN TAMAMLANDI', 'Yeni dizilimde güvenli pas ve hareket planı kuruldu', 'Bu bağımsız görevde düzeltme yaptıysan temiz bağımsız kredi verilmez.'];
    $('task-title').textContent = 'Yeni saha diyagramında plan kur';
    $('court').setAttribute('aria-label', 'Yeni yerleşimli 5’e 5 basketbol saha diyagramı. Örneksiz olarak açık pas alıcısı ve boş hareket alanı seç.');
    $('court').dataset.gaGoal = 'Görülmemiş savunma yerleşiminde açık pası ve boş kanat hareketini kendin planla ve uygula.';
    $('step-tag').textContent = phaseText[0]; $('instruction-title').textContent = phaseText[1]; $('rule-title').textContent = stage === 'space' ? 'Boş hareket alanı' : 'Çizgi ve savunma'; $('rule-copy').textContent = phaseText[2];
    $('instruction').textContent = stage === 'receiver' ? 'Dört numarada top var. Örneği veya hazır pas çizgisini kullanmadan savunma halkalarını ve eşleşme çizgilerini karşılaştır.' : stage === 'space' ? 'Güvenli alıcıyı seçtin. Şimdi savunmanın ve takım arkadaşlarının kapatmadığı kanadı seç.' : stage === 'open-space-reason' ? 'Pasın kesilmediğini ve alıcının savunmadan uzak alana geçtiğini kanıta dayalı olarak açıkla.' : phaseText[1];
    $('coach-tip').innerHTML = '<span class="tip-kicker">BAĞIMSIZ · ÖRNEK YOK</span><span>Pas hattını top ile hedef arasındaki çizgiden; boş alanı oyuncu ve savunmacı konumlarından kanıtla.</span>';
    $('progress-label').textContent = stage === 'receiver' ? '0 / 2' : stage === 'space' ? '1 / 2' : '2 / 2'; progressFill.style.width = stage === 'receiver' ? '0%' : stage === 'space' ? '50%' : '100%';
    reasonCheck.hidden = stage !== 'open-space-reason';
    if (isOpenSpaceLevel()) {
      $('reason-title').textContent = 'Hangi kanıt planın işe yaradığını gösteriyor?';
      reasonCheck.querySelector('p').textContent = 'Yeni dizilimde gördüğün pas çizgisi ve hareket sonucunu birlikte değerlendir.';
      reasonCheck.querySelector('[data-reason="safe"]').textContent = 'Pas çizgisi savunmacıya değmedi ve alıcı kapatılmamış kanada geçti.';
      reasonCheck.querySelector('[data-reason="shortcut"]').textContent = 'Hedef uzakta göründüğü için pas hattını kontrol etmeye gerek yoktu.';
    }
    $('next').hidden = stage !== 'execute'; $('next').disabled = false; $('next').textContent = 'Sahada uygula ↗'; $('next').dataset.gaAction = 'apply-plan';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    if (stage === 'open-space-reason') $('next').hidden = true;
    if (stage === 'complete') { $('next').hidden = false; $('next').textContent = 'Görevi tamamla ↗'; $('next').dataset.gaAction = 'finish'; }
    return;
  }
  if (isReviewLevel()) {
    safetyActions.hidden = true; safetyReasons.hidden = true;
    const steps = {
      'review-model': ['ÖRNEĞİ İNCELE', 'İki pas önerisini karşılaştır. Örnekteki hatalı çizgi Rakip 3’ün yakınından geçiyor; top orada kesilebilir.', 'Önce planı, sonra çizgiyi gerçekten kesen savunmacıyı bul. Görünen kanıtı kontrol etmeden planı düzeltmiş sayılmazsın.'],
      'review-compare': ['ÖNERİLERİ KARŞILAŞTIR', 'Tahtadaki iki pas önerisinden hangisinin savunmacı tarafından kesilebileceğini seç.', currentPhase === 'independent' ? 'Örnek yok. Her iki hattı savunmacıların konumuyla karşılaştır.' : 'A ve B etiketleri yalnızca karşılaştırmayı kolaylaştırır; hangi çizginin kesildiğini tahtada doğrula.'],
      'review-evidence': ['KANITI GÖSTER', 'Seçtiğin hattın önündeki gerçek savunmacıya dokun.', 'Yanındaki her oyuncu hattı kesmez. Savunmacı top ile hedef arasındaki çizgiye yeterince yakın olmalı.'],
      'review-repair': ['HATALI ADIMI ONAR', 'Hedef olarak, savunmacıların kesemeyeceği yeni bir pas arkadaşını seç.', 'Yeni pas hattını tekrar kontrol et; güvenli görünmesi için çizgi savunmacılara değmemeli.'],
      'review-space': ['HAREKETİ ONAR', 'Pas alıcısı için boş hareket alanını seç.', 'Pas güvenli olsa bile alıcı kapalı alana koşarsa takım alan kazanmaz.'],
      'review-apply': ['ONARIMI TAHTADA DENE', 'Şimdi onardığın pas ve hareket planını uygula; oyuncuların hareketini izle.', 'Önce açık pas, sonra savunmacıdan uzak boş alana hareket.'],
      'review-reason': ['BAĞIMSIZ · AÇIKLA', 'Hatalı önerideki sorun neydi ve onardığın hamle bunu nasıl giderdi?', 'Açıklamanı hem kesilen pas çizgisine hem de seçtiğin açık alana bağla.'],
      complete: ['İNCELEME TAMAMLANDI', 'Hatalı planı kanıtıyla buldun, onarımı kurdun ve uyguladın.', currentPhase === 'independent' && taskAttempts.hadError ? 'Düzeltmen tamamlandı; bu denemede hata olduğu için bağımsız doğruluk kaydı verilmedi.' : 'Bu, aynı tahta üzerinde değişen savunmayla yapılan yakın transferdir; yeni bağlama aktarım kanıtı değildir.'],
    }[stage] || ['TAKTİK İNCELEME', 'Tahtadaki önerileri incele.', ''];
    $('task-title').textContent = 'Taktiği incele ve onar';
    $('court').setAttribute('aria-label', '5’e 5 taktik tahtası. Önerilen pas planını karşılaştır, savunma kanıtını bul ve onarımı uygula.');
    $('court').dataset.gaGoal = 'Önerilen planı değerlendir, engeli göster ve güvenli çözümü tahtada uygula.';
    $('step-tag').textContent = steps[0]; $('instruction-title').textContent = steps[0]; $('instruction').textContent = steps[1]; $('rule-title').textContent = 'Karşılaştır → kanıtla → onar'; $('rule-copy').textContent = steps[2];
    $('coach-tip').innerHTML = currentPhase === 'independent' ? '<span class="tip-kicker">ÖRNEK YOK</span><span>Planı savunma çizgilerine ve açık alana göre kendin denetle.</span>' : '<span class="tip-kicker">TAKTİK İNCELEME</span><span>Hatalı öneriyi bulmak tek başına yetmez: engeli göster, çözümü değiştir ve uygula.</span>';
    $('ball-label').textContent = stage.startsWith('review-') ? 'TAKTİK PLANI İNCELENİYOR' : 'İNCELEME TAMAMLANDI';
    const progress = { 'review-model': 0, 'review-compare': 0, 'review-evidence': 1, 'review-repair': 2, 'review-space': 3, 'review-apply': 4, 'review-reason': 5, complete: 5 }[stage] ?? 0;
    progressLabel.textContent = `${progress} / 5`; progressFill.style.width = `${Math.min(100, progress / 5 * 100)}%`;
    reasonCheck.hidden = stage !== 'review-reason';
    if (stage === 'review-reason') {
      $('reason-title').textContent = 'Onarım neden daha güvenli?';
      reasonCheck.querySelector('[data-reason="safe"]').textContent = 'İlk hattı kesen savunmacıyı belirledim; yeni pas çizgisi açık ve hareket alanı savunmadan uzak.';
      reasonCheck.querySelector('[data-reason="shortcut"]').textContent = 'Yalnızca en yakın oyuncuyu seçtim; pas çizgisini ve hareket alanını incelemedim.';
    }
    $('next').hidden = !['review-model', 'review-apply', 'complete'].includes(stage);
    $('next').textContent = stage === 'review-model' ? 'Karşılaştırmayı kendim yap ↗' : stage === 'review-apply' ? 'Onarımı uygula ↗' : 'Görevi tamamla ↗';
    $('next').dataset.gaAction = stage === 'review-model' ? 'review-begin' : stage === 'review-apply' ? 'apply-plan' : 'finish';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    return;
  }
  if (isSafetyLevel()) {
    reasonCheck.hidden = true;
    safetyActions.hidden = !['safety-model-action', 'safety-response'].includes(stage);
    safetyReasons.hidden = stage !== 'safety-reason';
    $('task-title').textContent = 'Oyundan önce sahayı denetle';
    $('court').setAttribute('aria-label', currentPhase === 'independent' ? 'Yeni saha düzeninde oyun öncesi riskleri ve önlemleri belirle.' : 'Örnekten sonra oyun alanındaki riskleri ve önlemleri belirle.');
    $('court').dataset.gaGoal = 'Oyun başlamadan önce görünen çevre risklerini fark et, önlem al ve nedenini açıkla.';
    $('ball-label').textContent = stage.startsWith('safety-model') ? 'ÖRNEK · OYUN BAŞLAMADI' : 'OYUN BAŞLAMADI · SAHA DENETİMİ';
    const copy = {
      'safety-model': ['ÖRNEĞİ İNCELE', 'Top çantası oyun çizgisinin içinde. Tahtadaki çantaya dokun; önce riskin ne olduğunu düşün.', 'Oyun başlamadan önce yalnızca oyuncu rotasını değil, zemin ve ekipmanı da kontrol et.'],
      'safety-model-action': ['ÖRNEK · ÖNLEMİ SEÇ', 'Çanta oyuncuların takılabileceği oyun alanında. Onu dışarıdaki saklama yerine taşı.', 'Alanı kapatmak çantayı yoldan kaldırmaz; örnekte ekipmanı fiziksel olarak oyun alanından çıkar.'],
      'safety-model-result': ['ÖRNEK · RİSK AZALDI', 'Çanta saklama yerine taşındı. Bu sanal örnek gerçek sahayı denetlemez; şimdi yeni yerleşimdeki riskleri kendin ara.', 'Risk belirleme ve önlem alma burada sanal çevre üzerinde çalışılır.'],
      'safety-inspect': [currentPhase === 'independent' ? 'BAĞIMSIZ · YENİ DÜZEN' : 'SAHAYI İNCELE', currentPhase === 'independent' ? 'Örnek kapalı. Yeni yerleşimde oyun başlamadan önce görünen çevre risklerini bul ve önlemini seç.' : 'Oyun başlamadan önce saha düzenini denetle. Her riskli noktaya dokun; güvenli işareti seçme.', 'Ekipman sınır içinde mi? Islak alan var mı? Önce gördüğün kanıtı belirle.'],
      'safety-response': ['ÖNLEMİ UYGULA', selectedHazardId === 'wet-floor' ? 'Bu ıslak alanı kuruymuş gibi geçme. Oyunu durdur, alanı kapat ve yetişkine haber ver.' : 'Bu ekipman oyun alanının içinde. Onu saklama yerine taşı ki oyuncuların yolu açık kalsın.', 'Yanlış önlem riski ortadan kaldırmayabilir; nesne türüne göre eylem seç.'],
      'safety-reason': ['RİSKİ GEREKÇELENDİR', 'Her işaretli riske hangi önlem uyduğunu açıkla. Yalnızca tamamlanmış tahta görünümü gerekçe sayılmaz.', 'Sanal seçim gerçek zeminin, ekipmanın veya güvenli davranışın kanıtı değildir.'],
      complete: ['SAHA DENETİMİ TAMAM', 'Görünen risklere önlem uyguladın ve gerekçelendirdin. Gerçek oyun alanını yine bir yetişkin denetlemelidir.', 'Bu tahta gerçek güvenli saha kabulü vermez.'],
    }[stage] || ['SAHA DENETİMİ', 'Tahtayı gözlemle.', ''];
    $('step-tag').textContent = copy[0]; $('instruction-title').textContent = copy[0]; $('instruction').textContent = copy[1];
    $('rule-title').textContent = stage.startsWith('safety-model') ? 'Örnek · ekipman riski' : 'Güvenli ortam'; $('rule-copy').textContent = copy[2];
    $('coach-tip').innerHTML = currentPhase === 'independent'
      ? '<span class="tip-kicker">ÖRNEKSİZ YENİ DÜZEN</span><span>Önce görünür tehlikeyi tanı, sonra ona uygun önlemi uygula. Yanlış seçimleri onarmak mümkündür.</span>'
      : '<span class="tip-kicker">ÖRNEK → UYGULAMA</span><span>Top çantası oyun çizgisinin içindeyse takılma riski olabilir. Ekipmanı oyun başlamadan dışarı taşı.</span>';
    $('progress-label').textContent = `${safetyHazards.filter((hazard) => hazard.status !== 'open').length} / 2`;
    progressFill.style.width = `${safetyHazards.filter((hazard) => hazard.status !== 'open').length * 50}%`;
    $('next').hidden = stage !== 'safety-model-result' && stage !== 'complete';
    $('next').textContent = stage === 'safety-model-result' ? 'Kendin denetle ↗' : 'Görevi tamamla ↗';
    $('next').dataset.gaAction = stage === 'safety-model-result' ? 'safety-begin' : 'finish';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    $('example').hidden = true;
    $('court-mode').textContent = currentPhase === 'independent' ? 'YENİ DÜZEN · RİSKLERİ KENDİN BUL' : 'ÖNCE SAHAYI GÜVENLİ HÂLE GETİR';
    $('court-mode').dataset.mode = 'playing';
    $('safe-note').lastElementChild.textContent = 'Sanal denetim gerçek saha kontrolünün yerine geçmez.';
    return;
  }
  if (isShotLevel()) {
    $('task-title').textContent = 'Şut penceresini oku';
    $('court').setAttribute('aria-label', 'Basketbol tahtasında savunmacının kapattığı şut penceresini oku; açık pencereden şut at veya güvenli pası seç.');
    $('court').dataset.gaGoal = 'Savunmacının kapattığı pencereyi gözle; açık şut yolunu ya da güvenli pası seç ve gerekçelendir.';
    const copy = {
      'shot-choice': [currentPhase === 'independent' ? 'BAĞIMSIZ · YENİ CLOSE-OUT' : 'ŞUT PENCERESİ', currentPhase === 'independent' ? 'Savunmacı başka pencereye kapandı. Açık şut yolunu bul veya boş takım arkadaşına pas ver; örnek çizim yok.' : '4 numarada top var. Rakip yakın kapatıyor: açık şut penceresini seç veya savunmacıdan uzak takım arkadaşına pas ver.', 'Yalnızca pencerenin açık görünmesi yetmez: çizgiyi close-out savunmacısıyla karşılaştır. Pas seçeneğinde de pas hattını kontrol et.'],
      'shot-apply': ['KARARI SAHADA UYGULA', shotStrategy === 'shot' ? 'Açık pencereden şut yolunu seçtin. Uygula ve topun pencere üzerinden potaya gidişini izle.' : 'Boş takım arkadaşını seçtin. Uygula ve savunmacı kapatırken pasın nasıl fırsat yarattığını gör.', 'Karar, gördüğün close-out ve açık takım arkadaşına dayanmalı.'],
      reason: ['BAĞIMSIZ · AÇIKLA', 'Seçimin hangi savunma kanıtına dayandı? Yaptığın şut ya da pas yolunu gerekçelendir.', 'Doğru hedef tek başına yetmez; açık pencereyi veya engelsiz pas çizgisini belirt.'],
      complete: ['GÖREV TAMAMLANDI', 'Şut penceresini veya pas seçeneğini savunma dizilimine göre değerlendirdin.', 'Tahta kararı fiziksel şut becerisi ölçümü değildir.'],
    }[stage] || ['ŞUT KARARI', 'Tahtayı oku.', ''];
    $('step-tag').textContent = copy[0]; $('instruction-title').textContent = copy[0]; $('instruction').textContent = copy[1];
    $('rule-title').textContent = stage === 'reason' ? 'Kanıtla açıkla' : 'Close-out’u oku'; $('rule-copy').textContent = copy[2];
    $('coach-tip').innerHTML = currentPhase === 'independent'
      ? '<span class="tip-kicker">YARDIMSIZ DENEME</span><span>Örnek yol gizli. Savunmacıyı ve pas arkadaşını kendin karşılaştır; seçimini sonra açıkla.</span>'
      : '<span class="tip-kicker">CLOSE-OUT’U OKU</span><span>Rakibin konumunu her şut penceresiyle karşılaştır. Baskı varsa güvenli takım arkadaşına giden pas çizgisini de denetle.</span>';
    $('progress-label').textContent = `${stage === 'shot-choice' ? 0 : stage === 'shot-apply' ? 1 : stage === 'reason' ? 2 : 3} / 3`;
    progressFill.style.width = `${stage === 'shot-choice' ? 0 : stage === 'shot-apply' ? 33 : stage === 'reason' ? 66 : 100}%`;
    if (stage === 'reason') {
      reasonCheck.hidden = false; $('reason-title').textContent = 'Bu şut/pas kararı neden uygundu?';
      reasonCheck.querySelector('[data-reason="safe"]').textContent = shotStrategy === 'pass' ? 'Pas çizgisi açık takım arkadaşıma ulaştı; close-out pencereyi kapatıyordu.' : 'Seçtiğim şut penceresi close-out’tan uzaktı; top açık aralıktan potaya gitti.';
      reasonCheck.querySelector('[data-reason="shortcut"]').textContent = 'En yakındaki işarete baktım; savunmacının nerede olduğunu hesaba katmadım.';
    } else reasonCheck.hidden = true;
    $('next').hidden = stage !== 'shot-apply' && stage !== 'complete';
    $('next').textContent = stage === 'complete' ? 'Görevi tamamla ↗' : 'Kararı uygula ↗'; $('next').dataset.gaAction = stage === 'complete' ? 'finish' : 'apply-plan';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    return;
  }
  safetyActions.hidden = true; safetyReasons.hidden = true;
  $('safe-note').lastElementChild.textContent = 'Önce boş alanı gör. Oyuncuların birbirine çarpacağı bir rota seçme.';
  if (isScreenLevel()) {
    reasonCheck.hidden = true;
    $('task-title').textContent = 'Perdeyle pas penceresi aç';
    $('court').setAttribute('aria-label', '5 e 5 basketbol tahtası. Perde noktası seç, kat oyuncusunu boş pencereye götür ve pası uygula.');
    $('court').dataset.gaGoal = 'Perdeyi savunmacının takip çizgisine yerleştir, katı uygula ve açılan pası tamamla.';
    $('ball-label').textContent = stage === 'screen-place' ? '1 · PERDE NOKTASI' : stage === 'running' && screenAnimation === 'delay' ? '1 · SAVUNMACI GECİKİYOR' : stage === 'cut-route' ? '2 · KAT ROTASI' : stage === 'running' && screenAnimation === 'cut' ? '2 · KAT ROTASI UYGULANIYOR' : stage === 'pass' || stage === 'execute' ? '3 · PAS PENCERESİ' : stage === 'running' && screenAnimation === 'pass' ? '3 · PAS UYGULANIYOR' : 'TAKTİK TAMAMLANDI';
    const runningCopy = stage !== 'running' ? null : screenAnimation === 'delay'
      ? ['PERDE SAVUNMAYI GECİKTİRİYOR', 'Savunmacının perde çevresinde yavaşlayışını izle; kat penceresi bu gecikmeyle açılıyor.', 'Perde takip çizgisini kestiği için savunmacı kat oyuncusuna yetişemiyor.']
      : screenAnimation === 'cut'
        ? ['KAT ROTASI UYGULANIYOR', 'Kat oyuncusu perdeye çarpmamak için kavisli yoldan boş pencereye ilerliyor.', 'Kat yolu perde noktasının çevresinden geçiyor.']
        : screenAnimation === 'pass'
          ? ['PAS PENCERESİ UYGULANIYOR', 'Top, perde gecikmesinden sonra boş pencereye çıkan kat oyuncusuna gidiyor.', 'Önce perde ve kat kuruldu; pas bu pencereden sonra geliyor.']
          : null;
    const copy = {
      'screen-place': ['PERDEYİ YERLEŞTİR', 'Savunmacı kat oyuncusunu doğrudan izliyor. Perdeyi iki oyuncu arasındaki takip çizgisine koy; oyuncuların üstüne yerleştirme.', 'Ekrandaki ince çizgi takip yolunu gösterir. Perde çizgiyi kesmeli ama oyuncularla çakışmamalı.'],
      'cut-route': ['KAT ROTASINI UYGULA', 'Perde savunmacıyı geciktirir. Kat oyuncusunu perdenin çevresinden boş pencereye götür.', 'Kat, perde noktasının içinden geçmemeli; boş alana kıvrılarak çıkmalı.'],
      pass: ['AÇILAN PENCEREYİ BUL', 'Kat oyuncusu boş pencereye çıktı. Şimdi ona güvenli pası seç.', 'Perde sonrası savunmacının gecikmesi pas hattını açtı. Tahtadaki kat oyuncusunu hedefle.'],
      execute: ['PASI UYGULA', 'Pas hattı açık. Uygula ve savunmanın gecikmesinden doğan pencereyi gör.', 'Doğru sıra: perde, kat, sonra pas.'],
      reason: ['BAĞIMSIZ · AÇIKLA', 'Yeni savunma düzeninde kurduğun perde-kat-pas sırasının neden pencere açtığını açıkla.', 'Yardım yok: kararını savunmacının takip çizgisi ve yaptığın hamle sırasına bağla.'],
      complete: ['TAKTİK TAMAMLANDI', 'Perde savunmacıyı geciktirdi; kat oyuncusu boş pencereye çıktı ve pası aldı.', 'Önce perde ve katı kurduktan sonra pası uyguladın.'],
    }[stage] || runningCopy || ['TAKTİK', 'Tahtadaki hamleyi seç.', ''];
    $('step-tag').textContent = copy[0]; $('instruction-title').textContent = copy[0]; $('instruction').textContent = copy[1];
    $('rule-title').textContent = stage === 'screen-place' ? 'Takip çizgisini kes' : stage === 'running' ? (screenAnimation === 'delay' ? 'Savunmacının gecikmesini izle' : screenAnimation === 'cut' ? 'Kavisli kat yolunu izle' : 'Pasın pencereye gelişini izle') : stage === 'cut-route' ? 'Çevresinden kat et' : stage === 'pass' ? 'Pencereyi kullan' : 'Sıra önemlidir';
    $('rule-copy').textContent = copy[2]; $('coach-tip').innerHTML = '<span class="tip-kicker">TAKTİK SIRASI</span><span>Perde → kat → pas. Her aşamada savunmacının yeni konumunu yeniden oku.</span>';
    $('safe-note').lastElementChild.textContent = stage === 'screen-place'
      ? 'Perdeyi takip çizgisine yerleştir; oyuncuların üzerine koyma.'
      : stage === 'running' && screenAnimation === 'delay'
        ? 'Savunmacı perde çevresinde gecikiyor; kat penceresini izle.'
        : stage === 'cut-route' || stage === 'running' && screenAnimation === 'cut'
          ? 'Kat oyuncusu perde noktasının içinden değil, çevresinden geçmeli.'
          : stage === 'pass' || stage === 'execute' || stage === 'running' && screenAnimation === 'pass'
            ? 'Pas vermeden önce kat oyuncusuna giden hattın açık olduğunu gör.'
            : 'Önce perdeyi kur, sonra kat yolunu aç ve en son pası uygula.';
    const step = stage === 'screen-place' ? 0 : stage === 'running' ? ({ delay: 1, cut: 2, pass: 3 }[screenAnimation] ?? 0) : stage === 'cut-route' ? 1 : stage === 'pass' || stage === 'execute' ? 2 : 3;
    $('progress-label').textContent = `${step} / 3`;
    progressFill.style.width = `${step * 100 / 3}%`;
    if (stage === 'reason') {
      reasonCheck.hidden = false;
      $('reason-title').textContent = 'Perde taktiği neden bu sırayla çalıştı?';
      reasonCheck.querySelector('[data-reason="safe"]').textContent = 'Perde takipçiyi geciktirdi; kat oyuncusu çevresinden boş pencereye çıktı; pas en son geldi.';
      reasonCheck.querySelector('[data-reason="shortcut"]').textContent = 'Pası önce vermek daha iyiydi; perde ve kat sonradan da yapılabilirdi.';
    } else reasonCheck.hidden = true;
    $('next').hidden = stage !== 'execute' && stage !== 'complete';
    $('next').textContent = stage === 'complete' ? 'Görevi tamamla ↗' : 'Pas hamlesini uygula ↗'; $('next').dataset.gaAction = stage === 'complete' ? 'finish' : 'apply-plan';
    $('reset').hidden = stage === 'complete'; $('reset').dataset.gaAction = 'reset';
    return;
  }
  if (isDribbleLevel()) {
    const routeStepGoal = activeLevelId === TRANSFER_LEVEL_ID ? DRIBBLE_TRANSFER_ROUTE.length - 1 : DRIBBLE_EXAMPLE_ROUTE.length - 1;
    const shownRouteSteps = Math.min(dribbleMoves, routeStepGoal);
    $('task-title').textContent = activeLevelId === TRANSFER_LEVEL_ID ? 'Yeni savunmaya göre yol kur' : 'Baskıyı okuyup topu sür';
    $('court').setAttribute('aria-label', activeLevelId === TRANSFER_LEVEL_ID ? 'Yeni savunma diziliminde top taşıyıcıyı dokunarak komşu boş hücrelerden hedefe götür.' : '5 e 5 basketbol sahası. Top taşıyıcıyı dokunarak baskı halkalarının dışındaki komşu hücrelerden hedefe götür.');
    $('court').dataset.gaGoal = activeLevelId === TRANSFER_LEVEL_ID ? 'Yeni savunma diziliminde komşu boş hücrelerden hedefe ulaş.' : 'Baskı halkalarının dışındaki komşu hücrelerden sağdaki hedefe ulaş.';
    $('ball-label').textContent = `Top sürme hamlesi: ${dribbleMoves}`;
    if (stage === 'dribble') {
      reasonCheck.hidden = true;
      $('step-tag').textContent = activeLevelId === TRANSFER_LEVEL_ID ? 'BAĞIMSIZ · YENİ DİZİLİM' : 'TOP SÜRME';
      $('instruction-title').textContent = activeLevelId === TRANSFER_LEVEL_ID ? 'Savunmayı yeniden oku' : 'Boş komşu hücreye ilerle';
      $('instruction').textContent = activeLevelId === TRANSFER_LEVEL_ID
        ? 'Rakipler önceki dizilimden farklı yerde. Topu halkaların dışındaki komşu boşluklardan hedefe taşı; bu turda örnek rota yok.'
        : 'Top taşıyıcıyı savunmacıların baskı halkalarının dışından, sağdaki hedefe doğru adım adım taşı. Yalnızca yakın boş bir hücre seçebilirsin.';
      $('rule-title').textContent = activeLevelId === TRANSFER_LEVEL_ID ? 'Bağımsız rota' : 'Kontrollü ilerleme';
      $('rule-copy').textContent = activeLevelId === TRANSFER_LEVEL_ID
        ? 'Her dokunuş bir komşu hücreye ilerletir. Baskı halkalarını gözleyip rotanı kendin seç.'
        : 'Her dokunuş top taşıyıcıyı bir komşu boşluğa götürür. Kırmızı baskı halkasının içindeki hücre top kaybı riski taşır.';
      $('coach-tip').innerHTML = activeLevelId === TRANSFER_LEVEL_ID
        ? '<span class="tip-kicker">YARDIMSIZ DENEME</span><span>Rota çizimi gösterilmeyecek. Her hamleden önce topun yeni konumundan savunmacıların baskı alanlarını yeniden oku.</span>'
        : '<span class="tip-kicker">TAHTA İŞARETLERİ</span><span>Yeşil halkalar boş hücre; kırmızı R işareti, yakındaki rakip formayı gösterir. Uygun olmayan hücreye dokunursan nedenini görür ve yeniden seçersin.</span>';
      $('progress-label').textContent = `${shownRouteSteps} / ${routeStepGoal}`; progressFill.style.width = `${Math.min(100, dribbleMoves / routeStepGoal * 100)}%`;
      $('next').hidden = true; $('next').removeAttribute('data-ga-action'); $('reset').hidden = false; $('reset').dataset.gaAction = 'reset';
      return;
    }
    if (stage === 'reason') {
      $('step-tag').textContent = 'BAĞIMSIZ · AÇIKLA';
      $('instruction-title').textContent = 'Kararının nedenini açıkla';
      $('instruction').textContent = 'Yeni savunma diziliminde çizdiğin yolu düşün. Güvenli kalmasını sağlayan kuralı seç.';
      $('rule-title').textContent = 'Gerekçeli karar';
      $('rule-copy').textContent = 'Tahtada doğru hamle kadar, baskıdan ve fazla uzun adımdan neden kaçındığını açıklamak da gerekir.';
      $('coach-tip').innerHTML = '<span class="tip-kicker">ÖRNEK YOK</span><span>Yanıtını kendi kurduğun rotaya ve ekrandaki savunma halkalarına göre ver.</span>';
      $('progress-label').textContent = `${shownRouteSteps} / ${routeStepGoal}`; progressFill.style.width = '100%';
      $('next').hidden = true; $('next').removeAttribute('data-ga-action'); $('reset').hidden = false; $('reset').dataset.gaAction = 'reset';
      reasonCheck.hidden = false;
      return;
    }
    reasonCheck.hidden = true;
    $('step-tag').textContent = 'HEDEFE ULAŞTIN';
    $('instruction-title').textContent = 'Baskıdan uzak koridoru buldun';
    $('instruction').textContent = 'Top taşıyıcı hedef boşluğa ulaştı. Rotanı yeniden kurabilir veya ilk taktiğe dönebilirsin.';
    $('rule-title').textContent = 'Top sende kaldı';
    $('rule-copy').textContent = 'Komşu hücrelerle ilerlediğin ve savunmacıların baskı alanlarından uzak kaldığın için rota açık kaldı.';
    $('coach-tip').innerHTML = '<span class="tip-kicker">SONUCU OKU</span><span>Hareketi tahta üzerinde sen yaptın; sonuç animasyonu gerçek saha becerisini ölçmez.</span>';
    $('progress-label').textContent = `${shownRouteSteps} / ${routeStepGoal}`; progressFill.style.width = '100%';
    $('next').hidden = false; $('next').textContent = 'Görevi tamamla ↗'; $('next').dataset.gaAction = 'finish'; $('reset').hidden = false; $('reset').dataset.gaAction = 'reset';
    return;
  }
  $('task-title').textContent = 'Pas yolunu kur';
  $('court').setAttribute('aria-label', '5 e 5 basketbol sahası. Pas alıcısını, ardından boş hareket alanını seç.');
  $('court').dataset.gaGoal = 'Savunmacıların erişemediği güvenli pası ve boş hareket alanını seç.';
  if (stage === 'receiver') {
    $('step-tag').textContent = 'PAS ALICISI';
    $('instruction-title').textContent = 'Güvenli pası bul';
    $('instruction').textContent = '4 numarada top var. Takım arkadaşlarına giden çizgileri savunmacıların konumuyla karşılaştır; araya girilemeyen güvenli pası bul.';
    $('rule-title').textContent = 'Pas hattı';
    $('rule-copy').textContent = 'Top ile takım arkadaşın arasındaki düz çizgi savunmacıya çarpmamalı.';
    $('coach-tip').innerHTML = '<span class="tip-kicker">İPUCU 1 · GÖZLE</span><span>Kesik çizgiler hangi rakibin kimi savunduğunu gösterir. 4 numaradan bir takım arkadaşına çizgi çek: Rakibe değen pası kesebilir, rakipten uzak kalan pası güvenlidir.</span>';
    $('progress-label').textContent = '0 / 5'; progressFill.style.width = '0%';
    $('next').hidden = true; $('next').removeAttribute('data-ga-action'); $('reset').hidden = true; $('reset').removeAttribute('data-ga-action');
  } else if (stage === 'space') {
    const receiver = layout.players.find((player) => player.id === selected);
    $('step-tag').textContent = 'BOŞ ALAN';
    $('instruction-title').textContent = `${receiver.number} numaraya hareket alanı aç`;
    $('instruction').textContent = `Pas güvenli. Şimdi ${receiver.number} numarayı takım arkadaşlarının ve savunmacının kapatmadığı alana yönlendir.`;
    $('rule-title').textContent = 'Boş alana hareket';
    $('rule-copy').textContent = 'Hareket alanı savunmacıdan uzak ve takım arkadaşlarının yolunu kapatmayan bir yer olmalı.';
    $('coach-tip').innerHTML = '<span class="tip-kicker">İPUCU 2 · KARŞILAŞTIR</span><span>Yeşil alan açık; coral işaretli alanda savunmacı var. Markaj çizgilerinden uzakta kalanı seç.</span>';
    $('progress-label').textContent = '1 / 5'; progressFill.style.width = '20%';
    $('next').hidden = true; $('next').removeAttribute('data-ga-action'); $('reset').hidden = true; $('reset').removeAttribute('data-ga-action');
  } else if (stage === 'execute') {
    $('step-tag').textContent = 'SAHADA UYGULA';
    $('instruction-title').textContent = 'Planın sahada ne yapıyor?';
    const receiver = layout.players.find((player) => player.id === selected);
    $('instruction').textContent = `Güvenli pası ve ${receiver.number} numaranın boş alana hareketini izle. Koşu alanı açılınca takımın yeni bir pas seçeneği kazanır.`;
    $('rule-title').textContent = 'Plan → hareket';
    $('rule-copy').textContent = 'Önce açık pas hattı, ardından boş alana hareket. Planın sonucu sahada görünür.';
    $('coach-tip').innerHTML = '<span class="tip-kicker">SAHA UYGULAMASI</span><span>Oyuncuların formalarını ve pasın kimden kime gittiğini takip et.</span>';
    progressLabel.textContent = '2 / 5'; progressFill.style.width = '40%';
    $('next').hidden = false; $('next').disabled = false; $('next').innerHTML = 'Sahada uygula <span aria-hidden="true">↗</span>';
    $('next').dataset.gaAction = 'apply-plan'; $('reset').hidden = false; $('reset').dataset.gaAction = 'reset';
  } else if (stage === 'plan-reason-pass' || stage === 'plan-reason-space') {
    $('step-tag').textContent = 'KANITLA AÇIKLA';
    const explainSpace = stage === 'plan-reason-space';
    $('instruction-title').textContent = explainSpace ? 'Koşu takıma nasıl yardım etti?' : 'Pas çizgisi neden güvenliydi?';
    $('instruction').textContent = explainSpace ? 'Şimdi koşunun takıma açtığı alanı açıklayan kanıtı seç.' : 'Önce pas hattını incele ve güvenli olduğunu gösteren kanıtı seç.';
    $('rule-title').textContent = 'Çizgi + boş alan';
    $('rule-copy').textContent = 'Güvenli pas çizgisi savunmacıya değmez; koşu da alıcıya savunmadan uzak yeni alan açar.';
    $('coach-tip').innerHTML = '<span class="tip-kicker">SONUCU GEREKÇELENDİR</span><span>En yakındaki oyuncu tek başına yeterli değildir. Pas çizgisini ve koşu alanını birlikte kontrol et.</span>';
    $('progress-label').textContent = explainSpace ? '4 / 5' : '3 / 5'; progressFill.style.width = explainSpace ? '80%' : '60%';
    reasonCheck.hidden = false;
    $('reason-title').textContent = explainSpace ? 'Koşudan hangi sonuç çıktı?' : 'Pas hattında hangi kanıtı gördün?';
    reasonCheck.querySelector('p').textContent = explainSpace
      ? 'Koşu hedefinin savunmacılardan uzak kaldığını ve takıma yeni bir pas seçeneği açtığını açıkla.'
      : 'Top ile seçtiğin alıcı arasındaki pas çizgisinin savunmacılara değip değmediğini açıkla.';
    reasonCheck.querySelector('[data-reason="safe"]').textContent = explainSpace ? 'Alıcı savunmacıdan uzak boş alana koştu; takım yeni pas seçeneği kazandı.' : 'Pas çizgisi savunmacıya değmedi; top alıcıya güvenle ulaşabilirdi.';
    reasonCheck.querySelector('[data-reason="shortcut"]').textContent = explainSpace ? 'Koşu alanı önemli değildi; oyuncu aynı yerde kalsa da takım yeni seçenek kazanırdı.' : 'En yakın takım arkadaşını seçmek yeterliydi; pas çizgisini kontrol etmeye gerek yoktu.';
    $('next').hidden = true; $('next').disabled = false; $('next').removeAttribute('data-ga-action'); $('reset').hidden = false; $('reset').dataset.gaAction = 'reset';
  } else {
    $('step-tag').textContent = 'ROTA KURULDU';
    $('instruction-title').textContent = 'Rota güvenli';
    const receiver = layout.players.find((player) => player.id === selected);
    $('instruction').textContent = `Pas hattı savunmacıya takılmadı. ${receiver.number} numara boş kanada hareket ederek takımına yeni bir seçenek açtı.`;
    $('progress-label').textContent = '5 / 5'; progressFill.style.width = '100%';
    $('next').hidden = false; $('next').disabled = false;
    $('next').dataset.gaAction = 'finish'; $('reset').hidden = false; $('reset').dataset.gaAction = 'reset';
    $('reset').hidden = false;
  }
}

function chooseReviewPlan(choice) {
  if (!isReviewLevel() || stage !== 'review-compare') return;
  if (choice !== 'flawed') {
    emitAttempt('identify-plan', false, 'E_REVIEW_CHOSE_VALID_PLAN', choice);
    announce('Bu önerinin pas çizgisi açık. Diğer planı ve savunmacıların konumunu karşılaştır.', 'error', 'review-plan-valid'); return;
  }
  reviewPlan = choice; stage = 'review-evidence';
  emitAttempt('identify-plan', true, null, choice);
  announce('Bu pas önerisi kesilebilir görünüyor. Şimdi hattı gerçekten kesen rakibi tahtada göster.', 'success', 'review-plan-flawed');
  updateInstruction(); drawBoard(); focusReviewStageControl();
}

function selectReviewBlocker(defenderId) {
  if (!isReviewLevel() || stage !== 'review-evidence') return;
  const holder = layout.players.find((item) => item.id === 'player-1');
  const flawed = layout.players.find((item) => item.id === 'player-3');
  const defender = layout.defenders.find((item) => item.id === defenderId);
  const isBlocker = defender && passBlockers(holder, flawed, [defender]).length > 0;
  if (!isBlocker) {
    emitAttempt('identify-evidence', false, 'E_REVIEW_MISLOCATED_BLOCKER', defenderId);
    announce('Bu rakip yakında olsa da seçilen pas hattına girmiyor. Hedefle top arasındaki çizgiye dokunan savunmacıyı bul.', 'error', `review-defender-${defenderId}`); return;
  }
  reviewBlocker = defenderId; stage = 'review-repair';
  emitAttempt('identify-evidence', true, null, defenderId);
  announce(`Doğru kanıt: Rakip ${defender.number} pas çizgisinin üzerinde. Şimdi güvenli alıcı seçerek planı onar.`, 'success', `review-defender-${defenderId}`);
  updateInstruction(); drawBoard(); focusReviewStageControl();
}

function focusReviewStageControl() {
  if (!isReviewLevel()) return;
  const selector = {
    'review-compare': '[data-ga-action^="review-plan-"]',
    'review-evidence': '[data-ga-action^="review-defender-"]',
    'review-repair': '[data-player^="player-"]:not([data-player="player-1"])',
    'review-space': '[data-zone]',
    'review-apply': '#next',
    'review-reason': '[data-reason="safe"]',
  }[stage];
  if (selector) document.querySelector(selector)?.focus({ preventScroll: true });
}

function focusOpenSpaceStageControl() {
  if (!isOpenSpaceLevel() && activeLevelId !== LEVEL_ID) return;
  const selector = {
    space: '[data-zone]',
    execute: '#next',
    'open-space-reason': '[data-reason="safe"]',
    complete: '#next',
  }[stage];
  if (selector) document.querySelector(selector)?.focus({ preventScroll: true });
}

function answerReviewReason(choice) {
  if (!isReviewLevel() || stage !== 'review-reason' || done) return;
  const correct = choice === 'safe';
  emitAttempt('explain-repair', correct, correct ? null : 'E_REVIEW_REASON', choice);
  if (!correct) {
    announce('Yalnızca yakın oyuncu seçmek gerekçe değil. İlk çizgiyi kesen rakibi ve yeni açık hareket alanını birlikte açıkla.', 'error', 'reason-shortcut'); return;
  }
  done = true; stage = 'complete'; completedLevelIds.add(REVIEW_LEVEL_ID);
  announce('Doğru: önce kesilebilen hattı ve savunmacıyı buldun, sonra açık pası ve hareket alanını kurup uyguladın.', 'success', 'reason-safe');
  updateInstruction(); drawBoard();
  emit('level_completed', { levelId: REVIEW_LEVEL_ID, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: currentPhase === 'independent' && !taskAttempts.hadError && hintLevel === 0 ? 1 : 0 });
  if (currentPhase === PHASE) emit('tutorial_completed', { levelId: REVIEW_LEVEL_ID });
  emitSave();
}

function startReviewLevel(options = {}) {
  activeLevelId = REVIEW_LEVEL_ID; currentPhase = options.phase === 'independent' ? 'independent' : PHASE;
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = currentPhase === 'independent' ? 'review-compare' : 'review-model';
  selected = null; selectedZone = null; done = false; routeReady = false; reviewPlan = null; reviewBlocker = null;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  layout.players = initialPlayers.map((player) => ({ ...player }));
  layout.defenders = (currentPhase === 'independent' ? REVIEW_TRANSFER_DEFENDERS : initialDefenders).map((defender) => ({ ...defender }));
  hintLevel = currentPhase === 'independent' ? 0 : 1; levelStarted = true; playToken++;
  zonesLayer.classList.remove('zones-hidden'); $('example').hidden = true; $('next').hidden = false; $('reset').hidden = false;
  $('court-mode').textContent = currentPhase === 'independent' ? 'YENİ SAVUNMA · KENDİN İNCELE' : 'ÖRNEK → KARŞILAŞTIR → ONAR'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce(currentPhase === 'independent' ? 'Savunma düzeni değişti ve örnek kapalı. Hatalı öneriyi bul, engeli göster ve çözümü onar.' : 'Önce örneği incele: kesilebilen pas hattını ve hattı kapatan savunmacıyı bul.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: REVIEW_LEVEL_ID, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function startOpenSpaceLevel(options = {}) {
  activeLevelId = OPEN_SPACE_LEVEL_ID; currentPhase = 'independent';
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = 'receiver'; selected = null; selectedZone = null; done = false; routeReady = false;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  hintLevel = 0; levelStarted = true; playToken++;
  layout.players = OPEN_SPACE_PLAYERS.map((player) => ({ ...player, ...(player.id === 'player-1' && learnerFirstName ? { name: learnerFirstName } : {}) }));
  layout.defenders = OPEN_SPACE_DEFENDERS.map((defender) => ({ ...defender }));
  layout.zones = OPEN_SPACE_ZONES.map((zone) => ({ ...zone }));
  zonesLayer.classList.remove('zones-hidden'); $('example').hidden = true;
  $('next').hidden = true; $('next').removeAttribute('data-ga-action'); $('reset').hidden = true;
  $('court-mode').textContent = 'YENİ SAHA · BAĞIMSIZ PLAN'; $('court-mode').dataset.mode = 'playing';
  $('ball-label').textContent = 'Top 4 numarada';
  updateInstruction(); drawBoard();
  announce('Yeni savunma dizilimi, örnek kapalı. Güvenli pas alıcısını ve boş kanat hareketini kendin planla.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: OPEN_SPACE_LEVEL_ID, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function startMovementLevel(options = {}) {
  activeLevelId = MOVEMENT_LEVEL_ID; currentPhase = PHASE;
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = 'move-position'; selected = null; selectedZone = null; done = false; routeReady = false; movementTargetId = null; movementDrag = null; movementSuppressClick = false;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  hintLevel = 0; levelStarted = true; playToken++;
  layout.players = MOVEMENT_PLAYERS.map((player) => ({ ...player }));
  layout.defenders = MOVEMENT_DEFENDERS.map((defender) => ({ ...defender }));
  layout.zones = [];
  zonesLayer.classList.add('zones-hidden'); $('example').hidden = true;
  $('next').hidden = true; $('reset').hidden = false;
  $('court-mode').textContent = 'EK TAKTİK · HAREKETLE HAT AÇ'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce('Rakip 7, 4 numaradan 12 numaraya giden pas yolunu kesiyor. 6 numarayı boş hatta taşı, yeni çizgiyi kontrol et ve güvenli pası uygula.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: MOVEMENT_LEVEL_ID, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function applyHelpMoment(moment) {
  const templates = isHelpTransfer() ? HELP_TRANSFER_STATES : HELP_GUIDED_STATES;
  const source = ['cut', 'pass'].includes(moment) ? templates.window : templates[moment];
  if (!source) return false;
  helpMoment = moment;
  layout.players = source.players.map((player) => ({ ...player }));
  layout.defenders = source.defenders.map((defender) => ({ ...defender }));
  layout.zones = [];
  if (['cut', 'pass'].includes(moment)) {
    const receiver = layout.players.find((player) => player.id === (isHelpTransfer() ? 'player-2' : 'player-4'));
    const target = isHelpTransfer() ? HELP_TRANSFER_TARGET : HELP_TARGET;
    receiver.x = target.x; receiver.y = target.y;
  }
  if (moment === 'pass') {
    const holder = layout.players.find((player) => player.role === 'holder');
    const receiver = layout.players.find((player) => player.id === (isHelpTransfer() ? 'player-2' : 'player-4'));
    holder.role = undefined; receiver.role = 'holder';
  }
  return true;
}

function startHelpLevel(options = {}) {
  activeLevelId = HELP_LEVEL_ID;
  currentPhase = options.phase === 'independent' ? 'independent' : PHASE;
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = 'help-read'; selected = null; selectedZone = null; done = false; routeReady = false;
  helpEvidence = { helper: null, recovery: null }; helpExplanation = ''; helpActionBusy = false;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  hintLevel = 0; levelStarted = true; playToken++;
  applyHelpMoment('before');
  zonesLayer.classList.add('zones-hidden'); $('example').hidden = currentPhase === 'independent';
  $('next').hidden = true; $('reset').hidden = false;
  $('court-mode').textContent = isHelpTransfer() ? 'HENTBOL DİYAGRAMI · BAĞIMSIZ AKTARIM' : 'BEŞE BEŞ · YARDIM SAVUNMASI'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce(isHelpTransfer() ? 'Yeni hentbol diyagramı: yardım savunmasının ve geri dönen savunmacının konumlarını karşılaştır; zamanlamayı kendin üret.' : 'Basketbol sahasında yardım savunmasının konumunu incele. Erken koşuyu deneyebilir ya da topu bir adım ilerletip savunmanın tepkisini görebilirsin.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: HELP_LEVEL_ID, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function advanceHelpDefense() {
  if (!isHelpLevel() || stage !== 'help-read' || helpActionBusy) return;
  applyHelpMoment('window'); stage = 'help-window';
  emitAttempt('advance-to-read-help', true, null, 'defender-shift');
  announce(isHelpTransfer() ? 'Savunmacı 2 topa yöneldi. Şimdi koşu yolunu ve gerideki savunmacının yerini karşılaştır.' : 'Rakip 10 topa yardım için yöneldi. Şimdi takım arkadaşının koşu yolu ile gerideki savunmacının yerini karşılaştır.', 'info', 'help-advance');
  updateInstruction(); drawBoard();
}

async function startHelpCut() {
  if (!isHelpLevel() || !['help-read', 'help-window', 'help-late'].includes(stage) || helpActionBusy) return;
  if (helpMoment === 'before') {
    emitAttempt('start-off-ball-run', false, 'E_HELP_CUT_EARLY', 'before-help');
    announce('Koşu çizgisi hâlâ savunmacının yakınından geçiyor. Önce topa gelen yardım savunmasını gözle.', 'error', 'help-cut');
    return;
  }
  if (helpMoment === 'late') {
    emitAttempt('start-off-ball-run', false, 'E_HELP_CUT_LATE', 'after-recovery');
    announce('Geri dönen savunmacı koşu alanını kapattı. Savunma tepkisini yeni denemede bir an önce oku.', 'error', 'help-cut');
    return;
  }
  const receiverId = isHelpTransfer() ? 'player-2' : 'player-4';
  const receiver = layout.players.find((player) => player.id === receiverId);
  const target = isHelpTransfer() ? HELP_TRANSFER_TARGET : HELP_TARGET;
  const blocker = helpMovementBlocker(receiver, target, layout.defenders);
  if (blocker) {
    emitAttempt('start-off-ball-run', false, 'E_HELP_CUT_EARLY', blocker.number);
    announce(`Koşu yolu Rakip ${blocker.number} yakınından geçiyor. Yardım savunmacısının hareketini yeniden karşılaştır.`, 'error', 'help-cut'); return;
  }
  helpActionBusy = true; stage = 'help-cut';
  emitAttempt('start-off-ball-run', true, null, 'after-help-before-recovery');
  const from = { x: receiver.x, y: receiver.y };
  const group = playerGroups.get(receiver.id);
  group?.classList.add('running');
  drawRoute(from, target, 'route-move');
  updateInstruction();
  await animateStage(520, (t, raw) => {
    const point = interpolate(from, target, t);
    receiver.x = point.x; receiver.y = point.y; setPlayerPosition(receiver);
    if (group) group.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${Math.sin(raw * Math.PI * 6) * 3})`);
  });
  group?.classList.remove('running');
  if (group) group.setAttribute('transform', `translate(${target.x} ${target.y})`);
  receiver.x = target.x; receiver.y = target.y;
  helpMoment = 'cut'; stage = 'help-pass'; helpActionBusy = false;
  $('next-level').hidden = true;
  emitSave(); updateInstruction(); drawBoard();
  announce('Takım arkadaşın savunma yardımından sonra açık koridora koştu. Şimdi pasın bu koridora ulaşıp ulaşmadığını doğrula.', 'success', 'help-cut');
}

async function applyHelpPass() {
  if (!isHelpLevel() || stage !== 'help-pass' || helpActionBusy) return;
  const holder = layout.players.find((player) => player.role === 'holder');
  const receiver = layout.players.find((player) => player.id === (isHelpTransfer() ? 'player-2' : 'player-4'));
  const blockers = helpPassBlockers(holder, receiver, layout.defenders);
  if (blockers.length) {
    emitAttempt('apply-help-pass', false, 'E_HELP_PASS_BLOCKED', blockers[0].number);
    announce(`Bu pas çizgisi Rakip ${blockers[0].number} tarafından kapatılıyor. Koşu anını ve iki savunmacının konumunu tekrar incele.`, 'error', 'help-apply-pass'); return;
  }
  helpActionBusy = true; $('help-submit-reason').disabled = true;
  const ball = ballLayer.querySelector('.ball-dot');
  const start = { x: holder.x + 21, y: holder.y - 26 };
  const end = { x: receiver.x + 21, y: receiver.y - 26 };
  routeLayer.replaceChildren(); addRoute(holder, receiver, 'route-pass');
  announce('Pas, savunma yardımının bıraktığı koridora gidiyor.', 'info', 'help-apply-pass');
  await animateStage(580, (t) => { const point = interpolate(start, end, t); ball.setAttribute('cx', String(point.x)); ball.setAttribute('cy', String(point.y)); });
  holder.role = undefined; receiver.role = 'holder'; receiverGroupsUpdate(holder, receiver);
  helpMoment = 'pass'; stage = 'help-reason'; helpActionBusy = false; helpEvidence = { helper: null, recovery: null }; helpExplanation = '';
  emitAttempt('apply-help-pass', true, null, receiver.number);
  announce('Pas alıcıya ulaştı. Şimdi yardım savunmasını ve geri dönen savunmacıyı kanıt olarak seç.', 'success', 'help-apply-pass');
  updateInstruction(); drawBoard(); emitSave();
}

function chooseHelpEvidence(defenderId) {
  if (!isHelpLevel() || stage !== 'help-reason') return;
  const helperId = isHelpTransfer() ? 'opponent-2' : 'opponent-4';
  const recoveryId = isHelpTransfer() ? 'opponent-1' : 'opponent-5';
  const defender = layout.defenders.find((candidate) => candidate.id === defenderId);
  if (!defender) return;
  if (!helpEvidence.helper) {
    if (defenderId !== helperId) {
      emitAttempt('mark-help-defender', false, 'E_HELP_CUE_MISREAD', defender.number);
      announce('Bu savunmacı topa yardım için yer değiştirmedi. Markaj çizgisi ve önceki konumuyla karşılaştır.', 'error', `help-evidence-${defenderId}`); return;
    }
    helpEvidence.helper = defenderId;
    emitAttempt('mark-help-defender', true, null, defender.number);
    announce('Yardım için topa yönelen savunmacıyı buldun. Şimdi geri dönüş anındaki diğer savunmacıyı seç.', 'success', `help-evidence-${defenderId}`);
  } else if (!helpEvidence.recovery) {
    if (defenderId !== recoveryId) {
      emitAttempt('mark-recovery-defender', false, 'E_HELP_EVIDENCE_MISREAD', defender.number);
      announce('Bu, geri dönerek koşu alanını kapatan savunmacı değil. Son savunma anındaki çizgileri karşılaştır.', 'error', `help-evidence-${defenderId}`); return;
    }
    helpEvidence.recovery = defenderId;
    emitAttempt('mark-recovery-defender', true, null, defender.number);
    announce('İki savunma hareketini de işaretledin. Kendi kısa gerekçeni yaz; metin kaydedilmez veya gönderilmez.', 'success', `help-evidence-${defenderId}`);
  }
  updateInstruction(); drawBoard();
}

function submitHelpReason() {
  if (!isHelpLevel() || stage !== 'help-reason' || helpActionBusy || !helpEvidence.helper || !helpEvidence.recovery) return;
  helpExplanation = $('help-reason-text').value.trim();
  if (helpExplanation.length < 12) {
    emitAttempt('explain-help-timing', false, 'E_HELP_REASON_REVIEW', 'too-short');
    announce('Kısaca iki kanıtı bağla: yardım savunmasının yer değiştirmesi ve geri savunmanın yetişme anı.', 'error', 'help-submit-reason');
    updateInstruction(); return;
  }
  // Raw learner text never leaves the active DOM and is never included in a save/event.
  done = true; stage = 'complete'; completedLevelIds.add(HELP_LEVEL_ID);
  announce('Gerekçen tarayıcı oturumunda alındı. Bu gözden geçirme bekleyen görevde bağımsız doğruluk kredisi verilmez.', 'success', 'help-submit-reason');
  updateInstruction(); drawBoard();
  emit('level_completed', { levelId: HELP_LEVEL_ID, phase: currentPhase, tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0 });
  emitSave();
}

function retryHelpScenario() {
  if (!isHelpLevel() || !taskAttempts.hadError || !['help-read', 'help-late'].includes(stage)) return;
  applyHelpMoment('before'); stage = 'help-read'; helpEvidence = { helper: null, recovery: null }; helpExplanation = ''; done = false;
  emit('hint_used', { levelId: HELP_LEVEL_ID, taskId: HELP_TASK_ID, hintLevel: 1 });
  announce('Savunma anları başa alındı. Önce yardım savunmasının topa doğru hareketini gözle; düzeltilen deneme temiz kredi sayılmaz.', 'info', 'help-retry');
  updateInstruction(); drawBoard(); emitSave();
}

async function runReviewAction() {
  if (!isReviewLevel() || stage !== 'review-apply' || !selected || !selectedZone) return;
  const holder = layout.players.find((item) => item.role === 'holder');
  const receiver = layout.players.find((item) => item.id === selected);
  const from = { x: holder.x, y: holder.y }, target = { x: receiver.x, y: receiver.y };
  const ball = ballLayer.querySelector('.ball-dot'); stage = 'running'; $('next').disabled = true; updateInstruction();
  drawRoute(holder, receiver, 'route-pass');
  await animateStage(520, (t) => { const point = interpolate({ x: holder.x + 21, y: holder.y - 26 }, { x: receiver.x + 21, y: receiver.y - 26 }, t); ball.setAttribute('cx', point.x); ball.setAttribute('cy', point.y); });
  holder.role = undefined; receiver.role = 'holder'; receiverGroupsUpdate(holder, receiver);
  const destination = { x: selectedZone.x, y: selectedZone.y };
  drawRoute(target, destination, 'route-move');
  await animateStage(650, (t) => { const point = interpolate(target, destination, t); receiver.x = point.x; receiver.y = point.y; setPlayerPosition(receiver); ball.setAttribute('cx', point.x + 21); ball.setAttribute('cy', point.y - 26); });
  stage = 'review-reason'; $('next').disabled = false; drawRoute(from, target, 'route-pass'); addRoute(target, destination, 'route-move');
  announce('Onarılan pas ve koşu tahtada uygulandı. Şimdi gerekçeni, ilk engel ve yeni açık alanla eşleştir.', 'success');
  updateInstruction(); drawBoard(); focusReviewStageControl(); emitSave();
}

function movementPointerPosition(event) {
  const point = $('court').createSVGPoint();
  point.x = event.clientX; point.y = event.clientY;
  const matrix = $('court').getScreenCTM();
  return matrix ? point.matrixTransform(matrix.inverse()) : null;
}

function beginMovementDrag(event, player) {
  if (!isMovementLevel() || stage !== 'move-position' || player.id !== 'player-4' || event.button > 0) return;
  event.preventDefault();
  selected = player.id;
  movementDrag = { pointerId: event.pointerId, playerId: player.id, start: { x: player.x, y: player.y }, pointerStart: { x: event.clientX, y: event.clientY } };
  try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Synthetic pointer tests may not support capture. */ }
  event.currentTarget.classList.add('dragging');
  announce('6 numarayı tutup yeşil BOŞ HAT alanına sürükle. Boş hatta dokunarak da taşıyabilirsin.', 'info', 'move-player-4');
}

function updateMovementDrag(event) {
  if (!movementDrag || event.pointerId !== movementDrag.pointerId) return;
  const point = movementPointerPosition(event);
  if (!point) return;
  const player = layout.players.find((candidate) => candidate.id === movementDrag.playerId);
  const holder = layout.players.find((candidate) => candidate.role === 'holder');
  const group = playerGroups.get(movementDrag.playerId);
  if (!player || !holder || !group) return;
  group.setAttribute('transform', `translate(${point.x} ${point.y})`);
  movementLayer.querySelector('.movement-preview')?.remove();
  const blocked = passBlockers(holder, point, layout.defenders).length > 0;
  const preview = svgNode('path', { class: `movement-preview ${blocked ? 'blocked' : 'open'}`, d: `M ${holder.x} ${holder.y} L ${point.x} ${point.y}` });
  movementLayer.prepend(preview);
}

function finishMovementDrag(event) {
  if (!movementDrag || event.pointerId !== movementDrag.pointerId) return;
  const point = movementPointerPosition(event);
  const player = layout.players.find((candidate) => candidate.id === movementDrag.playerId);
  const group = playerGroups.get(movementDrag.playerId);
  const travel = Math.hypot(event.clientX - movementDrag.pointerStart.x, event.clientY - movementDrag.pointerStart.y);
  movementDrag = null;
  group?.classList.remove('dragging');
  if (travel > 10) {
    movementSuppressClick = true;
    const target = point && MOVEMENT_TARGETS.reduce((closest, candidate) => Math.hypot(candidate.x - point.x, candidate.y - point.y) < Math.hypot(closest.x - point.x, closest.y - point.y) ? candidate : closest, MOVEMENT_TARGETS[0]);
    if (point && target && Math.hypot(target.x - point.x, target.y - point.y) <= 64) placeMovementTarget(target);
    else {
      if (player) group?.setAttribute('transform', `translate(${player.x} ${player.y})`);
      announce('6 numarayı BOŞ HAT işaretinin içine bırak. Başlangıç yerine döndü; yeniden dene.', 'error', 'move-player-4');
    }
    setTimeout(() => { movementSuppressClick = false; }, 0);
  } else if (player) group?.setAttribute('transform', `translate(${player.x} ${player.y})`);
  movementLayer.querySelector('.movement-preview')?.remove();
  if (group && !movementDrag) { try { if (group.hasPointerCapture(event.pointerId)) group.releasePointerCapture(event.pointerId); } catch { /* Pointer may already be released. */ } }
}

function cancelMovementDrag(event) {
  if (!movementDrag || (event.pointerId != null && event.pointerId !== movementDrag.pointerId)) return;
  const group = playerGroups.get(movementDrag.playerId);
  const player = layout.players.find((candidate) => candidate.id === movementDrag.playerId);
  if (player) group?.setAttribute('transform', `translate(${player.x} ${player.y})`);
  group?.classList.remove('dragging');
  movementDrag = null;
  movementLayer.querySelector('.movement-preview')?.remove();
}

function chooseMovementPlayer(player) {
  if (!isMovementLevel() || stage !== 'move-position' || player.id !== 'player-4') return;
  selected = player.id;
  announce('6 numara seçildi. A ve B konum adaylarına giden pas çizgilerini savunmacı halkalarıyla karşılaştır.', 'info', 'move-player-4');
  updateInstruction(); drawBoard();
  $('court').querySelector('[data-move-target]')?.focus({ preventScroll: true });
}

function placeMovementTarget(target) {
  if (!isMovementLevel() || stage !== 'move-position') return;
  const mover = layout.players.find((player) => player.id === 'player-4');
  const holder = layout.players.find((player) => player.role === 'holder');
  if (selected !== mover?.id) {
    announce('Önce 6 numarayı seç, sonra takım arkadaşını boş hatta taşı.', 'info', 'move-player-4'); return;
  }
  const blockers = passBlockers(holder, target, layout.defenders);
  if (blockers.length) {
    const blocker = blockers[0] ?? layout.defenders.find((defender) => defender.number === '10');
    emitAttempt('reposition-teammate', false, 'E_MOVE_LANE_BLOCKED', target.id);
    announce(`Bu adayın pas çizgisi Rakip ${blocker.number} erişim alanına giriyor. Diğer adayı ve çizgisini karşılaştır.`, 'error', `move-slot-${target.id}`); return;
  }
  const collision = layout.players.find((player) => player.id !== mover.id && Math.hypot(player.x - target.x, player.y - target.y) < 68);
  if (collision) {
    emitAttempt('reposition-teammate', false, 'E_MOVE_LANE_BLOCKED', 'teammate-space');
    announce(`Bu yer ${collision.number} numaranın alanına çok yakın. A ve B adaylarını, takım arkadaşlarının hareket alanını kapatmayacak biçimde karşılaştır.`, 'error', 'move-slot-open-lane'); return;
  }
  movementTargetId = target.id; mover.x = target.x; mover.y = target.y;
  stage = 'move-receiver'; selected = null;
  emitAttempt('reposition-teammate', true, null, target.id);
  announce('6 numara konum adayına yerleşti. Şimdi iki pas çizgisini savunmacı halkalarıyla karşılaştırıp alıcıyı seç.', 'success', `move-slot-${target.id}`);
  updateInstruction(); drawBoard();
  playerGroups.get(layout.players.find((candidate) => candidate.id !== holder.id)?.id)?.focus({ preventScroll: true });
}

function chooseMovementReceiver(player) {
  if (!isMovementLevel() || stage !== 'move-receiver') return;
  const holder = layout.players.find((candidate) => candidate.role === 'holder');
  const blockers = passBlockers(holder, player, layout.defenders);
  if (player.id !== 'player-4' || blockers.length) {
    const blocker = blockers[0];
    emitAttempt('confirm-open-lane', false, 'E_MOVE_PASS_STILL_BLOCKED', player.number);
    announce(blocker ? `Bu hat kapalı; Rakip ${blocker.number} araya giriyor. Yeşil açık çizgideki 6 numarayı seç.` : 'Bu oyuncu yeni hatta taşınmadı. Yeşil çizgideki 6 numarayı seç.', 'error', `receiver-${player.number}`); return;
  }
  selected = player.id; stage = 'move-apply';
  emitAttempt('confirm-open-lane', true, null, player.number);
  announce('Doğru: 6 numaraya giden pas hattı savunmacıya değmiyor; 12 numaraya giden diğer hat kapalı.', 'success', `receiver-${player.number}`);
  updateInstruction(); drawBoard();
  $('next').focus({ preventScroll: true });
}

async function runMovementPass() {
  if (!isMovementLevel() || stage !== 'move-apply' || selected !== 'player-4') return;
  stage = 'move-running'; $('next').disabled = true; updateInstruction(); drawBoard();
  const holder = layout.players.find((player) => player.role === 'holder');
  const receiver = layout.players.find((player) => player.id === selected);
  const ball = ballLayer.querySelector('.ball-dot');
  announce('4 numara topu şimdi yeşil, açık pas hattından 6 numaraya gönderiyor.', 'info');
  await animateStage(700, (t) => {
    const point = interpolate({ x: holder.x + 21, y: holder.y - 26 }, { x: receiver.x + 21, y: receiver.y - 26 }, t);
    ball.setAttribute('cx', point.x); ball.setAttribute('cy', point.y);
  });
  holder.role = undefined; receiver.role = 'holder'; receiverGroupsUpdate(holder, receiver);
  stage = 'move-reason'; $('next').disabled = false;
  announce('6 numara pası aldı. Şimdi iki çizgiyi karşılaştırıp neden bu hareketin işe yaradığını açıkla.', 'success');
  updateInstruction(); drawBoard(); reasonCheck.querySelector('[data-reason="safe"]')?.focus({ preventScroll: true }); emitSave();
}

function answerMovementReason(choice) {
  if (!isMovementLevel() || stage !== 'move-reason' || done) return;
  const correct = choice === 'safe';
  emitAttempt('explain-movement-lane', correct, correct ? null : 'E_MOVE_REASON', choice);
  if (!correct) {
    announce('En yakın oyuncuyu seçmek yeterli değil. Pas çizgisinin 6 numaraya kadar açık kaldığını ve Rakip 7’nin diğer hattı kapattığını kanıtla.', 'error', 'reason-shortcut'); return;
  }
  done = true; stage = 'complete'; completedLevelIds.add(MOVEMENT_LEVEL_ID);
  announce('Doğru: 6 numara boş hatta hareket ederek güvenli pas seçeneği açtı; Rakip 7 diğer pas hattını kapalı tutuyor.', 'success', 'reason-safe');
  updateInstruction(); drawBoard();
  $('next').focus({ preventScroll: true });
  emit('level_completed', { levelId: MOVEMENT_LEVEL_ID, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: 0 });
  emit('tutorial_completed', { levelId: MOVEMENT_LEVEL_ID }); emitSave();
}

function chooseReceiver(player) {
  if (isMovementLevel()) return chooseMovementReceiver(player);
  if (isReviewLevel() && stage === 'review-repair') {
    const holder = layout.players.find((item) => item.role === 'holder');
    const blocked = isReviewPassBlocked(holder, player, layout.defenders);
    if (player.id === 'player-1' || blocked) {
      emitAttempt('repair-pass', false, 'E_REVIEW_REPAIR_INTERCEPT', player.number);
      announce('Bu yeni pas çizgisi savunmacıya yaklaşıyor. Top ile alıcı arasındaki hattı yeniden karşılaştır; açık takım arkadaşını seç.', 'error', `receiver-${player.number}`); return;
    }
    selected = player.id; stage = 'review-space';
    emitAttempt('repair-pass', true, null, player.number);
    announce('Yeni pas hattı açık görünüyor. Şimdi alıcının hareket edeceği boş alanı seç.', 'success', `receiver-${player.number}`);
    updateInstruction(); drawBoard(); focusReviewStageControl(); return;
  }
  if (isShotLevel() && stage === 'shot-choice') {
    if (player.id !== 'player-5') {
      emitAttempt('shot-pass-choice', false, 'E_SHOT_PASS_BLOCKED', player.number);
      announce('Bu arkadaşın pas çizgisi güvenli değil veya boş pencerenin dışında. Savunmacıdan uzak 15 numarayı kontrol et.', 'error', `receiver-${player.number}`); return;
    }
    const holder = layout.players.find((p) => p.role === 'holder');
    const blockers = passBlockers(holder, player, layout.defenders);
    if (blockers.length) {
      emitAttempt('shot-pass-choice', false, 'E_SHOT_PASS_BLOCKED', player.number);
      announce(`Pas çizgisi forma ${blockers[0].number} savunmacısına yaklaşıyor. Açık şut penceresini veya güvenli pas arkadaşını seç.`, 'error', `receiver-${player.number}`); return;
    }
    emitAttempt('shot-pass-choice', true, null, player.number);
    selected = player.id; shotStrategy = 'pass'; stage = 'shot-apply';
    announce('Pas hattı açık; 15 numara boş takım arkadaşı. Şimdi pas kararını uygula.', 'success', `receiver-${player.number}`);
    updateInstruction(); drawBoard(); drawRoute(holder, player, 'route-pass'); return;
  }
  if (isScreenLevel() && stage === 'pass' && player.id !== 'player-3') {
    emitAttempt('screen-pass', false, 'E_PASS_COVERED', player.number);
    announce('Bu pas hedefi kat oyuncusu değil; perdeyle açılan pencereyi kullanan 12 numarayı seç.', 'error', `receiver-${player.number}`); return;
  }
  if (isScreenLevel() && stage === 'pass' && player.id === 'player-3') {
    const holder = layout.players.find((p) => p.id === 'player-1');
    const blockers = passBlockers(holder, player, layout.defenders.filter((d) => d.id !== 'opponent-3'));
    if (blockers.length) {
      emitAttempt('screen-pass', false, 'E_PASS_COVERED', player.number);
      announce('Savunmacı hâlâ pas hattında. Perde ve kat hamlesini yeniden kurup açık pencereyi oluştur.', 'error', `receiver-${player.number}`); return;
    }
    emitAttempt('screen-pass', true, null, player.number); selected = player.id; stage = 'execute'; routeReady = true;
    drawRoute(holder, player, 'route-pass'); announce('Kat oyuncusu boş pencereye çıktı; pas hattı açık. Uygula ve sırayı sahada tamamla.', 'success', `receiver-${player.number}`); updateInstruction(); drawBoard(); return;
  }
  if (stage !== 'receiver' || done || player.role === 'holder') return;
  const holder = layout.players.find((p) => p.role === 'holder');
  const blockers = passBlockers(holder, player, layout.defenders);
  const safe = blockers.length === 0;
  drawRoute(holder, player, safe ? 'route-pass' : 'route-blocked');
  if (!safe) {
    const errorCode = isOpenSpaceLevel() ? 'E_OPEN_SPACE_PASS_BLOCKED' : 'E_PASS_INTERCEPT';
    emitAttempt('receiver', false, errorCode, player.number);
    const named = blockers.map((defender) => `forma ${defender.number} (${defender.name}, ${layout.players.find((candidate) => candidate.id === defender.marks)?.number ?? '—'} numarayı marke ediyor)`).join(', ');
    announce(`Pas çizgisi ${named} üzerinden geçiyor. Bu savunmacı araya girip topu kesebilir; açıkta kalan pas yolunu seç.`, 'error', `receiver-${player.number}`);
    return;
  }
  selected = player.id;
  stage = 'space';
  emitAttempt('receiver', true, null, player.number);
  $('ball-label').textContent = `Pas hedefi: ${player.number} numara`;
  announce(`Güvenli pas! 4 numara ile ${player.number} numara arasındaki çizgi hiçbir savunmacının erişim alanından geçmiyor. Şimdi alıcı için boş hareket alanını seç.`, 'success', `receiver-${player.number}`);
  updateInstruction();
  drawBoard();
  focusOpenSpaceStageControl();
  drawRoute(holder, player, 'route-pass');
}

function answerOpenSpaceRationale(choice) {
  if (!isOpenSpaceLevel() || stage !== 'open-space-reason' || done) return;
  const correct = choice === 'safe';
  emitAttempt('explain-open-space-plan', correct, correct ? null : 'E_OPEN_SPACE_REASON', choice);
  if (!correct) {
    announce('Uzaklık tek başına kanıt değil. Pas çizgisinin savunmacılardan ve alıcının vardığı alanın kapalı köşeden uzak olup olmadığına bak.', 'error', 'reason-shortcut');
    return;
  }
  done = true; stage = 'complete'; completedLevelIds.add(OPEN_SPACE_LEVEL_ID);
  announce('Doğru: güvenli çizgi topu alıcıya ulaştırdı; açık kanat hareketi takıma yeni seçenek açtı.', 'success', 'reason-safe');
  updateInstruction(); drawBoard(); focusOpenSpaceStageControl();
  emit('level_completed', { levelId: OPEN_SPACE_LEVEL_ID, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: !taskAttempts.hadError && hintLevel === 0 ? 1 : 0 });
  emitSave();
}

function chooseShotWindow(window) {
  if (!isShotLevel() || stage !== 'shot-choice') return;
  const open = isShotWindowOpen(window, layout.defenders);
  if (!open) {
    emitAttempt('shot-window', false, 'E_SHOT_COVERED_WINDOW', window.id);
    announce('Close-out savunmacısı bu pencereyi kapatıyor. Karşı taraftaki açık pencereyi kontrol et; o da kapalıysa pas arkadaşını incele.', 'error', `shot-${window.id}`); return;
  }
  emitAttempt('shot-window', true, null, window.id);
  shotStrategy = 'shot'; selectedShotWindow = window; stage = 'shot-apply';
  announce('Bu pencere close-out’tan uzak. Şut yolunu potaya uygula.', 'success', `shot-${window.id}`);
  updateInstruction(); drawBoard();
}

async function runShotAction() {
  if (!isShotLevel() || stage !== 'shot-apply' || !shotStrategy) return;
  const holder = layout.players.find((p) => p.role === 'holder');
  const ball = ballLayer.querySelector('.ball-dot');
  stage = 'running'; $('next').disabled = true;
  emitAttempt(shotStrategy === 'shot' ? 'apply-shot' : 'apply-pass', true, null, shotStrategy === 'shot' ? selectedShotWindow?.id : 'player-5');
  updateInstruction();
  announce(shotStrategy === 'shot' ? 'Şut yükseliyor; close-out’tan uzak pencereyi geçip potaya gidiyor.' : 'Top güvenli pas hattından boş takım arkadaşına gidiyor.', 'info');
  const from = { x: holder.x + 21, y: holder.y - 26 };
  const to = shotStrategy === 'shot' ? SHOT_TARGET : { x: layout.players.find((p) => p.id === selected).x + 21, y: layout.players.find((p) => p.id === selected).y - 26 };
  const window = selectedShotWindow;
  await animateStage(850, (t) => {
    let point;
    if (shotStrategy === 'shot' && window) {
      const middle = t < .5 ? interpolate(from, window, t * 2) : interpolate(window, to, (t - .5) * 2);
      point = { x: middle.x, y: middle.y - Math.sin(t * Math.PI) * 38 };
    } else point = interpolate(from, to, t);
    ball.setAttribute('cx', point.x); ball.setAttribute('cy', point.y);
  });
  if (shotStrategy === 'pass') {
    const receiver = layout.players.find((player) => player.id === selected);
    holder.role = undefined; receiver.role = 'holder'; receiverGroupsUpdate(holder, receiver);
  }
  stage = 'reason'; $('next').disabled = false;
  announce('Karar sahada uygulandı. Şimdi seçimini savunma konumuna bağla.', 'success');
  updateInstruction(); drawBoard(); emitSave();
}

function answerShotReason(choice) {
  if (!isShotLevel() || stage !== 'reason' || done) return;
  const correct = choice === 'safe';
  emitAttempt('explain-shot-or-pass', correct, correct ? null : 'E_SHOT_REASON', choice);
  if (!correct) {
    announce(shotStrategy === 'pass' ? 'Pasın doğru olmasının nedeni, çizginin 15 numaraya ulaşması ve close-out’tan kaçınmasıdır.' : 'Şutun nedeni close-out’tan uzak açık pencereyi seçmendir. En yakın işarete bakmak yeterli değil.', 'error', 'reason-shortcut'); return;
  }
  done = true; stage = 'complete'; completedLevelIds.add(SHOT_LEVEL_ID);
  announce(shotStrategy === 'pass' ? 'Doğru gerekçe: close-out pencereyi kapattı, pas çizgisi ise boş takım arkadaşına ulaştı.' : 'Doğru gerekçe: savunmacı alçak pencereyi kapattı; şutun açık pencereden geçti.', 'success', 'reason-safe');
  updateInstruction(); drawBoard();
  emit('level_completed', { levelId: SHOT_LEVEL_ID, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: currentPhase === 'independent' && !taskAttempts.hadError ? 1 : 0 });
  if (currentPhase === PHASE) emit('tutorial_completed', { levelId: SHOT_LEVEL_ID });
  emitSave();
}

function inspectSafetyHazard(id) {
  if (!isSafetyLevel() || done) return;
  if (stage === 'safety-model' && id === 'example-equipment') {
    selectedHazardId = id; stage = 'safety-model-action';
    announce('Çanta oyun çizgisinin içinde: oyuncular takılabilir. Ekipmanı dışarı taşıma örneğini uygula.', 'info', id);
    updateInstruction(); drawBoard(); safetyActions.querySelector('button')?.focus(); emitSave(); return;
  }
  if (stage !== 'safety-inspect') return;
  if (id === safetyDecoy?.id) {
    emitAttempt('identify-risk', false, 'E_SAFETY_FALSE_ALARM', id);
    announce('Bu işaret kuru/açık alanı gösteriyor; burada tehlike yok. Yalnızca görünen riski seç.', 'error', `safe-${id}`); return;
  }
  const hazard = safetyHazards.find((item) => item.id === id && item.status === 'open');
  if (!hazard) return;
  selectedHazardId = hazard.id; stage = 'safety-response';
  emitAttempt('identify-risk', true, null, hazard.id);
  announce(hazard.kind === 'wet-floor' ? 'Islak zemin kaymaya yol açabilir. Alanı kapat ve oyunu başlatmadan yetişkine haber ver.' : 'Ekipman oyun çizgisinin içinde: bu alandan kaldırıp saklama yerine taşı.', 'info', `hazard-${hazard.id}`);
  updateInstruction(); drawBoard(); safetyActions.querySelector('button')?.focus();
}

function applySafetyAction(action) {
  if (!isSafetyLevel() || done) return;
  if (stage === 'safety-model-action' && selectedHazardId === 'example-equipment') {
    if (action !== 'move-equipment') {
      emitAttempt('example-prevention', false, 'E_SAFETY_ACTION_MISMATCH', action);
      announce('Alanı kapatmak çantayı kaldırmadı. Örnekte ekipmanı saklama yerine taşı.', 'error', `safety-${action}`); return;
    }
    safetyExampleApplied = true; selectedHazardId = null; stage = 'safety-model-result';
    announce('Çanta saklama yerine taşındı; oyun alanındaki engel kaldırıldı. Bu yalnızca sanal örnektir.', 'success', 'safety-move-equipment');
    updateInstruction(); drawBoard(); emitSave(); return;
  }
  if (stage !== 'safety-response') return;
  const hazard = safetyHazards.find((item) => item.id === selectedHazardId && item.status === 'open');
  if (!hazard) return;
  if (!isCorrectSafetyAction(hazard, action)) {
    emitAttempt('apply-prevention', false, 'E_SAFETY_ACTION_MISMATCH', action);
    announce(hazard.kind === 'wet-floor' ? 'Islak zemini eşya gibi taşıyamazsın. Alanı kapat, oyunu durdur ve yetişkine bildir.' : 'Çantayı yalnızca işaretlemek yeterli değil; oyun başlamadan alan dışına taşı.', 'error', `safety-${action}`); return;
  }
  emitAttempt('apply-prevention', true, null, action);
  hazard.status = hazard.kind === 'equipment' ? 'moved' : 'isolated';
  selectedHazardId = null;
  if (safetyHazards.every((item) => item.status !== 'open')) {
    stage = 'safety-reason';
    announce('Görünen risklere önlem uygulandı. Şimdi her bir önlemin hangi riski azalttığını açıkla.', 'success', 'safety-prevented');
  } else {
    stage = 'safety-inspect';
    announce('Önlem tahtada görünüyor. Oyuna başlamadan önce kalan riskleri de denetle.', 'success', 'safety-prevented');
  }
  updateInstruction(); drawBoard();
}

function answerSafetyRationale(choice) {
  if (!isSafetyLevel() || stage !== 'safety-reason' || done) return;
  const hazard = safetyHazards.find((item) => item.rationale === choice);
  const correct = Boolean(hazard) && isCorrectSafetyRationale(hazard, choice);
  if (!correct) {
    emitAttempt('explain-risk', false, 'E_SAFETY_REASON', choice);
    announce(choice === 'equipment-ignore' ? 'Ekipman çizginin içindeydi; dikkatli olmaya güvenmek onu yoldan kaldırmaz.' : choice === 'wet-ignore' ? 'Islak alan kayma riski taşır; yetişkin kontrolü olmadan oyuna başlama.' : 'Bu gerekçe bu riskle eşleşmiyor. Önlem ile görünen kanıtı karşılaştır.', 'error', `safety-reason-${choice}`); return;
  }
  if (safetyReasonsGiven.has(hazard.kind)) return;
  emitAttempt('explain-risk', true, null, choice);
  safetyReasonsGiven.add(hazard.kind);
  for (const button of safetyReasons.querySelectorAll(`[data-safety-reason-group="${hazard.kind}"] button`)) button.disabled = true;
  announce(hazard.kind === 'wet-floor' ? 'Doğru: alanı kapatıp yetişkine haber vermek, ıslak zeminde kayma riskini yönetir.' : 'Doğru: ekipmanı dışarı taşımak oyun alanındaki takılma engelini kaldırır.', 'success', `safety-reason-${choice}`);
  if (safetyReasonsGiven.size === safetyHazards.length) {
    done = true; stage = 'complete'; completedLevelIds.add(SAFETY_LEVEL_ID);
    updateInstruction(); drawBoard();
    emit('level_completed', { levelId: SAFETY_LEVEL_ID, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: currentPhase === 'independent' && !taskAttempts.hadError ? 1 : 0 });
    if (currentPhase === PHASE) emit('tutorial_completed', { levelId: SAFETY_LEVEL_ID });
    emitSave(); return;
  }
  updateInstruction(); drawBoard();
}

function chooseZone(zone) {
  if (isReviewLevel() && stage === 'review-space') {
    if (!zone.safe) {
      emitAttempt('repair-space', false, 'E_REVIEW_REPAIR_COVERED_SPACE', zone.id);
      announce('Bu alan savunma tarafından kapatılmış. Pası güvenli seçtin; hareketi de açık kanada yönlendir.', 'error', `zone-${zone.id}`); return;
    }
    selectedZone = zone; stage = 'review-apply';
    emitAttempt('repair-space', true, null, zone.id);
    announce('Onarım hazır: açık pas hattı ve boş hareket alanı. Uygula ve sonucu izle.', 'success', `zone-${zone.id}`);
    updateInstruction(); drawBoard(); drawRoute(layout.players.find((p) => p.role === 'holder'), layout.players.find((p) => p.id === selected), 'route-pass'); focusReviewStageControl(); return;
  }
  if (stage !== 'space' || done) return;
  const receiver = layout.players.find((p) => p.id === selected);
  const geometryDrivenZone = isOpenSpaceLevel() || activeLevelId === LEVEL_ID;
  const zoneBlocker = geometryDrivenZone ? movementZoneBlocker(zone, layout.defenders) : null;
  const zoneIsSafe = geometryDrivenZone ? !zoneBlocker : zone.safe;
  drawRoute(receiver, zone, zoneIsSafe ? 'route-move' : 'route-blocked');
  if (!zoneIsSafe) {
    emitAttempt('space', false, isOpenSpaceLevel() ? 'E_OPEN_SPACE_COVERED' : 'E_MOVE_INTO_COVERAGE', zone.id);
    const evidence = zoneBlocker ? ` Rakip ${zoneBlocker.number} erişim halkası bu noktaya değiyor.` : '';
    announce(`Bu alan savunmacıyla dolu.${evidence} Alıcı buraya girerse sıkışır; savunmacıdan uzak boş alanı seç.`, 'error', `zone-${zone.id}`);
    return;
  }
  selectedZone = zone;
  routeReady = true;
  stage = 'execute';
  emitAttempt('space', true, null, zone.id);
  announce('Rota hazır. Şimdi sahada uygula: 8 numaraya pası ve boş alana koşusunu izle.', 'success', `zone-${zone.id}`);
  updateInstruction();
  focusOpenSpaceStageControl();
}

function moveDribbler(cell) {
  if (!isDribbleLevel() || stage !== 'dribble' || done) return;
  const holder = layout.players.find((player) => player.role === 'holder');
  const blocker = dribbleBlocker(cell, layout.defenders);
  if (blocker) {
    emitAttempt('dribble-step', false, activeLevelId === TRANSFER_LEVEL_ID ? 'E_TRANSFER_PRESSURE' : 'E_DRIBBLE_PRESSURE', cell.id);
    const marked = layout.players.find((player) => player.id === blocker.marks);
    announce(`Bu hücre rakip forma ${blocker.number} baskı alanında (${marked?.number ?? '—'} numarayı marke ediyor). Top kaybı riski var; halkaların dışındaki boş hücreyi seç.`, 'error', `cell-${cell.id}`);
    return;
  }
  if (!isInBounds(cell)) return;
  if (holder.x === cell.x && holder.y === cell.y) {
    emitAttempt('dribble-step', false, activeLevelId === TRANSFER_LEVEL_ID ? 'E_TRANSFER_DISCONNECTED' : 'E_DRIBBLE_DISCONNECTED', cell.id);
    announce('Top zaten bu hücrede. Yeni bir komşu boşluğa hareket et; aynı yere dokunmak yeni adım sayılmaz.', 'error', `cell-${cell.id}`);
    return;
  }
  if (!isAdjacentStep(holder, cell)) {
    emitAttempt('dribble-step', false, activeLevelId === TRANSFER_LEVEL_ID ? 'E_TRANSFER_DISCONNECTED' : 'E_DRIBBLE_DISCONNECTED', cell.id);
    announce('Bu hücre bir hamlede fazla uzakta. Topu yakındaki komşu boşluğa adım adım taşı.', 'error', `cell-${cell.id}`);
    return;
  }
  const pathBlocker = dribbleSegmentBlocker(holder, cell, layout.defenders);
  if (pathBlocker) {
    emitAttempt('dribble-step', false, activeLevelId === TRANSFER_LEVEL_ID ? 'E_TRANSFER_PRESSURE' : 'E_DRIBBLE_PRESSURE', cell.id);
    const marked = layout.players.find((player) => player.id === pathBlocker.marks);
    announce(`Hareket çizgisi rakip forma ${pathBlocker.number} baskı alanına giriyor (${marked?.number ?? '—'} numarayı marke ediyor). Top kaybı riski var; savunmacının çevresinden dolaşan komşu hücreyi seç.`, 'error', `cell-${cell.id}`);
    return;
  }
  const previous = { x: holder.x, y: holder.y };
  emitAttempt('dribble-step', true, null, cell.id);
  holder.x = cell.x; holder.y = cell.y;
  dribbleTrace.push(previous, { x: cell.x, y: cell.y });
  // Remove the repeated segment-start point introduced by a prior move.
  dribbleTrace = dribbleTrace.filter((point, index, all) => index === 0 || point.x !== all[index - 1].x || point.y !== all[index - 1].y);
  dribbleMoves += 1;
  if (cell.id === 'target') {
    if (activeLevelId === TRANSFER_LEVEL_ID) {
      stage = 'reason';
      announce('Hedefe ulaştın. Bağımsız görevi tamamlamak için rotanın neden güvenli kaldığını açıkla.', 'success', `cell-${cell.id}`);
      updateInstruction(); drawBoard(); emitSave();
      return;
    }
    done = true; stage = 'complete'; completedLevelIds.add(activeLevelId);
    announce(activeLevelId === TRANSFER_LEVEL_ID ? 'Yeni dizilimde top taşıyıcı baskıdan uzak komşu hücrelerle hedefe ulaştı.' : 'Top taşıyıcı baskı alanlarının dışındaki komşu boşluklardan ilerleyip hedefe ulaştı. Rota sahada göründü.', 'success', `cell-${cell.id}`);
    updateInstruction(); drawBoard();
    const completion = { levelId: activeLevelId, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: currentPhase === 'independent' && !taskAttempts.hadError ? 1 : 0 };
    if (activeLevelId === TRANSFER_LEVEL_ID) emit('level_completed', completion);
    else { emit('tutorial_completed', { levelId: activeLevelId }); emit('level_completed', completion); }
    emitSave();
    return;
  }
  announce('Top taşıyıcı bir komşu boşluğa ilerledi. Yeni konumundan sonraki açık hücreyi oku.', 'success', `cell-${cell.id}`);
  updateInstruction(); drawBoard();
  dribbleLayer.querySelector(`[data-cell="${cell.id}"]`)?.focus({ preventScroll: true });
  emitSave();
}

async function placeScreen(spot) {
  if (!isScreenLevel() || stage !== 'screen-place') return;
  const defender = layout.defenders.find((d) => d.id === 'opponent-3');
  const cutter = layout.players.find((p) => p.id === 'player-3');
  if (!isLegalScreen(spot, defender, cutter)) {
    emitAttempt('screen-place', false, 'E_SCREEN_ILLEGAL', spot.id);
    announce('Perde takip çizgisini kesmiyor. Rakibin ile kat oyuncusu arasındaki çizgiyi kesen ve ikisinden de uzak noktayı seç.', 'error', `screen-${spot.id}`); return;
  }
  emitAttempt('screen-place', true, null, spot.id);
  screenPoint = { x: spot.x, y: spot.y };
  screenAnimation = 'delay';
  const from = { x: defender.x, y: defender.y };
  const delayed = { x: 245, y: 420 };
  stage = 'running'; $('next').disabled = true;
  $('court-mode').textContent = 'SAHADA · PERDE ETKİSİ'; $('court-mode').dataset.mode = 'playing';
  announce('Perde takip çizgisini kesti. Savunmacı perde çevresinde gecikiyor.', 'info', `screen-${spot.id}-moving`);
  updateInstruction(); drawBoard();
  const movingGroup = defendersLayer.querySelector(`[data-player="${defender.id}"]`);
  movingGroup?.classList.add('running');
  await animateStage(700, (t, raw) => {
    defender.x = from.x + (delayed.x - from.x) * t;
    defender.y = from.y + (delayed.y - from.y) * t;
    if (movingGroup) movingGroup.setAttribute('transform', `translate(${defender.x} ${defender.y}) rotate(${Math.sin(raw * Math.PI * 5) * 2})`);
  });
  movingGroup?.classList.remove('running');
  screenAnimation = null;
  stage = 'cut-route'; $('next').disabled = false;
  $('court-mode').textContent = 'SAHA SONUCU'; $('court-mode').dataset.mode = 'complete';
  announce('Perde takip çizgisini kesti. Rakip gecikti; şimdi kat oyuncusunu perdenin çevresinden boş alana götür.', 'success', `screen-${spot.id}`);
  updateInstruction(); drawBoard();
  screenLayer.querySelector('[data-screen-cut="true"]')?.focus({ preventScroll: true });
  emitSave();
}

async function moveCutterAroundScreen() {
  if (!isScreenLevel() || stage !== 'cut-route' || !screenPoint) return;
  const cutter = layout.players.find((p) => p.id === 'player-3');
  const target = { x: SCREEN_CUT_TARGET.x, y: SCREEN_CUT_TARGET.y };
  emitAttempt('screen-cut', true, null, 'around-screen');
  const from = { x: cutter.x, y: cutter.y };
  const control = { x: from.x + 70, y: from.y - 105 };
  const group = playerGroups.get(cutter.id);
  screenAnimation = 'cut';
  stage = 'running'; $('next').disabled = true;
  $('court-mode').textContent = 'SAHADA · KAT'; $('court-mode').dataset.mode = 'playing';
  routeLayer.replaceChildren(); routeLayer.append(svgNode('path', { class: 'route-move', d: `M ${from.x} ${from.y} Q ${control.x} ${control.y} ${target.x} ${target.y}` }));
  group?.classList.add('running');
  announce('Kat oyuncusu, perdeye takılmamak için kavisli yoldan hareket ediyor.', 'info', 'screen-cut-moving');
  updateInstruction();
  await animateStage(900, (t, raw) => {
    const inverse = 1 - t;
    cutter.x = inverse * inverse * from.x + 2 * inverse * t * control.x + t * t * target.x;
    cutter.y = inverse * inverse * from.y + 2 * inverse * t * control.y + t * t * target.y;
    setPlayerPosition(cutter);
    if (group) group.setAttribute('transform', `translate(${cutter.x} ${cutter.y}) rotate(${Math.sin(raw * Math.PI * 6) * 3})`);
  });
  group?.classList.remove('running'); setPlayerPosition(cutter);
  screenAnimation = null;
  $('court-mode').textContent = 'SAHADA · KAT TAMAMLANDI'; $('court-mode').dataset.mode = 'complete';
  stage = 'pass'; announce('Kat oyuncusu perdenin çevresinden boş pencereye çıktı. Şimdi ona pası seç.', 'success', 'screen-cut');
  $('next').disabled = false; updateInstruction(); drawBoard(); emitSave();
}

function attemptCutShortcut() {
  if (!isScreenLevel() || stage !== 'cut-route' || !screenPoint) return;
  const cutter = layout.players.find((p) => p.id === 'player-3');
  const blocked = distanceToSegment(screenPoint, cutter, SCREEN_CUT_TARGET) < 70;
  if (!blocked) return moveCutterAroundScreen();
  emitAttempt('screen-cut', false, 'E_CUT_THROUGH_SCREEN', 'straight');
  announce('Düz kat çizgisi perdeyle çakışıyor. Bu oyuncu perdenin çevresinden dolaşmalı; kavisli kat yolunu seç.', 'error', 'screen-shortcut');
}

async function runScreenAction() {
  if (!isScreenLevel() || stage !== 'execute' || !selected) return;
  const holder = layout.players.find((p) => p.id === 'player-1');
  const cutter = layout.players.find((p) => p.id === selected);
  const ball = ballLayer.querySelector('.ball-dot');
  screenAnimation = 'pass';
  stage = 'running'; $('next').disabled = true; updateInstruction();
  announce('Pas geliyor: perde geciktirdi, kat penceresi açıldı.', 'info');
  await animateStage(700, (t) => {
    const point = interpolate({ x: holder.x + 21, y: holder.y - 26 }, { x: cutter.x + 21, y: cutter.y - 26 }, t);
    ball.setAttribute('cx', point.x); ball.setAttribute('cy', point.y);
  });
  stage = currentPhase === 'independent' ? 'reason' : 'complete'; done = currentPhase !== 'independent';
  screenAnimation = null;
  announce('Perde, kat ve pas doğru sırayla tamamlandı. Kat oyuncusu açık pencerede topu aldı.', 'success');
  updateInstruction(); $('next').disabled = false; emit('tutorial_completed', { levelId: SCREEN_LEVEL_ID });
  if (currentPhase === PHASE) emit('level_completed', { levelId: SCREEN_LEVEL_ID, phase: PHASE, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: 0 });
  emitSave();
}

function answerTransferReason(choice) {
  if (activeLevelId !== TRANSFER_LEVEL_ID || stage !== 'reason' || done) return;
  const correct = choice === 'safe';
  emitAttempt('explain-route', correct, correct ? null : 'E_TRANSFER_REASON', choice);
  if (!correct) {
    announce('Hedefe yakın olmak tek başına yetmez. Her adım komşu hücre olmalı ve rakibin baskı halkasının dışında kalmalı. Yeniden seç.', 'error', 'reason-shortcut');
    return;
  }
  done = true; stage = 'complete'; completedLevelIds.add(activeLevelId);
  announce('Doğru gerekçe: rotadaki her adım komşu boş hücreydi ve baskı halkalarının dışında kaldı.', 'success', 'reason-safe');
  updateInstruction(); drawBoard();
  emit('level_completed', { levelId: activeLevelId, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: !taskAttempts.hadError ? 1 : 0 });
  emitSave();
}

function answerScreenReason(choice) {
  if (!isScreenLevel() || stage !== 'reason' || done) return;
  const correct = choice === 'sequence';
  emitAttempt('explain-tactic', correct, correct ? null : 'E_SCREEN_REASON', choice);
  if (!correct) {
    announce('Pas penceresi, perde savunmacıyı geciktirdikten ve kat oyuncusu çevresinden çıktıktan sonra açıldı. Sırayı yeniden düşün.', 'error', 'reason-pressure'); return;
  }
  done = true; stage = 'complete'; completedLevelIds.add(SCREEN_LEVEL_ID);
  announce('Doğru: perde takipçiyi geciktirdi, kat oyuncusu çevresinden çıktı ve pas en son geldi.', 'success', 'reason-sequence');
  updateInstruction(); drawBoard();
  emit('level_completed', { levelId: SCREEN_LEVEL_ID, phase: 'independent', tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: taskAttempts.hadError ? 0 : 1 }); emitSave();
}

function interpolate(start, end, t) { return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t }; }
function quadraticPoint(start, control, end, t) {
  const inverse = 1 - t;
  return {
    x: inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x,
    y: inverse * inverse * start.y + 2 * inverse * t * control.y + t * t * end.y,
  };
}
function smooth(t) { return t * t * (3 - 2 * t); }
function setPlayerPosition(player) {
  const group = playerGroups.get(player.id);
  if (group) group.setAttribute('transform', `translate(${player.x} ${player.y})`);
}
function animateStage(duration, onFrame) {
  const token = playToken;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return new Promise((resolve) => {
    const start = performance.now();
    function frame(now) {
      if (token !== playToken) return resolve(false);
      const raw = reduced ? 1 : Math.min(1, (now - start) / duration);
      onFrame(smooth(raw), raw);
      if (raw >= 1) resolve(true); else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}
async function runCourtAction() {
  if (isMovementLevel()) { await runMovementPass(); return; }
  if (isReviewLevel()) { await runReviewAction(); return; }
  if (isShotLevel()) { await runShotAction(); return; }
  if (isScreenLevel()) { await runScreenAction(); return; }
  if (!routeReady || stage !== 'execute') return;
  $('next').disabled = true;
  stage = 'running';
  $('court-mode').textContent = 'SAHADA · PAS';
  $('court-mode').dataset.mode = 'playing';
  zonesLayer.classList.add('zones-hidden');
  routeLayer.replaceChildren();
  const passer = layout.players.find((player) => player.id === 'player-1');
  const receiver = layout.players.find((player) => player.id === selected);
  const receiverStart = { x: receiver.x, y: receiver.y };
  const destination = { x: selectedZone.x, y: selectedZone.y };
  const movementControl = activeLevelId === LEVEL_ID ? { x: 380, y: 360 } : null;
  const ball = ballLayer.querySelector('.ball-dot');
  routeLayer.replaceChildren();
  addRoute(passer, receiverStart, 'route-pass');
  announce(`SAHADA: 4 numara pası gönderiyor. ${receiver.number} numara topu alıp açık kanada hareket edecek.`, 'info');
  const passStart = { x: passer.x + 21, y: passer.y - 26 };
  const passEnd = { x: receiverStart.x + 21, y: receiverStart.y - 26 };
  await animateStage(650, (t) => {
    const point = interpolate(passStart, passEnd, t);
    ball.setAttribute('cx', point.x); ball.setAttribute('cy', point.y);
  });
  passer.role = undefined;
  receiver.role = 'holder';
  receiverGroupsUpdate(passer, receiver);
  $('court-mode').textContent = 'SAHADA · HAREKET';
  routeLayer.replaceChildren();
  if (movementControl) {
    routeLayer.append(svgNode('path', { class: 'route-move', d: `M ${receiverStart.x} ${receiverStart.y} Q ${movementControl.x} ${movementControl.y} ${destination.x} ${destination.y}` }));
  } else addRoute(receiverStart, destination, 'route-move');
  announce(`${receiver.number} numara topu aldı. Şimdi savunmacıdan uzak boş alana hareket ediyor.`, 'info');
  playerGroups.get(receiver.id)?.classList.add('running');
  await animateStage(1250, (t, raw) => {
    const point = movementControl ? quadraticPoint(receiverStart, movementControl, destination, t) : interpolate(receiverStart, destination, t);
    receiver.x = point.x; receiver.y = point.y;
    setPlayerPosition(receiver);
    ball.setAttribute('cx', point.x + 21); ball.setAttribute('cy', point.y - 26);
    const group = playerGroups.get(receiver.id);
    if (group) group.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${Math.sin(raw * Math.PI * 8) * 4})`);
  });
  const group = playerGroups.get(receiver.id);
  if (group) { group.classList.remove('running'); group.setAttribute('transform', `translate(${destination.x} ${destination.y})`); }
  zonesLayer.querySelector('[data-zone="open"]')?.classList.add('occupied');
  routeLayer.replaceChildren();
  addRoute(passer, receiverStart, 'route-pass');
  addRoute(receiverStart, destination, 'route-move');
  $('court-mode').textContent = 'SAHA SONUCU';
  $('court-mode').dataset.mode = 'complete';
  if (isDribbleLevel()) zonesLayer.classList.add('zones-hidden');
  else zonesLayer.classList.remove('zones-hidden');
  if (isOpenSpaceLevel()) {
    stage = 'open-space-reason';
    announce('Pas ve boş alana hareket sahada uygulandı. Şimdi çizgi ile hareket sonucunu birlikte gerekçelendir.', 'success');
    updateInstruction(); drawBoard(); focusOpenSpaceStageControl(); emitSave();
    return;
  }
  if (activeLevelId === LEVEL_ID) {
    stage = 'plan-reason-pass';
    announce('Pas ve koşu sahada tamamlandı. Şimdi iki görünür kanıtı birlikte kullanıp planın neden güvenli olduğunu açıkla.', 'success');
    updateInstruction(); drawBoard(); emitSave();
    return;
  }
  done = true; stage = 'complete';
  completedLevelIds.add(activeLevelId);
  $('ball-label').textContent = `Top ${receiver.number} numarada`;
  announce(`İyi karar: güvenli pas ve boş alana hareket. ${receiver.number} numara alan kazandı; takım yeni bir pas seçeneği buldu.`, 'success');
  updateInstruction();
  $('next').textContent = 'Görevi tamamla ↗'; $('next').disabled = false;
  if (activeLevelId === LEVEL_ID) emit('tutorial_completed', { levelId: LEVEL_ID });
  emit('level_completed', { levelId: activeLevelId, phase: currentPhase, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: currentPhase === 'independent' && !taskAttempts.hadError && hintLevel === 0 ? 1 : 0 });
  emitSave();
}
function answerPassPlanReason(choice) {
  if (activeLevelId !== LEVEL_ID || !['plan-reason-pass', 'plan-reason-space'].includes(stage) || done) return;
  const explainSpace = stage === 'plan-reason-space';
  const correct = choice === 'safe';
  emitAttempt(explainSpace ? 'explain-open-space' : 'explain-pass-line', correct, correct ? null : 'E_PASS_REASON', choice);
  if (!correct) {
    announce(explainSpace ? 'Koşu alanını kontrol et: savunmacıdan uzak boş yere hareket, takıma yeni pas seçeneği açar.' : 'En yakın oyuncu tek başına kanıt değil. Pas çizgisinin savunmacıya değmediğini kontrol et.', 'error', explainSpace ? 'pass-space-shortcut' : 'pass-line-shortcut');
    return;
  }
  if (!explainSpace) {
    stage = 'plan-reason-space';
    announce('Doğru: pas çizgisi açık. Şimdi koşunun takıma açtığı alanı açıkla.', 'success', 'pass-line-safe');
    updateInstruction(); drawBoard(); emitSave();
    return;
  }
  done = true; stage = 'complete'; completedLevelIds.add(LEVEL_ID);
  announce('Doğru: açık pas çizgisi topu alıcıya ulaştırdı; koşu boş alanda yeni bir pas seçeneği açtı.', 'success', 'pass-reason-safe');
  updateInstruction(); drawBoard();
  emit('tutorial_completed', { levelId: LEVEL_ID });
  emit('level_completed', { levelId: LEVEL_ID, phase: PHASE, tasksTotal: 1, tasksCorrect: taskAttempts.hadError ? 0 : 1, tasksIndependentCorrect: 0 });
  emitSave();
}
function receiverGroupsUpdate(passer, receiver) {
  const passerGroup = playerGroups.get(passer.id);
  const receiverGroup = playerGroups.get(receiver.id);
  if (!passerGroup || !receiverGroup) return;
  passerGroup.querySelector('.held-ball')?.remove();
  receiverGroup.querySelector('.athlete-figure')?.append(svgNode('circle', { class: 'held-ball', cx: '24', cy: '-26', r: '8' }));
}

function gameSnapshot() {
  return {
    version: 1, gameId: GAME_ID, levelId: activeLevelId, phase: currentPhase,
    stage: stage === 'running' ? isMovementLevel() ? 'move-apply' : isShotLevel() ? 'shot-apply' : isReviewLevel() ? 'review-apply' : 'execute' : stage,
    dribbleMoves, dribbleTrace,
    screenPoint,
    shotWindowId: selectedShotWindow?.id ?? null, shotStrategy,
    safetyHazards: safetyHazards.map(({ id, status }) => ({ id, status })), safetyDecoyId: safetyDecoy?.id ?? null,
    selectedHazardId, safetyReasonsGiven: [...safetyReasonsGiven], safetyExampleApplied, reviewPlan, reviewBlocker, movementTargetId,
    helpMoment: isHelpLevel() ? helpMoment : null,
    helpEvidence: isHelpLevel() ? { ...helpEvidence } : null,
    completedLevelIds: [...completedLevelIds],
    selectedPlayerId: selected,
    selectedZoneId: selectedZone?.id ?? null,
    done,
    hintLevel,
    taskAttempts: { ...taskAttempts },
    players: layout.players.map(({ id, x, y, role }) => ({ id, x, y, role: role || null })),
  };
}

function restoreGameSnapshot(snapshot) {
  const levels = new Set([LEVEL_ID, DRIBBLE_LEVEL_ID, TRANSFER_LEVEL_ID, SCREEN_LEVEL_ID, SHOT_LEVEL_ID, SAFETY_LEVEL_ID, REVIEW_LEVEL_ID, OPEN_SPACE_LEVEL_ID, MOVEMENT_LEVEL_ID, HELP_LEVEL_ID]);
  const stages = isHelpLevel(snapshot?.levelId) ? new Set(['help-read', 'help-window', 'help-late', 'help-cut', 'help-pass', 'help-reason', 'complete']) : isMovementLevel(snapshot?.levelId) ? new Set(['move-position', 'move-receiver', 'move-apply', 'move-running', 'move-reason', 'complete']) : isOpenSpaceLevel(snapshot?.levelId) ? new Set(['receiver', 'space', 'execute', 'open-space-reason', 'complete']) : isReviewLevel(snapshot?.levelId) ? new Set(['review-model', 'review-compare', 'review-evidence', 'review-repair', 'review-space', 'review-apply', 'review-reason', 'complete']) : isSafetyLevel(snapshot?.levelId) ? new Set(['safety-model', 'safety-model-action', 'safety-model-result', 'safety-inspect', 'safety-response', 'safety-reason', 'complete']) : isDribbleLevel(snapshot?.levelId) ? new Set(['dribble', 'reason', 'complete']) : isScreenLevel(snapshot?.levelId) ? new Set(['screen-place', 'cut-route', 'pass', 'execute', 'reason', 'complete']) : isShotLevel(snapshot?.levelId) ? new Set(['shot-choice', 'shot-apply', 'reason', 'complete']) : new Set(['receiver', 'space', 'execute', 'plan-reason-pass', 'plan-reason-space', 'complete']);
  const expectedPlayers = snapshot?.levelId === HELP_LEVEL_ID && snapshot?.phase === 'independent' ? HELP_TRANSFER_PLAYERS : snapshot?.levelId === HELP_LEVEL_ID ? HELP_GUIDED_PLAYERS : initialPlayers;
  if (!snapshot || snapshot.version !== 1 || snapshot.gameId !== GAME_ID || !levels.has(snapshot.levelId) || !stages.has(snapshot.stage) || !Array.isArray(snapshot.players) || snapshot.players.length !== expectedPlayers.length) return false;
  const savedPlayers = new Map(snapshot.players.map((player) => [player?.id, player]));
  const validPlayers = expectedPlayers.every((player) => {
    const saved = savedPlayers.get(player.id);
    return saved && Number.isFinite(saved.x) && Number.isFinite(saved.y) && (saved.role === null || saved.role === undefined || saved.role === 'holder');
  });
  const savedSelected = snapshot.selectedPlayerId == null ? null : layout.players.find((player) => player.id === snapshot.selectedPlayerId);
  const savedZone = snapshot.selectedZoneId == null ? null : layout.zones.find((zone) => zone.id === snapshot.selectedZoneId);
  if (!validPlayers || (snapshot.selectedPlayerId != null && !savedSelected) || (snapshot.selectedZoneId != null && !savedZone)) return false;

  startTraining({ emitStarted: false, emitSave: false });
  activeLevelId = snapshot.levelId;
  currentPhase = activeLevelId === TRANSFER_LEVEL_ID || isOpenSpaceLevel() ? 'independent' : snapshot.phase === 'independent' && (isScreenLevel() || isShotLevel() || isSafetyLevel() || isReviewLevel() || isHelpLevel()) ? 'independent' : PHASE;
  layout.defenders = (isMovementLevel() ? MOVEMENT_DEFENDERS : isOpenSpaceLevel() ? OPEN_SPACE_DEFENDERS : activeLevelId === TRANSFER_LEVEL_ID ? DRIBBLE_TRANSFER_DEFENDERS : activeLevelId === SCREEN_LEVEL_ID ? (currentPhase === 'independent' ? SCREEN_TRANSFER_DEFENDERS : SCREEN_DEFENDERS) : activeLevelId === SHOT_LEVEL_ID ? (currentPhase === 'independent' ? SHOT_TRANSFER_DEFENDERS : SHOT_DEFENDERS) : activeLevelId === REVIEW_LEVEL_ID ? (currentPhase === 'independent' ? REVIEW_TRANSFER_DEFENDERS : initialDefenders) : initialDefenders).map((defender) => ({ ...defender }));
  if (isOpenSpaceLevel()) layout.zones = OPEN_SPACE_ZONES.map((zone) => ({ ...zone }));
  else if (isMovementLevel()) layout.zones = [];
  activeScreenSpots = activeLevelId === SCREEN_LEVEL_ID && currentPhase === 'independent' ? SCREEN_TRANSFER_SPOTS : SCREEN_SPOTS;
  $('example').hidden = activeLevelId === TRANSFER_LEVEL_ID || activeLevelId === REVIEW_LEVEL_ID || isOpenSpaceLevel() || isMovementLevel() || (activeLevelId === SCREEN_LEVEL_ID || activeLevelId === SHOT_LEVEL_ID || activeLevelId === SAFETY_LEVEL_ID) && currentPhase === 'independent';
  completedLevelIds = Array.isArray(snapshot.completedLevelIds) && snapshot.completedLevelIds.every((id) => [LEVEL_ID, DRIBBLE_LEVEL_ID, TRANSFER_LEVEL_ID, SCREEN_LEVEL_ID, SHOT_LEVEL_ID, SAFETY_LEVEL_ID, REVIEW_LEVEL_ID, OPEN_SPACE_LEVEL_ID, MOVEMENT_LEVEL_ID, HELP_LEVEL_ID].includes(id)) ? new Set(snapshot.completedLevelIds) : new Set();
  layout.players = (isHelpLevel() ? expectedPlayers : isMovementLevel() ? MOVEMENT_PLAYERS : isOpenSpaceLevel() ? OPEN_SPACE_PLAYERS : initialPlayers).map((player) => {
    const saved = savedPlayers.get(player.id);
    return { ...player, x: saved.x, y: saved.y, role: saved.role || undefined, ...(player.id === 'player-1' && learnerFirstName ? { name: learnerFirstName } : {}) };
  });
  stage = snapshot.stage;
  screenPoint = snapshot.screenPoint && Number.isFinite(snapshot.screenPoint.x) && Number.isFinite(snapshot.screenPoint.y) ? { x: snapshot.screenPoint.x, y: snapshot.screenPoint.y } : null;
  selectedShotWindow = SHOT_WINDOWS.find((window) => window.id === snapshot.shotWindowId) || null;
  shotStrategy = ['shot', 'pass'].includes(snapshot.shotStrategy) ? snapshot.shotStrategy : null;
  const safetyBase = SAFETY_SCENARIOS[currentPhase];
  const savedHazards = Array.isArray(snapshot.safetyHazards) ? new Map(snapshot.safetyHazards.map((item) => [item?.id, item?.status])) : new Map();
  safetyHazards = safetyBase.map((hazard) => ({ ...hazard, status: ['open', 'moved', 'isolated'].includes(savedHazards.get(hazard.id)) ? savedHazards.get(hazard.id) : 'open' }));
  safetyDecoy = SAFETY_DECOYS[currentPhase];
  selectedHazardId = typeof snapshot.selectedHazardId === 'string' && (snapshot.selectedHazardId === 'example-equipment' || safetyHazards.some((hazard) => hazard.id === snapshot.selectedHazardId)) ? snapshot.selectedHazardId : null;
  safetyReasonsGiven = new Set(Array.isArray(snapshot.safetyReasonsGiven) ? snapshot.safetyReasonsGiven.filter((kind) => safetyHazards.some((hazard) => hazard.kind === kind)) : []);
  safetyExampleApplied = snapshot.safetyExampleApplied === true;
  reviewPlan = ['valid', 'flawed'].includes(snapshot.reviewPlan) ? snapshot.reviewPlan : null;
  reviewBlocker = typeof snapshot.reviewBlocker === 'string' ? snapshot.reviewBlocker : null;
  movementTargetId = MOVEMENT_TARGETS.some((target) => target.id === snapshot.movementTargetId) ? snapshot.movementTargetId : null;
  helpMoment = ['before', 'window', 'late', 'cut', 'pass'].includes(snapshot.helpMoment) ? snapshot.helpMoment : 'before';
  helpEvidence = {
    helper: snapshot.helpEvidence?.helper === (currentPhase === 'independent' ? 'opponent-2' : 'opponent-4') ? snapshot.helpEvidence.helper : null,
    recovery: snapshot.helpEvidence?.recovery === (currentPhase === 'independent' ? 'opponent-1' : 'opponent-5') ? snapshot.helpEvidence.recovery : null,
  };
  helpExplanation = '';
  if (isHelpLevel()) applyHelpMoment(helpMoment);
  if (isScreenLevel() && screenPoint) {
    const delayed = layout.defenders.find((defender) => defender.id === 'opponent-3');
    delayed.x = 245; delayed.y = 420;
  }
  if (isShotLevel()) {
    const shooter = layout.players.find((player) => player.id === 'player-4');
    shooter.role = 'holder';
    layout.players.find((player) => player.id === 'player-1').role = undefined;
  }
  selected = snapshot.selectedPlayerId || null;
  selectedZone = savedZone || null;
  done = snapshot.done === true && snapshot.stage === 'complete';
  routeReady = snapshot.stage === 'execute';
  dribbleMoves = Number.isSafeInteger(snapshot.dribbleMoves) && snapshot.dribbleMoves >= 0 ? snapshot.dribbleMoves : 0;
  dribbleTrace = Array.isArray(snapshot.dribbleTrace) && snapshot.dribbleTrace.length <= 120 && snapshot.dribbleTrace.every((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y) && isInBounds(point))
    ? snapshot.dribbleTrace.map((point) => ({ x: point.x, y: point.y })) : [];
  hintLevel = [0, 1, 2, 3].includes(snapshot.hintLevel) ? snapshot.hintLevel : 1;
  const counts = snapshot.taskAttempts;
  taskAttempts = counts && [counts.total, counts.correct, counts.independent].every(Number.isSafeInteger)
    && counts.total >= 0 && counts.correct >= 0 && counts.independent >= 0
    && counts.independent <= counts.correct && counts.correct <= counts.total
    ? { total: counts.total, correct: counts.correct, independent: counts.independent, hadError: counts.hadError === true }
    : { total: 0, correct: 0, independent: 0, hadError: counts?.hadError === true };
  levelStarted = true;
  training.hidden = done; opening.hidden = true; complete.hidden = !done;
  if (done) {
    $('complete-title').textContent = isSafetyLevel() ? 'Görünen saha risklerini denetledin.' : isShotLevel() ? 'Şut penceresini okudun.' : isScreenLevel() ? 'Perde, kat ve pası kurdun.' : activeLevelId === TRANSFER_LEVEL_ID ? 'Yeni savunmaya göre yol kurdun.' : 'Topu hedefe taşıdın.';
    $('complete-copy').textContent = isSafetyLevel() ? 'Sanal sahadaki risklere önlem uygulayıp gerekçelendirdin. Gerçek saha güvenliğini bir yetişkin denetlemelidir.' : 'Kaydedilen görev tamamlandı.';
    $('next-level').hidden = (isSafetyLevel() || isReviewLevel()) && currentPhase === 'independent' && !isReviewLevel();
  }
  if (isHelpLevel() && done) $('next-level').hidden = currentPhase === 'independent';
  if (isDribbleLevel() || isScreenLevel() || isShotLevel() || isSafetyLevel()) zonesLayer.classList.add('zones-hidden');
  if (isScreenLevel()) { $('court-mode').textContent = currentPhase === 'independent' ? 'YENİ DİZİLİM · KENDİN ÇÖZ' : 'PERDE → KAT → PAS'; $('court-mode').dataset.mode = 'playing'; }
  if (isShotLevel()) { $('court-mode').textContent = currentPhase === 'independent' ? 'YENİ CLOSE-OUT · KENDİN ÇÖZ' : 'ŞUT PENCERESİ · PAS SEÇENEĞİ'; $('court-mode').dataset.mode = 'playing'; }
  if (isSafetyLevel()) { $('court-mode').textContent = currentPhase === 'independent' ? 'YENİ DÜZEN · RİSKLERİ KENDİN BUL' : 'ÖNCE SAHAYI GÜVENLİ HÂLE GETİR'; $('court-mode').dataset.mode = 'playing'; }
  else zonesLayer.classList.remove('zones-hidden');
  zonesLayer.querySelector('[data-zone="open"]')?.classList.toggle('occupied', done);
  drawBoard();
  updateInstruction();
  const passer = layout.players.find((player) => player.id === 'player-1');
  const receiver = selected && layout.players.find((player) => player.id === selected);
  if (receiver && ['space', 'execute', 'plan-reason-pass', 'plan-reason-space', 'complete'].includes(stage)) drawRoute(passer, receiver, 'route-pass');
  if (receiver && selectedZone && ['plan-reason-pass', 'plan-reason-space', 'complete'].includes(stage)) addRoute(receiver, selectedZone, 'route-move');
  if (isDribbleLevel() && !dribbleTrace.length) dribbleTrace = [{ ...DRIBBLE_START }];
  updateInstruction(); drawBoard();
  return true;
}

function gaActionIds() {
  if (opening.hidden === false) return ['start'];
  if (complete.hidden === false) return $('next-level').hidden ? ['replay'] : ['next-level', 'replay'];
  const optional = [];
  if (!$('example').hidden) optional.push('example');
  if (!$('reset').hidden) optional.push('reset');
  if (isHelpLevel()) {
    if (stage === 'help-read') return [...optional, 'help-advance', ...(helpMoment === 'before' ? ['help-cut'] : []), ...(taskAttempts.hadError ? ['help-retry'] : [])];
    if (stage === 'help-window') return [...optional, 'help-cut', 'help-wait'];
    if (stage === 'help-late') return [...optional, 'help-cut', 'help-retry'];
    if (stage === 'help-pass') return [...optional, 'help-apply-pass'];
    if (stage === 'help-reason') return [...optional, ...layout.defenders.map((defender) => `help-evidence-${defender.id}`), 'help-submit-reason'];
    if (stage === 'complete') return [...optional, 'finish'];
    return optional;
  }
  if (isMovementLevel()) {
    if (stage === 'move-position') return [...optional, 'move-player-4', 'move-slot-open-lane', 'move-slot-covered-lane'];
    if (stage === 'move-receiver') return [...optional, ...layout.players.filter((player) => player.role !== 'holder').map((player) => `receiver-${player.number}`)];
    if (stage === 'move-apply') return [...optional, 'apply-plan'];
    if (stage === 'move-reason') return [...optional, 'reason-safe', 'reason-shortcut'];
    if (stage === 'complete') return [...optional, 'finish'];
    return optional;
  }
  if (isOpenSpaceLevel() && stage === 'open-space-reason') return [...optional, 'reason-safe', 'reason-shortcut'];
  if (activeLevelId === LEVEL_ID && ['plan-reason-pass', 'plan-reason-space'].includes(stage)) return [...optional, 'reason-safe', 'reason-shortcut'];
  if (isReviewLevel()) {
    if (stage === 'review-compare') return [...optional, 'review-plan-valid', 'review-plan-flawed'];
    if (stage === 'review-evidence') return [...optional, ...layout.defenders.map((defender) => `review-defender-${defender.id}`)];
    if (stage === 'review-repair') return [...optional, ...layout.players.filter((player) => player.role !== 'holder').map((player) => `receiver-${player.number}`)];
    if (stage === 'review-space') return [...optional, ...layout.zones.map((zone) => `zone-${zone.id}`)];
    if (stage === 'review-reason') return [...optional, 'reason-safe', 'reason-shortcut'];
    if (stage === 'complete') return [...optional, 'finish'];
    return stage === 'review-model' ? [...optional, 'review-begin'] : stage === 'review-apply' ? [...optional, 'apply-plan'] : optional;
  }
  if (isSafetyLevel()) {
    if (stage === 'safety-model') return [...optional, 'hazard-example-equipment'];
    if (stage === 'safety-model-action' || stage === 'safety-response') return [...optional, 'safety-move-equipment', 'safety-close-area'];
    if (stage === 'safety-model-result') return [...optional, 'safety-begin'];
    if (stage === 'safety-inspect') return [...optional, ...safetyHazards.filter((hazard) => hazard.status === 'open').map((hazard) => `hazard-${hazard.id}`), 'hazard-decoy'];
    if (stage === 'safety-reason') return [...optional, 'safety-reason-equipment-clear', 'safety-reason-equipment-ignore', 'safety-reason-wet-notify', 'safety-reason-wet-ignore'];
    if (stage === 'complete') return [...optional, 'finish'];
    return optional;
  }
  if (isDribbleLevel() && stage === 'dribble') {
    const holder = layout.players.find((player) => player.role === 'holder');
    return [...optional, ...DRIBBLE_CELLS.filter((cell) => !dribbleBlocker(cell, layout.defenders) && !dribbleSegmentBlocker(holder, cell, layout.defenders) && isInBounds(cell) && isAdjacentStep(holder, cell)).map((cell) => `cell-${cell.id}`)];
  }
  if (isShotLevel() && stage === 'shot-choice') return [...optional, ...SHOT_WINDOWS.filter((window) => currentPhase === 'independent' || isShotWindowOpen(window, layout.defenders)).map((window) => `shot-${window.id}`), 'receiver-15'];
  if (isScreenLevel() && stage === 'screen-place') return [...optional, ...activeScreenSpots.filter((spot) => currentPhase === 'independent' || isLegalScreen(spot, layout.defenders.find((d) => d.id === 'opponent-3'), layout.players.find((p) => p.id === 'player-3'))).map((spot) => `screen-${spot.id}`)];
  if (isScreenLevel() && stage === 'cut-route') return [...optional, 'screen-cut', 'screen-shortcut'];
  if (isScreenLevel() && stage === 'reason') return [...optional, 'reason-sequence', 'reason-pressure'];
  if (isShotLevel() && stage === 'reason') return [...optional, 'reason-safe', 'reason-shortcut'];
  if (isScreenLevel() && stage === 'pass') return [...optional, 'receiver-12'];
  if (stage === 'reason') return [...optional, 'reason-safe', 'reason-shortcut'];
  if (stage === 'receiver') return [...optional, ...layout.players.filter((player) => player.role !== 'holder').map((player) => `receiver-${player.number}`)];
  if (stage === 'space') return [...optional, ...layout.zones.map((zone) => `zone-${zone.id}`)];
  if (stage === 'execute' || stage === 'shot-apply') return [...optional, 'apply-plan'];
  if (stage === 'complete') return [...optional, 'finish'];
  return [];
}

function applyGaAction(action) {
  const id = typeof action === 'string' ? action : action?.id;
  if (!gaActionIds().includes(id)) return false;
  if (id === 'start') startTraining();
  else if (id === 'help-advance') advanceHelpDefense();
  else if (id === 'help-cut') void startHelpCut();
  else if (id === 'help-wait') { if (stage === 'help-window') { applyHelpMoment('late'); stage = 'help-late'; emitAttempt('wait-for-recovery', true, null, 'late-frame'); announce('Geri savunma topu bıraktı ve koşu alanını kapattı. Koşu için önceki yardım anı ile bu dönüş anını karşılaştır.', 'info', id); updateInstruction(); drawBoard(); emitSave(); } }
  else if (id === 'help-retry') retryHelpScenario();
  else if (id === 'help-apply-pass') void applyHelpPass();
  else if (id === 'help-submit-reason') submitHelpReason();
  else if (id.startsWith('help-evidence-')) chooseHelpEvidence(id.slice('help-evidence-'.length));
  else if (id === 'move-player-4') chooseMovementPlayer(layout.players.find((player) => player.id === 'player-4'));
  else if (id.startsWith('move-slot-')) placeMovementTarget(MOVEMENT_TARGETS.find((target) => `move-slot-${target.id}` === id));
  else if (id === 'next-level') startNextLevel();
  else if (id === 'replay') isHelpLevel() ? startHelpLevel({ phase: currentPhase }) : isOpenSpaceLevel() ? startOpenSpaceLevel() : isDribbleLevel() ? startDribbleLevel({ levelId: activeLevelId }) : isScreenLevel() ? currentPhase === 'independent' ? startScreenTransfer() : startScreenLevel() : isShotLevel() ? startShotLevel({ phase: currentPhase }) : isSafetyLevel() ? startSafetyLevel({ phase: currentPhase }) : isReviewLevel() ? startReviewLevel({ phase: currentPhase }) : startTraining();
  else if (id === 'reset') isHelpLevel() ? startHelpLevel({ phase: currentPhase }) : isOpenSpaceLevel() ? startOpenSpaceLevel() : isDribbleLevel() ? startDribbleLevel({ levelId: activeLevelId }) : isScreenLevel() ? currentPhase === 'independent' ? startScreenTransfer() : startScreenLevel() : isShotLevel() ? startShotLevel({ phase: currentPhase }) : isSafetyLevel() ? startSafetyLevel({ phase: currentPhase }) : isReviewLevel() ? startReviewLevel({ phase: currentPhase }) : startTraining();
  else if (id === 'review-begin') { stage = 'review-compare'; updateInstruction(); drawBoard(); focusReviewStageControl(); announce('Şimdi iki öneriyi karşılaştır; hatalı planı seç ve sonra savunma kanıtını göster.', 'info', id); emitSave(); }
  else if (id.startsWith('review-plan-')) chooseReviewPlan(id.slice('review-plan-'.length));
  else if (id.startsWith('review-defender-')) selectReviewBlocker(id.slice('review-defender-'.length));
  else if (id === 'example') $('example').click();
  else if (id === 'hazard-example-equipment') inspectSafetyHazard('example-equipment');
  else if (id === 'hazard-decoy') inspectSafetyHazard(safetyDecoy.id);
  else if (id.startsWith('hazard-')) inspectSafetyHazard(id.slice('hazard-'.length));
  else if (id.startsWith('safety-reason-')) answerSafetyRationale(id.slice('safety-reason-'.length));
  else if (id === 'safety-begin') $('next').click();
  else if (id.startsWith('safety-')) applySafetyAction(id.slice('safety-'.length));
  else if (id.startsWith('cell-')) moveDribbler(DRIBBLE_CELLS.find((cell) => `cell-${cell.id}` === id));
  else if (id === 'screen-shortcut') attemptCutShortcut();
  else if (id.startsWith('screen-') && id !== 'screen-cut') placeScreen(activeScreenSpots.find((spot) => `screen-${spot.id}` === id));
  else if (id === 'screen-cut') moveCutterAroundScreen();
  else if (id.startsWith('shot-')) chooseShotWindow(SHOT_WINDOWS.find((window) => `shot-${window.id}` === id));
  else if (id.startsWith('reason-')) isMovementLevel() ? answerMovementReason(id === 'reason-safe' ? 'safe' : 'shortcut') : isOpenSpaceLevel() ? answerOpenSpaceRationale(id === 'reason-safe' ? 'safe' : 'shortcut') : activeLevelId === LEVEL_ID ? answerPassPlanReason(id === 'reason-safe' ? 'safe' : 'shortcut') : isReviewLevel() ? answerReviewReason(id === 'reason-safe' ? 'safe' : 'shortcut') : isScreenLevel() ? answerScreenReason(id === 'reason-sequence' ? 'sequence' : 'pressure') : isShotLevel() ? answerShotReason(id === 'reason-safe' ? 'safe' : 'shortcut') : answerTransferReason(id === 'reason-safe' ? 'safe' : 'shortcut');
  else if (id.startsWith('receiver-')) chooseReceiver(layout.players.find((player) => `receiver-${player.number}` === id));
  else if (id.startsWith('zone-')) chooseZone(layout.zones.find((zone) => `zone-${zone.id}` === id));
  else if (id === 'apply-plan') void runCourtAction();
  else if (id === 'finish') $('next').click();
  return true;
}

function emit(type, payload) { window.MasalBridge?.emit(type, payload); }
function emitSave() { emit('save', { snapshot: gameSnapshot() }); }
function emitAttempt(stepId, correct, errorCode, response) {
  taskAttempts.total += 1;
  if (!correct) taskAttempts.hadError = true;
  if (correct) {
    taskAttempts.correct += 1;
    if (hintLevel === 0) taskAttempts.independent += 1;
  }
  emit('attempt', {
    levelId: activeLevelId, taskId: isHelpLevel() ? HELP_TASK_ID : isMovementLevel() ? MOVEMENT_TASK_ID : isOpenSpaceLevel() ? OPEN_SPACE_TASK_ID : isDribbleLevel() ? dribbleTaskId() : isSafetyLevel() ? SAFETY_TASK_ID : isReviewLevel() ? REVIEW_TASK_ID : TASK_ID, stepId, correct,
    errorCode: correct ? null : errorCode,
    hintLevel: Math.max(0, Math.min(3, hintLevel)),
    response: String(response).slice(0, 40),
  });
  queueMicrotask(emitSave);
}

window.__GA__ = {
  reset() { startTraining(); return gameSnapshot(); },
  snapshot: gameSnapshot,
  restore: restoreGameSnapshot,
  actions: () => gaActionIds().map((id) => ({ id })),
  legalActions: () => gaActionIds().map((id) => ({ id })),
  apply: applyGaAction,
  status: () => ({ stage, done }),
  progress: () => done ? 1 : ['execute', 'shot-apply'].includes(stage) ? .75 : ['space', 'pass'].includes(stage) ? .5 : 0,
  phase: () => currentPhase,
  tags(action) {
    const id = typeof action === 'string' ? action : action?.id;
    if (isMovementLevel()) return [];
    if (id === 'receiver-15' && isShotLevel()) return [passBlockers(layout.players.find((p) => p.role === 'holder'), layout.players.find((p) => p.id === 'player-5'), layout.defenders).length === 0 ? 'K5:follow' : 'K5:violate'];
    if (id === 'apply-plan' && isShotLevel()) return ['K5:follow'];
    if (id === 'reason-safe' && isShotLevel()) return ['K5:follow'];
    if (id === 'reason-shortcut' && isShotLevel()) return ['K5:violate'];
    if (id?.startsWith('receiver-')) {
      const player = layout.players.find((candidate) => `receiver-${candidate.number}` === id);
      return [player && passBlockers(layout.players.find((p) => p.role === 'holder'), player, layout.defenders).length === 0 ? 'K1:follow' : 'K1:violate'];
    }
    if (id?.startsWith('zone-')) return [id === 'zone-open' ? 'K2:follow' : 'K2:violate'];
    if (id?.startsWith('shot-')) {
      const window = SHOT_WINDOWS.find((candidate) => `shot-${candidate.id}` === id);
      return [window && isShotWindowOpen(window, layout.defenders) ? 'K5:follow' : 'K5:violate'];
    }
    if (id?.startsWith('cell-')) {
      const cell = DRIBBLE_CELLS.find((candidate) => `cell-${candidate.id}` === id);
      const holder = layout.players.find((p) => p.role === 'holder');
      return [cell && !dribbleBlocker(cell, layout.defenders) && !dribbleSegmentBlocker(holder, cell, layout.defenders) && isAdjacentStep(holder, cell) ? 'K3:follow' : 'K3:violate'];
    }
    if (id === 'reason-safe') return ['K3:explain'];
    if (id === 'reason-shortcut') return ['K3:misconception'];
    return [];
  },
  structureWitness: () => ({ version: 1, fill: 'G06-10-02-L01', routes: [
    { seed: 1, actions: ['start', 'receiver-8', 'zone-open', 'apply-plan', 'finish'] },
    { seed: 2, actions: ['start', 'receiver-8', 'zone-open', 'apply-plan', 'finish', 'next-level', 'cell-mid-left', 'cell-middle-a', 'cell-middle-b', 'cell-middle-c', 'cell-middle-d', 'cell-east-center', 'cell-target', 'finish'] },
    { seed: 3, actions: ['start', 'receiver-8', 'zone-open', 'apply-plan', 'finish', 'next-level', 'cell-mid-left', 'cell-middle-a', 'cell-middle-b', 'cell-middle-c', 'cell-middle-d', 'cell-east-center', 'cell-target', 'finish', 'next-level', 'cell-mid-left', 'cell-mid-pressure-low', 'cell-south-c', 'cell-south-d', 'cell-south-e', 'cell-south-f', 'cell-east-low', 'cell-target', 'finish'] },
    { seed: 4, actions: ['start', 'receiver-8', 'zone-open', 'apply-plan', 'finish', 'next-level', 'cell-mid-left', 'cell-middle-a', 'cell-middle-b', 'cell-middle-c', 'cell-middle-d', 'cell-east-center', 'cell-target', 'finish', 'next-level', 'cell-mid-left', 'cell-mid-pressure-low', 'cell-south-c', 'cell-south-d', 'cell-south-e', 'cell-south-f', 'cell-east-low', 'cell-target', 'reason-safe', 'finish', 'next-level', 'screen-screen-window', 'screen-cut', 'receiver-12', 'apply-plan', 'finish', 'next-level', 'screen-screen-transfer', 'screen-cut', 'receiver-12', 'apply-plan', 'reason-sequence', 'finish', 'next-level', 'shot-high', 'apply-plan', 'reason-safe', 'finish', 'next-level', 'shot-low', 'apply-plan', 'reason-safe', 'finish'] },
  ] }),
};

function applyLearnerNickname(rawNickname) {
  if (typeof rawNickname !== 'string' || rawNickname.length > 24) return;
  // The account nickname is received in memory only; display its first word and
  // never copy it into a save, log, URL, or outgoing game event.
  const candidate = rawNickname.trim().split(/\s+/u)[0]?.slice(0, 24) || '';
  // Accept a short first-name-like token only; never render email/account syntax.
  learnerFirstName = /^[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*$/u.test(candidate) ? candidate : '';
  const holder = layout.players.find((player) => player.id === 'player-1');
  if (holder) holder.name = learnerFirstName || 'Oyuncu 1';
  const holderGroup = holder && playerGroups.get(holder.id);
  if (holderGroup && holder) {
    const label = holderGroup.querySelector('.name');
    if (label) label.textContent = holder.name;
    holderGroup.setAttribute('aria-label', `${holder.name}, ERA takımı, forma ${holder.number}${holder.role === 'holder' ? ', top onda' : ''}`);
  }
  $('learner-greeting').textContent = learnerFirstName ? `${learnerFirstName} · SENİN TAKIMIN` : 'TAKIMININ SONRAKİ HAMLESİ';
}

window.MasalBridge?.on('init', (payload) => applyLearnerNickname(payload?.profile?.nickname));
window.MasalBridge?.on('init', (payload) => {
  soundOn = !payload?.muted;
  $('mute').textContent = soundOn ? 'Ses: Açık' : 'Ses: Kapalı';
  $('mute').setAttribute('aria-pressed', String(soundOn));
  $('mute').setAttribute('aria-label', `Ses efektleri ${soundOn ? 'açık' : 'kapalı'}`);
  if (payload?.savedSnapshot) restoreGameSnapshot(payload.savedSnapshot);
  else if (payload?.startLevelId === HELP_LEVEL_ID && !opening.hidden) startHelpLevel({ phase: payload?.phase });
  else if (payload?.startLevelId === SCREEN_LEVEL_ID && !opening.hidden) startScreenLevel();
  else if (payload?.startLevelId === SHOT_LEVEL_ID && !opening.hidden) startShotLevel();
  else if (payload?.startLevelId === SAFETY_LEVEL_ID && !opening.hidden) startSafetyLevel({ phase: payload?.phase });
  else if (payload?.startLevelId === REVIEW_LEVEL_ID && !opening.hidden) startReviewLevel({ phase: payload?.phase });
  else if (payload?.startLevelId === OPEN_SPACE_LEVEL_ID && !opening.hidden) startOpenSpaceLevel({ phase: payload?.phase });
  else if (payload?.startLevelId === MOVEMENT_LEVEL_ID && !opening.hidden) startMovementLevel({ phase: payload?.phase });
  else if (payload?.startLevelId === TRANSFER_LEVEL_ID && !opening.hidden) startDribbleLevel({ levelId: TRANSFER_LEVEL_ID });
  else if (payload?.startLevelId === DRIBBLE_LEVEL_ID && !opening.hidden) startDribbleLevel();
  else if (payload?.startLevelId === LEVEL_ID && !opening.hidden) startTraining();
});
window.MasalBridge?.on('start', (payload) => {
  if (payload?.levelId === HELP_LEVEL_ID) startHelpLevel({ phase: payload?.phase });
  if (payload?.levelId === SCREEN_LEVEL_ID) startScreenLevel();
  if (payload?.levelId === SHOT_LEVEL_ID) startShotLevel();
  if (payload?.levelId === SAFETY_LEVEL_ID) startSafetyLevel({ phase: payload?.phase });
  if (payload?.levelId === REVIEW_LEVEL_ID) startReviewLevel({ phase: payload?.phase });
  if (payload?.levelId === OPEN_SPACE_LEVEL_ID) startOpenSpaceLevel({ phase: payload?.phase });
  if (payload?.levelId === MOVEMENT_LEVEL_ID) startMovementLevel({ phase: payload?.phase });
  if (payload?.levelId === TRANSFER_LEVEL_ID) startDribbleLevel({ levelId: TRANSFER_LEVEL_ID });
  if (payload?.levelId === DRIBBLE_LEVEL_ID) startDribbleLevel();
  else if (!payload?.levelId || payload.levelId === LEVEL_ID) startTraining();
});
window.MasalBridge?.on('pause', () => { emitSave(); });
window.MasalBridge?.on('resume', () => { if (stage === 'execute') $('next').disabled = false; });
window.MasalBridge?.on('set_muted', (payload) => {
  soundOn = payload?.muted !== true;
  $('mute').textContent = soundOn ? 'Ses: Açık' : 'Ses: Kapalı';
  $('mute').setAttribute('aria-pressed', String(soundOn));
  $('mute').setAttribute('aria-label', `Ses efektleri ${soundOn ? 'açık' : 'kapalı'}`);
});
window.MasalBridge?.emit('ready', { gaVersion: 1, levelIds: [LEVEL_ID, DRIBBLE_LEVEL_ID, TRANSFER_LEVEL_ID, SCREEN_LEVEL_ID, SHOT_LEVEL_ID, SAFETY_LEVEL_ID, REVIEW_LEVEL_ID, OPEN_SPACE_LEVEL_ID, MOVEMENT_LEVEL_ID, HELP_LEVEL_ID] });

// Keep the brand splash brief, but wait for the portable local logo request.
let splashTimer;
function revealOpening() {
  if (splashTimer) return;
  const delay = Math.max(0, 700 - performance.now());
  splashTimer = setTimeout(() => {
    brandLoading.hidden = true;
    opening.hidden = false;
  }, delay);
}
brandLogo.addEventListener('load', revealOpening, { once: true });
brandLogo.addEventListener('error', revealOpening, { once: true });
if (brandLogo.complete) revealOpening();

function startTraining(options = {}) {
  activeLevelId = LEVEL_ID;
  currentPhase = PHASE;
  opening.hidden = true;
  complete.hidden = true;
  training.hidden = false;
  stage = 'receiver'; selected = null; done = false;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  dribbleMoves = 0; dribbleTrace = [];
  completedLevelIds = new Set();
  levelStarted = true;
  hintLevel = 0;
  routeReady = false; selectedZone = null; playToken++;
  layout.players = initialPlayers.map((player) => ({ ...player }));
  layout.defenders = initialDefenders.map((defender) => ({ ...defender }));
  if (learnerFirstName) layout.players[0].name = learnerFirstName;
  $('next').hidden = true; $('reset').hidden = true;
  $('next-level').textContent = 'Yeni taktik: top sürme ↗';
  $('ball-label').textContent = 'Top 4 numarada';
  $('court-mode').textContent = 'PLANLA'; delete $('court-mode').dataset.mode;
  zonesLayer.classList.remove('zones-hidden');
  zonesLayer.querySelector('[data-zone="open"]')?.classList.remove('occupied');
  updateInstruction(); drawBoard();
  announce('Pas alıcısını seç. Önce çizginin savunmacıdan geçip geçmediğine bak.', 'info', options.emitStarted === false ? '' : 'start');
  if (options.emitStarted !== false) emit('level_started', { levelId: LEVEL_ID, phase: PHASE });
  if (options.emitSave !== false) emitSave();
}

function startDribbleLevel(options = {}) {
  activeLevelId = options.levelId === TRANSFER_LEVEL_ID ? TRANSFER_LEVEL_ID : DRIBBLE_LEVEL_ID;
  currentPhase = activeLevelId === TRANSFER_LEVEL_ID ? 'independent' : PHASE;
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = 'dribble'; selected = null; selectedZone = null; done = false; routeReady = false;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  dribbleMoves = 0; dribbleTrace = [{ ...DRIBBLE_START }]; hintLevel = 0; levelStarted = true; playToken++;
  layout.players = initialPlayers.map((player) => ({ ...player }));
  layout.defenders = (activeLevelId === TRANSFER_LEVEL_ID ? DRIBBLE_TRANSFER_DEFENDERS : initialDefenders).map((defender) => ({ ...defender }));
  if (learnerFirstName) layout.players[0].name = learnerFirstName;
  zonesLayer.classList.add('zones-hidden');
  $('example').hidden = activeLevelId === TRANSFER_LEVEL_ID;
  $('next').hidden = true; $('reset').hidden = false;
  $('court-mode').textContent = activeLevelId === TRANSFER_LEVEL_ID ? 'YENİ DİZİLİM · KENDİN ÇÖZ' : 'TOP SÜR · BOŞ ALANI BUL'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce(activeLevelId === TRANSFER_LEVEL_ID ? 'Savunma yer değiştirdi. Örneği kapalı tut: bu yeni dizilimde hedefe bağımsız bir komşu-hücre rotası kur.' : 'Önce top taşıyıcıyı yakındaki boş bir hücreye götür. Kırmızı baskı halkalarına dokunmadan hedefe ilerle.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: activeLevelId, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function startScreenLevel(options = {}) {
  activeLevelId = SCREEN_LEVEL_ID; currentPhase = PHASE;
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = 'screen-place'; selected = null; done = false; routeReady = false; screenPoint = null;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  hintLevel = 0; levelStarted = true; playToken++;
  layout.players = initialPlayers.map((player) => ({ ...player }));
  layout.defenders = SCREEN_DEFENDERS.map((defender) => ({ ...defender }));
  activeScreenSpots = SCREEN_SPOTS;
  zonesLayer.classList.add('zones-hidden'); $('example').hidden = true;
  $('next').hidden = true; $('reset').hidden = false;
  $('court-mode').textContent = 'PERDE → KAT → PAS'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce('Rakip 7, kat oyuncusunu izliyor. Tahtada takip çizgisini kesen perde noktasını seç.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: SCREEN_LEVEL_ID, phase: PHASE });
  if (options.emitSave !== false) emitSave();
}

function startScreenTransfer(options = {}) {
  activeLevelId = SCREEN_LEVEL_ID; currentPhase = 'independent';
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = 'screen-place'; selected = null; done = false; routeReady = false; screenPoint = null;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  hintLevel = 0; levelStarted = true; playToken++;
  layout.players = initialPlayers.map((player) => ({ ...player }));
  layout.defenders = SCREEN_TRANSFER_DEFENDERS.map((defender) => ({ ...defender }));
  activeScreenSpots = SCREEN_TRANSFER_SPOTS;
  zonesLayer.classList.add('zones-hidden'); $('example').hidden = true;
  $('next').hidden = true; $('reset').hidden = false;
  $('court-mode').textContent = 'YENİ DİZİLİM · KENDİN ÇÖZ'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce('Savunma ve takip çizgisi değişti; perde yerleri etiketsiz. Kendi kararınla perdeyi koy, katı ve pası tamamla; sonra nedenini açıkla.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: SCREEN_LEVEL_ID, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function startShotLevel(options = {}) {
  activeLevelId = SHOT_LEVEL_ID;
  currentPhase = options.phase === 'independent' ? 'independent' : PHASE;
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = 'shot-choice'; selected = null; selectedShotWindow = null; shotStrategy = null; done = false; routeReady = false;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  hintLevel = 0; levelStarted = true; playToken++;
  layout.players = initialPlayers.map((player) => ({ ...player, role: player.id === 'player-4' ? 'holder' : undefined }));
  layout.defenders = (currentPhase === 'independent' ? SHOT_TRANSFER_DEFENDERS : SHOT_DEFENDERS).map((defender) => ({ ...defender }));
  zonesLayer.classList.add('zones-hidden'); $('example').hidden = currentPhase === 'independent';
  $('next').hidden = true; $('reset').hidden = false;
  $('court-mode').textContent = currentPhase === 'independent' ? 'YENİ CLOSE-OUT · KENDİN ÇÖZ' : 'ŞUT PENCERESİ · PAS SEÇENEĞİ'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce(currentPhase === 'independent' ? 'Savunmacı karşı pencereye kapandı. Örnek yok: açık şutu ya da engelsiz pası bul ve gerekçelendir.' : 'Close-out alçak pencereyi kapattı. Yüksek pencereyi veya boş 15 numaraya giden pası incele.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: SHOT_LEVEL_ID, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function startSafetyLevel(options = {}) {
  activeLevelId = SAFETY_LEVEL_ID;
  currentPhase = options.phase === 'independent' ? 'independent' : PHASE;
  opening.hidden = true; complete.hidden = true; training.hidden = false;
  stage = currentPhase === 'independent' ? 'safety-inspect' : 'safety-model';
  done = false; routeReady = false; selected = null; selectedZone = null; selectedHazardId = null;
  taskAttempts = { total: 0, correct: 0, independent: 0, hadError: false };
  safetyHazards = SAFETY_SCENARIOS[currentPhase].map((hazard) => ({ ...hazard, status: 'open' }));
  safetyDecoy = SAFETY_DECOYS[currentPhase]; safetyReasonsGiven = new Set(); safetyExampleApplied = false;
  for (const button of safetyReasons.querySelectorAll('button')) button.disabled = false;
  hintLevel = 0; levelStarted = true; playToken++;
  layout.players = initialPlayers.map((player) => ({ ...player }));
  layout.defenders = initialDefenders.map((defender) => ({ ...defender }));
  if (learnerFirstName) layout.players[0].name = learnerFirstName;
  zonesLayer.classList.add('zones-hidden'); $('example').hidden = true;
  $('next').hidden = true; $('reset').hidden = false;
  $('court-mode').textContent = currentPhase === 'independent' ? 'YENİ DÜZEN · RİSKLERİ KENDİN BUL' : 'ÖNCE SAHAYI GÜVENLİ HÂLE GETİR'; $('court-mode').dataset.mode = 'playing';
  updateInstruction(); drawBoard();
  announce(currentPhase === 'independent' ? 'Yeni saha düzeni, örnek kapalı. Oyun başlamadan önce görünen riskleri bul ve önlemini uygula.' : 'Önce çanta örneğine dokun; ekipmanı oyun alanı dışına taşımanın nedenini gör.', 'info', options.emitStarted === false ? '' : 'next-level');
  if (options.emitStarted !== false) emit('level_started', { levelId: SAFETY_LEVEL_ID, phase: currentPhase });
  if (options.emitSave !== false) emitSave();
}

function startNextLevel() {
  if (activeLevelId === LEVEL_ID) startDribbleLevel();
  else if (activeLevelId === DRIBBLE_LEVEL_ID) startDribbleLevel({ levelId: TRANSFER_LEVEL_ID });
  else if (activeLevelId === TRANSFER_LEVEL_ID) startScreenLevel();
  else if (activeLevelId === SCREEN_LEVEL_ID && currentPhase === PHASE) startScreenTransfer();
  else if (activeLevelId === SCREEN_LEVEL_ID && currentPhase === 'independent') startShotLevel();
  else if (activeLevelId === SHOT_LEVEL_ID && currentPhase === PHASE) startShotLevel({ phase: 'independent' });
  else if (activeLevelId === SHOT_LEVEL_ID && currentPhase === 'independent') startSafetyLevel();
  else if (activeLevelId === SAFETY_LEVEL_ID && currentPhase === PHASE) startSafetyLevel({ phase: 'independent' });
  else if (activeLevelId === SAFETY_LEVEL_ID && currentPhase === 'independent') startReviewLevel();
  else if (activeLevelId === REVIEW_LEVEL_ID && currentPhase === PHASE) startReviewLevel({ phase: 'independent' });
  else if (activeLevelId === REVIEW_LEVEL_ID && currentPhase === 'independent') startOpenSpaceLevel();
  else if (activeLevelId === OPEN_SPACE_LEVEL_ID) startMovementLevel();
  else if (activeLevelId === MOVEMENT_LEVEL_ID) startHelpLevel();
  else if (isHelpLevel() && currentPhase === PHASE) startHelpLevel({ phase: 'independent' });
  else if (isHelpLevel()) startTraining();
  else startTraining();
}

$('start').addEventListener('click', startTraining);
$('reason-check').addEventListener('click', (event) => {
  const button = event.target.closest('[data-reason]');
  if (button) isMovementLevel() ? answerMovementReason(button.dataset.reason) : isOpenSpaceLevel() ? answerOpenSpaceRationale(button.dataset.reason) : activeLevelId === LEVEL_ID ? answerPassPlanReason(button.dataset.reason) : isReviewLevel() ? answerReviewReason(button.dataset.reason) : isScreenLevel()
    ? answerScreenReason(button.dataset.reason === 'safe' ? 'sequence' : 'pressure')
    : isShotLevel() ? answerShotReason(button.dataset.reason) : answerTransferReason(button.dataset.reason);
});
$('safety-actions').addEventListener('click', (event) => {
  const button = event.target.closest('[data-safety-action]');
  if (button) applySafetyAction(button.dataset.safetyAction);
});
$('safety-reasons').addEventListener('click', (event) => {
  const button = event.target.closest('[data-safety-reason]');
  if (button) answerSafetyRationale(button.dataset.safetyReason);
});
$('example').addEventListener('click', () => {
  hintLevel = Math.max(hintLevel, 1);
  if (isShotLevel()) {
    emit('hint_used', { levelId: SHOT_LEVEL_ID, taskId: SHOT_TASK_ID, hintLevel });
    const high = SHOT_WINDOWS.find((window) => window.id === 'high');
    const shot = svgNode('path', { class: 'shot-preview', d: `M ${SHOT_START.x} ${SHOT_START.y} Q ${high.x} ${high.y - 30} ${high.x} ${high.y} Q ${(high.x + SHOT_TARGET.x) / 2 + 20} ${high.y - 10} ${SHOT_TARGET.x} ${SHOT_TARGET.y}` });
    shotLayer.append(shot);
    announce('Örnek: rakip alçak pencereyi kapatmış; yüksek pencere açık. Bu yol güvenliyse şut seçilebilir. 15 numaraya giden pası da savunmacılarla karşılaştır. Şimdi kararını sen ver.', 'info');
    return;
  }
  if (activeLevelId === DRIBBLE_LEVEL_ID) {
    emit('hint_used', { levelId: DRIBBLE_LEVEL_ID, taskId: DRIBBLE_TASK_ID, hintLevel });
    routeLayer.replaceChildren();
    for (let i = 1; i < DRIBBLE_EXAMPLE_ROUTE.length; i++) addRoute(DRIBBLE_EXAMPLE_ROUTE[i - 1], DRIBBLE_EXAMPLE_ROUTE[i], 'route-move');
    announce('Örnek rota: merkezdeki boş hücreleri adım adım izleyip rakiplerin baskı halkalarından uzak hedefe ulaşıyor. Şimdi aynı kuralı kendi dokunuşlarınla kur.', 'info');
    return;
  }
  emit('hint_used', { levelId: LEVEL_ID, taskId: TASK_ID, hintLevel });
  const holder = layout.players.find((p) => p.role === 'holder');
  const receiver = layout.players.find((p) => p.id === 'player-2');
  drawRoute(holder, receiver, 'route-pass');
  setTimeout(() => drawRoute(receiver, layout.zones[0], 'route-move'), 550);
  announce('Örnek: 4 numara, araya girmeyecek konumdaki 8 numaraya pas verir. 8 numara savunmacıdan uzak boş alana hareket eder. Şimdi rotayı sen kur.', 'info');
});
$('reset').addEventListener('click', () => isHelpLevel() ? startHelpLevel({ phase: currentPhase }) : isMovementLevel() ? startMovementLevel() : isOpenSpaceLevel() ? startOpenSpaceLevel() : isDribbleLevel() ? startDribbleLevel({ levelId: activeLevelId }) : isScreenLevel() ? currentPhase === 'independent' ? startScreenTransfer() : startScreenLevel() : isShotLevel() ? startShotLevel({ phase: currentPhase }) : isSafetyLevel() ? startSafetyLevel({ phase: currentPhase }) : isReviewLevel() ? startReviewLevel({ phase: currentPhase }) : startTraining());
for (const button of helpActions.querySelectorAll('[data-help-action]')) {
  button.addEventListener('click', () => {
    const action = button.dataset.helpAction;
    if (action === 'advance') advanceHelpDefense();
    else if (action === 'cut') void startHelpCut();
    else if (action === 'wait' && stage === 'help-window') {
      applyHelpMoment('late'); stage = 'help-late';
      emitAttempt('wait-for-recovery', true, null, 'late-frame');
      announce('Geri savunma topu bıraktı ve koşu alanını kapattı. Koşu için önceki yardım anı ile bu dönüş anını karşılaştır.', 'info', 'help-wait');
      updateInstruction(); drawBoard(); emitSave();
    } else if (action === 'retry') retryHelpScenario();
    else if (action === 'apply-pass') void applyHelpPass();
  });
}
$('help-submit-reason').addEventListener('click', submitHelpReason);
$('help-reason-text').addEventListener('input', (event) => { $('help-submit-reason').disabled = event.currentTarget.value.trim().length < 12; });
$('next-level').addEventListener('click', startNextLevel);
$('next').addEventListener('click', () => {
  if (stage === 'execute' || stage === 'shot-apply' || stage === 'review-apply' || stage === 'move-apply') { runCourtAction(); return; }
  if (isReviewLevel() && stage === 'review-model') { applyGaAction('review-begin'); return; }
  if (isSafetyLevel() && stage === 'safety-model-result') {
    stage = 'safety-inspect';
    announce('Şimdi örneği kapatıp yeni sahadaki riskleri kendin bul.', 'info', 'safety-begin');
    updateInstruction(); drawBoard(); emitSave(); return;
  }
  if (!done) { announce(isDribbleLevel() ? 'Önce top taşıyıcıyı boş komşu hücrelerden geçirip hedefe ulaştır.' : 'Önce güvenli pası ve boş hareket alanını seçerek rotayı tamamla.', 'info'); return; }
  if (isHelpLevel()) {
    training.hidden = true; complete.hidden = false;
    $('complete-title').textContent = currentPhase === 'independent' ? 'Yeni diyagramda zamanlamayı uyguladın.' : 'Yardım savunması aralığını kullandın.';
    $('complete-copy').textContent = currentPhase === 'independent'
      ? 'Bu hentbol diyagramı aktarım adayıdır. Oyun bu gözden geçirme bekleyen aday için ustalık kredisi vermez.'
      : 'Tam 5’e 5 basketbol tahtasında savunma yardımını okudun, koşu ve pası uyguladın. Şimdi yeni hentbol diyagramında aynı zamanlama fikrini dene.';
    $('next-level').hidden = currentPhase === 'independent';
    $('next-level').textContent = 'Yeni bağlam: hentbol diyagramı ↗';
    if (currentPhase === 'independent') emit('game_completed', { levelsCompleted: completedLevelIds.size, levelsTotal: 10, mappingStatus: 'candidate_partial_review_required' });
    emitSave(); return;
  }
  if (activeLevelId === LEVEL_ID) {
    training.hidden = true; complete.hidden = false;
    $('complete-title').textContent = 'Takım alan kazandı.';
    $('complete-copy').textContent = 'Güvenli pas ve boş alana koşu, yeni bir pas seçeneği açtı.';
    $('next-level').hidden = false;
    return;
  }
  if (isOpenSpaceLevel()) {
    training.hidden = true; complete.hidden = false;
    $('complete-title').textContent = 'Yeni saha planını kurdun.';
    $('complete-copy').textContent = 'Açık pası ve hareket alanını kurup kanıtladın. İstersen ek taktik tahtası alıştırmasında bir oyuncuyu gerçekten taşıyarak yeni pas hattı aç.';
    $('next-level').hidden = false;
    $('next-level').textContent = 'Ek taktik: hareketle pas hattı aç ↗';
    emitSave(); return;
  }
  training.hidden = true; complete.hidden = false;
  $('complete-title').textContent = isMovementLevel() ? 'Hareketle yeni pas hattı açtın.' : activeLevelId === REVIEW_LEVEL_ID ? 'Taktiği inceleyip onardın.' : activeLevelId === SCREEN_LEVEL_ID ? 'Perde, kat ve pası kurdun.' : activeLevelId === SHOT_LEVEL_ID ? 'Şut penceresini okudun.' : activeLevelId === SAFETY_LEVEL_ID ? 'Görünen saha risklerini denetledin.' : activeLevelId === TRANSFER_LEVEL_ID ? 'Yeni savunmaya göre yol kurdun.' : 'Topu hedefe taşıdın.';
  if (isMovementLevel()) $('replay').focus({ preventScroll: true });
  $('complete-copy').textContent = activeLevelId === REVIEW_LEVEL_ID ? currentPhase === 'independent' && taskAttempts.hadError ? 'Planı düzelttin; bu bağımsız denemede hata olduğu için bağımsız doğruluk kaydı verilmedi. Bu aynı tahta üzerindeki yakın transferdir.' : 'Önerilen taktiği kanıtıyla inceledin, onardın ve uyguladın. Bu aynı-tahta yakın transferidir; yeni bağlam aktarımı değildir.' : activeLevelId === SCREEN_LEVEL_ID ? 'Perde savunmacıyı geciktirdi, kat penceresi açıldı ve pas tamamlandı.' : activeLevelId === SHOT_LEVEL_ID
    ? currentPhase === 'independent' && taskAttempts.hadError ? 'Seçimini düzelttin, ancak bu bağımsız denemede hata bulunduğu için bağımsız doğruluk kaydı verilmedi.' : shotStrategy === 'pass' ? 'Close-out baskı yaparken açık takım arkadaşına güvenli pası seçtin.' : 'Close-out’tan uzak şut penceresini seçip topu potaya gönderdin.' : activeLevelId === TRANSFER_LEVEL_ID
    ? taskAttempts.hadError ? 'Yolu düzelttin. Bu denemede bağımsız doğruluk kaydı verilmedi; yeni savunma düzeniyle tekrar deneyebilirsin.' : 'Yeni savunma düzeninde örnek almadan komşu hücrelerden ilerleyip hedefe ulaştın.'
    : activeLevelId === SAFETY_LEVEL_ID ? currentPhase === 'independent' && taskAttempts.hadError ? 'Önlemleri düzelttin, ancak bu bağımsız denemede hata bulunduğu için bağımsız doğruluk kaydı verilmedi. Gerçek saha denetimini yetişkin yapmalıdır.' : 'Sanal sahadaki risklere önlem uygulayıp gerekçelendirdin. Gerçek saha güvenliğini bir yetişkin denetlemelidir.'
    : 'Top taşıyıcıyı adım adım boş hücrelerden geçirdin ve rakip baskı alanlarından uzak tuttun.';
  $('next-level').hidden = (activeLevelId === SHOT_LEVEL_ID && currentPhase === 'independent') || isMovementLevel();
  if (activeLevelId === DRIBBLE_LEVEL_ID || activeLevelId === TRANSFER_LEVEL_ID) {
    $('next-level').textContent = activeLevelId === TRANSFER_LEVEL_ID ? 'Yeni taktik: perde ve kat ↗' : 'Yeni savunma: kendi rotanı kur ↗';
    emitSave();
    return;
  }
  if (activeLevelId === SCREEN_LEVEL_ID && currentPhase === PHASE) {
    $('next-level').textContent = 'Yeni savunma: perde-kat-pası kendin kur ↗';
    emitSave(); return;
  }
  if (activeLevelId === SCREEN_LEVEL_ID && currentPhase === 'independent') {
    $('next-level').textContent = 'Yeni taktik: şut penceresi ↗';
    emitSave(); return;
  }
  if (isHelpLevel() && currentPhase === PHASE) {
    $('next-level').hidden = false;
    $('next-level').textContent = 'Yeni bağlam: hentbol diyagramı ↗';
    emitSave(); return;
  }
  if (activeLevelId === SHOT_LEVEL_ID && currentPhase === PHASE) {
    $('next-level').textContent = 'Yeni close-out: kendi kararını ver ↗';
    emitSave(); return;
  }
  if (activeLevelId === SHOT_LEVEL_ID && currentPhase === 'independent') {
    $('next-level').hidden = false;
    $('next-level').textContent = 'Yeni görev: oyun öncesi saha denetimi ↗';
    emitSave(); return;
  }
  if (activeLevelId === SAFETY_LEVEL_ID && currentPhase === PHASE) {
    $('next-level').hidden = false;
    $('next-level').textContent = 'Yeni saha düzeni: bağımsız denetle ↗';
    emitSave(); return;
  }
  if (activeLevelId === SAFETY_LEVEL_ID && currentPhase === 'independent') {
    $('next-level').hidden = false; $('next-level').textContent = 'Taktiği incele ve onar ↗'; emitSave(); return;
  }
  if (activeLevelId === REVIEW_LEVEL_ID && currentPhase === PHASE) {
    $('next-level').hidden = false; $('next-level').textContent = 'Yeni savunmada kendin incele ↗'; emitSave(); return;
  }
  if (activeLevelId === REVIEW_LEVEL_ID && currentPhase === 'independent') {
    $('next-level').hidden = false; $('next-level').textContent = 'Yeni bağlam: açık pası kendin kur ↗'; emitSave(); return;
  }
  emit('game_completed', { levelsCompleted: completedLevelIds.size, levelsTotal: 10 });
  emitSave();
});
$('replay').addEventListener('click', () => isMovementLevel() ? startMovementLevel() : isOpenSpaceLevel() ? startOpenSpaceLevel() : isDribbleLevel() ? startDribbleLevel({ levelId: activeLevelId }) : isScreenLevel() ? currentPhase === 'independent' ? startScreenTransfer() : startScreenLevel() : isShotLevel() ? startShotLevel({ phase: currentPhase }) : isSafetyLevel() ? startSafetyLevel({ phase: currentPhase }) : isReviewLevel() ? startReviewLevel({ phase: currentPhase }) : startTraining());
$('home').addEventListener('click', (event) => { event.preventDefault(); training.hidden = true; complete.hidden = true; opening.hidden = false; });
$('mute').addEventListener('click', () => {
  soundOn = !soundOn;
  $('mute').textContent = soundOn ? 'Ses: Açık' : 'Ses: Kapalı';
  $('mute').setAttribute('aria-pressed', String(soundOn));
  $('mute').setAttribute('aria-label', `Ses efektleri ${soundOn ? 'açık' : 'kapalı'}`);
});

// Save state on tab/app backgrounding even when the host command is not available.
document.addEventListener('visibilitychange', () => { if (document.hidden && levelStarted) emitSave(); });

