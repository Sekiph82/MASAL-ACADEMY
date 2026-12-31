const PASS_BLOCK_RADIUS = 42;
const PRESSURE_RADIUS = 58;
const DRIBBLE_TARGET = Object.freeze({ x: 790, y: 280 });
const DRIBBLE_START = Object.freeze({ x: 130, y: 280 });
const SCREEN_SPOTS = Object.freeze([
  { id: 'screen-window', x: 310, y: 370 },
  { id: 'screen-open', x: 310, y: 280 },
]);
const SCREEN_CUT_TARGET = Object.freeze({ id: 'cut-window', x: 430, y: 280 });
const SCREEN_DEFENDERS = Object.freeze([
  { id: 'opponent-1', x: 130, y: 205, name: 'Rakip 1', number: '2', marks: 'player-1' },
  { id: 'opponent-2', x: 407, y: 100, name: 'Rakip 2', number: '5', marks: 'player-2' },
  { id: 'opponent-3', x: 270, y: 340, name: 'Rakip 3', number: '7', marks: 'player-3' },
  { id: 'opponent-4', x: 470, y: 183, name: 'Rakip 4', number: '10', marks: 'player-4' },
  { id: 'opponent-5', x: 470, y: 377, name: 'Rakip 5', number: '11', marks: 'player-5' },
]);
const SCREEN_TRANSFER_SPOTS = Object.freeze([
  { id: 'screen-transfer', x: 300, y: 360 },
  { id: 'screen-transfer-decoy', x: 300, y: 280 },
]);
const SCREEN_TRANSFER_DEFENDERS = Object.freeze(SCREEN_DEFENDERS.map((defender) => defender.id === 'opponent-3' ? { ...defender, x: 250, y: 330 } : defender));
const SHOT_START = Object.freeze({ x: 550, y: 160 });
const SHOT_TARGET = Object.freeze({ x: 790, y: 280 });
const SHOT_WINDOWS = Object.freeze([
  { id: 'high', x: 650, y: 80 },
  { id: 'low', x: 650, y: 200 },
]);
const SHOT_DEFENDERS = Object.freeze([
  { id: 'opponent-1', x: 130, y: 205, name: 'Rakip 1', number: '2', marks: 'player-1' },
  { id: 'opponent-2', x: 407, y: 100, name: 'Rakip 2', number: '5', marks: 'player-2' },
  { id: 'opponent-3', x: 295, y: 360, name: 'Rakip 3', number: '7', marks: 'player-3' },
  { id: 'opponent-4', x: 650, y: 200, name: 'Rakip 4', number: '10', marks: 'player-4' },
  { id: 'opponent-5', x: 470, y: 377, name: 'Rakip 5', number: '11', marks: 'player-5' },
]);
const SHOT_TRANSFER_DEFENDERS = Object.freeze(SHOT_DEFENDERS.map((defender) => defender.id === 'opponent-4' ? { ...defender, y: 80 } : defender));
const SAFETY_SCENARIOS = Object.freeze({
  guided: Object.freeze([
    { id: 'equipment', kind: 'equipment', x: 285, y: 160, label: 'Top çantası oyun alanında', response: 'move-equipment', rationale: 'equipment-clear' },
    { id: 'wet-floor', kind: 'wet-floor', x: 690, y: 390, label: 'Islak zemin', response: 'close-area', rationale: 'wet-notify' },
  ]),
  independent: Object.freeze([
    { id: 'equipment', kind: 'equipment', x: 610, y: 165, label: 'Ekipman oyun çizgisinde', response: 'move-equipment', rationale: 'equipment-clear' },
    { id: 'wet-floor', kind: 'wet-floor', x: 240, y: 405, label: 'Zemin ıslak', response: 'close-area', rationale: 'wet-notify' },
  ]),
});
const SAFETY_DECOYS = Object.freeze({ guided: { id: 'dry-floor', x: 470, y: 450, label: 'Kuru zemin' }, independent: { id: 'clear-boundary', x: 455, y: 125, label: 'Açık oyun sınırı' } });
const SAFETY_STORAGE = Object.freeze({ x: 834, y: 478 });
// Independent L07 transfer keeps the same marked matchups, but shifts the
// actual blocker so learners must re-read the new defense before repairing B.
const REVIEW_TRANSFER_DEFENDERS = Object.freeze(initialReviewDefenders().map((defender) => defender.id === 'opponent-3' ? { ...defender, x: 300, y: 340 } : defender));
const MOVEMENT_PLAYERS = Object.freeze([
  { id: 'player-1', name: 'Oyuncu 1', short: '1', number: '4', x: 130, y: 280, role: 'holder' },
  { id: 'player-2', name: 'Oyuncu 2', short: '2', number: '8', x: 350, y: 160 },
  { id: 'player-3', name: 'Oyuncu 3', short: '3', number: '12', x: 350, y: 400 },
  { id: 'player-4', name: 'Oyuncu 4', short: '4', number: '6', x: 610, y: 150 },
  { id: 'player-5', name: 'Oyuncu 5', short: '5', number: '15', x: 550, y: 400 },
]);
const MOVEMENT_DEFENDERS = Object.freeze([
  { id: 'opponent-1', x: 130, y: 205, name: 'Rakip 1', number: '2', marks: 'player-1' },
  { id: 'opponent-2', x: 300, y: 180, name: 'Rakip 2', number: '5', marks: 'player-2' },
  { id: 'opponent-3', x: 295, y: 360, name: 'Rakip 3', number: '7', marks: 'player-3' },
  { id: 'opponent-4', x: 533, y: 171, name: 'Rakip 4', number: '10', marks: 'player-4' },
  { id: 'opponent-5', x: 470, y: 377, name: 'Rakip 5', number: '11', marks: 'player-5' },
]);
const MOVEMENT_TARGETS = Object.freeze([
  { id: 'open-lane', x: 220, y: 150, label: 'A', safe: true },
  { id: 'covered-lane', x: 720, y: 120, label: 'B', safe: false },
]);
// L10 candidate fixtures model the help-defender commitment window without
// using a countdown. Each state is a visible, turn-based court snapshot.
const HELP_TARGET = Object.freeze({ x: 620, y: 350 });
const HELP_GUIDED_PLAYERS = Object.freeze([
  { id: 'player-1', name: 'Oyuncu 1', short: '1', number: '4', x: 480, y: 280, role: 'holder' },
  { id: 'player-2', name: 'Oyuncu 2', short: '2', number: '8', x: 320, y: 130 },
  { id: 'player-3', name: 'Oyuncu 3', short: '3', number: '12', x: 320, y: 440 },
  { id: 'player-4', name: 'Oyuncu 4', short: '4', number: '6', x: 700, y: 180 },
  { id: 'player-5', name: 'Oyuncu 5', short: '5', number: '15', x: 760, y: 440 },
]);
const HELP_GUIDED_STATES = Object.freeze({
  before: Object.freeze({ players: HELP_GUIDED_PLAYERS, defenders: Object.freeze([
    { id: 'opponent-1', x: 420, y: 220, name: 'Rakip 1', number: '2', marks: 'player-1' },
    { id: 'opponent-2', x: 310, y: 210, name: 'Rakip 2', number: '5', marks: 'player-2' },
    { id: 'opponent-3', x: 310, y: 360, name: 'Rakip 3', number: '7', marks: 'player-3' },
    { id: 'opponent-4', x: 640, y: 235, name: 'Rakip 4', number: '10', marks: 'player-4' },
    { id: 'opponent-5', x: 690, y: 400, name: 'Rakip 5', number: '11', marks: 'player-5' },
  ]) }),
  window: Object.freeze({ players: Object.freeze(HELP_GUIDED_PLAYERS.map((player) => player.id === 'player-1' ? { ...player, x: 520 } : player)), defenders: Object.freeze([
    { id: 'opponent-1', x: 420, y: 220, name: 'Rakip 1', number: '2', marks: 'player-1' },
    { id: 'opponent-2', x: 310, y: 210, name: 'Rakip 2', number: '5', marks: 'player-2' },
    { id: 'opponent-3', x: 310, y: 360, name: 'Rakip 3', number: '7', marks: 'player-3' },
    { id: 'opponent-4', x: 560, y: 220, name: 'Rakip 4', number: '10', marks: 'player-1' },
    { id: 'opponent-5', x: 690, y: 400, name: 'Rakip 5', number: '11', marks: 'player-5' },
  ]) }),
  late: Object.freeze({ players: Object.freeze(HELP_GUIDED_PLAYERS.map((player) => player.id === 'player-1' ? { ...player, x: 520 } : player)), defenders: Object.freeze([
    { id: 'opponent-1', x: 420, y: 220, name: 'Rakip 1', number: '2', marks: 'player-1' },
    { id: 'opponent-2', x: 310, y: 210, name: 'Rakip 2', number: '5', marks: 'player-2' },
    { id: 'opponent-3', x: 310, y: 360, name: 'Rakip 3', number: '7', marks: 'player-3' },
    { id: 'opponent-4', x: 560, y: 220, name: 'Rakip 4', number: '10', marks: 'player-1' },
    { id: 'opponent-5', x: 620, y: 390, name: 'Rakip 5', number: '11', marks: 'player-4' },
  ]) }),
});
const HELP_TRANSFER_TARGET = Object.freeze({ x: 600, y: 320 });
const HELP_TRANSFER_PLAYERS = Object.freeze([
  { id: 'player-1', name: 'Hücumcu A', short: 'A', number: 'A', x: 400, y: 280, role: 'holder' },
  { id: 'player-2', name: 'Hücumcu B', short: 'B', number: 'B', x: 580, y: 180 },
  { id: 'player-3', name: 'Hücumcu C', short: 'C', number: 'C', x: 330, y: 420 },
]);
const HELP_TRANSFER_STATES = Object.freeze({
  before: Object.freeze({ players: HELP_TRANSFER_PLAYERS, defenders: Object.freeze([
    { id: 'opponent-1', x: 340, y: 250, name: 'Savunmacı 1', number: '1', marks: 'player-1' },
    { id: 'opponent-2', x: 620, y: 230, name: 'Savunmacı 2', number: '2', marks: 'player-2' },
  ]) }),
  window: Object.freeze({ players: Object.freeze(HELP_TRANSFER_PLAYERS.map((player) => player.id === 'player-1' ? { ...player, x: 440 } : player)), defenders: Object.freeze([
    { id: 'opponent-1', x: 340, y: 250, name: 'Savunmacı 1', number: '1', marks: 'player-1' },
    { id: 'opponent-2', x: 470, y: 235, name: 'Savunmacı 2', number: '2', marks: 'player-1' },
  ]) }),
  late: Object.freeze({ players: Object.freeze(HELP_TRANSFER_PLAYERS.map((player) => player.id === 'player-1' ? { ...player, x: 440 } : player)), defenders: Object.freeze([
    { id: 'opponent-1', x: 600, y: 360, name: 'Savunmacı 1', number: '1', marks: 'player-2' },
    { id: 'opponent-2', x: 470, y: 235, name: 'Savunmacı 2', number: '2', marks: 'player-1' },
  ]) }),
});
const HELP_ERROR_CODES = Object.freeze(['E_HELP_CUE_MISREAD', 'E_HELP_CUT_EARLY', 'E_HELP_CUT_LATE', 'E_HELP_PASS_BLOCKED', 'E_HELP_EVIDENCE_MISREAD', 'E_HELP_REASON_REVIEW']);
function helpMovementBlocker(from, to, defenders, radius = PRESSURE_RADIUS) { return dribbleSegmentBlocker(from, to, defenders, radius); }
function helpPassBlockers(from, to, defenders, radius = PASS_BLOCK_RADIUS) { return passBlockers(from, to, defenders, radius); }
function initialReviewDefenders() {
  return [
    { id: 'opponent-1', x: 135, y: 205, name: 'Rakip 1', number: '2', marks: 'player-1' },
    { id: 'opponent-2', x: 430, y: 96, name: 'Rakip 2', number: '5', marks: 'player-2' },
    { id: 'opponent-3', x: 278, y: 354, name: 'Rakip 3', number: '7', marks: 'player-3' },
    { id: 'opponent-4', x: 480, y: 170, name: 'Rakip 4', number: '10', marks: 'player-4' },
    { id: 'opponent-5', x: 490, y: 400, name: 'Rakip 5', number: '11', marks: 'player-5' },
  ];
}
function isReviewPassBlocked(start, end, defenders) { return passBlockers(start, end, defenders).length > 0; }
function isCorrectSafetyAction(hazard, action) { return SAFETY_SCENARIOS.guided.find((item) => item.kind === hazard?.kind)?.response === action; }
function isCorrectSafetyRationale(hazard, rationale) { return SAFETY_SCENARIOS.guided.find((item) => item.kind === hazard?.kind)?.rationale === rationale; }
function isShotWindowOpen(window, defenders, radius = 54) {
  return !defenders.some((defender) => Math.hypot(defender.x - window.x, defender.y - window.y) < radius);
}

