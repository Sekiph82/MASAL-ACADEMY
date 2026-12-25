// Takım Menajeri — kural testleri (GAME_CONTRACT.md §8 kapı 1).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-01-22';
const R = loadRules(ID);
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(gamesDir, ID, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(gamesDir, ID, 'game', 'i18n', 'tr.json'), 'utf8'));
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const good = (S: any) => { const g = R.goodActions(S); return R.actions(S).find((a: any) => g.has(a.id)); };
/** Verilen koşula kadar doğru oynar; olayları döndürür. */
function playUntil(S: any, stop: (S: any) => boolean) {
  const events: any[] = [];
  for (let n = 0; n < 2000 && !S.done && !stop(S); n++) { R.apply(S, good(S)); events.push(...S.events); }
  return events;
}
const goTo = (seed: number, li: number) => { const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li); return S; };
const hits = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe(`${ID} kuralları`, () => {
  it('atış benzetimi belirlenimci; her oyuncuda hem giren hem kaçan güç var', () => {
    for (const id of R.IDS) {
      const made = Array.from({ length: R.PULLS }, (_, i) => R.simulate(id, i + 1).made);
      expect(made).toContain(true);
      expect(made).toContain(false);
      expect(made[R.PLAYERS[id].mid - 1]).toBe(true);
      expect(R.simulate(id, 5, 0.004)).toEqual(R.simulate(id, 5, 0.004));
    }
  });

  it('aynı tohum aynı oyun, farklı tohum farklı', () => {
    expect(JSON.stringify(fresh(3))).toBe(JSON.stringify(fresh(3)));
    const data = (s: number) => { const S = goTo(s, 3); return JSON.stringify(S.task.rows); };
    expect(data(3)).not.toBe(data(4));
  });

  it('doğru eylemlerle bütün bölümler biter; 11 görev, hiçbir hata', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const S = fresh(seed);
      const events = playUntil(S, () => false);
      expect(R.status(S), `tohum ${seed}`).toBe('won');
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done).toHaveLength(4);
      expect(done.map((e) => e.payload.tasksTotal)).toEqual([3, 3, 3, 2]);
      expect(done.every((e) => e.payload.tasksIndependentCorrect === e.payload.tasksTotal)).toBe(true);
      expect(events.filter((e) => e.type === 'attempt' && !e.payload.correct)).toEqual([]);
      expect(S.mastery[`${ID}-L04`]).toBe(true);
    }
  });

  it('veri kurguları: tuzak, eşitlik, tam ve yarım ortalama, son maçta en çok isabet ≠ en yüksek oran', () => {
    for (let seed = 1; seed <= 60; seed++) {
      let S = goTo(seed, 1); playUntil(S, (s) => R.step(s).k === 'pages');
      const [a, b] = S.task.rows;
      expect(hits(a.shots), `tuzak ${seed}`).toBeGreaterThan(hits(b.shots));
      expect(R.rate(a)).toBeLessThan(R.rate(b));
      playUntil(S, (s) => s.task.kind === 'pagesTie');
      expect(R.rate(S.task.rows[0])).toBeCloseTo(R.rate(S.task.rows[1]), 9);
      S = goTo(seed, 2); playUntil(S, (s) => R.step(s).k === 'level');
      expect(Number.isInteger(R.meanOf(S.task.rows[0]))).toBe(true);
      expect(new Set(S.task.rows[0].series).size).toBeGreaterThan(1);
      playUntil(S, (s) => s.task.kind === 'meanHalf');
      expect(R.meanOf(S.task.rows[0]) % 1).toBe(0.5);
      playUntil(S, (s) => s.task.kind === 'meanDuel');
      const [many, few] = [S.task.rows[1], S.task.rows[0]];
      expect(hits(many.series)).toBeGreaterThan(hits(few.series));
      expect(R.meanOf(many)).toBeLessThan(R.meanOf(few));
      S = goTo(seed, 3);
      for (const kind of ['lastBuild', 'lastAudit']) {
        playUntil(S, (s) => s.task.kind === kind);
        const rows = S.task.rows, best = rows.find((r: any) => r.p === S.task.best);
        expect(rows.filter((r: any) => R.rate(r) >= R.rate(best))).toHaveLength(1);
        expect(hits(best.shots)).toBeLessThan(Math.max(...rows.map((r: any) => hits(r.shots))));
        if (kind === 'lastAudit') {
          const bad = rows.find((r: any) => r.p === S.task.bad);
          expect(S.task.filled[bad.p]).not.toBe((hits(bad.shots) * S.task.base) / bad.shots.length);
          playUntil(S, (s) => s.task.kind !== kind);
        }
      }
    }
  });

  it('atışın kaydı gerçeği göstermeli; yanlış kayıt E_RECORD ve görev temiz sayılmaz', () => {
    const S = fresh(2);
    act(S, `pull-${R.PLAYERS.diken.mid}`);
    act(S, S.lastShot.made ? 'mark-miss' : 'mark-hit');
    expect(S.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_RECORD' });
    expect(S.task.rows[0].shots).toHaveLength(0);
    expect(S.taskWrong).toBe(true);
    act(S, S.lastShot.made ? 'mark-hit' : 'mark-miss');
    expect(S.task.rows[0].shots).toEqual([S.lastShot.made ? 1 : 0]);
  });

  it('yalnız isabet sayısına bakan E_RAW_HITS alır ve yeni sayılarla yeniden dener', () => {
    const S = goTo(9, 1);
    playUntil(S, (s) => R.step(s).k === 'compare');
    const [p, q] = R.step(S).p;
    const more = hits(R.row(S, p).shots) > hits(R.row(S, q).shots) ? p : q;
    const before = R.taskId(S);
    act(S, `pick-${more}`);
    expect(S.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_RAW_HITS');
    // canlı atışlı görev baştan kurulmaz ama temiz sayılmaz
    expect(R.taskId(S)).toBe(before);
    expect(S.taskWrong).toBe(true);
    playUntil(S, (s) => s.task.kind === 'pagesFair' && R.step(s).k === 'compare');
    const id = R.taskId(S);
    const wrong = R.actions(S).find((a: any) => a.id.startsWith('pick-') && !R.goodActions(S).has(a.id));
    R.apply(S, wrong);
    expect(R.taskId(S)).not.toBe(id);
    expect(R.step(S).k).toBe('pages');
  });

  it('eşit olmayan atış sayılarıyla kontrol E_UNEQUAL; her ortak kat kabul edilir', () => {
    const S = goTo(4, 1);
    playUntil(S, (s) => s.task.kind === 'pagesTie' && R.step(s).k === 'pages');
    const [p, q] = R.step(S).p;
    if (R.row(S, p).shots.length !== R.row(S, q).shots.length) {
      act(S, 'check');
      expect(S.events[0].payload.errorCode).toBe('E_UNEQUAL');
    }
    playUntil(S, (s) => { const [x, y] = R.pageTotals(s); return x === y; });
    const [x] = R.pageTotals(S);
    if (x * 2 <= 60) { for (const who of [p, q]) { const k = S.copies[who]; for (let i = 0; i < k; i++) act(S, `page-${who}`); } }
    act(S, 'check');
    expect(S.events.find((e: any) => e.type === 'attempt').payload.correct).toBe(true);
  });

  it('seri kulesi: eşit değilken E_UNLEVEL; toplamı ortalama sanan E_MEAN_TOTAL', () => {
    const S = goTo(6, 2);
    playUntil(S, (s) => R.step(s).k === 'level');
    act(S, 'check');
    expect(S.events[0].payload.errorCode).toBe('E_UNLEVEL');
    playUntil(S, (s) => R.step(s).k === 'mean');
    const total = String(hits(S.task.rows[0].series));
    for (const d of total) act(S, `key-${d}`);
    act(S, 'check');
    expect(S.events[0].payload.errorCode).toBe('E_MEAN_TOTAL');
  });

  it('ortak sayı herkesin katı olmalı; farkı ekleyen E_CONVERT_ADD; dönüşüm kendiliğinden yazılmaz', () => {
    const S = goTo(8, 3);
    act(S, 'key-7'); act(S, 'check');
    expect(S.events[0].payload.errorCode).toBe('E_BASE');
    expect(S.task.filled).toBeUndefined();
    act(S, 'key-del'); act(S, 'key-4'); act(S, 'key-0');
    const r = S.task.rows.find((x: any) => x.shots.length < 40);
    act(S, `focus-${r.p}`);
    for (const d of String(hits(r.shots) + 40 - r.shots.length)) act(S, `key-${d}`);
    for (const o of S.task.rows) if (o !== r) { act(S, `focus-${o.p}`); for (const d of String((hits(o.shots) * 40) / o.shots.length)) act(S, `key-${d}`); }
    act(S, 'check');
    const codes = S.events.filter((e: any) => e.type === 'attempt').map((e: any) => e.payload.errorCode);
    expect(codes.at(-1)).toBe('E_CONVERT_ADD');
  });

  it('son atış kayıttaki orana göre girer ya da kaçar; kaçsa da doğru karar doğru sayılır', () => {
    let made = 0, missed = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const S = goTo(seed, 3);
      const events = playUntil(S, (s) => R.step(s).k === 'say');
      expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct)).toBe(true);
      expect(S.match.made).toBe(S.lastShot.made);
      expect(R.simulate(S.lastShot.p, S.lastShot.pull, S.lastShot.wobble).made).toBe(S.match.made);
      if (S.match.made) made++; else missed++;
    }
    expect(missed).toBeGreaterThan(20);
    expect(made).toBeGreaterThan(missed);
  });

  it('yardımlı çözüm bağımsız sayılmaz; bağımsız bölümde en çok bir ipucu', () => {
    const S = goTo(5, 3);
    act(S, 'hint');
    expect(act(S, 'hint')).toBe(false);
    const events = playUntil(S, () => false);
    const done = events.find((e) => e.type === 'level_completed');
    expect(done.payload.tasksIndependentCorrect).toBe(done.payload.tasksTotal - 1);
    expect(S.mastery[`${ID}-L04`]).toBe(false);
  });

  it('rastgele oynayan ustalık alamaz; üretilen her hata kodu o bölümün listesinde', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>(), seen = new Set<string>();
    let mastered = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const t = tools(seed * 31);
      for (let li = 0; li < 4; li++) {
        const S = goTo(seed, li);
        const events: any[] = [];
        for (let n = 0; n < 900 && !S.done && S.li === li; n++) {
          // yarı rastgele: derin adımlara da ulaşılsın
          const a = n % 3 ? good(S) : t.pick(R.actions(S).filter((x: any) => x.id !== 'listen'));
          R.apply(S, a);
          for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode) { seen.add(e.payload.errorCode); if (!declared.get(e.payload.levelId)?.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`); }
        }
        const R2 = goTo(seed, li);
        for (let n = 0; n < 1500 && !R2.done && R2.li === li; n++) { R.apply(R2, t.pick(R.actions(R2).filter((x: any) => x.id !== 'listen'))); events.push(...R2.events); }
        if (li === 3 && R2.mastery[`${ID}-L04`]) mastered++;
      }
    }
    expect([...stray]).toEqual([]);
    expect(mastered).toBe(0);
    expect(seen.size).toBeGreaterThan(14);
  }, 60_000);

  it('erişilebilen her metin anahtarı tr.json içinde', () => {
    const missing = new Set<string>();
    const need = (k: string) => { if (!(k in tr)) missing.add(k); };
    for (let seed = 1; seed <= 25; seed++) {
      const t = tools(seed), S = fresh(seed);
      for (let n = 0; n < 1500 && !S.done; n++) {
        for (const h of [1, 2, 3]) need(R.hintKey({ ...S, taskHint: h }));
        const a = n % 3 ? good(S) : t.pick(R.actions(S).filter((x: any) => x.id !== 'listen'));
        R.apply(S, a);
        need(S.feedback.key);
      }
    }
    for (const c of Object.keys(R.ERROR_TO_LEVEL)) if (!Object.keys(tr).some((k) => k.startsWith('why.') && k.includes(c))) missing.add(`why.${c}`);
    expect([...missing]).toEqual([]);
  });
});
