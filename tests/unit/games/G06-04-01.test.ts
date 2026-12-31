import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-04-01';
const dir = join(gamesDir, id);
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const rules = loadRules(id);
const read = (file: string) => readFileSync(join(dir, 'game', file), 'utf8');

describe('My Daily Adventure contract metadata', () => {
  it('maps the twenty playable levels and their error codes to the manifest', () => {
    expect(manifest.levels).toHaveLength(20);
    expect(rules.LEVELS.map((level: { id: string }) => level.id)).toEqual(manifest.levels.map((level: { levelId: string }) => level.levelId));
    expect(rules.LEVELS.map((level: { phase: string }) => level.phase)).toEqual(manifest.levels.map((level: { phase: string }) => level.phase));
    expect(rules.ERROR_TO_LEVEL).toEqual(manifest.errorToLevel);
  });

  it('goes from watching to guided, alone and a new situation', () => {
    const order = ['model', 'guided', 'independent', 'transfer'];
    const phases = rules.LEVELS.map((level: { phase: string }) => level.phase);
    expect(phases).toEqual([...phases].sort((a: string, b: string) => order.indexOf(a) - order.indexOf(b)));
    expect(order.map((phase) => phases.filter((p: string) => p === phase).length)).toEqual([1, 6, 9, 4]);
  });
});