// Court graph nodes are touch targets. Red nodes are intentionally tappable
// diagnostic choices, but they never advance the ball or award progress.
const DRIBBLE_CELLS = Object.freeze([
  { id: 'north-left', x: 230, y: 220 },
  { id: 'north-mid', x: 330, y: 220 },
  { id: 'north-pressure', x: 410, y: 140 },
  { id: 'mid-left', x: 230, y: 300 },
  { id: 'middle-a', x: 330, y: 300 },
  { id: 'middle-b', x: 430, y: 300 },
  { id: 'middle-c', x: 530, y: 300 },
  { id: 'middle-d', x: 630, y: 300 },
  { id: 'east-center', x: 730, y: 300 },
  { id: 'mid-pressure-low', x: 330, y: 380 },
  { id: 'mid-pressure-high', x: 490, y: 220 },
  { id: 'mid-pressure-right', x: 430, y: 380 },
  { id: 'south-left', x: 230, y: 380 },
  { id: 'south-a', x: 230, y: 480 },
  { id: 'south-b', x: 330, y: 480 },
  { id: 'south-c', x: 430, y: 480 },
  { id: 'south-d', x: 530, y: 480 },
  { id: 'south-e', x: 630, y: 480 },
  { id: 'south-f', x: 730, y: 480 },
  { id: 'east-low', x: 790, y: 380 },
  { id: 'target', ...DRIBBLE_TARGET },
]);

