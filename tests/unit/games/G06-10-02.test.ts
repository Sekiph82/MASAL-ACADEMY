import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadRules } from '../helpers/game-rules';
import liveSaves from './G06-10-02.live-saves.json';

const R = loadRules('G06-10-02');
const DIR = join(process.cwd(), 'games/grade-06/G06-10-02');
const json = (file: string) => JSON.parse(readFileSync(join(DIR, file), 'utf8'));
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const at = (si: number, v: number) => { const s = R.init(1); Object.assign(s, { started: true, si, v }); return s; };
const tap = (s: any, id: string) => { R.apply(s, { id }); return s; };
const good = (s: any) => [...R.goodActions(s)][0] as string;
const playStep = (s: any) => { while (!s.over) tap(s, good(s)); return s; };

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

  it('every layout of every step has a right move, and every wrong tap explains itself without advancing', () => {
    for (let si = 0; si < R.STEPS.length; si += 1) for (let v = 0; v < 8; v += 1) {
      const s = at(si, v);
      while (!s.over) {
        const view = R.view(s), right = [...R.goodActions(s)];
        expect(right.length, `${R.STEPS[si].levelId} v${v}`).toBeGreaterThan(0);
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
    }
  });

  it('dribbling has exactly one safe spot, and it is not always the first one', () => {
    for (const si of [1, 2]) for (let v = 0; v < 4; v += 1) {
      const s = at(si, v), seen = new Set<string>();
      while (!s.over) {
        if (R.view(s).spots.length) { expect(R.goodActions(s).size).toBe(1); seen.add(good(s)); }
        tap(s, good(s));
      }
      expect(seen.size).toBeGreaterThan(1);
    }
  });

  it('a mistake repeats the step with another layout and only a clean run counts', () => {
    const s = at(0, 0);
    const before = R.view(s).rivals.map((r: any) => `${r.x},${r.y}`);
    const wrong = R.view(s).options.find((o: string) => !R.goodActions(s).has(o));
    tap(s, wrong);
    playStep(s);
    expect(s.completed['G06-10-02-L01']).toBeUndefined();
    tap(s, 'next');
    expect(R.view(s).rivals.map((r: any) => `${r.x},${r.y}`)).not.toEqual(before);
    playStep(s);
    expect(s.completed['G06-10-02-L01']).toEqual(['guided']);
  });

  it('independent levels ask two different situations', () => {
    for (const si of R.STEPS.map((_: any, i: number) => i).filter((i: number) => R.STEPS[i].phase === 'independent')) {
      const s = at(si, 0);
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

  it('the rival scores by its own attacks: a mistake never adds to their score', () => {
    for (let si = 0; si < R.STEPS.length - 1; si += 1) {
      const s = at(si, 0);
      const wrong = R.view(s).options.find((o: string) => !R.goodActions(s).has(o));
      if (wrong) { tap(s, wrong); expect(s.them).toBe(0); }
    }
  });

  it('there are twenty levels and the ending rewinds its score on a second try', () => {
    expect(R.LEVELS).toHaveLength(20);
    expect(new Set(R.STEPS.map((x: any) => x.levelId)).size).toBe(20);
    const last = R.STEPS.length - 1;
    const s = R.init(1);
    for (const step of R.STEPS.slice(0, last)) s.completed[step.levelId] = [...(s.completed[step.levelId] ?? []), step.phase];
    Object.assign(s, { started: true, si: last - 1, us: 20, them: 18 });
    playStep(s); tap(s, 'next');
    expect(s.them).toBe(s.us + 3);
    const before = s.us;
    tap(s, R.view(s).options.find((o: string) => !R.goodActions(s).has(o))!);
    playStep(s); tap(s, 'next');
    expect(s.us).toBe(before);
    playStep(s);
    expect([s.us, s.them]).toEqual([before + 5, before + 3]);
  });

  it('the right text button is neither always the longest nor always the shortest', () => {
    const seen = { longest: 0, shortest: 0, all: 0 };
    for (let si = 0; si < R.STEPS.length; si += 1) for (let v = 0; v < 4; v += 1) {
      const s = at(si, v);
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
});
