import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import '../../../games/grade-06/G06-10-02/game/rules.js';

const { DRIBBLE_CELLS, DRIBBLE_EXAMPLE_ROUTE, DRIBBLE_START, DRIBBLE_TARGET, DRIBBLE_TRANSFER_DEFENDERS, DRIBBLE_TRANSFER_ROUTE, SCREEN_SPOTS, SCREEN_DEFENDERS, SCREEN_TRANSFER_SPOTS, SCREEN_TRANSFER_DEFENDERS, SHOT_START, SHOT_WINDOWS, SHOT_DEFENDERS, SHOT_TRANSFER_DEFENDERS, SAFETY_SCENARIOS, SAFETY_DECOYS, REVIEW_TRANSFER_DEFENDERS, MOVEMENT_PLAYERS, MOVEMENT_DEFENDERS, MOVEMENT_TARGETS, HELP_TARGET, HELP_GUIDED_PLAYERS, HELP_GUIDED_STATES, HELP_TRANSFER_TARGET, HELP_TRANSFER_PLAYERS, HELP_TRANSFER_STATES, HELP_ERROR_CODES, helpMovementBlocker, helpPassBlockers, isCorrectSafetyAction, isCorrectSafetyRationale, isShotWindowOpen, isLegalScreen, isReviewPassBlocked, dribbleBlocker, movementZoneBlocker, dribbleSegmentBlocker, isAdjacentStep, isInBounds, passBlockers } = (globalThis as any).GAME_RULES;

const DIR = join(process.cwd(), 'games/grade-06/G06-10-02');
const defenders = [
  { id: 'opponent-1', x: 130, y: 205, number: '2', marks: 'player-1' },
  { id: 'opponent-2', x: 407, y: 100, number: '5', marks: 'player-2' },
  { id: 'opponent-3', x: 295, y: 360, number: '7', marks: 'player-3' },
  { id: 'opponent-4', x: 470, y: 183, number: '10', marks: 'player-4' },
  { id: 'opponent-5', x: 470, y: 377, number: '11', marks: 'player-5' },
];

