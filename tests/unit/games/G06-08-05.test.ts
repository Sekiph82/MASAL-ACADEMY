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
    for (const level of LV) for (const t of level.tasks) for (const p of t.pieces) for (const c of p.axes) {
      const a = axisName[c], home = p.target?.[a] || 0;
      for (const d of [-4, 0, 4]) expect(G.pose(p, { ...p.target, [a]: home + d }), `${level.id} ${p.shape} ${c}${d}`).toBeGreaterThanOrEqual(R.THRESH - 0.1); // rules.posed() ile aynı taban
      for (const d of [64, 100, 140, -64, -100, -140]) expect(G.pose(p, { ...p.target, [a]: home + d }), `${level.id} ${p.shape} ${c}${d}`).toBeLessThan(R.THRESH - 0.06);
    }
  }, 60000);

  it('gölge şeritlenmez: taşınan, döndürülen, büyütülen parçanın gölgesi bütün olarak kayar ve büyür', () => {
    const shadowOf = (x: number, y: number, z: number) => { const k = G.LAMP[2] / (G.LAMP[2] - z); return [G.LAMP[0] + (x - G.LAMP[0]) * k, G.LAMP[1] + (y - G.LAMP[1]) * k]; };
    const piece = { shape: 'testi', style: 'slats', k: 0.6, at: [-0.7, 0.1] };
    const mesh = G.sculpture(piece.shape, G.shapeOpts(piece)), C = mesh.centre;
    const centre = [G.WALL[0] + piece.at[0], G.WALL[1] + piece.at[1]];
    const zero = { yaw: 0, pitch: 0, roll: 0, u: 0, v: 0, s: 1 };
    for (const st of [{ ...zero, u: 1.2, v: -0.64 }, { yaw: 56, pitch: -32, roll: 20, u: -0.8, v: 0.4, s: 1 }, { ...zero, u: 0.5, v: 0.3, s: 1.32 }, { ...zero, s: 0.68, yaw: 90 }]) {
      const M = G.matrix(C, piece.at, st), M0 = G.matrix(C, piece.at, { ...st, u: 0, v: 0, s: 1 });
      let worst = 0;
      for (let i = 0; i < mesh.positions.length; i += 27) {
        const rel = [0, 1, 2].map((j) => mesh.positions[i + j] - C[j]);
        const to = (m: number[]) => { const [x, y, z] = [0, 1, 2].map((r) => m[r * 4] * rel[0] + m[r * 4 + 1] * rel[1] + m[r * 4 + 2] * rel[2] + m[r * 4 + 3]); return shadowOf(x, y, z); };
        const a = to(M0), b = to(M);
        for (const j of [0, 1]) worst = Math.max(worst, Math.abs(b[j] - (centre[j] + (a[j] - centre[j]) * st.s + (j ? st.v : st.u))));
      }
      expect(worst, JSON.stringify(st)).toBeLessThan(1e-6);
    }
  });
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
        if (t.walk) { S.walking = false; S.pose[0].u = int(-15, 15) / 10; S.pose[0].s = 1 + int(0, 26) / 100; }
        if (t.twin) S.seen = [1, 1];
        if (t.lamp) S.lamp = { x: t.lamp.includes('x') ? int(-8, 8) : 0, y: t.lamp.includes('x') ? int(-6, 6) : 0, d: t.lamp.includes('d') ? int(-8, 8) : 0 };
        else {
          if (t.choose) { const q = S.task.pieces[t.choose.i]; q.shape = t.choose.options[int(0, t.choose.options.length - 1)]; delete q.none; }
          t.pieces.forEach((p: any, k: number) => {
            if (p.lock) return;
            const o = S.pose[k];
            for (const [c, a] of [['y', 'yaw'], ['p', 'pitch'], ['r', 'roll']]) if (p.axes.includes(c)) o[a] = 4 * int(-45, 44);
            if (p.move) { o.u = int(-20, 20) * 0.08; o.v = int(-12, 12) * 0.08; }
            if (p.size) o.s = 1 + 0.08 * int(-4, 4);
          });
          if (t.rule?.axis) S.axis = int(-18, 18) / 10;
          if (t.frame) S.frame = 1;
        }
        if (!R.verdict(S)) pass++;
      }
      expect(pass / N, `L${start.lv + 1}-T${start.ti + 1}`).toBeLessThan(0.2);
    }
  }, 180000);

  it('20 seviyenin her biri ayrı bir fikir sorar', () => {
    const idea = (l: any) => {
      const t = l.tasks[0];
      if (t.lamp) return `lamba:${t.lamp}`;
      if (t.walk) return 'yürüyen gölge';
      if (t.twin) return 'iki lamba iki resim';
      if (t.mural) return 'duvar resmini tamamla';
      if (t.rule?.type) return `kural:${t.rule.type}`;
      if (t.choose) return t.choose.blind ? 'hangi parça' : 'kendi resmin';
      if (t.rule) return l.tasks.every((x: any) => x.kind === 'solo' || x.kind === 'new') ? 'yardımsız üçgen' : 'üçgen';
      if (t.pieces.some((p: any) => p.size)) return 'boy-uzaklık';
      if (t.label) return 'temel biçimlerden nesne';
      return l.tasks.some((x: any) => x.label) ? 'iki okuma' : 'duruşu bul';
    };
    const ideas = LV.map(idea);
    expect(new Set(ideas).size, ideas.join(' | ')).toBe(20);
  });

  it('yeni kurallar: boşluk, örtme, ritim, derinlik, oran, ayna, yarım, taslak', () => {
    const o = (shape: string, x: number, base: number, extra = {}) => ({ shape, x, y: base + 0.5, base, top: base + 1, w: 0.7, s: 1, ...extra });
    expect(R.judge([o('profilSol', -0.44, 0), o('profilSag', 0.44, 0)], { type: 'gap' })).toBeNull();
    expect(R.judge([o('profilSol', -0.8, 0), o('profilSag', 0.8, 0)], { type: 'gap' })).toBe('E_BOSLUK');
    const front = { type: 'overlap', front: 'elma' };
    expect(R.judge([o('elma', 0, -0.7), o('testi', 0.35, -0.4)], front)).toBeNull();
    expect(R.judge([o('elma', 0, -0.7), o('testi', 1.2, -0.4)], front)).toBe('E_ORTME');
    expect(R.judge([o('elma', 0, -0.4), o('testi', 0.35, -0.7)], front)).toBe('E_DERINLIK');
    const row = (s: number[], x = [-1.2, 0, 1.2]) => s.map((v, i) => o('mum', x[i], -0.6, { s: v }));
    expect(R.judge(row([0.76, 1, 1.24]), { type: 'rhythm' })).toBeNull();
    expect(R.judge(row([1.24, 1, 0.76]), { type: 'rhythm' })).toBeNull();
    expect(R.judge(row([1, 1, 1]), { type: 'rhythm' })).toBe('E_RITIM');
    expect(R.judge(row([0.76, 1, 1.24], [-1.2, 0.5, 1.2]), { type: 'rhythm' })).toBe('E_ARALIK');
    const depth = { type: 'depth', front: 'mum' };
    const back = [o('elma', -1, -0.3, { s: 0.84 }), o('armut', 1, -0.3, { s: 0.84 })];
    expect(R.judge([o('mum', 0, -0.9, { s: 1.24 }), ...back], depth)).toBeNull();
    expect(R.judge([o('mum', 0, -0.9), ...back], depth)).toBe('E_DERINLIK');
    expect(R.judge(row([1, 1, 1]), { type: 'line' })).toBeNull();
    expect(R.judge(row([1.3, 1, 1]), { type: 'line' })).toBe('E_ORAN');
    const pair = [o('testiAyna', -0.9, -0.6), o('testi', 0.9, -0.6)];
    expect(R.judge(pair, { type: 'mirror' }, 0)).toBeNull();
    expect(R.judge(pair, { type: 'mirror' }, 0.5)).toBe('E_EKSEN');
    expect(R.judge([o('testi', -0.9, -0.6), o('testiAyna', 0.9, -0.6)], { type: 'mirror' }, 0)).toBe('E_AYNA');
    expect(R.judge([o('vazoSol', 0, 0), o('vazoSag', 0.05, 0)], { type: 'join' })).toBeNull();
    expect(R.judge([o('vazoSol', 0, 0), o('vazoSag', 0.6, 0)], { type: 'join' })).toBe('E_YARIM');
    const plan = { type: 'plan', spots: [[0, 0], [1, 0]] };
    expect(R.judge([o('elma', 0, -0.5), o('testi', 1, -0.5)], plan)).toBeNull();
    expect(R.judge([o('elma', 1, -0.5), o('testi', 0, -0.5)], plan)).toBe('E_PLAN');
  });

  it('yanlış parça seçiliyken görev tutmaz', () => {
    const S = upTo(18);
    while (S.stage === 'play' && !good(S).startsWith('bak')) { const id = good(S); if (id.startsWith('pick')) act(S, id); else act(S, id); }
    const c = S.task.choose;
    S.task.pieces[c.i].shape = c.options.find((o: string) => o !== S.task.pieces[c.i].shape);
    expect(R.verdict(S)).toBe('E_YARIM');
  });

  it('çok bırakışla bulunan tek parça bağımsız kanıt sayılmaz; rastgele bırakış en çok %3 tutar', () => {
    const solve = (releases: number) => {
      const S = upTo(1, 2);
      for (let i = 0; i < releases; i++) act(S, 'settle');
      let n = 0;
      while (S.stage === 'play' && n++ < 300) act(S, good(S));
      return S.records.at(-1).independent;
    };
    expect(solve(0)).toBe(true);
    expect(solve(12)).toBe(false);
    for (const start of SOLO.filter((s) => !s.task.lamp && !s.task.rule && !s.task.choose && s.task.pieces.length === 1 && !s.task.pieces[0].move)) {
      const q = start.task.pieces[0];
      const names = [...q.axes].map((c: string) => ({ y: 'yaw', p: 'pitch', r: 'roll' } as Record<string, string>)[c]);
      let pass = 0;
      const N = 400;
      for (let i = 0; i < N; i++) {
        const S = clone(start);
        names.forEach((a, k) => { S.pose[0][a] = 4 * (((i * (k ? 37 : 1) + k * 11) % 90) - 45); });
        if (!R.verdict(S)) pass++;
      }
      expect(pass / N, `L${start.lv + 1} ${q.shape}`).toBeLessThanOrEqual(0.03);
    }
  }, 60000);

  it('üst üste binen her seviyede öndeki parça en son boyanır (duvar ve galeri)', () => {
    let seen = 0;
    for (const start of run.starts.filter((s) => ['overlap', 'depth'].includes(s.task.rule?.type))) {
      const S = clone(start), front = S.task.rule.front;
      let n = 0;
      while (S.stage === 'play' && n++ < 600) act(S, good(S));
      const list = R.wallList(S), order = R.paintOrder(list, S.task.rule), last = list[order.at(-1)!];
      expect(last.shape, `L${S.lv + 1}`).toBe(front);
      expect(S.hung[0].at(-1).shape, `galeri L${S.lv + 1}`).toBe(front);
      // öndeki, tabanı en aşağıda olandır; sıra arkadan öne gider
      expect(Math.min(...list.map((o: any) => o.base))).toBe(last.base);
      const bases = order.map((i: number) => list[i].base);
      expect([...bases].sort((a, b) => b - a)).toEqual(bases);
      expect(R.paintOrder([...list].reverse(), S.task.rule).map((i: number) => [...list].reverse()[i].shape).at(-1)).toBe(front);
      seen++;
    }
    expect(seen).toBeGreaterThanOrEqual(4);
  }, 60000);

  it('iki lamba: aynı parça her lambada kendi resmini verir; ikisi de görülmeden görev bitmez', () => {
    const tasks = LV.flatMap((l: any) => l.tasks).filter((t: any) => t.twin);
    expect(tasks.length).toBeGreaterThanOrEqual(2);
    for (const t of tasks) {
      const q = t.pieces[0], A = G.mask(q, {}), B = G.mask(q, {}, G.LAMP_STEP);
      expect(G.overlap(A, B), `${q.shape}/${q.twin}`).toBeLessThan(0.05); // duvarda ayrı yerler
      const flat = (name: string, lamp: any, piece: any) => G.mask({ ...piece, shape: name }, {}, lamp);
      expect(G.overlap(A, flat(q.shape, undefined, q))).toBe(1);
      expect(G.overlap(B, flat(q.twin, undefined, q))).toBeLessThan(0.05);
    }
    const S = upTo(13);
    expect(S.task.twin).toBe(true);
    S.pending = { yaw: 0, pitch: 0, roll: 0, u: 0, v: 0, s: 1 };
    act(S, 'drag:0');
    act(S, 'settle'); // parmak kalkınca
    expect(S.stage).toBe('play');
    expect(S.msg.key).toBe('twin.other');
    expect(act(S, 'side:1')).toBe(true);
    let n = 0;
    while (S.stage === 'play' && n++ < 200) act(S, good(S));
    expect(S.stage).toBe('found');
  });

  it('yürüyen gölge: yanlış anda durdurmak bitirmez, biçim ve yer birlikte gerekir', () => {
    const S = upTo(11);
    expect(S.walking).toBe(true);
    const stop = (u: number, s: number) => { S.pending = { u, s }; return act(S, 'stop:0'); };
    S.pose[0] = { ...S.pose[0], yaw: 0, pitch: 0, roll: 0 };
    stop(1.4, 1.2);
    expect(S.stage).toBe('play');
    expect(S.msg.key).toBe('walk.no');
    expect(act(S, 'stop:0')).toBe(false); // durmuşken yalnız yürütülür
    act(S, 'walk:0');
    stop(0.1, 1);
    expect(S.stage).toBe('found');
  });

  it('parça seçimi: sıra tohuma göre karışır, hiçbiri seçili başlamaz, yanlış seçim farkı söyler', () => {
    for (const [lv, ti] of [[3, 0], [3, 1], [18, 0], [18, 1]]) {
      const S = upTo(lv, ti), c = S.task.choose, want = S.queue[S.ti].pieces[c.i].shape;
      expect(S.task.pieces[c.i].none, `L${lv}`).toBe(true);
      expect(R.verdict(S)).toBe('E_SEC');
      act(S, lv === 18 ? 'bak' : 'settle');
      expect(S.msg.key).toBe('pick.first');
      expect(S.releases).toBe(0);
      for (const o of c.options) if (o !== want) expect(tr[`diff.${o}`], o).toBeTruthy();
    }
    const orders = new Set<string>(), first = new Set<boolean>();
    for (let seed = 1; seed <= 40; seed++) {
      const S = fresh(seed);
      let n = 0;
      while (!(S.stage === 'play' && S.lv === 2) && n++ < 500) act(S, good(S));
      orders.add(S.task.choose.options.join());
      first.add(S.task.choose.options[0] === S.queue[S.ti].pieces[0].shape);
    }
    expect(orders.size).toBeGreaterThanOrEqual(5);
    expect(first.size).toBe(2); // doğru parça kimi tohumda ilk sırada, kimisinde değil
    const S = upTo(18);
    const c = S.task.choose, wrong = c.options.find((o: string) => o !== S.queue[S.ti].pieces[c.i].shape);
    act(S, `pick:${wrong}`);
    act(S, 'bak');
    expect(S.msg.key).toBe(`diff.${wrong}`);
    act(S, 'bak');
    expect(S.errors).toBe(1);
  }, 60000);

  it('hazır duran yarı kımıldamaz ve doğru duruştadır', () => {
    for (const ti of [0, 1]) {
      const S = upTo(18, ti);
      expect(S.task.pieces[0].lock).toBe(true);
      expect(S.pose[0]).toMatchObject({ yaw: 0, pitch: 0, roll: 0, u: 0, v: 0, s: 1 });
      expect(R.actions(S).some((a: any) => a.id.endsWith(':0'))).toBe(false);
    }
  });

  it('iki lamba: öteki lamba yanınca parça döner, ayrıca çevirmek gerekir', () => {
    for (const ti of [0, 1]) {
      const S = upTo(13, ti);
      S.pending = { yaw: 0, pitch: 0, roll: 0, u: 0, v: 0, s: 1 };
      act(S, 'drag:0'); act(S, 'settle');
      act(S, 'side:1');
      expect(Math.abs(S.pose[0].yaw)).toBeGreaterThanOrEqual(60);
      expect(S.msg.key).toBe('twin.turn');
      act(S, 'settle');
      expect(S.stage).toBe('play');
    }
  });

  it('duruşu eksik v5 kaydı açılır: o seviye baştan başlar', () => {
    const S = upTo(9);
    const broken = clone(S); delete broken.pose;
    const M = R.migrate(broken);
    expect(M).not.toBeNull();
    expect([M.lv, M.ti, M.stage]).toEqual([8, 0, 'intro']);
    expect(M.done).toEqual(S.done);
  });

  it('üçgen kendi içinde ölçülür: yeri önemli değil, yanlar aynı hizada olmalı', () => {
    const o = (shape: string, x: number, base: number, h: number, extra = {}) => ({ shape, x, base, top: base + h, w: 0.5, s: 1, ...extra });
    const ok = [o('sise', 0, -0.5, 1.4), o('elma', -1, -0.6, 0.6), o('armut', 1, -0.6, 0.6)];
    const shift = (dx: number, dy: number) => ok.map((p) => ({ ...p, x: p.x + dx, base: p.base + dy, top: p.top + dy }));
    for (const [dx, dy] of [[0, 0], [-1.3, 0], [1.4, 0.5], [0, -0.6]]) expect(R.judge(shift(dx, dy)), `${dx},${dy}`).toBeNull();
    expect(R.judge([ok[0], ok[1], o('armut', 1, 0.6, 0.6)])).not.toBeNull(); // yanlar arasında 1,2 birim fark
    expect(R.judge([ok[0], ok[1], o('armut', 1, -0.3, 0.6)])).toBe('E_TABAN');
    expect(R.judge(ok.slice(1))).toBe('E_SAYI');
    expect(R.judge([ok[0], o('elma', -0.2, -0.6, 0.6), ok[2]])).toBe('E_CAKISMA');
    expect(R.judge([o('sise', 0, -0.6, 0.62), ok[1], ok[2]])).toBe('E_TEPE');
    expect(R.judge([ok[0], o('elma', 0.8, -0.6, 0.6), o('armut', 1.7, -0.6, 0.6)])).toBe('E_DENGE');
    expect(R.judge([ok[0], o('elma', -1.6, -0.6, 0.6), ok[2]])).toBe('E_ARALIK');
    expect(R.judge(ok, { twins: true })).toBe('E_ESIT');
    expect(R.judge(ok, { axis: true }, 0.5)).toBe('E_EKSEN');
    expect(R.judge(ok, { axis: true }, 0.05)).toBeNull();
    expect(R.judge([ok[0], { ...ok[1], s: 1.3 }, ok[2]], { ratio: true })).toBe('E_ORAN');
    for (const code of Object.keys(R.ERROR_TO_LEVEL)) expect(tr[`why.${code}`], code).toBeTruthy();
  });

  it('seçmeli görev açılırken durum cevabı seçili göstermez', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const picks = playAll(seed).starts.filter((s) => s.task.choose);
      expect(picks.length).toBeGreaterThan(0);
      for (const s of picks) {
        const i = s.task.choose.i;
        expect(s.pick ?? null).toBeNull();
        expect(s.task.pieces[i].shape, `L${s.lv + 1} seed ${seed}`).not.toBe(s.queue[s.ti].pieces[i].shape);
      }
    }
  }, 120000);

  it('üçgen görevlerinde doğru görünen her dizilim kabul edilir, kalanın nedeni doğrudur', () => {
    const size = (shape: string, k: number) => { const pts = G.SILHOUETTES[shape].flat(); const w = pts.map((p: number[]) => p[0]), h = pts.map((p: number[]) => p[1]); return { shape, w: (Math.max(...w) - Math.min(...w)) * k, h: (Math.max(...h) - Math.min(...h)) * k, s: 1 }; };
    let seen = 0;
    for (const level of LV) for (const t of level.tasks) {
      if (!t.rule || t.rule.type || t.rule.twins || t.rule.ratio || t.rule.axis || t.rule.focus) continue;
      const lists = (t.choose ? t.choose.options : [null]).map((c: string | null) => t.pieces.map((q: any, i: number) => size(c && i === t.choose.i ? c : q.shape, q.k)));
      for (const list of lists) {
        const [tall, ...rest] = [...list].sort((a, b) => b.h - a.h);
        expect(tall.h - rest[0].h, `${level.id}: tepe açıkça uzun`).toBeGreaterThanOrEqual(0.3);
        for (const order of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (const gap of [1.04, 1.2, 1.36]) for (const lift of [-0.08, 0, 0.08, 0.4]) for (const off of [-0.08, 0, 0.08]) {
          const at = order.map((n, slot) => { const o = list[n], x = (slot - 1) * gap + (slot === 1 ? off : 0), base = -0.7 + (slot === 1 ? lift : slot === 2 ? off : 0); return { ...o, x, base, top: base + o.h }; });
          const middle = order[1] === list.indexOf(tall), got = R.judge(at, t.rule);
          seen++;
          if (middle) expect(got, `${level.id} ${order} ${gap} ${lift} ${off}`).toBeNull();
          else expect(got, `${level.id} ${order}`).toBe('E_DENGE');
        }
      }
    }
    expect(seen).toBeGreaterThan(1000);
  });

  it('eski seviyeyi yeniden oynamak ilerlemeyi silmez (kayıttan sonra da)', () => {
    const S = fresh(3);
    let n = 0;
    while (!(S.stage === 'intro' && S.lv === 14) && n++ < 3000) act(S, good(S));
    expect(S.lv).toBe(14); // 14 seviye bitti, 15'in girişindeyiz
    const done = [...S.done];
    expect(act(S, 'go:0')).toBe(true);
    let T = R.migrate(clone(S)); // yeniden oynarken kapatıp açma
    n = 0;
    while (!(T.stage === 'intro' && T.lv !== 0) && n++ < 500) act(T, good(T));
    expect(T.lv).toBe(14);
    expect(T.done).toEqual(done);
    T = R.migrate(clone(T));
    expect(T.lv).toBe(14);
    expect(T.done).toEqual(done);
  }, 60000);

  it('ipucu tek adım gösterir; ipucuyla çözülen yardımsız görev yeni parçayla tekrar gelir', () => {
    const S = upTo(1, 2);
    act(S, 'hint');
    const firstHint = S.msg.key;
    expect(firstHint).toMatch(/^look\./); // önce nereye bakılacağı
    act(S, 'hint');
    expect(S.msg.key).toMatch(/^hint\./); // sonra hareket; aynı ipucu iki kez gelmez
    expect(tr[S.msg.key]).not.toBe(tr[firstHint]);
    expect(R.actions(S).some((a: any) => a.id === 'hint')).toBe(false);
    const before = S.queue.length, first = S.task.pieces[0].shape;
    let n = 0;
    while (S.stage === 'play' && n++ < 300) act(S, good(S));
    expect(S.queue.length).toBe(before + 1);
    act(S, 'next');
    expect(S.task.repeat).toBe(true);
    expect(S.task.pieces[0].shape).not.toBe(first);
  });

  it('parmakla bırakılan yer aynen kalır (adımlara yuvarlanmaz)', () => {
    const S = upTo(5);
    S.pending = { yaw: 17.5, pitch: 0, roll: 0, u: 0.313, v: -0.527, s: 1 };
    expect(act(S, 'drag:0')).toBe(true);
    expect(S.pose[0]).toMatchObject({ yaw: 17.5, u: 0.31, v: -0.53 });
    expect(S.pending).toBeUndefined();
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
      act(S, 'hint'); expect(tr[S.msg.key], S.msg.key).toBeTruthy();
    }
  });

  it('kayıt: aynen geri yüklenir; bozuk reddedilir; eski (masalı) kayıtta biten seviyeler biter, yarım olan baştan açılır', () => {
    const S = upTo(9);
    const copy = R.migrate(clone(S));
    expect({ ...copy, events: [] }).toEqual({ ...S, events: [] });
    for (const bad of [null, {}, { v: 1, queue: [] }]) expect(R.migrate(bad)).toBeNull();
    // Bozuk kayıt (olmayan görev sırası, boş kuyruk, görevsiz oyun) seviyeyi baştan açar; bitenler kalır.
    for (const bad of [{ ...S, ti: -1 }, { ...S, ti: 9 }, { ...S, ti: 1.5 }, { ...S, queue: [] }, { ...S, task: null }, { ...S, pose: [null] }, { ...S, msg: null }, { ...S, records: null }]) {
      const B = R.migrate(clone(bad));
      expect([B.lv, B.ti, B.stage]).toEqual([8, 0, 'intro']);
      expect(B.done).toEqual(S.done);
    }
    const old = { v: 2, lv: 12, ti: 1, stage: 'play', task: { mech: 'place' }, done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], seedlings: S.seedlings, used: 40 };
    const M = R.migrate(clone(old));
    expect(M.lv).toBe(12);
    expect(M.ti).toBe(0);
    expect(M.stage).toBe('intro');
    expect(M.done).toEqual(old.done);
    expect(JSON.stringify(S)).not.toMatch(/nickname/);
  });

  it('metinler: her anahtar var, gölge görevi metni cevabı söylemez, ad temizlenir', () => {
    for (let n = 1; n <= 20; n++) for (const k of [`L${n}.title`, `L${n}.intro`, `goal.L${n}`, `end.L${n}`, ...(n === 1 ? ['elma', 'testi', 'sise', 'armut', 'mum', 'limon'].map((x) => `found.L1.${x}`) : [`found.L${n}`])]) expect(tr[k], k).toBeTruthy();
    for (const S of run.starts) expect(tr[S.msg.key], S.msg.key).toBeTruthy();
    for (const l of LV) for (const t of l.tasks) for (const shape of [...t.pieces.map((p: any) => p.shape), ...(t.choose?.options || []), ...(t.label ? [t.label] : [])]) expect(tr[`name.${shape}`], shape).toBeTruthy();
    const spoilers = /\b(elma|testi|süt|armut|vazo|fincan|mum\b|çaydanlık)/i;
    for (const n of [1, 2, 3, 4, 5]) for (const [k, v] of Object.entries(tr)) if (new RegExp(`^(goal\\.L${n}$|say\\.L${n}\\.|L${n}\\.)`).test(k)) expect(v, k).not.toMatch(spoilers);
    expect(Object.values(tr).join(' ')).not.toMatch(/[\u{1F300}-\u{1FAFF}]|şarap/iu);
    expect(R.cleanNickname('  <b>Deniz</b> ')).toBe('bDeniz/b');
    expect(R.cleanNickname(5)).toBe('');
  });

  it('görünüm dosyaları sözdizimi hatasız (tarayıcı açmadan yakalanır)', () => {
    for (const f of ['main.js', 'room.js']) expect(() => execFileSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(join(dir, 'game', f), 'utf8'), stdio: 'pipe' }), f).not.toThrow();
  }, 60000);
});