const DRIBBLE_EXAMPLE_ROUTE = Object.freeze([
  DRIBBLE_START,
  DRIBBLE_CELLS.find((cell) => cell.id === 'mid-left'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'middle-a'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'middle-b'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'middle-c'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'middle-d'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'east-center'),
  DRIBBLE_TARGET,
]);
const DRIBBLE_TRANSFER_DEFENDERS = Object.freeze([
  { id: 'opponent-1', x: 130, y: 205, name: 'Rakip 1', number: '2', marks: 'player-1' },
  { id: 'opponent-2', x: 407, y: 100, name: 'Rakip 2', number: '5', marks: 'player-2' },
  { id: 'opponent-3', x: 350, y: 300, name: 'Rakip 3', number: '7', marks: 'player-3' },
  { id: 'opponent-4', x: 470, y: 183, name: 'Rakip 4', number: '10', marks: 'player-4' },
  { id: 'opponent-5', x: 470, y: 377, name: 'Rakip 5', number: '11', marks: 'player-5' },
]);
const DRIBBLE_TRANSFER_ROUTE = Object.freeze([
  DRIBBLE_START,
  DRIBBLE_CELLS.find((cell) => cell.id === 'mid-left'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'mid-pressure-low'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'south-c'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'south-d'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'south-e'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'south-f'),
  DRIBBLE_CELLS.find((cell) => cell.id === 'east-low'),
  DRIBBLE_TARGET,
]);