describe('My Daily Adventure screen', () => {
  it('reaches only the school day: no older task world, no second title bar', () => {
    expect(existsSync(join(dir, 'game', 'bundle.js'))).toBe(false);
    expect(read('index.html')).not.toMatch(/bundle\.js|lesson-sidebar|game-header/);
    expect(read('day/main.js')).not.toMatch(/bundle\.js|Ek görevleri/);
  });

  it('speaks with a device voice and reads instead when there is none', () => {
    const main = read('day/main.js');
    expect(main).toMatch(/SpeechSynthesisUtterance/);
    expect(main).toContain("act('read')");
  });

  it('has a built object or a painted target for every thing that can be touched', () => {
    const places = read('day/places.js');
    const main = read('day/main.js');
    const known = new Set([...places.matchAll(/^\s*(?:const |let )?([a-z]\w*):/gm)].map((m) => m[1]));
    for (const line of places.split('\n')) for (const m of line.matchAll(/\b([a-z][\w]*): (?:\[|textBoard|table|numberBox|dayBoard|strip|wallClock|shower|board)/g)) known.add(m[1]);
    const spots = new Set<string>(rules.TASKS.flatMap((t: any) => t.v).filter((q: any) => ['tap', 'order', 'pairs', 'multi'].includes(q.type)).flatMap((q: any) => q.spots));
    const missing = [...spots].filter((spot) => !known.has(spot) && !main.includes(`  ${spot}: [`) && !new RegExp(`\\b${spot}: `).test(places) && !['clear', 'ok'].includes(spot));
    expect(missing).toEqual([]);
  });

  it('shows the named thing also in word-card tasks', () => {
    const main = read('day/main.js');
    const says = rules.TASKS.flatMap((t: any) => t.v).filter((q: any) => q.type === 'words').map((q: any) => q.say);
    const listed = [...main.slice(main.indexOf('const SCENERY'), main.indexOf('function populate')).matchAll(/'([^']*[.?!])':/g)].map((m) => m[1]);
    expect(listed).toHaveLength(8);
    expect(listed.filter((say) => !says.includes(say))).toEqual([]);
  });

  it('keeps an older save when it opens one', () => {
    const main = read('day/main.js');
    expect(main).toContain('const { classic: kept, ...state } = data');
    expect(main).toContain('classic = data;');
  });
});

describe('My Daily Adventure school day (shared kernel)', () => {
  const load = () => {
    const win: Record<string, any> = {};
    new Function('window', readFileSync(join(gamesDir, id, 'game', 'rules.js'), 'utf8'))(win);
    return win.GAME_RULES;
  };
  const begin = (R: any) => { const s = R.init(); R.apply(s, { id: 'start' }); return s; };

  it('has twenty levels of different tasks, each with a different second version, and few pick-a-line tasks', () => {
    const R = load();
    const all = R.TASKS.flatMap((t: any) => t.v.map((q: any) => JSON.stringify([q.say, q.good, q.map, q.target, q.time])));
    expect(R.DAY).toHaveLength(20);
    expect(R.TASKS).toHaveLength(45);
    expect(new Set(all).size).toBe(90);
    expect(R.TASKS.flatMap((t: any) => t.v).filter((q: any) => q.type !== 'count' && q.type !== 'clock' && q.spots.length < 3)).toEqual([]);
    expect(R.TASKS.filter((t: any) => t.v[0].type === 'say')).toEqual([]);
    expect(new Set(R.TASKS.map((t: any) => t.v[0].type)).size).toBe(7);
  });

  it('offers only moves that change something, and every move on the answer path is offered', () => {
    const R = load();
    const s = R.init();
    for (const id of R.solve(R.init())) {
      expect(R.actions(s).map((a: any) => a.id), R.taskId(s)).toContain(id);
      R.apply(s, { id });
    }
    expect(s.done).toBe(true);
  });

  it('keeps a thing already put in its place when the next one is wrong', () => {
    const R = load();
    const s = begin(R);
    while (R.task(s).level !== 'G06-04-01-L159') R.apply(s, { id: R.solve({ ...structuredClone(s) })[0] });
    if (s.step === 'demo') R.apply(s, { id: 'go' });
    for (const action of ['t-notebook', 't-maya', 't-artcase', 't-leo']) R.apply(s, { id: action });
    expect(s.seq).toEqual(['notebook']);
    expect(s.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_EX_OWNER_PRONOUN' });
  });

  it('counts a task as independent only without a mistake or a hint, then gives a new one', () => {
    const R = load();
    const s = begin(R);
    R.apply(s, { id: 'go' });
    R.apply(s, { id: 't-park' });
    expect(s.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_EX_ROUTE_EVIDENCE' });
    for (const action of ['t-busstop', 't-bakery', 'next']) R.apply(s, { id: action });
    expect(R.taskId(s)).toBe('G06-04-01-L149-walk-1');
    for (const action of R.solve(s)) { R.apply(s, { id: action }); if (s.events.some((e: any) => e.type === 'level_completed')) break; }
    expect(s.events.find((e: any) => e.type === 'level_completed').payload).toMatchObject({ tasksTotal: 3, tasksIndependentCorrect: 0 });
    // In the watching lesson the first step is made together, so nothing there counts as done alone.
  });

  it('reaches the end of the school day from every look', () => {
    const R = load();
    for (let look = 0; look < R.LOOKS; look += 1) {
      const s = R.init();
      R.apply(s, { id: `look-${look}` });
      for (const action of R.solve(s)) R.apply(s, { id: action });
      expect([s.done, s.look]).toEqual([true, look]);
    }
  });
});

describe('My Daily Adventure finished day', () => {
  it('reports the whole game once, and reading is not reported as listening', () => {
    const R = loadRules(id);
    const s = R.init();
    const events: any[] = [];
    const act = (action: string) => { R.apply(s, { id: action }); events.push(...s.events); };
    act('start');
    let read = false;
    while (!s.done) {
      if (s.step === 'play' && R.variant(s).listen && !s.read) { act('read'); read = true; continue; }
      act(R.solve(structuredClone(s))[0]);
    }
    expect(read).toBe(true);
    expect(events.filter((e) => e.type === 'game_completed')).toHaveLength(1);
    expect(events.filter((e) => e.type === 'attempt' && e.payload.mode === 'listening')).toEqual([]);
    expect(events.filter((e) => e.type === 'attempt' && e.payload.mode === 'reading').length).toBeGreaterThan(0);
  });
});

describe('My Daily Adventure scene and saves', () => {
  const all = rules.TASKS.flatMap((t: any) => t.v);

  it('shows every state a sentence names: a clean board is clean, fine plants are fine', () => {
    for (const q of all) {
      const words = [...q.say.toLowerCase().matchAll(/\b[a-z]+\b/g)].map((m) => m[0]);
      // “fine” and “open” also appear as other words only where no thing is described.
      const named = words.filter((w, i) => rules.STATE_WORDS.includes(w) && ['is', 'are'].includes(words[i - 1]));
      expect(Object.values(rules.sceneState(q.say))).toEqual(named);
    }
    expect(rules.sceneState('The books are tidy and the board is clean, but the plants are thirsty.')).toEqual({ books: 'tidy', board: 'clean', plants: 'thirsty' });
    expect(rules.sceneState('The plants are fine, but the board is dirty.')).toEqual({ plants: 'fine', board: 'dirty' });
    expect(read('day/places.js')).toContain("state !== 'fine'");
    expect(read('day/places.js')).toContain("state !== 'clean'");
    expect(read('day/main.js')).toContain('R.sceneState(q.say)');
  });

  it('gives each action its own pose', () => {
    const casts = all.filter((q: any) => q.cast).flatMap((q: any) => Object.values(q.cast).map((c: any) => c[0]));
    expect(casts).not.toContain('cheer');
    const kid = read('day/kid.js');
    for (const pose of ['hand', 'shout', 'run', 'wave']) expect(kid).toContain(`  ${pose}: (`);
  });

  it('answers a wrong choice with a whole sentence for friends, things and phrases', () => {
    for (const q of all.filter((v: any) => v.type === 'words')) expect(q.tr).not.toMatch(/Çünkü|Yürüyerek|pencereyi|su içmek|Maya’nın|Leo’nun/);
    const source = read('rules.js');
    expect(source).not.toContain('doğru eşya');
  });

  it('opens a damaged or incomplete save', () => {
    for (const saved of [{ v: 'day2', ti: 999, step: 'play' }, { v: 'day2' }, { v: 'day2', step: 'nowhere', ti: -3, seq: null, records: 'x', hour: 99 }, { v: 'day2', step: 'play', ti: 1, seq: ['nothing'], held: 'x' }]) {
      const s = rules.repair(saved);
      expect(rules.variant(s)).toBeTruthy();
      expect(() => rules.solve(s)).not.toThrow();
      expect(rules.solve(s).length).toBeGreaterThan(0);
    }
  });

  it('shows each new point once, begins the guided lessons together and gives a new clue as the first hint', () => {
    for (const t of rules.TASKS.filter((x: any) => x.phase !== 'transfer')) {
      for (const v of t.v) { expect(v.clue).toBeTruthy(); expect(v.clue).not.toBe(v.why); }
      if (['model', 'guided'].includes(t.phase)) { expect(t.v[0].demo).toBeTruthy(); expect(t.v[0].join).toBeTruthy(); }
      // A demonstration uses another example than the child's own task.
      if (t.v[0].demo) expect(t.v[0].demo.say).not.toBe(t.v[0].say);
    }
    for (const t of rules.TASKS.filter((x: any) => x.phase === 'transfer')) expect(t.v.some((v: any) => v.demo || v.join)).toBe(false);
  });
});

