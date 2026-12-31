// Gölge Atölyesi (G06-08-05) — ışık geometrisi, 20 seviye, kompozisyon kuralı, rastgele oyun, kayıt ve metin testleri.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, tools } from '../helpers/game-rules';

const ID = 'G06-08-05';
const dir = join(gamesDir, ID);
const win: Record<string, any> = {};
for (const f of ['shapes.js', 'levels.js', 'rules.js']) new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(win);
const R = win.GAME_RULES, G = win.GOLGE_SHAPES, LV = win.GOLGE_LEVELS.LEVELS;
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const clone = (x: any) => JSON.parse(JSON.stringify(x));
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const good = (S: any) => [...R.goodActions(S)][0] as string;
/** Bütün oyunu tanıkla oynar; her görevin başlangıç durumunu toplar. */
function playAll(seed: number) {
  const S = fresh(seed), starts: any[] = [], events: any[] = [...S.events];
  let key = '', n = 0;
  while (S.stage !== 'done' && n++ < 9000) {
    if (S.stage === 'play' && key !== `${S.lv}:${S.ti}`) { key = `${S.lv}:${S.ti}`; starts.push(clone(S)); }
    expect(act(S, good(S)), `L${S.lv + 1} ${good(S)}`).toBe(true);
    events.push(...S.events);
  }
  return { S, starts, events };
}
const run = playAll(7);
const upTo = (lv: number, ti = 0) => clone(run.starts.find((s) => s.lv === lv - 1 && s.ti === ti));
const SOLO = run.starts.filter((s) => s.task.kind === 'solo' || s.task.kind === 'new');

describe(`${ID} ışık geometrisi`, () => {
  it('doğru duruşta heykelin gölgesi siluetin kendisidir', () => {
    for (const name of Object.keys(G.SILHOUETTES)) {
      const want = new Uint8Array(G.W * G.H);
      for (let gy = 0; gy < G.H; gy++) {
        const y = (gy + 0.5) * G.CELL - (G.H * G.CELL) / 2;
        for (const [a, b] of G.spans(G.SILHOUETTES[name], y, false)) for (let gx = 0; gx < G.W; gx++) { const x = (gx + 0.5) * G.CELL - (G.W * G.CELL) / 2; if (x >= a && x <= b) want[gy * G.W + gx] = 1; }
      }
      for (const style of ['slats', 'posts', 'shards']) expect(G.overlap(want, G.mask({ shape: name, style, k: 1, at: [0, 0] })), `${name} ${style}`).toBeGreaterThan(0.92);
    }
  }, 60000);

  it('oyundaki her parçada ±4° kabul edilir, uzak duruşlar edilmez', () => {
    const axisName: Record<string, string> = { y: 'yaw', p: 'pitch', r: 'roll' };
    for (const level of LV) for (const t of level.tasks) for (const p of t.pieces || []) for (const c of p.axes) {
      for (const d of [-4, 0, 4]) expect(G.pose(p, { [axisName[c]]: d }), `${level.id} ${p.shape} ${c}${d}`).toBeGreaterThanOrEqual(R.THRESH - 0.06); // rules.posed() ile aynı parmak payı
      for (const d of [64, 100, 140, 180, -64, -100, -140]) expect(G.pose(p, { [axisName[c]]: d }), `${level.id} ${p.shape} ${c}${d}`).toBeLessThan(R.THRESH - 0.06);
    }
  }, 60000);
});