function distanceToSegment(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared)) : 0;
  return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
}

function passBlockers(start, end, defenders, radius = PASS_BLOCK_RADIUS) {
  return defenders.filter((defender) => distanceToSegment(defender, start, end) < radius);
}

function dribbleBlocker(cell, defenders, radius = PRESSURE_RADIUS) {
  return defenders.find((defender) => Math.hypot(defender.x - cell.x, defender.y - cell.y) < radius) ?? null;
}

function movementZoneBlocker(zone, defenders, radius = PRESSURE_RADIUS) {
  return defenders.find((defender) => Math.hypot(defender.x - zone.x, defender.y - zone.y) < radius) ?? null;
}

function dribbleSegmentBlocker(start, end, defenders, radius = PRESSURE_RADIUS) {
  return defenders.find((defender) => distanceToSegment(defender, start, end) < radius) ?? null;
}

function isAdjacentStep(start, end, maxDistance = 150) {
  const distance = Math.hypot(end.x - start.x, end.y - start.y);
  return distance > 0 && distance <= maxDistance;
}

function isInBounds(point, bounds = { left: 42, top: 42, right: 858, bottom: 518 }) {
  return point.x >= bounds.left && point.x <= bounds.right && point.y >= bounds.top && point.y <= bounds.bottom;
}

function isLegalScreen(spot, defender, cutter) {
  return distanceToSegment(spot, defender, cutter) <= 18
    && Math.hypot(spot.x - defender.x, spot.y - defender.y) >= 30
    && Math.hypot(spot.x - cutter.x, spot.y - cutter.y) >= 30;
}

