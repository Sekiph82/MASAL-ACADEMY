import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadRules } from '../helpers/game-rules';
import liveSaves from './G06-10-02.live-saves.json';
// @ts-ignore: a plain browser module of the game, without types
import { BADGE, layoutBadges } from '../../../games/grade-06/G06-10-02/game/badges.js';

const R = loadRules('G06-10-02');
const DIR = join(process.cwd(), 'games/grade-06/G06-10-02');
const json = (file: string) => JSON.parse(readFileSync(join(DIR, file), 'utf8'));
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const at = (si: number, v: number) => { const s = R.init(1); Object.assign(s, { started: true, si, v }); return s; };
const tap = (s: any, id: string) => { R.apply(s, { id }); return s; };
const levelNo = (si: number) => R.STEPS[si].li + 1;
const start = (si: number, v: number) => { const s = at(si, v); s.queue = R.plays(si, v).map((_: any, i: number) => i); return s; };
const good = (s: any) => [...R.goodActions(s)][0] as string;
const playStep = (s: any) => { while (!s.over) tap(s, good(s)); return s; };

// A second solver for Basketbol Koçu: it reads only what is drawn (view) and the sentence the child reads,
// never the rule engine's own answer. The unit tests compare the two on every layout.
type Pt = { x: number; y: number };
const gap = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const toLine = (p: Pt, a: Pt, b: Pt) => {
  const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
};
const nearest = <T extends Pt>(list: T[], p: Pt) => list.reduce((best, q) => (gap(q, p) < gap(best, p) ? q : best));

