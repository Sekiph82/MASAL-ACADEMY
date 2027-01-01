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
    const says = rules.TASKS.flatMap((t: any) => t.v).filter((q: any) => q.type === 'words').map((q: any) => q.say);
    const listed = Object.keys(rules.SCENERY);
    expect(listed).toHaveLength(9);
    expect(listed.filter((say) => !says.includes(say))).toEqual([]);
  });

  // The picture itself is checked in a browser by qa/rendered.mjs.
  it('brings a kept figure back visible, whatever a demonstration did to it', () => {
    expect(read('day/main.js')).toContain('kid.root.visible = true; kid.root.scale.setScalar(1);');
  });

  it('keeps an older save when it opens one', () => {
    const main = read('day/main.js');
    expect(main).toContain('const { classic: kept, ...state } = data');
    expect(main).toContain('classic = data;');
    expect(main).toContain("data.v === 'day7'");
  });
});

describe('My Daily Adventure school day (shared kernel)', () => {
  const load = () => {
    const win: Record<string, any> = {};
    new Function('window', readFileSync(join(gamesDir, id, 'game', 'rules.js'), 'utf8'))(win);
    return win.GAME_RULES;
  };
  const begin = (R: any) => { const s = R.init(); R.apply(s, { id: 'start' }); return s; };

  it('has twenty levels of different tasks, each with three different versions, and few pick-a-line tasks', () => {
    const R = load();
    const all = R.TASKS.flatMap((t: any) => t.v.map((q: any) => q.say));
    expect(R.DAY).toHaveLength(20);
    expect(R.TASKS).toHaveLength(45);
    expect(new Set(all).size).toBe(135);
    expect(R.TASKS.filter((t: any) => t.v.length !== 3)).toEqual([]);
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
    expect(s.step).toBe('wrong');
  });

  it('ends the try on a wrong answer, explains it and brings a different version', () => {
    const R = load();
    const s = begin(R);
    R.apply(s, { id: 'go' });
    R.apply(s, { id: 't-park' });
    expect(s.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_EX_ROUTE_EVIDENCE' });
    expect(s.step).toBe('wrong');
    expect(s.msg).toMatch(/Park/);
    expect(R.actions(s).map((a: any) => a.id)).toEqual(['again', 'listen']);
    // Nothing else can be tried on the same version.
    const before = JSON.stringify({ ...s, events: 0 });
    R.apply(s, { id: 't-busstop' });
    expect(JSON.stringify({ ...s, events: 0 })).toBe(before);
    const first = R.variant(s).say;
    R.apply(s, { id: 'again' });
    expect(R.variant(s).say).not.toBe(first);
    expect([s.step, s.seq, s.msg]).toEqual(['play', [], null]);
    expect(R.helped(s)).toBe(false);
  });

  it('leaves a task only after it is done alone, twice in a row after a slip or where a touch could be lucky', () => {
    const R = load();
    const s = begin(R);
    const level: any[] = [];
    R.apply(s, { id: 'go' });
    R.apply(s, { id: 't-park' });
    R.apply(s, { id: 'again' });
    let right = 0;
    while (R.task(s).id === 'walk') {
      const id = R.solve(structuredClone(s))[0];
      R.apply(s, { id });
      if (id === 'next') right += 1;
    }
    expect(right).toBe(2);
    expect(s.records[0]).toMatchObject({ task: 'walk', clean: false });
    for (let i = 0; i < 200 && !level.length; i++) { R.apply(s, { id: R.solve(structuredClone(s))[0] }); level.push(...s.events.filter((e: any) => e.type === 'level_completed')); }
    expect(level[0].payload).toMatchObject({ tasksTotal: 3, tasksIndependentCorrect: 2 });
    for (const t of R.TASKS) if (R.chance(t.v[0]) > 0.2) expect(R.need(t), t.id).toBeGreaterThanOrEqual(2);
  });

  it('starts no task already solved, whatever the help level or an old save', () => {
    const R = load();
    for (let ti = 0; ti < R.TASKS.length; ti += 1) for (let round = 0; round < 6; round += 1) for (const tries of [0, 1, 2, 3]) {
      const s = R.init();
      Object.assign(s, { ti, round, tries });
      R.startTask(s);
      if (s.step === 'demo') R.apply(s, { id: 'go' });
      const q = R.variant(s), where = R.taskId(s);
      expect([s.step, s.seq, s.n, s.held], where).toEqual(['play', [], 0, null]);
      if (q.type === 'clock') expect(`${s.hour}:${String(s.min).padStart(2, '0')}`, where).not.toBe(q.time);
      if (q.type === 'clock' || q.type === 'count' || q.type === 'multi') {
        R.apply(s, { id: 't-ok' });
        expect(s.step, where).toBe('wrong');
      }
    }
  });

  it('does not keep a clock that an earlier build had set to the answer', () => {
    const R = load();
    const ti = R.TASKS.findIndex((t: any) => t.id === 'start');
    const s = R.repair({ v: 'day6', step: 'play', ti, round: 1, tries: 1, hour: 9, min: 0 });
    expect([s.v, s.hour, s.min]).toEqual(['day7', 7, 0]);
    R.apply(s, { id: 't-ok' });
    expect(s.step).toBe('wrong');
  });

  it('is not finished by blind touches, and what is guessed is rarely counted as learnt', () => {
    const R = load();
    let seed = 1;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let finished = 0, clean = 0, tasks = 0;
    for (let run = 0; run < 20; run += 1) {
      const s = R.init();
      for (let i = 0; i < 1500 && !s.done; i += 1) {
        const open = R.actions(s).filter((a: any) => !['listen', 'hint', 'read', 'undo'].includes(a.id));
        R.apply(s, { id: open[Math.floor(rand() * open.length)].id });
      }
      finished += s.done ? 1 : 0;
      clean += s.records.filter((r: any) => r.clean).length;
      tasks += R.TASKS.length;
    }
    expect(finished).toBe(0);
    expect(clean / tasks).toBeLessThan(0.05);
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
      // A guided lesson begins with a demonstration, then a turn made together or a job with the language point beside it.
      if (['model', 'guided'].includes(t.phase)) { expect(t.v[0].demo).toBeTruthy(); expect(t.v[0].join || t.v[0].tip).toBeTruthy(); }
      // A demonstration uses another example than the child's own task.
      if (t.v[0].demo) expect(t.v[0].demo.say).not.toBe(t.v[0].say);
    }
    for (const t of rules.TASKS.filter((x: any) => x.phase === 'transfer')) expect(t.v.some((v: any) => v.demo || v.join)).toBe(false);
  });
});