describe('Basketbol Koçu court rules', () => {
  it('maps the new L01 pass-plan rationale error back to L01 without changing its candidate outcomes', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    const level = manifest.levels.find((item: any) => item.levelId === 'G06-10-02-L01');
    expect(level.errorCodes).toContain('E_PASS_REASON');
    expect(manifest.errorToLevel.E_PASS_REASON).toBe(level.levelId);
    expect(level.outcomeIds).toEqual(['G6-BES-15', 'G6-BES-17']);
  });

  it('maps L09 as a partial BES.6.5.4 candidate and makes a five-on-five move open one blocked-vs-safe passing contrast', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    const level = manifest.levels.find((item: any) => item.levelId === 'G06-10-02-L09');
    expect(level.mappingStatus).toBe('candidate_partial');
    expect(level.outcomeIds).toEqual(['G6-BES-17']);
    expect(level.scopeNote).toMatch(/not .*full outcome mastery/i);
    expect(MOVEMENT_PLAYERS).toHaveLength(5);
    expect(MOVEMENT_DEFENDERS).toHaveLength(5);
    const holder = MOVEMENT_PLAYERS.find((player: any) => player.role === 'holder');
    const mover = MOVEMENT_PLAYERS.find((player: any) => player.id === 'player-4');
    const safe = MOVEMENT_TARGETS.find((target: any) => target.safe);
    const blocked = MOVEMENT_PLAYERS.find((player: any) => player.id === 'player-3');
    expect(passBlockers(holder, safe, MOVEMENT_DEFENDERS)).toEqual([]);
    expect(passBlockers(holder, blocked, MOVEMENT_DEFENDERS).map((item: any) => item.number)).toContain('7');
    expect(passBlockers(holder, mover, MOVEMENT_DEFENDERS).map((item: any) => item.number)).toContain('10');
    const guardedPlayers = MOVEMENT_PLAYERS.map((player: any) => {
      const defender = MOVEMENT_DEFENDERS.find((candidate: any) => candidate.marks === player.id);
      return { player: player.id, distance: Math.hypot(defender.x - player.x, defender.y - player.y) };
    });
    expect(guardedPlayers).toHaveLength(5);
    expect(guardedPlayers.every((pair: any) => pair.distance <= 90)).toBe(true);
    const coveredTarget = MOVEMENT_TARGETS.find((target: any) => target.id === 'covered-lane');
    expect(passBlockers(holder, coveredTarget, MOVEMENT_DEFENDERS).map((item: any) => item.number)).toContain('10');
  });

  it('keeps L10 as review-required and proves distinct 5v5 timing and 3v2 transfer geometry', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    const level = manifest.levels.find((item: any) => item.levelId === 'G06-10-02-L10');
    expect(level.mappingStatus).toBe('candidate_partial_review_required');
    expect(level.outcomeIds).toEqual(['G6-BES-15']);
    expect(level.scopeNote).toMatch(/require PE\/curriculum specialist review/i);
    expect(HELP_GUIDED_PLAYERS).toHaveLength(5);
    expect(HELP_GUIDED_STATES.before.defenders).toHaveLength(5);
    expect(HELP_TRANSFER_PLAYERS).toHaveLength(3);
    expect(HELP_TRANSFER_STATES.before.defenders).toHaveLength(2);
    const guidedRunner = HELP_GUIDED_PLAYERS.find((player: any) => player.id === 'player-4');
    const transferRunner = HELP_TRANSFER_PLAYERS.find((player: any) => player.id === 'player-2');
    expect(helpMovementBlocker(guidedRunner, HELP_TARGET, HELP_GUIDED_STATES.before.defenders)?.id).toBe('opponent-4');
    expect(helpMovementBlocker(guidedRunner, HELP_TARGET, HELP_GUIDED_STATES.window.defenders)).toBeNull();
    expect(helpMovementBlocker(guidedRunner, HELP_TARGET, HELP_GUIDED_STATES.late.defenders)?.id).toBe('opponent-5');
    expect(helpMovementBlocker(transferRunner, HELP_TRANSFER_TARGET, HELP_TRANSFER_STATES.before.defenders)?.id).toBe('opponent-2');
    expect(helpMovementBlocker(transferRunner, HELP_TRANSFER_TARGET, HELP_TRANSFER_STATES.window.defenders)).toBeNull();
    expect(helpMovementBlocker(transferRunner, HELP_TRANSFER_TARGET, HELP_TRANSFER_STATES.late.defenders)?.id).toBe('opponent-1');
    expect(HELP_ERROR_CODES).toHaveLength(6);
    for (const code of HELP_ERROR_CODES) expect(manifest.errorToLevel[code]).toBe(level.levelId);
    expect(helpPassBlockers(HELP_GUIDED_STATES.window.players[0], HELP_TARGET, HELP_GUIDED_STATES.window.defenders)).toEqual([]);
  });

  it('maps the virtual pre-play audit to a partial candidate and keeps its three errors on L06', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    const level = manifest.levels.find((item: any) => item.levelId === 'G06-10-02-L06');
    expect(level.outcomeIds).toEqual(['G6-BES-14']);
    expect(level.mappingStatus).toBe('candidate_partial');
    expect(level.scopeNote).toMatch(/not evidence of physical safety mastery/i);
    for (const code of ['E_SAFETY_FALSE_ALARM', 'E_SAFETY_ACTION_MISMATCH', 'E_SAFETY_REASON']) expect(manifest.errorToLevel[code]).toBe(level.levelId);
  });

  it('maps L07 to a partial BES.6.5.4 candidate with distinct diagnostic and repair errors', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    const level = manifest.levels.find((item: any) => item.levelId === 'G06-10-02-L07');
    expect(level.outcomeIds).toEqual(['G6-BES-17']);
    expect(level.mappingStatus).toBe('candidate_partial');
    expect(level.scopeNote).toMatch(/near transfer only/i);
    for (const code of ['E_REVIEW_CHOSE_VALID_PLAN', 'E_REVIEW_MISLOCATED_BLOCKER', 'E_REVIEW_REPAIR_INTERCEPT', 'E_REVIEW_REPAIR_COVERED_SPACE', 'E_REVIEW_REASON']) expect(manifest.errorToLevel[code]).toBe(level.levelId);
  });

  it('maps L08 errors to a partial same-board independent candidate and retains a safe receiver in its changed layout', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    const level = manifest.levels.find((item: any) => item.levelId === 'G06-10-02-L08');
    expect(level.phase).toBe('independent');
    expect(level.mappingStatus).toBe('candidate_partial');
    expect(level.scopeNote).toMatch(/same-board changed-arrangement near transfer only/i);
    for (const code of ['E_OPEN_SPACE_PASS_BLOCKED', 'E_OPEN_SPACE_COVERED', 'E_OPEN_SPACE_REASON']) expect(manifest.errorToLevel[code]).toBe(level.levelId);
    const players = [
      { id: 'player-2', x: 390, y: 125 }, { id: 'player-3', x: 390, y: 435 },
      { id: 'player-4', x: 640, y: 140 }, { id: 'player-5', x: 640, y: 420 },
    ];
    const defenders = [
      { id: 'opponent-1', x: 145, y: 185 }, { id: 'opponent-2', x: 280, y: 130 },
      { id: 'opponent-3', x: 350, y: 395 }, { id: 'opponent-4', x: 560, y: 165 }, { id: 'opponent-5', x: 555, y: 390 },
    ];
    expect(passBlockers({ x: 145, y: 280 }, players[0], defenders)).toEqual([]);
    expect(passBlockers({ x: 145, y: 280 }, players[1], defenders).map((item: any) => item.id)).toContain('opponent-3');
    const source = readFileSync(join(DIR, 'game/game.js'), 'utf8');
    expect(source).toContain("stage = 'open-space-reason'");
    expect(source).toContain('answerOpenSpaceRationale');
  });

  it('evaluates L08 open movement zones from visible defender reach', () => {
    const defenders = [
      { number: '2', x: 145, y: 185 }, { number: '5', x: 280, y: 130 },
      { number: '7', x: 350, y: 395 }, { number: '10', x: 560, y: 165 }, { number: '11', x: 555, y: 390 },
    ];
    expect(movementZoneBlocker({ id: 'open', x: 785, y: 280 }, defenders)).toBeNull();
    expect(movementZoneBlocker({ id: 'covered', x: 500, y: 390 }, defenders)?.number).toBe('11');
    expect(movementZoneBlocker({ x: 500, y: 390 }, defenders, 54)).toBeNull();
  });

  it('requires evidence for the flawed pass and keeps the repair line open in both layouts', () => {
    const holder = { x: 130, y: 280 };
    const valid = { x: 350, y: 160 };
    const flawed = { x: 350, y: 400 };
    expect(isReviewPassBlocked(holder, flawed, defenders)).toBe(true);
    expect(passBlockers(holder, flawed, defenders).map((d: any) => d.id)).toContain('opponent-3');
    expect(isReviewPassBlocked(holder, valid, defenders)).toBe(false);
    expect(isReviewPassBlocked(holder, flawed, REVIEW_TRANSFER_DEFENDERS)).toBe(true);
    expect(isReviewPassBlocked(holder, valid, REVIEW_TRANSFER_DEFENDERS)).toBe(false);
    expect(REVIEW_TRANSFER_DEFENDERS.find((defender: any) => defender.id === 'opponent-3')).toMatchObject({ x: 300, y: 340, marks: 'player-3' });
    expect(REVIEW_TRANSFER_DEFENDERS.find((defender: any) => defender.id === 'opponent-3')).not.toMatchObject({ x: 278, y: 354 });
    const source = readFileSync(join(DIR, 'game/game.js'), 'utf8');
    expect(source).toContain("stage = 'review-evidence'");
    expect(source).toContain("stage = 'review-repair'");
    expect(source).toContain("stage = 'review-reason'");
  });

  it('uses different deterministic hazard layouts and prevents only with a matching action and rationale', () => {
    expect(SAFETY_SCENARIOS.guided.map((item: any) => item.kind)).toEqual(['equipment', 'wet-floor']);
    expect(SAFETY_SCENARIOS.independent.map((item: any) => item.x)).not.toEqual(SAFETY_SCENARIOS.guided.map((item: any) => item.x));
    expect(SAFETY_DECOYS.guided.id).not.toBe(SAFETY_DECOYS.independent.id);
    const equipment = SAFETY_SCENARIOS.guided[0]; const wet = SAFETY_SCENARIOS.guided[1];
    expect(isCorrectSafetyAction(equipment, 'move-equipment')).toBe(true);
    expect(isCorrectSafetyAction(equipment, 'close-area')).toBe(false);
    expect(isCorrectSafetyAction(wet, 'close-area')).toBe(true);
    expect(isCorrectSafetyAction(wet, 'move-equipment')).toBe(false);
    expect(isCorrectSafetyRationale(equipment, 'equipment-clear')).toBe(true);
    expect(isCorrectSafetyRationale(wet, 'equipment-clear')).toBe(false);
  });
  it('renders five attackers and five defenders with one explicit marking link each', () => {
    const source = readFileSync(join(DIR, 'game/game.js'), 'utf8');
    expect((source.match(/marks: 'player-/g) ?? [])).toHaveLength(10);
    expect((source.match(/id: 'player-[1-5]'/g) ?? [])).toHaveLength(10);
    expect((source.match(/id: 'opponent-[1-5]'/g) ?? [])).toHaveLength(10);
  });

  it('uses the same straight line for the safe pass and each matching defender intersection', () => {
    const players = [
      { id: 'player-2', x: 350, y: 160 },
      { id: 'player-3', x: 350, y: 400 },
      { id: 'player-4', x: 550, y: 160 },
      { id: 'player-5', x: 550, y: 400 },
    ];
    const actual = players.map((player) => passBlockers({ x: 130, y: 280 }, player, defenders).map((d) => d.id));
    expect(actual[0]).toEqual([]);
    expect(actual[1]).toContain('opponent-3');
    expect(actual[2]).toContain('opponent-4');
    expect(actual[3]).toContain('opponent-5');
    expect(readFileSync(join(DIR, 'game/game.js'), 'utf8')).toContain('d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`');
  });

  it('names the actual defender and the player that defender marks in interception feedback', () => {
    const source = readFileSync(join(DIR, 'game/game.js'), 'utf8');
    expect(source).toContain('forma ${defender.number} (${defender.name}, ${layout.players.find((candidate) => candidate.id === defender.marks)?.number ??');
    expect(source).toContain('Bu savunmacı araya girip topu kesebilir');
  });

  it('keeps the dribble example in bounds, adjacent, outside all five pressure rings, and connected to its target', () => {
    expect(DRIBBLE_EXAMPLE_ROUTE[0]).toEqual(DRIBBLE_START);
    expect(DRIBBLE_EXAMPLE_ROUTE.at(-1)).toEqual(DRIBBLE_TARGET);
    expect(isAdjacentStep(DRIBBLE_START, DRIBBLE_START)).toBe(false);
    for (const point of DRIBBLE_EXAMPLE_ROUTE) {
      expect(isInBounds(point), JSON.stringify(point)).toBe(true);
      expect(dribbleBlocker(point, defenders), JSON.stringify(point)).toBeNull();
    }
    for (let i = 1; i < DRIBBLE_EXAMPLE_ROUTE.length; i++) {
      expect(isAdjacentStep(DRIBBLE_EXAMPLE_ROUTE[i - 1], DRIBBLE_EXAMPLE_ROUTE[i])).toBe(true);
      expect(dribbleSegmentBlocker(DRIBBLE_EXAMPLE_ROUTE[i - 1], DRIBBLE_EXAMPLE_ROUTE[i], defenders)).toBeNull();
    }
  });

  it('rejects L03 movement segments that cross a defender pressure ring and keeps its changed-layout route clear', () => {
    const northMid = DRIBBLE_CELLS.find((cell) => cell.id === 'north-mid')!;
    const middleB = DRIBBLE_CELLS.find((cell) => cell.id === 'middle-b')!;
    expect(dribbleBlocker(northMid, DRIBBLE_TRANSFER_DEFENDERS)).toBeNull();
    expect(dribbleBlocker(middleB, DRIBBLE_TRANSFER_DEFENDERS)).toBeNull();
    expect(isAdjacentStep(northMid, middleB)).toBe(true);
    expect(dribbleSegmentBlocker(northMid, middleB, DRIBBLE_TRANSFER_DEFENDERS)?.number).toBe('7');

    expect(DRIBBLE_TRANSFER_ROUTE.length).toBe(9);
    for (let i = 1; i < DRIBBLE_TRANSFER_ROUTE.length; i++) {
      const start = DRIBBLE_TRANSFER_ROUTE[i - 1];
      const end = DRIBBLE_TRANSFER_ROUTE[i];
      expect(isAdjacentStep(start, end)).toBe(true);
      expect(dribbleBlocker(end, DRIBBLE_TRANSFER_DEFENDERS)).toBeNull();
      expect(dribbleSegmentBlocker(start, end, DRIBBLE_TRANSFER_DEFENDERS)).toBeNull();
    }
  });

  it('gives pressure and disconnected moves different deterministic feedback codes', () => {
    const pressure = DRIBBLE_CELLS.find((cell) => cell.id === 'north-pressure')!;
    expect(dribbleBlocker(pressure, defenders)?.id).toBe('opponent-2');
    expect(isAdjacentStep(DRIBBLE_START, pressure)).toBe(false);
    const distant = { x: 730, y: 480 };
    expect(isAdjacentStep(DRIBBLE_START, distant)).toBe(false);
    expect(isInBounds({ x: 870, y: 280 })).toBe(false);
    const source = readFileSync(join(DIR, 'game/game.js'), 'utf8');
    expect(source).toContain("'E_DRIBBLE_PRESSURE'");
    expect(source).toContain("'E_DRIBBLE_DISCONNECTED'");
  });

  it('has a distinct independent route for the changed defender arrangement', () => {
    const centralCorridor = DRIBBLE_CELLS.find((cell) => cell.id === 'middle-a')!;
    expect(dribbleBlocker(centralCorridor, DRIBBLE_TRANSFER_DEFENDERS)?.number).toBe('7');
    expect(DRIBBLE_TRANSFER_ROUTE.at(-1)).toEqual(DRIBBLE_TARGET);
    expect(DRIBBLE_TRANSFER_ROUTE).not.toEqual(DRIBBLE_EXAMPLE_ROUTE);
    for (let i = 0; i < DRIBBLE_TRANSFER_ROUTE.length; i++) {
      const point = DRIBBLE_TRANSFER_ROUTE[i];
      expect(isInBounds(point), JSON.stringify(point)).toBe(true);
      expect(dribbleBlocker(point, DRIBBLE_TRANSFER_DEFENDERS), JSON.stringify(point)).toBeNull();
      if (i) expect(isAdjacentStep(DRIBBLE_TRANSFER_ROUTE[i - 1], point)).toBe(true);
    }
  });

  it('accepts a screen on the defender tracking line and rejects a decoy point', () => {
    const cutter = { x: 350, y: 400 };
    const shadow = SCREEN_DEFENDERS.find((defender: any) => defender.id === 'opponent-3');
    expect(isLegalScreen(SCREEN_SPOTS.find((spot: any) => spot.id === 'screen-window'), shadow, cutter)).toBe(true);
    expect(isLegalScreen(SCREEN_SPOTS.find((spot: any) => spot.id === 'screen-open'), shadow, cutter)).toBe(false);
  });

  it('changes the independent screen placement when the shadow defender moves', () => {
    const cutter = { x: 350, y: 400 };
    const defender = SCREEN_TRANSFER_DEFENDERS.find((candidate: any) => candidate.id === 'opponent-3');
    expect(isLegalScreen(SCREEN_TRANSFER_SPOTS.find((spot: any) => spot.id === 'screen-transfer'), defender, cutter)).toBe(true);
    expect(isLegalScreen(SCREEN_TRANSFER_SPOTS.find((spot: any) => spot.id === 'screen-transfer-decoy'), defender, cutter)).toBe(false);
    expect(defender).not.toEqual(SCREEN_DEFENDERS.find((candidate: any) => candidate.id === 'opponent-3'));
  });

  it('uses the current close-out to select the open shot window and keeps the pass lane safe', () => {
    const high = SHOT_WINDOWS.find((window: any) => window.id === 'high');
    const low = SHOT_WINDOWS.find((window: any) => window.id === 'low');
    expect(isShotWindowOpen(high, SHOT_DEFENDERS)).toBe(true);
    expect(isShotWindowOpen(low, SHOT_DEFENDERS)).toBe(false);
    expect(isShotWindowOpen(high, SHOT_TRANSFER_DEFENDERS)).toBe(false);
    expect(isShotWindowOpen(low, SHOT_TRANSFER_DEFENDERS)).toBe(true);
    expect(passBlockers(SHOT_START, { x: 550, y: 400 }, SHOT_DEFENDERS)).toEqual([]);
  });

  it('declares eleven authored levels including unmapped enrichment and maps each live error', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    expect(manifest.status).toBe('in_development');
    expect(manifest.curriculumStatus).toBe('partially_verified');
    expect(manifest.levels.map((level: { levelId: string }) => level.levelId)).toEqual(['G06-10-02-L01', 'G06-10-02-L02', 'G06-10-02-L03', 'G06-10-02-L04', 'G06-10-02-L05', 'G06-10-02-L06', 'G06-10-02-L07', 'G06-10-02-L08', 'G06-10-02-L09', 'G06-10-02-L10', 'G06-10-02-L11']);
    for (const level of manifest.levels) for (const code of level.errorCodes) expect(manifest.errorToLevel[code]).toMatch(/^G06-10-02-L(0[1-9]|10|11)$/);
    expect(manifest.levels.find((level: { levelId: string }) => level.levelId === 'G06-10-02-L03')?.phase).toBe('independent');
  });
});