function createSolver() {
  let key = '', start = new Map<string, Pt>(), tapped: string[] = [];
  return function solve(level: number, task: string, view: any): string[] {
    const players: any[] = view.players, rivals: any[] = view.rivals, options: string[] = view.options;
    const P = (id: string) => players.find((p) => p.id === id);
    if (task !== key) { key = task; tapped = []; start = new Map(players.map((p) => [p.id, { x: p.x, y: p.y }])); }
    const carrier = view.ball ? P(view.ball) ?? rivals.find((r) => r.id === view.ball) : null;
    const clear = (a: Pt, b: Pt) => rivals.every((r) => toLine(r, a, b) >= 42);
    const free = (s: Pt) => rivals.every((r) => gap(r, s) >= 58);
    const spots: any[] = view.spots, pick = (list: any[]) => list.map((s) => `s-${s.id}`);
    const mates = () => players.filter((p) => p.id !== view.ball);
    const moved = (p: any) => gap(p, start.get(p.id)!) > 20;
    switch (view.kind) {
      case 'demo': return ['b-demo'];
      case 'pass': {
        let open = mates().filter((p) => clear(carrier, p));
        if (level === 8) {
          const reaches = (from: any, seen: string[]): boolean => from.id === 'p5' || players.some((q) => !seen.includes(q.id) && clear(from, q) && reaches(q, [...seen, q.id]));
          open = open.filter((p) => options.includes(`p-${p.id}`) && reaches(p, ['p1', view.ball, p.id]));
        } else if (view.say.includes('Rakipsiz')) {
          open = open.filter(free);
        } else if (level !== 14 && level !== 1) {
          // The team-mate who has just moved for the pass (for the long pass: the one far up the court).
          const ran = level === 16 ? open.filter((p) => p.id === 'p4') : open.filter(moved);
          if (ran.length) open = ran;
        }
        return open.map((p) => `p-${p.id}`);
      }
      case 'space': return pick(spots.filter(free));
      case 'dribble': return pick(spots.filter((s) => gap(carrier, s) <= 190 && free(s) && clear(carrier, s)));
      case 'hand': { const rivalAbove = rivals[0].y < carrier.y; return pick(spots.filter((s) => (s.y > carrier.y) === rivalAbove)); }
      case 'point': {
        const path: Pt[] = view.mark;
        const d = rivals.map((r) => ({ id: r.id, d: path.length === 1 ? gap(r, path[0]!) : toLine(r, path[0]!, path[1]!) }));
        const best = Math.min(...d.map((x) => x.d));
        return d.filter((x) => x.d - best <= 15).map((x) => `r-${x.id}`);
      }
      case 'screen': return pick([spots.reduce((a, b) => (toLine(a, P('p3'), rivals[2]) < toLine(b, P('p3'), rivals[2]) ? a : b))]);
      case 'cut': return pick(spots.filter(free));
      case 'aim': {
        const side = P('p2').y < 280 ? -1 : 1;
        return pick([spots.filter((s) => Math.sign(s.y - 280) === side).reduce((a, b) => (a.h > b.h ? a : b))]);
      }
      case 'hazard': return view.things.filter((t: any) => t.y > 46 && t.y < 514 && t.id !== 'teacher').map((t: any) => `h-${t.id}`);
      case 'tell': return ['h-teacher'];
      case 'button': {
        if (view.focus) return [view.focus === 'bag' ? 'b-move' : 'b-close'];
        const arms: Record<string, string> = { cheer: 'b-bounce', crouch: 'b-over', idle: 'b-chest' };
        return [arms[rivals[0].pose]!];
      }
      case 'lane': {
        // FIBA Diagram 7: nearest the basket stand the shooter's opponents, next the shooter's team-mates.
        const shooter = view.ball as string, hoopX = view.hoop > 0 ? 850 : 50;
        const row = shooter[0] === (view.who as string)[0] ? [70, 115] : [0, 70];
        return pick(spots.filter((s) => Math.abs(s.y - 280) > 80 && Math.abs(s.y - 280) < 130 && Math.abs(hoopX - s.x) > row[0]! && Math.abs(hoopX - s.x) < row[1]!));
      }
      case 'help': { const near = rivals.filter((r) => gap(r, carrier) < 100).length; return [near >= 2 ? 's-cut' : 's-go']; }
      case 'lanes': {
        const lane = (id: string) => spots.find((s) => `s-${s.id}` === id)!.y;
        if (view.say.includes('Topu süren')) return ['s-mid'];
        return options.filter((o) => !players.some((p) => p.x >= 200 && p.id !== view.who && Math.abs(p.y - lane(o)) < 2));
      }
      case 'break': {
        if (!rivals.some((r) => gap(r, carrier) < 100)) return ['s-go'];
        return mates().filter((p) => clear(carrier, p) && gap(p, nearest(rivals, p)) >= 90).map((p) => `p-${p.id}`);
      }
      case 'free': return players.filter((p) => gap(p, nearest(rivals, p)) > 130).map((p) => `p-${p.id}`);
      case 'collapse': {
        const two = [...rivals].sort((a, b) => gap(a, P('p3')) - gap(b, P('p3'))).slice(0, 2).map((r) => `r-${r.id}`);
        return two.filter((id) => options.includes(id));
      }
      case 'kick': return mates().filter((p) => p.x > 560 && free(p) && clear(carrier, p)).map((p) => `p-${p.id}`);
      case 'guard': {
        const hoop = { x: 80, y: 280 };
        const off = (s: Pt) => toLine(s, carrier, hoop) + (gap(s, hoop) > gap(carrier, hoop) ? 1000 : 0);
        return pick([spots.reduce((a, b) => (off(a) < off(b) ? a : b))]);
      }
      case 'foot': {
        // The foot that touched the floor first stays; the other one may step.
        const first = view.say.includes('önce sol') ? 'l' : 'r', asked = view.say.includes('sabit');
        return pick(spots.filter((s) => (s.foot === first) === asked));
      }
      case 'turn': return pick([spots.reduce((a, b) => (gap(a, nearest(rivals, a)) > gap(b, nearest(rivals, b)) ? a : b))]);
      case 'ref': {
        const touching = gap(rivals[0], P('p2')) < 45 && ['push', 'hug'].includes(rivals[0].pose);
        return [touching ? 'b-foul' : 'b-play'];
      }
      case 'who': return [`r-${nearest(rivals, P('p2')).id}`];
      case 'care': return ['p-p2'];
      case 'boxout': return [`r-${nearest(rivals, P(view.who)).id}`];
      case 'loose': return [`p-${nearest(players.filter((p) => p.id !== 'p4'), view.mark[0]).id}`];
      case 'need': {
        const pose = view.say.includes('Olsun') ? 'sad' : view.say.includes('Koça') ? 'tired' : 'open';
        return players.filter((p) => p.pose === pose).map((p) => `p-${p.id}`);
      }
      case 'order': {
        const order = ['Hafif koşu', 'Hareketli germe', 'Toplu çalışma', 'Maç temposu', 'Yavaş yürüyüş', 'Durarak germe'];
        const next = order.find((label) => spots.some((s) => s.label === label));
        return pick(spots.filter((s) => s.label === next));
      }
      case 'tired': return players.filter((p) => p.pose === 'tired').map((p) => `p-${p.id}`);
      case 'table': return ['h-table'];
      case 'dead': return ['b-dead'];
      case 'handspace': {
        // Not in the goal area (6 m from the goal), no rival on the spot, free pass line.
        const goal = 450 + 20 / 0.0335;
        const area = (s: Pt) => Math.hypot((goal - s.x) * 0.0335, Math.max(0, Math.abs(s.y - 280) * 0.032 - 1.5)) < 6;
        return pick(spots.filter((s) => !area(s) && free(s) && clear(carrier, s)));
      }
      case 'keeper': return rivals.filter((r) => r.number === '1').map((r) => `r-${r.id}`);
      case 'shot': {
        const shooter = P('p4');
        if (rivals.every((r) => gap(r, shooter) >= 70)) return ['h-hoop'];
        const needThree = view.say.includes('3 sayı');
        const outside = (s: Pt) => Math.hypot((850 - s.x) * 0.0335, (s.y - 280) * 0.032) > 6.75;
        return players.filter((p) => p.id !== 'p4' && p.x > 500 && free(p) && clear(shooter, p) && (!needThree || outside(p))).map((p) => `p-${p.id}`);
      }
      case 'last': {
        const needThree = view.say.includes('3 sayı');
        const outside = (s: Pt) => Math.hypot((850 - s.x) * 0.0335, (s.y - 280) * 0.032) > 6.75;
        const near = (s: Pt) => Math.hypot((850 - s.x) * 0.0335, (s.y - 280) * 0.032) < 8;
        return pick(spots.filter((s) => free(s) && (needThree ? outside(s) : near(s))));
      }
      default: return view.options.join() === 'next' ? ['next'] : [`unknown kind ${view.kind}`];
    }
  };
}

