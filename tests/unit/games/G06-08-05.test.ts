// Gölge Atölyesi (G06-08-05) — ışık geometrisi, görev akışı, yardım, kayıt ve metin testleri.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, root, tools } from '../helpers/game-rules';

const ID = 'G06-08-05';
const dir = join(gamesDir, ID);
const win: Record<string, any> = {};
for (const f of ['shapes.js', 'rules.js']) new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(win);
const R = win.GAME_RULES, G = win.GOLGE_SHAPES;
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const solveTask = (S: any) => { if (S.stage === 'intro') act(S, 'start'); while (S.stage === 'play') act(S, [...R.goodActions(S)][0] as string); };
const BOTH: [string, string][] = Object.keys(G.SILHOUETTES).flatMap((n) => [[n, 'y'], [n, 'x']] as [string, string][]);
// Oyunda kullanılan nesne–eksen çiftleri.
const USED: [string, string][] = [['elma', 'y'], ['testi', 'y'], ['sise', 'y'], ['caydanlik', 'y'], ['vazo', 'y'], ['mum', 'y'], ['armut', 'x'], ['fincan', 'x'], ['mum', 'x'], ['vazo', 'x']];

describe(`${ID} ışık geometrisi`, () => {
  it('doğru duruşta heykelin gölgesi siluetin kendisidir', () => {
    for (const [name] of BOTH) {
      // Siluet maskesi, heykelden bağımsız olarak çokgenlerden kurulur.
      const N = 84, SPAN = 3.4, want = new Uint8Array(N * N);
      for (let gy = 0; gy < N; gy++) {
        const y = ((gy + 0.5) / N) * SPAN - SPAN / 2;
        for (const [a, b] of G.spans(G.SILHOUETTES[name], y, false)) for (let gx = 0; gx < N; gx++) { const x = ((gx + 0.5) / N) * SPAN - SPAN / 2; if (x >= a && x <= b) want[gy * N + gx] = 1; }
      }
      expect(G.overlap(want, G.mask(name, 'y', 0)), name).toBeGreaterThan(0.93);
      expect(G.overlap(want, G.mask(name, 'x', 0)), `${name} x`).toBeGreaterThan(0.93);
    }
  }, 30000);

  it('±4° kabul edilir, uzak duruşlar kabul edilmez; kabul edilen her açı hedefin yakınındadır', () => {
    for (const [name, axis] of USED) {
      for (const d of [-4, 0, 4]) expect(G.score(name, axis, d), `${name} ${axis} ${d}`).toBeGreaterThanOrEqual(R.THRESH);
      const accepted: number[] = [];
      for (let d = -176; d <= 180; d += 2) if (G.score(name, axis, d) >= R.THRESH) accepted.push(d);
      expect(Math.max(...accepted.map(Math.abs)), `${name} ${axis} ${accepted}`).toBeLessThanOrEqual(12);
      for (let d = 60; d <= 300; d += 4) expect(G.score(name, axis, d), `${name} ${axis} ${d}`).toBeLessThan(R.THRESH - 0.08);
    }
  }, 60000);

  it('rastgele duruşların çoğu reddedilir', () => {
    const t = tools(9);
    let ok = 0;
    for (let i = 0; i < 300; i++) { const [n, a] = t.pick(USED); if (G.score(n, a, t.int(0, 359)) >= R.THRESH) ok++; }
    expect(ok).toBeLessThan(30);
  }, 60000);
});