describe('Basketbol Koçu path', () => {
  const R = (globalThis as any).GAME_RULES;
  const game = readFileSync(join(DIR, 'game/game.js'), 'utf8');
  it('leads from L01 through every level with no dead end and no jump', () => {
    const seen: string[] = [];
    let step = R.STEPS[0];
    while (step) { seen.push(step.levelId); expect(R.endText(step.levelId, step.phase)?.length).toBe(3); step = R.nextStep(step.levelId, step.phase); }
    expect([...new Set(seen)]).toEqual(R.LEVELS.map((level: any) => level.id));
    expect(R.nextStep('G06-10-02-L09', 'guided').levelId).toBe('G06-10-02-L10');
    expect(game).not.toContain("|| isMovementLevel();");
  });
  it('gives L09 its own end text, not the dribble text', () => {
    expect(R.endText('G06-10-02-L09', 'guided').join(' ')).toMatch(/pas yolu/);
    expect(R.endText('G06-10-02-L09', 'guided').join(' ')).not.toMatch(/sür|hücre/);
  });
  it('sends only the fields the host accepts when the game ends', () => {
    expect(game).toContain("emit('game_completed', { levelsCompleted: completedLevelIds.size, levelsTotal: LEVELS.length });");
    expect(game).not.toContain('mappingStatus:');
  });
});