describe('Basketbol Koçu', () => {
  it('manifest, beats and rule engine name the same levels and error codes', () => {
    const m = json('masal.json');
    expect(m.levels.map((l: any) => [l.levelId, l.phase, l.errorCodes])).toEqual(R.LEVELS.map((l: any) => [l.id, l.phase, l.errors]));
    expect(m.errorToLevel).toEqual(R.ERROR_TO_LEVEL);
    expect(json('design/levels.json').beats.map((b: any) => b.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
  });

  it('one match can be played from the first whistle to the end with only the visible actions', () => {
    for (const seed of [1, 2]) {
      const s = R.init(seed);
      // the match is played to the end with the visible actions only
      for (const id of R.solve(s)) {
        expect(R.actions(s).map((a: any) => a.id)).toContain(id);
        expect(R.actions(s).filter((a: any) => a.idle)).toHaveLength(1);
        tap(s, id);
      }
      expect(R.status(s)).toBe('won');
      expect(Object.keys(s.completed)).toHaveLength(R.LEVELS.length);
      expect(s.us).toBeGreaterThan(30);
      expect(s.them).toBeGreaterThan(s.us - 10); // a close match
      expect(s.them).toBeLessThan(s.us);
    }
  });

  it('a second solver, which reads only the court and the sentence, finds exactly the accepted answers', () => {
    for (let si = 0; si < R.STEPS.length; si += 1) for (let v = 0; v < 12; v += 1) {
      const s = start(si, v), solve = createSolver();
      let guard = 0;
      while (!s.over && guard++ < 60) {
        const view = R.view(s), right = [...R.goodActions(s)] as string[];
        const mine = solve(levelNo(si), `${s.t}`, view).filter((id) => view.options.includes(id));
        expect(mine.sort(), `L${levelNo(si)} v${v} t${s.t} ${view.kind} "${view.say}"`).toEqual([...right].sort());
        for (const id of view.options.filter((o: string) => !right.includes(o))) {
          const w = tap(clone(s), id);
          const attempt = w.events.find((e: any) => e.type === 'attempt').payload;
          expect(attempt.correct).toBe(false);
          expect(R.ERROR_TO_LEVEL[attempt.errorCode]).toBeTruthy();
          expect(w.msg.text.length).toBeGreaterThan(15);
          expect(w.picks).toEqual(s.picks);
        }
        tap(s, right[0]!);
      }
      expect(s.over).toBe(true);
    }
  });

  it('the coach shows the method on another layout before the first question of a level, and it is not scored', () => {
    const s = R.init(1);
    tap(s, 'start');
    expect(R.view(s).options).toEqual(['b-demo']);
    const shown = R.view(s).rivals.map((r: any) => `${r.x},${r.y}`).join();
    while (s.demo !== null) { tap(s, 'b-demo'); expect(s.events.filter((e: any) => e.type === 'attempt')).toHaveLength(0); }
    expect(R.view(s).rivals.map((r: any) => `${r.x},${r.y}`).join()).not.toBe(shown);
    expect(R.view(s).options.length).toBeGreaterThan(1);
  });

  it('dribbling has exactly one safe spot, and it is not always the first one', () => {
    for (const si of [1, 2]) for (let v = 0; v < 4; v += 1) {
      const s = start(si, v), seen = new Set<string>();
      while (!s.over) {
        if (R.view(s).spots.length) { expect(R.goodActions(s).size).toBe(1); seen.add(good(s)); }
        tap(s, good(s));
      }
      expect(seen.size).toBeGreaterThan(1);
    }
  });

  it('after a hint or a slip only the missed step comes back, once, on another layout', () => {
    for (const li of [5, 7]) for (const help of ['hint', 'mistake']) {
      const si = R.STEPS.findIndex((x: any) => x.li === li), s = start(si, 0);
      const moves = R.plays(si, 0)[0].moves.length;
      tap(s, help === 'hint' ? 'hint' : R.view(s).options.find((o: string) => !R.goodActions(s).has(o))!);
      let asked = 0, again = 0;
      while (!s.over && asked < 60) { if (s.need) again += 1; tap(s, good(s)); asked += 1; }
      expect(s.over).toBe(true);
      expect(again, `L${li + 1} ${help}`).toBeGreaterThan(0);
      expect(again, `L${li + 1} ${help}`).toBeLessThan(moves);
    }
  });

  it('a step solved after a mistake counts as finished but not as solved without help', () => {
    const si = R.STEPS.findIndex((x: any) => x.li === 7);
    const s = start(si, 0);
    tap(s, R.view(s).options.find((o: string) => !R.goodActions(s).has(o))!);
    let guard = 0, done: any;
    while (!s.over && guard++ < 80) { tap(s, good(s)); done = s.events.find((e: any) => e.type === 'level_completed') ?? done; }
    expect(done.payload.tasksIndependentCorrect).toBeLessThan(done.payload.tasksTotal);
    expect(s.completed['G06-10-02-L08']).toEqual(['independent']);
    expect(s.mastered['G06-10-02-L08']).toBeUndefined();
  });

  it('repeats go through four different layouts before one comes back', () => {
    for (const li of [0, 1, 7]) {
      const si = R.STEPS.findIndex((x: any) => x.li === li), seen = new Set<string>();
      for (let v = 0; v < 12; v += 1) { const view = R.view(start(si, v)); seen.add(JSON.stringify([view.players, view.rivals, view.spots])); }
      expect(seen.size, `L${li + 1}`).toBeGreaterThanOrEqual(4);
    }
  });

  it('independent levels ask two different situations', () => {
    for (const si of R.STEPS.map((_: any, i: number) => i).filter((i: number) => R.STEPS[i].phase === 'independent')) {
      const s = start(si, 0);
      const level = R.LEVELS[R.STEPS[si].li];
      if (level.phase !== 'independent') continue;
      const rivals = () => R.view(s).rivals.map((r: any) => `${r.x},${r.y}`).join();
      const first = rivals();
      while (s.t === 0) tap(s, good(s));
      expect(rivals()).not.toBe(first);
    }
  });

  it('the state never holds a name and the attempt response is only the tapped action', () => {
    const s = R.init(1);
    tap(s, 'start');
    while (s.demo !== null) tap(s, good(s));
    tap(s, good(s));
    expect(JSON.stringify(s)).not.toMatch(/nickname|profile/);
    expect(s.events.find((e: any) => e.type === 'attempt').payload.response).toMatch(/^p-p\d$/);
    expect(R.cleanNickname('  Deniz  Ada ')).toBe('Deniz Ada');
    expect(R.cleanNickname('<b>x</b>')).toBe('');
    expect(R.cleanNickname('a@b.com')).toBe('');
  });

  it('every save of the first live build opens, and finished levels stay finished', () => {
    expect(liveSaves.length).toBeGreaterThan(50);
    for (const save of liveSaves as any[]) {
      const old = R.migrate(save);
      expect(old, `${save.levelId} ${save.phase} ${save.stage}`).not.toBeNull();
      for (const id of save.completedLevelIds) expect(old.completed[id], id).toBeTruthy();
      expect(R.restorable(old)).toBe(true);
      const s = { ...old };
      tap(s, 'start');
      expect(R.level(s).id >= save.levelId).toBe(true);
      expect(playStep(s).over).toBe(true);
    }
    expect(R.migrate({ version: 1, gameId: 'G06-10-01' })).toBeNull();
    expect(R.migrate(null)).toBeNull();
  });

  it('a save of the three review builds opens with its finished levels and the score of the table, at every place', () => {
    for (let si = 0; si < 27; si += 1) {
      const two = { game: 'G06-10-02', ver: 2, si, v: 0, t: 0, picks: [], us: 10, them: 8, completed: { 'G06-10-02-L01': ['guided'], 'G06-10-02-L07': ['guided', 'independent'] } };
      const old = R.migrate(two);
      expect(R.restorable(old), `si ${si}`).toBe(true);
      expect([old.us, old.them]).toEqual(R.scoreBefore(old.si));
      expect(old.completed['G06-10-02-L07']).toEqual(['guided']);
      const s = { ...old };
      tap(s, 'start');
      expect(playStep(s).over).toBe(true);
      expect(R.restorable(R.migrate({ ...two, ver: 4 }))).toBe(true);
      const three = R.migrate({ ...two, ver: 3 });
      expect(R.restorable(three)).toBe(true);
      const t = { ...three };
      tap(t, 'start');
      expect(playStep(t).over).toBe(true);
    }
  });

  it('the rival scores by its own attacks: a mistake never adds to their score', () => {
    for (let si = 0; si < R.STEPS.length; si += 1) {
      const s = start(si, 0), them = s.them;
      const wrong = R.view(s).options.find((o: string) => !R.goodActions(s).has(o));
      if (wrong) { tap(s, wrong); expect(s.them).toBe(them); }
    }
  });

  it('there are twenty match levels and one transfer task; the last seconds are won by five against three', () => {
    expect(R.LEVELS).toHaveLength(21);
    expect(new Set(R.STEPS.map((x: any) => x.levelId)).size).toBe(21);
    expect(R.STEPS.at(-1).li).toBe(20);
    const s = R.init(1);
    for (const step of R.STEPS.slice(0, R.LAST_MATCH)) s.completed[step.levelId] = [...(s.completed[step.levelId] ?? []), step.phase];
    Object.assign(s, { started: true, si: R.LAST_MATCH - 1, us: 20, them: 18, queue: R.plays(R.LAST_MATCH - 1, 0).map((_: any, i: number) => i) });
    playStep(s); tap(s, 'next');
    expect(s.them).toBe(s.us + 3);
    const before = s.us;
    while (s.demo !== null) tap(s, 'b-demo');
    tap(s, R.view(s).options.find((o: string) => !R.goodActions(s).has(o))!);
    playStep(s);
    expect([s.us, s.them]).toEqual([before + 5, before + 3]);
  });

  it('the match is one story: every point is a basket of the table and the clock only runs down', () => {
    for (const seed of [1, 2, 3]) {
      const s = R.init(seed);
      let last = { period: '', seconds: 600, us: 0, them: 0 }, shown = [0, 0];
      for (const id of R.solve(R.init(seed))) {
        const step = s.si;
        tap(s, id);
        if (s.fx?.type === 'basket' && s.fx.n === s.seq) {
          if (s.fx.ours) { expect([1, 2, 3, 5]).toContain(s.fx.ours); shown[0]! += s.fx.ours; }
          if (s.fx.theirs) { expect([2, 3]).toContain(s.fx.theirs); shown[1]! += s.fx.theirs; }
        }
        expect([s.us, s.them], `step ${step}`).toEqual(shown);
        const view = R.view(s);
        if (view.clock) {
          const [m, sec] = view.clock.split(':').map(Number), seconds = m! * 60 + sec!;
          if (view.period === last.period) expect(seconds).toBeLessThanOrEqual(last.seconds);
          last = { period: view.period, seconds, us: s.us, them: s.them };
        }
      }
      expect([s.us, s.them]).toEqual([38, 36]);
    }
    const end = R.BOARD[R.LAST_MATCH];
    expect(end.clock).toBe('0:40');
    expect(R.scoreBefore(R.LAST_MATCH)).toEqual([33, 33]);
  });

  it('free throw: the shooter is named and on the line, our players never take the places that are the rivals\'', () => {
    const si = R.STEPS.findIndex((x: any) => x.li === 8);
    for (let v = 0; v < 8; v += 1) {
      const s = start(si, v);
      while (!s.over) {
        const view = R.view(s), ours = view.ball[0] === 'p', hoopX = view.hoop > 0 ? 850 : 50;
        expect(view.hoop).toBe(ours ? 1 : -1);
        if (s.t === 0 && s.picks.length === 0) expect(view.say).toContain(ours ? 'bizim 12 numara' : 'rakibin 2 numarası');
        tap(s, good(s));
        if (s.t === 0 && s.picks.length === 0) continue;
        const lane = [...R.view(s).players, ...R.view(s).rivals].filter((p: any) => Math.abs(p.y - 280) > 80 && Math.abs(p.y - 280) < 130);
        for (const p of lane) {
          const d = Math.abs(hoopX - p.x);
          if (d < 70) expect(p.id[0] === view.ball[0], 'nearest the basket: the opponents of the shooter').toBe(false);
          else if (d < 115) expect(p.id[0] === view.ball[0], 'second places: the team of the shooter').toBe(true);
        }
      }
    }
  });

  it('the coach never demonstrates before a level played alone', () => {
    for (let si = 0; si < R.STEPS.length; si += 1) {
      if (R.STEPS[si].phase === 'guided') continue;
      const s = R.init(1);
      for (const step of R.STEPS.slice(0, si)) s.completed[step.levelId] = [...(s.completed[step.levelId] ?? []), step.phase];
      R.jumpTo(s, R.STEPS[si].li);
      if (R.STEPS[s.si].phase !== 'guided') expect(s.demo).toBeNull();
    }
  });

  it('the next task never opens on the picture just played, through fifty runs of every level', () => {
    // what is drawn: places of people, spots and things, whatever order or id they are listed in
    const picture = (s: any) => { const v = R.view(s), place = (p: any) => [Math.round(p.x), Math.round(p.y), p.label || '', p.pose || ''].join(); return JSON.stringify([v.players.map(place), v.rivals.map(place), v.spots.map(place).sort(), v.things.map(place).sort(), v.ball]); };
    for (let li = 0; li < R.LEVELS.length; li += 1) {
      const s = R.init(1 + li);
      Object.assign(s, { started: true });
      let last = '';
      for (let run = 0; run < 50; run += 1) {
        R.jumpTo(s, li);
        let guard = 0, opened = -1;
        while (!s.over && guard++ < 80) {
          if (s.demo === null) {
            const key = s.si * 10000 + s.v * 10 + s.t;
            if (key !== opened) { opened = key; const now = picture(s); expect(now, `L${li + 1} run ${run}`).not.toBe(last); last = now; }
          }
          tap(s, good(s));
        }
      }
    }
  });

  it('the fouler is not named before the child is asked for it', () => {
    const si = R.STEPS.findIndex((x: any) => x.li === 14);
    for (let v = 0; v < 6; v += 1) {
      const s = start(si, v);
      while (!s.over) { const view = R.view(s); if (view.kind === 'who' || view.kind === 'ref') expect(view.say + s.msg.text).not.toMatch(/7 numara/); tap(s, good(s)); }
    }
  });

  it('the right text button is neither always the longest nor always the shortest', () => {
    const seen = { longest: 0, shortest: 0, all: 0 };
    for (let si = 0; si < R.STEPS.length; si += 1) for (let v = 0; v < 4; v += 1) {
      const s = start(si, v);
      while (!s.over) {
        const view = R.view(s), right = good(s);
        if (view.buttons.length > 1) {
          const size = (b: any) => b.label.length, mine = size(view.buttons.find((b: any) => b.id === right) ?? { label: '' });
          if (mine) {
            seen.all += 1;
            if (view.buttons.every((b: any) => b.id === right || size(b) < mine)) seen.longest += 1;
            if (view.buttons.every((b: any) => b.id === right || size(b) > mine)) seen.shortest += 1;
          }
        }
        tap(s, right);
      }
    }
    expect(seen.longest / seen.all).toBeLessThan(0.55);
    expect(seen.shortest / seen.all).toBeLessThan(0.55);
  });

  // Every court a child can reach in a step, walked as a graph (every accepted answer, not a sample): while the
  // play is open there is an accepted answer. A hint or a slip never moves anyone; what it changes is which moves
  // come back, so every combination of moves that can come back is opened too.
  it('no question is ever without an accepted answer, in any level, variant or reachable state', () => {
    let states = 0;
    const seen = new Set<string>();
    const walk = (from: any, si: number) => {
      const open = [from];
      while (open.length) {
        const s: any = open.pop();
        if (s.over || s.si !== si) continue;
        const key = JSON.stringify([si, s.v, s.t, s.picks, s.queue, s.need, s.wait, s.demo, s.scored]);
        if (seen.has(key)) continue;
        seen.add(key);
        const right = [...R.goodActions(s)] as string[], offered = R.actions(s).map((a: any) => a.id);
        const where = `L${levelNo(si)} si${si} v${s.v} t${s.t} picks ${s.picks} need ${JSON.stringify(s.need)}`;
        if (!right.length || right.some((id) => !offered.includes(id))) expect.fail(`no accepted answer: ${where} offered ${offered}`);
        states += 1;
        for (const id of right) open.push(tap(clone(s), id));
      }
    };
    for (let si = 0; si < R.STEPS.length; si += 1) for (let v = 0; v < 12; v += 1) {
      const first = R.init(1);
      Object.assign(first, { si, v });
      tap(first, 'start');
      first.demo = null;
      walk(first, si);
      // the repeats: as if these moves of task t had been missed, reached through the real end of the step
      R.plays(si, first.v).forEach((play: any, t: number) => {
        const keys: string[] = R.moveKeys(play);
        for (let mask = 1; mask < 2 ** keys.length; mask += 1) {
          const s = clone(first);
          Object.assign(s, { t, queue: [t], failed: [{ t, keys: keys.filter((_, i) => mask & (1 << i)) }], scored: [0, 1] });
          let guard = 0;
          while (!s.need && !s.over && guard++ < 20) tap(s, good(s));
          walk(s, si);
        }
      });
    }
    expect(states).toBeGreaterThan(3000);
  }, 600_000);

  it('a save already standing on the L08 question with no pass left opens and goes on', () => {
    const si = R.STEPS.findIndex((x: any) => x.li === 7);
    let checked = 0;
    for (let v = 0; v < 8; v += 1) {
      const first = R.init(1);
      Object.assign(first, { si, v });
      tap(first, 'start');
      // Walk to every state where the next pass can go straight to 15, then leave the save as the old build did.
      const open = [first], seen = new Set<string>();
      while (open.length) {
        const s: any = open.pop();
        if (s.over || s.si !== si) continue;
        const key = JSON.stringify([s.t, s.picks]);
        if (seen.has(key)) continue;
        seen.add(key);
        const right = [...R.goodActions(s)] as string[];
        if (right.includes('p-p5') && s.picks.length < 3) {
          const stuck = { ...clone(s), ver: 5, picks: [...s.picks, 'p-p5'] };
          const state = R.migrate(stuck);
          expect(R.restorable(state)).toBe(true);
          expect(R.repair(state), `v${v} ${stuck.picks}`).toBe(true);
          expect(R.goodActions(state).size).toBeGreaterThan(0);
          expect(playStep(state).over).toBe(true);
          checked += 1;
        }
        for (const id of right) open.push(tap(clone(s), id));
      }
    }
    expect(checked).toBeGreaterThan(3);
  });

  // The badge stacking once restarted for ever: a rounded gap of 33.99999 was "nearer than 34" again and again.
  it('number badges are stacked in bounded time, apart and on screen, for 3-10 badges at any height', () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const sizes = [[1400, 640], [1280, 330], [800, 1050], [640, 520], [640, 210]];
    for (const [width, height] of sizes) for (let n = 3; n <= 10; n += 1) for (let k = 0; k < 500; k += 1) {
      const y0 = -40 + rnd() * (height! + 60), x0 = rnd() * width!;
      const tags = Array.from({ length: n }, (_, i) => (k % 2
        ? { x: x0, y: y0 - i * 0.000731 } // all on one spot
        : { x: x0 + (rnd() - 0.5) * 200, y: y0 + (rnd() - 0.5) * 120 }));
      layoutBadges(tags, [{ x: width! / 2, y: height! / 2, w: 120, h: 60 }], width!, height!);
      for (const t of tags) {
        expect(t.x).toBeGreaterThanOrEqual(22); expect(t.x).toBeLessThanOrEqual(width! - 22);
        expect(t.y).toBeGreaterThanOrEqual(2); expect(t.y).toBeLessThanOrEqual(height! - 32);
      }
      for (let i = 0; i < n; i += 1) for (let j = i + 1; j < n; j += 1) {
        const a = tags[i]!, b = tags[j]!;
        expect(Math.abs(a.x - b.x) < BADGE.gapX && Math.abs(a.y - b.y) < BADGE.gapY, `${width}x${height} n${n} k${k}`).toBe(false);
      }
    }
  }, 60_000);

  it('pivot foot: the question and the side of the answer both change', () => {
    const si = R.STEPS.findIndex((x: any) => x.li === 13);
    const seen = new Set<string>();
    for (let v = 0; v < 4; v += 1) {
      const s = start(si, v), say = R.view(s).say as string;
      seen.add(`${say.includes('sabit') ? 'stays' : 'steps'} ${good(s)} ${say.includes('önce sol') ? 'first-left' : 'first-right'}`);
    }
    expect([...seen].map((x) => x.split(' ')[0]).filter((x) => x === 'stays')).toHaveLength(2);
    expect(new Set([...seen].map((x) => x.split(' ')[1]))).toEqual(new Set(['s-a', 's-b']));
    // the answer is not "the foot named second" every time
    expect(new Set([...seen].map((x) => { const [, id, first] = x.split(' '); return (id === 's-a') === (first === 'first-left'); }))).toEqual(new Set([true, false]));
  });
});