describe(`${ID} kurallar`, () => {
  it('aynı tohum aynı oyun; başlangıç duruşu çözülmüş değil', () => {
    expect(JSON.stringify(fresh(3))).toBe(JSON.stringify(fresh(3)));
    for (let seed = 1; seed <= 12; seed++) for (const q of fresh(seed).queue) expect(G.score(q.shape, q.axis, q.start)).toBeLessThan(0.7);
  }, 30000);

  it('doğrulama tanığı oyunu bitirir; olaylar tutarlı', () => {
    for (const seed of [1, 7, 42]) {
      const S = fresh(seed);
      const events: any[] = [...S.events];
      for (const id of R.solve(S)) { const a = R.actions(S).find((x: any) => x.id === id); R.apply(S, a); events.push(...S.events); }
      expect(R.status(S)).toBe('won');
      expect(events[0].type).toBe('level_started');
      expect(events.filter((e) => e.type === 'attempt')).toHaveLength(4);
      const done = events.find((e) => e.type === 'level_completed');
      expect(done.payload).toMatchObject({ tasksTotal: 4, tasksCorrect: 4, tasksIndependentCorrect: 2 });
      expect(events.some((e) => e.type === 'tutorial_completed')).toBe(true);
    }
  }, 30000);

  it('yanlış duruşta bakmak hata sayılmaz ve ilerletmez', () => {
    const S = fresh(2);
    act(S, 'start');
    act(S, 'settle');
    expect(S.stage).toBe('play');
    expect(S.events).toEqual([]);
    expect(S.msg.key).toBe('far.no');
  });

  it('ipucu doğru yönü gösterir', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const S = fresh(seed);
      act(S, 'start');
      act(S, 'hint');
      const before = Math.abs(R.off(S.angle));
      act(S, S.msg.key.endsWith('.back') ? 'turn-l' : 'turn-r');
      expect(Math.abs(R.off(S.angle))).toBeLessThan(before);
      expect(tr[S.msg.key]).toBeTruthy();
    }
  });

  it('tek başına görev ipucuyla çözülünce yeni nesneyle tekrar gelir; yardımsız çözülene dek biter sayılmaz', () => {
    const S = fresh(4);
    solveTask(S); act(S, 'next'); solveTask(S); act(S, 'next');
    expect(R.task(S).kind).toBe('solo');
    const first = R.task(S).shape;
    expect(R.maxHint(S)).toBe(1);
    act(S, 'hint');
    expect(act(S, 'hint')).toBe(false);
    solveTask(S); act(S, 'next');
    expect(R.task(S).kind).toBe('solo');
    expect(R.task(S).shape).not.toBe(first);
    expect(S.queue).toHaveLength(5);
    const events: any[] = [];
    while (R.status(S) === 'playing') { const id = [...R.goodActions(S)][0] as string; act(S, id); events.push(...S.events); }
    expect(events.find((e) => e.type === 'level_completed').payload).toMatchObject({ tasksTotal: 5, tasksIndependentCorrect: 2 });
  }, 30000);

  it('kayıt: anlık görüntü geri yüklenince aynı durum; bozuk kayıt reddedilir', () => {
    const S = fresh(6);
    act(S, 'start'); act(S, 'turn-r'); act(S, 'hint');
    const copy = R.migrate(JSON.parse(JSON.stringify(S)));
    expect({ ...copy, events: [] }).toEqual({ ...S, events: [] });
    solveTask(copy);
    expect(copy.stage).toBe('found');
    for (const bad of [null, {}, { v: 2 }, { ...S, ti: 99 }, { ...S, queue: [{ shape: 'yok' }] }]) expect(R.migrate(bad)).toBeNull();
    expect(JSON.stringify(S)).not.toMatch(/nickname/);
  });

  it('metinler: her anahtar var, görev metinleri cevabı söylemez, ad temizlenir', () => {
    for (const n of Object.keys(G.SILHOUETTES)) { expect(tr[`found.${n}`]).toBeTruthy(); expect(tr[`name.${n}`]).toBeTruthy(); }
    for (const k of ['model.y', 'guided.y', 'solo.y', 'new.x', 'new.y', 'solo.x']) expect(tr[`say.${k}`]).toBeTruthy();
    for (const k of ['far.no', 'far.close', 'hint.y.on', 'hint.y.back', 'hint.x.on', 'hint.x.back', 'hint.ghost']) expect(tr[k]).toBeTruthy();
    const spoilers = /\b(elma|testi|şişe|armut|vazo|fincan|mum|çaydanlık)/i;
    for (const [k, v] of Object.entries(tr)) if (/^(goal\.(intro|x|y)|say\.|far\.|hint\.|intro\.|ui\.|title)/.test(k)) expect(v, k).not.toMatch(spoilers);
    expect(R.cleanNickname('  <b>Deniz</b> ')).toBe('bDeniz/b');
    expect(R.cleanNickname(5)).toBe('');
  });

  it('görünüm dosyaları sözdizimi hatasız (tarayıcı açmadan yakalanır)', () => {
    for (const f of ['main.js', 'room.js', 'props.js']) expect(() => execFileSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(join(dir, 'game', f), 'utf8'), stdio: 'pipe' }), f).not.toThrow();
  });

  it('masadaki düzen simetrik üçgendir (şişe tepede ve ortada, meyveler eşit uzaklıkta)', () => {
    const src = readFileSync(join(dir, 'game', 'room.js'), 'utf8');
    expect(src).toContain('elma: [TABLE.x - 0.56');
    expect(src).toContain('sise: [TABLE.x,');
    expect(src).toContain('armut: [TABLE.x + 0.56');
    expect(root).toBeTruthy();
  });
});