describe('Basketbol Koçu reasons are shown on the court', () => {
  const R = (globalThis as any).GAME_RULES;
  const html = readFileSync(join(DIR, 'game/index.html'), 'utf8');
  const game = readFileSync(join(DIR, 'game/game.js'), 'utf8');
  it('has no two-option reason buttons and no free text box', () => {
    expect(html).not.toContain('data-reason=');
    expect(html).not.toContain('<textarea');
    expect(game).not.toContain('value.trim().length');
  });
  it('accepts only the rival nearest to the line or spot, ties included', () => {
    const rivals = [{ id: 'a', x: 100, y: 40 }, { id: 'b', x: 100, y: 200 }, { id: 'c', x: 160, y: 52 }];
    expect(R.closestIds(rivals, [{ x: 0, y: 0 }, { x: 200, y: 0 }])).toEqual(['a', 'c']);
    expect(R.closestIds(rivals, [{ x: 100, y: 210 }])).toEqual(['b']);
  });
  it('credits a clean L10 run', () => {
    expect(game).not.toContain('tasksTotal: 1, tasksCorrect: 0, tasksIndependentCorrect: 0');
    expect(game).toContain("emitAttempt('link-help-evidence'");
  });
});

describe('Basketbol Koçu repeats, words and names', () => {
  const R = (globalThis as any).GAME_RULES;
  const text = ['game/game.js', 'game/index.html'].map((f) => readFileSync(join(DIR, f), 'utf8')).join('\n');
  it('gives every repeat a new place for the right answer, without changing distances', () => {
    const spot = { x: 350, y: 160 };
    const spots = [0, 1, 2, 3].map((variant) => R.mirrorPoint(spot, variant));
    expect(new Set(spots.map((p: any) => `${p.x},${p.y}`)).size).toBe(4);
    for (const variant of [1, 2, 3]) {
      const a = R.mirrorPoint({ x: 130, y: 280 }, variant), b = R.mirrorPoint(spot, variant);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(Math.hypot(220, 120));
    }
  });
  it('asks for a repeat after a mistake or after the example', () => {
    expect(R.needsRepeat({ hadError: true })).toBe(true);
    expect(R.needsRepeat({ helped: true })).toBe(true);
    expect(R.needsRepeat({ hadError: false })).toBe(false);
  });
  it('keeps both given names and drops anything that is not a name', () => {
    expect(R.cleanNickname('  Ayşe   Nur ')).toBe('Ayşe Nur');
    expect(R.cleanNickname('Ali')).toBe('Ali');
    for (const bad of ['a@b.com', 'x99', '<b>', '', null]) expect(R.cleanNickname(bad)).toBe('');
  });
  it('shows no developer text to the child', () => {
    expect(text).not.toMatch(/kredi|gözden geçirme|aktarım aday|yakın transfer|bağımsız doğruluk|BAĞIMSIZ|[Cc]lose-out|BES\.6|ölçülmedi/);
  });
});