const LEVELS = Object.freeze([
  { id: 'G06-10-02-L01', errors: ['E_PASS_INTERCEPT', 'E_MOVE_INTO_COVERAGE', 'E_PASS_REASON'] },
  { id: 'G06-10-02-L02', errors: ['E_DRIBBLE_PRESSURE', 'E_DRIBBLE_DISCONNECTED'] },
  { id: 'G06-10-02-L03', errors: ['E_TRANSFER_PRESSURE', 'E_TRANSFER_DISCONNECTED', 'E_TRANSFER_REASON'] },
  { id: 'G06-10-02-L04', errors: ['E_SCREEN_ILLEGAL', 'E_CUT_THROUGH_SCREEN', 'E_PASS_COVERED'] },
  { id: 'G06-10-02-L05', errors: ['E_SHOT_COVERED_WINDOW', 'E_SHOT_PASS_BLOCKED', 'E_SHOT_REASON'] },
  { id: 'G06-10-02-L06', errors: ['E_SAFETY_FALSE_ALARM', 'E_SAFETY_ACTION_MISMATCH', 'E_SAFETY_REASON'] },
  { id: 'G06-10-02-L07', errors: ['E_REVIEW_CHOSE_VALID_PLAN', 'E_REVIEW_MISLOCATED_BLOCKER', 'E_REVIEW_REPAIR_INTERCEPT', 'E_REVIEW_REPAIR_COVERED_SPACE', 'E_REVIEW_REASON'] },
  { id: 'G06-10-02-L08', errors: ['E_OPEN_SPACE_PASS_BLOCKED', 'E_OPEN_SPACE_COVERED', 'E_OPEN_SPACE_REASON'] },
  { id: 'G06-10-02-L09', errors: ['E_MOVE_LANE_BLOCKED', 'E_MOVE_PASS_STILL_BLOCKED', 'E_MOVE_REASON'] },
  { id: 'G06-10-02-L10', errors: HELP_ERROR_CODES },
  { id: 'G06-10-02-L11', errors: ['E_FB_FREE_MISSED', 'E_FB_SAME_LANE', 'E_FB_PASS_EARLY', 'E_FB_PASS_LATE', 'E_FB_FORCED_SHOT', 'E_FB_COVERED_MATE'] },
]);
const ERROR_TO_LEVEL = Object.freeze({
  ...Object.fromEntries(LEVELS.flatMap((level) => level.errors.map((code) => [code, level.id]))),
  E_TRANSFER_PRESSURE: 'G06-10-02-L02',
  E_TRANSFER_DISCONNECTED: 'G06-10-02-L02',
  E_TRANSFER_REASON: 'G06-10-02-L03',
  E_SAFETY_FALSE_ALARM: 'G06-10-02-L06',
  E_SAFETY_ACTION_MISMATCH: 'G06-10-02-L06',
  E_SAFETY_REASON: 'G06-10-02-L06',
  E_REVIEW_CHOSE_VALID_PLAN: 'G06-10-02-L07',
  E_REVIEW_MISLOCATED_BLOCKER: 'G06-10-02-L07',
  E_REVIEW_REPAIR_INTERCEPT: 'G06-10-02-L07',
  E_REVIEW_REPAIR_COVERED_SPACE: 'G06-10-02-L07',
  E_REVIEW_REASON: 'G06-10-02-L07',
  E_MOVE_LANE_BLOCKED: 'G06-10-02-L09',
  E_MOVE_PASS_STILL_BLOCKED: 'G06-10-02-L09',
  E_MOVE_REASON: 'G06-10-02-L09',
  ...Object.fromEntries(HELP_ERROR_CODES.map((code) => [code, 'G06-10-02-L10'])),
});
// One unbroken path: every level (and its two phases) in the order a child plays it.
const STEPS = Object.freeze([
  ['L01', 'guided'], ['L02', 'guided'], ['L03', 'independent'], ['L04', 'guided'], ['L04', 'independent'],
  ['L05', 'guided'], ['L05', 'independent'], ['L06', 'guided'], ['L06', 'independent'], ['L07', 'guided'], ['L07', 'independent'],
  ['L08', 'independent'], ['L09', 'guided'], ['L10', 'guided'], ['L10', 'independent'], ['L11', 'guided'], ['L11', 'independent'],
].map(([level, phase]) => Object.freeze({ levelId: `G06-10-02-${level}`, phase })));
function nextStep(levelId, phase) {
  const at = STEPS.findIndex((step) => step.levelId === levelId && step.phase === phase);
  return at < 0 ? STEPS[0] : STEPS[at + 1] ?? null;
}
// Text of the end screen of each step: [title, copy, label of the button to the next step].
const END_TEXT = Object.freeze({
  'L01:guided': ['Takım alan kazandı.', 'Güvenli pas ve boş alana koşu, yeni bir pas seçeneği açtı.', 'Sırada: top sürme'],
  'L02:guided': ['Topu hedefe taşıdın.', 'Topu baskı halkalarına girmeden, adım adım boş yerlerden sürdün.', 'Sırada: yeni savunmaya karşı'],
  'L03:independent': ['Yeni savunmaya göre yol kurdun.', 'Savunma yer değiştirince rotanı da değiştirdin ve hedefe ulaştın.', 'Sırada: perde ve kat'],
  'L04:guided': ['Perde, kat ve pası kurdun.', 'Perde savunmacıyı geciktirdi, arkadaşın boşa çıktı ve pası aldı.', 'Sırada: perdeyi kendin kur'],
  'L04:independent': ['Perdeyi kendin kurdun.', 'Yeni dizilişte perdeyi, koşuyu ve pası doğru sırayla yaptın.', 'Sırada: şut penceresi'],
  'L05:guided': ['Şut penceresini okudun.', 'Savunmacının kapattığı yeri gördün ve açık seçeneği kullandın.', 'Sırada: kararı kendin ver'],
  'L05:independent': ['Kararı kendin verdin.', 'Savunmacı yer değiştirince sen de kararını değiştirdin.', 'Sırada: maçtan önce saha kontrolü'],
  'L06:guided': ['Sahayı güvenli hâle getirdin.', 'Riskleri buldun ve her biri için doğru önlemi aldın.', 'Sırada: yeni sahayı kendin kontrol et'],
  'L06:independent': ['Sahayı kendin kontrol ettin.', 'Maçtan önce riskleri bulmak herkesi korur. Gerçek sahada bir yetişkine de haber ver.', 'Sırada: taktiği incele ve onar'],
  'L07:guided': ['Taktiği inceleyip onardın.', 'Kesilebilecek pası buldun, yerine açık bir yol kurdun.', 'Sırada: yeni savunmada incele'],
  'L07:independent': ['Planı kendin onardın.', 'Savunma değişse de pası kesen rakibi buldun.', 'Sırada: açık kanadı bul'],
  'L08:independent': ['Yeni saha planını kurdun.', 'Açık pası ve boş kanadı kendin buldun.', 'Sırada: hareketle pas yolu aç'],
  'L09:guided': ['Hareketle yeni pas yolu açtın.', 'Arkadaşın yer değiştirince kapalı görünen hücumda yeni bir pas yolu açıldı.', 'Sırada: yardım savunması'],
  'L10:guided': ['Yardım savunmasını okudun.', 'Rakip yardıma geldiği anda koştun; geri dönen savunmacı yetişemedi.', 'Sırada: aynı fikir hentbol sahasında'],
  'L10:independent': ['Zamanlamayı yeni sahada da tutturdun.', 'Basketbolda öğrendiğin fikri hentbol sahasında kendin kullandın.', 'Sırada: hızlı hücum'],
  'L11:guided': ['Hızlı hücumu sayıya çevirdin.', 'Üçünüz ayrı koridorlara yayıldınız, rakibi üstüne çekip boş arkadaşına pas verdin.', 'Sırada: başka bir savunmaya karşı'],
  'L11:independent': ['Kararı sahada kendin verdin.', 'Fazla oyuncuyu buldun, doğru anda pas verdin ve hücumu bitirdin.', 'Sırada'],
});
const endText = (levelId, phase) => END_TEXT[`${levelId.slice(-3)}:${phase}`];
// "Show me on the court": the defenders nearest to a pass line, route or spot. Ties within 15 units all count.
function closestIds(defenders, path, slack = 15) {
  const far = defenders.map((d) => ({ id: d.id, gap: path.length === 1
    ? Math.hypot(d.x - path[0].x, d.y - path[0].y)
    : Math.min(...path.slice(1).map((point, i) => distanceToSegment(d, path[i], point))) }));
  const best = Math.min(...far.map((item) => item.gap));
  return far.filter((item) => item.gap - best <= slack).map((item) => item.id);
}
// A repeat of a level shows the same play mirrored: up/down, left/right, or both. All distances stay the same,
// so every rule still holds, but every player, spot and right answer moves to another place.
const flipOf = (variant) => ({ x: Math.floor(variant / 2) % 2 ? -1 : 1, y: variant % 2 ? -1 : 1 });
const mirrorPoint = (point, variant) => { const flip = flipOf(variant); return { x: flip.x < 0 ? 900 - point.x : point.x, y: flip.y < 0 ? 560 - point.y : point.y }; };
const needsRepeat = (attempts) => Boolean(attempts?.hadError || attempts?.helped);
// The nickname as the child gave it (both given names), or '' for anything that is not a plain name.
const cleanNickname = (raw) => {
  const name = typeof raw === 'string' ? raw.trim().replace(/\s+/gu, ' ') : '';
  return name.length <= 24 && /^[\p{L}\p{M}]+(?:[ '’\-][\p{L}\p{M}]+)*$/u.test(name) ? name : '';
};
// ---- L11: fast break, three attackers against two rivals who have run back ----
// Basketball fact (FIBA WABC Coaches Manual, Level 1, 2.3.5 "3v2 fast break", see masal.json): the two defenders set up one behind the
// other or side by side; when one commits to the dribbler, a quick pass to a free wing creates the extra player.
const FB_HOOP = Object.freeze({ x: 820, y: 280 });
const FB_FINISH = Object.freeze({ x: 750, y: 300 });
const FB_OPEN_GAP = 90; // a team-mate is free when no rival is closer than this and the pass line is open
const FB_CARRIER_X = Object.freeze([220, 340, 450]); // one rival commits when the ball reaches the last one
const FB_LANES = Object.freeze([{ id: 'top', y: 110, label: 'KANAT' }, { id: 'mid', y: 275, label: 'ORTA' }, { id: 'bottom', y: 440, label: 'KANAT' }]);
// The repeats: another ball carrier, another free player at the start, another defence.
// Six different attacks: other ball carrier, other free player and places at the start, other defence.
const FB_SHAPES = Object.freeze([
  { carrier: 'player-1', free: 2, bias: 'top', start: [[270, 110], [270, 270], [270, 430]], rivals: [{ x: 590, y: 280 }, { x: 720, y: 280 }] },
  { carrier: 'player-2', free: 0, bias: 'bottom', start: [[240, 120], [330, 280], [250, 440]], rivals: [{ x: 610, y: 195 }, { x: 610, y: 365 }] },
  { carrier: 'player-4', free: 1, bias: 'bottom', start: [[330, 110], [220, 280], [330, 450]], rivals: [{ x: 590, y: 250 }, { x: 725, y: 320 }] },
  { carrier: 'player-2', free: 2, bias: 'top', start: [[200, 180], [320, 100], [280, 420]], rivals: [{ x: 600, y: 285 }, { x: 735, y: 240 }] },
  { carrier: 'player-4', free: 0, bias: 'top', start: [[300, 130], [200, 320], [330, 440]], rivals: [{ x: 620, y: 170 }, { x: 600, y: 390 }] },
  { carrier: 'player-1', free: 1, bias: 'bottom', start: [[220, 100], [340, 290], [220, 460]], rivals: [{ x: 585, y: 315 }, { x: 720, y: 230 }] },
]);
const FB_IDS = Object.freeze(['player-1', 'player-2', 'player-4']);
const fbShape = (variant, phase) => FB_SHAPES[(variant + (phase === 'independent' ? 1 : 0)) % FB_SHAPES.length];
const fbTeam = (shape) => ({ carrier: shape.carrier, mates: FB_IDS.filter((id) => id !== shape.carrier) });
const fbNearest = (rivals, point) => rivals.reduce((best, rival) => Math.hypot(rival.x - point.x, rival.y - point.y) < Math.hypot(best.x - point.x, best.y - point.y) ? rival : best);
function fbFindSetup(shape) {
  const attackers = FB_IDS.map((id, i) => ({ id, x: shape.start[i][0], y: shape.start[i][1] }));
  const marked = attackers.filter((_, i) => i !== shape.free);
  const defenders = marked.map((a, i) => ({ id: `opponent-${i + 1}`, x: a.x + 85, y: a.y + (a.y < 280 ? 20 : -20), marks: a.id }));
  return { attackers, defenders, free: attackers[shape.free].id };
}
const fbRivals = (shape) => shape.rivals.map((rival, i) => ({ id: `opponent-${i + 1}`, ...rival }));
function fbLaneSetup(shape, lanes) {
  const team = fbTeam(shape);
  const attackers = [team.carrier, ...team.mates].map((id, i) => {
    const lane = FB_LANES.find((l) => l.id === lanes[id]);
    return lane ? { id, x: id === team.carrier ? 220 : 300, y: lane.y } : { id, x: 110, y: [150, 280, 410][i] };
  });
  return { attackers, defenders: fbRivals(shape) };
}
const fbLaneCrowd = (laneId) => ({ x: 370, y: FB_LANES.find((l) => l.id === laneId).y });
function fbDrive(shape, lanes, at) {
  const team = fbTeam(shape);
  const laneY = (id) => FB_LANES.find((l) => l.id === lanes[id]).y;
  const spot = (id, x) => ({ id, x: id === team.carrier ? x : x + 110, y: laneY(id) });
  const committed = at >= FB_CARRIER_X.length - 1;
  const attackers = [team.carrier, ...team.mates].map((id) => spot(id, FB_CARRIER_X[at]));
  // Who comes to the ball and whom the other rival then covers depends on the lanes chosen.
  const end = FB_CARRIER_X[FB_CARRIER_X.length - 1];
  const carrier = spot(team.carrier, end);
  const rivals = fbRivals(shape);
  const gap = (r) => Math.hypot(r.x - carrier.x, r.y - carrier.y);
  const first = Math.abs(gap(rivals[0]) - gap(rivals[1])) < 1
    ? rivals.find((r) => (r.y < 280) === (shape.bias === 'bottom')) : fbNearest(rivals, carrier);
  const second = rivals.find((r) => r !== first);
  const coveredId = lanes[team.carrier] === 'mid' ? team.mates.find((id) => lanes[id] === shape.bias) ?? team.mates[0] : team.mates.find((id) => lanes[id] === 'mid') ?? team.mates[0];
  const covered = spot(coveredId, end);
  const defenders = !committed ? rivals : rivals.map((r) => r === first
    ? { ...r, x: carrier.x + 80, y: carrier.y }
    : { ...r, x: covered.x + 50, y: covered.y + (covered.y < 280 ? 25 : -25) });
  const open = committed ? attackers.filter((a) => a.id !== team.carrier && Math.hypot(...((r) => [r.x - a.x, r.y - a.y])(fbNearest(defenders, a))) >= FB_OPEN_GAP && !passBlockers(carrier, a, defenders).length) : [];
  return { attackers, defenders, stopper: first.id, helper: second.id, free: open[0]?.id ?? null, open: open.map((a) => a.id) };
}
// null = good pass; otherwise why it fails. Judged from the positions, never from a fixed answer.
function fbJudgePass(shape, lanes, at, receiverId) {
  if (at < FB_CARRIER_X.length - 1) return 'E_FB_PASS_EARLY';
  return fbDrive(shape, lanes, at).open.includes(receiverId) ? null : 'E_FB_COVERED_MATE';
}
const FB_ERROR_CODES = Object.freeze(['E_FB_FREE_MISSED', 'E_FB_SAME_LANE', 'E_FB_PASS_EARLY', 'E_FB_PASS_LATE', 'E_FB_FORCED_SHOT', 'E_FB_COVERED_MATE']);
const GAME_RULES = Object.freeze({
  FB_HOOP, FB_FINISH, FB_OPEN_GAP, FB_CARRIER_X, FB_LANES, FB_SHAPES, FB_ERROR_CODES, fbShape, fbTeam, fbNearest, fbFindSetup, fbLaneSetup, fbLaneCrowd, fbDrive, fbJudgePass,
  cleanNickname,
  flipOf, mirrorPoint, needsRepeat,
  closestIds,
  STEPS, nextStep, END_TEXT, endText,
  PASS_BLOCK_RADIUS, PRESSURE_RADIUS, DRIBBLE_TARGET, DRIBBLE_START, DRIBBLE_CELLS, DRIBBLE_EXAMPLE_ROUTE,
  SCREEN_SPOTS, SCREEN_CUT_TARGET, SCREEN_DEFENDERS, SCREEN_TRANSFER_SPOTS, SCREEN_TRANSFER_DEFENDERS, isLegalScreen,
  SHOT_START, SHOT_TARGET, SHOT_WINDOWS, SHOT_DEFENDERS, SHOT_TRANSFER_DEFENDERS, isShotWindowOpen,
  SAFETY_SCENARIOS, SAFETY_DECOYS, SAFETY_STORAGE, isCorrectSafetyAction, isCorrectSafetyRationale,
  REVIEW_TRANSFER_DEFENDERS, isReviewPassBlocked,
  MOVEMENT_PLAYERS, MOVEMENT_DEFENDERS, MOVEMENT_TARGETS,
  HELP_TARGET, HELP_GUIDED_PLAYERS, HELP_GUIDED_STATES, HELP_TRANSFER_TARGET, HELP_TRANSFER_PLAYERS, HELP_TRANSFER_STATES, HELP_ERROR_CODES, helpMovementBlocker, helpPassBlockers,
  DRIBBLE_TRANSFER_DEFENDERS, DRIBBLE_TRANSFER_ROUTE,
  distanceToSegment, passBlockers, dribbleBlocker, movementZoneBlocker, dribbleSegmentBlocker, isAdjacentStep, isInBounds, LEVELS, ERROR_TO_LEVEL,
  SCAFFOLD: undefined,
});
(typeof window === 'undefined' ? globalThis : window).GAME_RULES = GAME_RULES;