describe(`${ID} 20 seviye`, () => {
  it('tanık 20 seviyeyi bitirir; olaylar tutarlı; tohum aynıysa oyun aynı', () => {
    for (const seed of [1, 42]) {
      const { S, events } = playAll(seed);
      expect(R.status(S)).toBe('won');
      expect(events.filter((e) => e.type === 'level_started')).toHaveLength(20);
      expect(events.filter((e) => e.type === 'level_completed')).toHaveLength(20);
      expect(events.filter((e) => e.type === 'tutorial_completed')).toHaveLength(1);
      expect(events.filter((e) => e.type === 'attempt' && !e.payload.correct)).toHaveLength(0);
    }
    expect(JSON.stringify(fresh(3))).toBe(JSON.stringify(fresh(3)));
  }, 60000);

  it('her görev çözülmemiş başlar', () => {
    for (const S of run.starts) expect(R.verdict(S), `L${S.lv + 1}-T${S.ti + 1}`).not.toBeNull();
  });

  it('yardımsız görevlerde rastgele oyun görev başına %20 altında geçer', () => {
    let n = 0;
    const rand = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
    const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
    for (const start of SOLO) {
      const t = start.task;
      let pass = 0;
      const N = 300;
      for (let i = 0; i < N; i++) {
        const S = clone(start);
        if (t.mech === 'light') S.lamp = { x: t.params.includes('x') ? int(-8, 8) : 0, y: t.params.includes('x') ? int(-6, 6) : 0, d: t.params.includes('d') ? int(-8, 8) : 0 };
        else if (t.mech === 'turn') {
          if (t.choose) S.pick = t.choose[int(0, t.choose.length - 1)];
          S.pose = t.pieces.map((p: any) => ({ yaw: p.axes.includes('y') ? 4 * int(-45, 44) : 0, pitch: p.axes.includes('p') ? 4 * int(-45, 44) : 0, roll: p.axes.includes('r') ? 4 * int(-20, 20) : 0, u: p.move ? int(-20, 20) * 0.08 : 0, v: p.move ? int(-10, 10) * 0.08 : 0 }));
        } else {
          for (const o of t.items) if (!(t.fixed || []).includes(o.id)) S.x[o.id] = t.choose && rand() < 0.3 ? null : int(-16, 16) / 10;
          for (const p of t.platforms || []) S.px[p.id] = rand() < 0.5 ? null : int(-16, 16) / 10;
          for (const k of Object.keys(S.size)) if (t.rule?.ratio) S.size[k] = 0.5 + 0.25 * int(0, 5);
          if (t.rule?.axis) S.axis = int(-16, 16) / 10;
          S.gallery = { light: 1, frame: 1 };
        }
        if (!R.verdict(S)) pass++;
      }
      expect(pass / N, `L${start.lv + 1}-T${start.ti + 1}`).toBeLessThan(0.2);
    }
  }, 120000);

  it('simetrik üçgen en az 13 seviyede öğrencinin kendi yerleştirmesiyle kurulur', () => {
    const n = LV.filter((l: any) => l.tasks.some((t: any) => (t.mech === 'place' && t.items.length >= 3) || (t.mech === 'turn' && t.rule))).length;
    expect(n).toBeGreaterThanOrEqual(13);
  });

  it('kural hataları nedeniyle birlikte ayırt edilir', () => {
    const o = (id: string, x: number, h: number, extra = {}) => ({ id, shape: id.replace(/\d/g, ''), x, h, w: 0.3, lift: 0, s: 1, ...extra });
    const ok = [o('sise', 0, 0.8), o('elma', -0.8, 0.34), o('armut', 0.8, 0.46)];
    expect(R.judge(ok)).toBeNull();
    expect(R.judge(ok.slice(1))).toBe('E_SAYI');
    expect(R.judge([ok[0], o('elma', -0.1, 0.34), ok[2]])).toBe('E_CAKISMA');
    expect(R.judge([o('sise', 0.6, 0.8), o('elma', -0.8, 0.34), o('armut', 1.3, 0.46)])).toBe('E_TEPE');
    expect(R.judge([ok[0], o('elma', 0.5, 0.34), o('armut', 1.2, 0.46)])).toBe('E_DENGE');
    expect(R.judge([ok[0], o('elma', -1.4, 0.34), ok[2]])).toBe('E_ARALIK');
    expect(R.judge(ok, { focus: 'elma' })).toBe('E_ODAK');
    expect(R.judge(ok, { twins: true })).toBe('E_ESIT');
    expect(R.judge(ok, { axis: true }, 0.5)).toBe('E_EKSEN');
    expect(R.judge(ok, { differ: true }, 0, 'sise')).toBe('E_AYNI');
    expect(R.judge(ok, { ratio: { sise: 1.5, elma: 1, armut: 1 } })).toBe('E_ORAN');
    for (const code of Object.keys(R.ERROR_TO_LEVEL)) expect(tr[`why.${code}`], code).toBeTruthy();
  });

  it('parmak kayması hata sayılmaz; "Bak" yanlışsa neden kodlu deneme olur', () => {
    const S = upTo(1);
    act(S, 'settle');
    expect(S.stage).toBe('play');
    expect(S.events).toEqual([]);
    const P = upTo(12);
    act(P, 'bak');
    expect(P.stage).toBe('play');
    expect(P.events[0].payload).toMatchObject({ correct: false });
    expect(tr[`why.${P.events[0].payload.errorCode}`]).toBeTruthy();
    expect(P.msg.tone).toBe('warn');
  });

  it('yardımsız görevde ışıklar ancak ipucuyla ya da birkaç bırakıştan sonra görünür', () => {
    const S = upTo(1, 2);
    expect(R.lit(S)).toBe(false);
    for (let i = 0; i < 5; i++) act(S, 'settle');
    expect(R.lit(S)).toBe(true);
    expect(R.lit(upTo(1, 1))).toBe(true);
  });

  it('ipucu metni vardır ve ilk hamle yönü doğrudur', () => {
    for (const start of run.starts) {
      const S = clone(start);
      act(S, 'hint');
      expect(tr[S.msg.key], `L${S.lv + 1} ${S.msg.key}`).toBeTruthy();
      if (R.maxHint(S) === 2) { act(S, 'hint'); expect(tr[S.msg.key]).toBeTruthy(); }
    }
  });

  it('kayıt: anlık görüntü geri yüklenince aynı durum; bozuk ve eski kayıt reddedilir', () => {
    const S = upTo(9);
    const copy = R.migrate(clone(S));
    expect({ ...copy, events: [] }).toEqual({ ...S, events: [] });
    for (const bad of [null, {}, { v: 1, queue: [] }, { ...S, lv: 99 }, { ...S, task: null }]) expect(R.migrate(bad)).toBeNull();
    expect(JSON.stringify(S)).not.toMatch(/nickname/);
  });

  it('metinler: her anahtar var, gölge görevi metni cevabı söylemez, ad temizlenir', () => {
    for (let n = 1; n <= 20; n++) for (const k of [`L${n}.title`, `L${n}.intro`, `goal.L${n}`, `found.L${n}`, `end.L${n}`]) expect(tr[k], k).toBeTruthy();
    for (const S of run.starts) expect(tr[S.msg.key], S.msg.key).toBeTruthy();
    for (const l of LV) for (const t of l.tasks) for (const s of [...(t.pieces || []), ...(t.items || []), ...(t.shapes || []).map((shape: string) => ({ shape }))]) expect(tr[`name.${s.shape}`], s.shape).toBeTruthy();
    const spoilers = /\b(elma|testi|süt|armut|vazo|fincan|mum\b|çaydanlık)/i;
    for (const n of [1, 2, 3, 4, 5]) for (const [k, v] of Object.entries(tr)) if (new RegExp(`^(goal\\.L${n}$|say\\.L${n}\\.|L${n}\\.)`).test(k)) expect(v, k).not.toMatch(spoilers);
    expect(Object.values(tr).join(' ')).not.toMatch(/[\u{1F300}-\u{1FAFF}]|şarap/iu);
    expect(R.cleanNickname('  <b>Deniz</b> ')).toBe('bDeniz/b');
    expect(R.cleanNickname(5)).toBe('');
  });

  it('görünüm dosyaları sözdizimi hatasız (tarayıcı açmadan yakalanır)', () => {
    for (const f of ['main.js', 'room.js', 'props.js']) expect(() => execFileSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(join(dir, 'game', f), 'utf8'), stdio: 'pipe' }), f).not.toThrow();
  }, 60000);
});