describe('My Daily Adventure: every sentence is about what is on screen', () => {
  // A word that names a thing, a friend or a colour, and the ids of which one must stand in the scene.
  const NAMED: [RegExp, string][] = [
    [/\bbakery\b|\bfırın/i, 'bakery'], [/\bbus stop\b|\bdurağ|\bdurak/i, 'busstop st_read st_draw st_sing'], [/\bpark\b|\bpark(a|ta)?\b/i, 'park'], [/\bshop\b|\bbakkal/i, 'shop'],
    [/\bschool gate\b|\bdemir kapı/i, 'gate'], [/\bart room\b|\bresim oda/i, 'art'], [/\bthe library\b|\bkütüphane/i, 'library books shelf'],
    [/\bthe gym\b|\bspor salon/i, 'gym'], [/\bthe lab\b|\blaboratuvar/i, 'lab'],
    [/\bschool map\b|\bharita/i, 'map'], [/\bbell\b|\bzil/i, 'bell'], [/\bbooks?\b|\bkitap(?!lık)|\bkitab/i, 'books reading book one shelf library'],
    [/\bdesk\b|\bsıra(nın üstü|ya git)/i, 'desk bluedesk reddesk greendesk yellowdesk single pairdesk group h_on h_under'], [/\bbox\b|\bkutu/i, 'box bin slot_where slot_when n114 n140 n113 n150 n115 n130 n312 n320 n302 h_in'],
    [/\bball\b|\btop(u|a|un)?\b(?!la)/i, 'ball goalball gym h_in'], [/\bchair\b|\bsandalye/i, 'chair'], [/\bdoor\b|\bkapı(yı|nın|ya)?\b/i, 'door art library gym lab gate'],
    [/\bwindow\b|\bpencere/i, 'window'], [/\bboard\b|\btahta/i, 'board'], [/\bplants?\b|\bçiçek/i, 'plants'], [/\bcar\b|\baraba/i, 'how_car v_car'],
    [/\bsponge\b|\bsünger/i, 'sponge'], [/\bruler\b|\bcetvel/i, 'ruler'], [/\bdrum\b|\bdavul/i, 'drum'], [/\bbottle\b|\bmatara|\bşişe/i, 'bottle'],
    [/\bEce\b|\bEce[’']/, 'ece'], [/\bMert\b/, 'mert'], [/\bSam\b/, 'sam'], [/\bLeo\b/, 'leo'], [/\bMaya\b/, 'maya'], [/\bNora\b/, 'nora'], [/\bAli\b(?! )|\bAli\b/, 'ali'],
    [/\bMs Demir\b/, 'teacher'],
  ];
  const missing = (text: string, scene: Set<string>) => NAMED.filter(([word, ids]) => word.test(text) && !ids.split(' ').some((x) => scene.has(x))).map(([word]) => word.source);
  const rows = (pick: (q: any) => (string | undefined)[], showing: boolean) => rules.TASKS.flatMap((t: any) => t.v.flatMap((q: any, i: number) => (showing && !q.demo ? [] : pick(q).filter(Boolean).flatMap((text: any) => {
    const gone = missing(text, rules.sceneOf(t, q, showing));
    return gone.length ? [`${t.level.slice(-3)} ${t.id}-${i}: ${text} -> ${gone.join(' ')}`] : [];
  }))));

  it('in every demonstration', () => {
    expect(rows((q) => [q.demo?.tr, q.demo?.say], true)).toEqual([]);
  });

  it('in every task, spoken line, shared step, language point, hint and reason', () => {
    expect(rows((q) => [q.tr, q.say, ...Object.values(q.lines ?? {}) as string[], q.join, q.clue, q.why], false)).toEqual([]);
  });

  it('performs every demonstration with things that stand in it', () => {
    const verbs = ['go', 'send', 'carry', 'clock', 'pose', 'cross', 'close', 'reach', 'tick', 'cards', 'count', 'peek', 'drive'];
    for (const t of rules.TASKS) for (const q of t.v) {
      if (!q.demo) continue;
      const scene = rules.sceneOf(t, q, true);
      expect(q.demo.acts.length, t.id).toBeGreaterThan(0);
      for (const [verb, a, b, c] of q.demo.acts) {
        expect(verbs).toContain(verb);
        const used = verb === 'carry' ? [a, b, c] : verb === 'send' ? [a, b] : ['go', 'tick'].includes(verb) ? [a] : verb === 'close' ? [a] : [];
        expect(used.filter((x: string) => x && !scene.has(x)), `${t.id} ${verb}`).toEqual([]);
      }
    }
  });
});