describe('Basketbol Koçu L11: fast break 3 v 2', () => {
  const R = (globalThis as any).GAME_RULES;
  const code = 'G06-10-02-L11';
  const plans = (team: any) => ['top', 'mid', 'bottom'].flatMap((a) => ['top', 'mid', 'bottom'].flatMap((b) => ['top', 'mid', 'bottom'].map((c) => ({ [team.carrier]: a, [team.mates[0]]: b, [team.mates[1]]: c })))).filter((plan) => new Set(Object.values(plan)).size === 3);
  it('is a playable level of the path, in the manifest with its errors', () => {
    const manifest = JSON.parse(readFileSync(join(DIR, 'masal.json'), 'utf8'));
    expect(R.nextStep('G06-10-02-L10', 'independent')).toEqual({ levelId: code, phase: 'guided' });
    expect(R.nextStep(code, 'guided')).toEqual({ levelId: code, phase: 'independent' });
    for (const error of R.FB_ERROR_CODES) expect(manifest.errorToLevel[error]).toBe(code);
  });
  it('has exactly one player away from the rivals at the start, another one in each repeat', () => {
    const free = R.FB_SHAPES.map((shape: any) => {
      const set = R.fbFindSetup(shape);
      const gaps = set.attackers.map((a: any) => Math.min(...set.defenders.map((d: any) => Math.hypot(a.x - d.x, a.y - d.y))));
      expect(gaps.filter((gap: number) => gap >= 120)).toHaveLength(1);
      expect(set.attackers[gaps.indexOf(Math.max(...gaps))].id).toBe(set.free);
      return set.free;
    });
    expect(new Set(free).size).toBe(3);
  });
  it('accepts all six lane plans and leaves exactly one free team-mate after the rival commits', () => {
    for (const shape of R.FB_SHAPES) {
      const team = R.fbTeam(shape);
      expect(plans(team)).toHaveLength(6);
      for (const plan of plans(team)) {
        const after = R.fbDrive(shape, plan, 2);
        expect(after.open).toHaveLength(1);
        const [good, bad] = [after.free, team.mates.find((id: string) => id !== after.free)];
        expect(R.fbJudgePass(shape, plan, 0, good)).toBe('E_FB_PASS_EARLY');
        expect(R.fbJudgePass(shape, plan, 2, good)).toBeNull();
        expect(R.fbJudgePass(shape, plan, 2, bad)).toBe('E_FB_COVERED_MATE');
        for (const p of [...after.attackers, ...after.defenders]) { expect(p.x).toBeGreaterThan(40); expect(p.x).toBeLessThan(860); }
      }
    }
  });
});
