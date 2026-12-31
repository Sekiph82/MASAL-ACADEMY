// İkinci çözücü: yalnız ekranda ÇİZİLEN geometriden (sahne: aynalar, lambalar, nesneler, su çizgisi) doğruyu hesaplar
// ve her düzende her cevabı oyunun kararıyla karşılaştırır. Oyunun optiğini kullanmaz.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-02-12', 'game');
const win: any = {};
for (const f of ['optics', 'cases', 'layouts', 'rules']) new Function('window', readFileSync(join(dir, `${f}.js`), 'utf8'))(win);
const C = win.ISIK_CASES, R = win.GAME_RULES;

type P = [number, number];
const RAD = Math.PI / 180;
const vec = (a: number): P => [Math.cos(a * RAD), -Math.sin(a * RAD)];
const ang = (d: P) => ((Math.atan2(-d[1], d[0]) / RAD) % 360 + 360) % 360;
const gap = (a: number, b: number) => { const d = (((a - b) % 360) + 360) % 360; return d > 180 ? 360 - d : d; };
const dot = (a: P, b: P) => a[0] * b[0] + a[1] * b[1];
const to = (a: P, b: P) => ang([b[0] - a[0], b[1] - a[1]]);
/** Yüzey açısı `s` olan yerde `d` yönünde giden ışının yansıması (vektörle). */
const bounce = (d: number, s: number) => { const v = vec(d), n = vec(s + 90), k = 2 * dot(v, n); return ang([v[0] - k * n[0], v[1] - k * n[1]]); };
function seg(p: P, d: P, a: P, b: P) {
  const e: P = [b[0] - a[0], b[1] - a[1]], den = d[0] * e[1] - d[1] * e[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / den, u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
  return t > 1e-6 && u >= -1e-9 && u <= 1 + 1e-9 ? { t, at: [p[0] + d[0] * t, p[1] + d[1] * t] as P } : null;
}
/** Çizilen karolardan ışık yolu: yanan hedefler ve yansıma sayısı. */
function shine(sc: any, lamps = sc.lamps) {
  const lit = new Set<string>(); let bounces = 0;
  for (const l of lamps) {
    let p: P = [l.x, l.y], d = l.dir, from = '';
    for (let n = 0; n < 12; n++) {
      const v = vec(d); let best = 1e9, tile: any = null;
      for (const t of sc.tiles) {
        if (t.id === from) continue;
        let hit: number | null = null;
        if (t.type === 'mirror') { const m = vec(t.angle), h = t.half || 0.42; hit = seg(p, v, [t.x - m[0] * h, t.y - m[1] * h], [t.x + m[0] * h, t.y + m[1] * h])?.t ?? null; }
        else if (t.type === 'wall') {
          const c: P[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [t.x + i * 0.46, t.y + j * 0.46]);
          for (let i = 0; i < 4; i++) { const q = seg(p, v, c[i], c[(i + 1) % 4]); if (q && (hit === null || q.t < hit)) hit = q.t; }
        } else { const f: P = [t.x - p[0], t.y - p[1]], a = dot(f, v); if (a > 0 && dot(f, f) - a * a <= 0.45 * 0.45) hit = a; }
        if (hit !== null && hit < best) { best = hit; tile = t; }
      }
      if (!tile) break;
      // Tahta kenarının dışındaki çarpma sayılmaz.
      const at: P = [p[0] + v[0] * best, p[1] + v[1] * best];
      if (at[0] < -0.51 || at[0] > 7.51 || at[1] < -0.51 || at[1] > 5.51) break;
      if (tile.type === 'target') { lit.add(tile.id); break; }
      if (tile.type !== 'mirror') break;
      bounces++; p = at; d = bounce(d, tile.angle); from = tile.id;
    }
  }
  return { lit, bounces };
}
const okOf = (parts: any[]) => parts.every((q) => q.ok);
const copy = (x: any) => JSON.parse(JSON.stringify(x));
const all = (keys: Record<string, any[]>) => Object.entries(keys).reduce((acc: any[], [k, vs]) => acc.flatMap((o) => vs.map((x) => ({ ...o, [k]: x }))), [{}]);
const range = (n: number, step = 1) => Array.from({ length: n }, (_, i) => i * step);
const TURNS = range(12, 15), RAYS = range(72, 5);
const layouts = (name: string) => C.CASES[name].variants.map((v: any, i: number) => ({ k: C.CASES[name], v, id: `${name}#${i}` }));

/** Çizilen ışın parçası: doğru cevap dışındaki her yön yanlış ve söylenen neden doğru olmalı. */
function checkRay(k: any, v: any, base: any, key: string, step: string, inDir: number, surface: number, id: string) {
  const out = bounce(inDir, surface);
  const n = vec(surface + 90), back = vec(inDir + 180);
  const normal: P = dot(n, back) >= 0 ? n : [-n[0], -n[1]];
  const i = gap(inDir + 180, ang(normal));
  for (const ray of RAYS) {
    const p = k.judge(v, { ...base, [key]: ray }).parts.find((q: any) => q.step === step);
    expect(p.ok, `${id} ${step} ${ray} (doğrusu ${out})`).toBe(gap(ray, out) <= 6);
    if (p.ok) continue;
    const r = vec(ray), side = (u: P) => { const x = normal[0] * u[1] - normal[1] * u[0]; return Math.abs(x) < 1e-6 ? 0 : Math.sign(x); };
    const fn = gap(ray, ang(normal)), same = side(back) !== 0 && side(r) === side(back) && fn > 0.5;
    // Işık yüzeye paralelse "arka yan" diye bir yer yoktur; neden sınanmaz.
    if (p.code === 'E_DATA' || i > 85) continue;
    if (p.code === 'E_BEHIND') expect(dot(normal, r), `${id} ${ray} arkada değil`).toBeLessThanOrEqual(1e-9);
    else expect(dot(normal, r), `${id} ${ray} arkada`).toBeGreaterThan(-1e-9);
    if (p.code === 'E_SAME_SIDE') expect(same, `${id} ${ray} aynı yanda değil`).toBe(true);
    if (p.code === 'E_SURFACE') expect(Math.abs(fn - (90 - i)), `${id} ${ray} yüzeyden ölçülmemiş`).toBeLessThanOrEqual(6.01);
    if (p.code === 'E_ANGLE') expect(Math.abs(fn - i) > 0.01 || same, `${id} ${ray} açı eşit`).toBe(true);
  }
}
const mirrorAt = (sc: any, H: P) => sc.tiles.find((t: any) => t.type === 'mirror' && Math.hypot(t.x - H[0], t.y - H[1]) < 0.05) ?? sc.tiles.find((t: any) => t.id === 'long');

describe('G06-02-12 çizilenden ikinci çözücü', () => {
  it('ışığın hedefe vardığı işler: her düzende her ayar, çizilen aynalarla aynı sonucu verir', () => {
    const spaces: Record<string, (v: any) => Record<string, any[]>> = {
      rail: () => ({ pos: range(5), aim: range(7) }),
      peri: () => ({ m1: TURNS, y: range(4), m2: TURNS }),
      repair: (v) => ({ which: range(v.m.length), a: TURNS }),
      witness: (v) => ({ w: range(v.line.length) }),
      pair: (v) => ({ m: TURNS, ...(v.ys ? { y: range(v.ys.length) } : {}) }),
      lab: (v) => ({ t: range(10), x: range(5), m1: TURNS, ...(v.two ? { m2: TURNS } : {}), ...(v.wall ? { wx: range(7) } : {}) }),
    };
    for (const [name, space] of Object.entries(spaces)) for (const { k, v, id } of layouts(name)) {
      let good = 0;
      for (const s of all(space(v))) {
        const c = { ...copy(k.init(v)), ...s };
        const sc = k.scene(v, c);
        const { lit, bounces } = shine(sc, v.one ? sc.lamps.slice(0, 1) : sc.lamps);
        let truth = v.one ? lit.has('goal') : sc.tiles.filter((t: any) => t.type === 'target').every((t: any) => lit.has(t.id));
        if (name === 'repair') truth = truth && s.which === v.bad;
        if (name === 'lab') truth = truth && bounces >= (v.two ? 2 : 1) && (!v.wall || k.blocks(c));
        const parts = k.judge(v, c).parts.filter((q: any) => q.step !== 'ikinci');
        expect(okOf(parts), `${id} ${JSON.stringify(s)}`).toBe(truth);
        if (truth) good++;
      }
      expect(good, `${id} çözülemiyor`).toBeGreaterThan(0);
    }
  });

  it('çizilen ışınlar: her yön ve söylenen her neden, çizilen yüzeyle uyuşur', () => {
    for (const { k, v, id } of layouts('back')) {
      const c = k.init(v), sc = k.scene(v, c), [H, t] = sc.items.find((q: any) => q.kind === 'path').pts;
      checkRay(k, v, c, 'r1', 'birinci', to(t, H), mirrorAt(sc, H).angle, id);
      if (v.M) { const first = bounce(to(t, H), mirrorAt(sc, H).angle); checkRay(k, v, { ...c, r1: first }, 'r2', 'ikinci', first, sc.tiles.find((q: any) => q.id === 'long').angle, id); }
    }
    for (const { k, v, id } of layouts('pair').filter((q: any) => q.v.one)) {
      for (const m of TURNS) { const c = { ...k.init(v), m }, sc = k.scene(v, c); checkRay(k, v, c, 'ray', 'ikinci', sc.lamps[1].dir, sc.tiles[0].angle, `${id} m=${m}`); }
    }
    for (const { k, v, id } of layouts('path')) {
      const c = k.init(v), sc = k.scene(v, c), m = sc.tiles.find((q: any) => q.id === 'm1') ?? sc.tiles[0], long = sc.tiles.find((q: any) => q.id === 'long') ?? sc.tiles[1];
      checkRay(k, v, c, 'r1', 'birinci', sc.lamps[0].dir, m.angle, id);
      const first = bounce(sc.lamps[0].dir, m.angle);
      checkRay(k, v, { ...c, r1: first }, 'r2', 'ikinci', first, long.angle, id);
    }
    for (const { k, v, id } of layouts('data')) {
      const c = { ...k.init(v), rows: range(v.need).map((i) => ({ i: (i + 1) * 10, r: (i + 1) * 10 })) }, sc = k.scene(v, c);
      const given = sc.items.find((q: any) => q.kind === 'given');
      const step = v.back ? 'gelen' : 'yansiyan';
      // Verilen çizgi: gelen ışın ('in') ise yansıyanı, yansıyan ışın ('out') ise geleni istenir.
      const want = bounce(ang([-vec(given.dir)[0], -vec(given.dir)[1]]), 0);
      for (const ray of RAYS) expect(k.judge(v, { ...c, ray }).parts[0].ok, `${id} ${step} ${ray}`).toBe(gap(ray, want) <= 6);
    }
    for (const { k, v, id } of layouts('fair')) {
      for (let i = 0; i < 7; i++) {
        const c = { ...k.init(v), i }, sc = k.scene(v, c);
        checkRay(k, v, c, 'ray', 'yansiyan', sc.lamps[1].dir, sc.tiles[1].angle, `${id} i=${i}`);
        expect(k.judge(v, c).parts[0].ok, `${id} adil ${i}`).toBe(gap(sc.lamps[0].dir, sc.lamps[1].dir) < 1);
      }
    }
    for (const { k, v, id } of layouts('foil')) {
      if (v.mode === 'match') {
        const sc = k.scene(v, k.init(v)), spots = sc.items.filter((q: any) => q.kind === 'spotmark');
        sc.tiles.forEach((m: any, n: number) => {
          // Çizilen kırıktan yansıyan ışın hangi lekeden geçiyor?
          const out = vec(bounce(sc.lamps[n].dir, m.angle));
          const near = spots.filter((q: any) => { const f: P = [q.p[0] - m.x, q.p[1] - m.y], a = dot(f, out); return a > 0 && Math.sqrt(Math.max(0, dot(f, f) - a * a)) < 0.1; });
          expect(near.length, `${id} kırık ${n + 1} tek lekeye gitmeli`).toBe(1);
          for (const s of [0, 1, 2]) expect(k.judge(v, { ...k.init(v), [`s${n}`]: s }).parts[n].ok, `${id} kırık ${n + 1} harf ${s}`).toBe('ABC'[s] === near[0].tag);
        });
      } else {
        for (const n of range(3)) for (const a of TURNS) {
          const c = { ...k.init(v), [`a${n}`]: a }, sc = k.scene(v, c);
          expect(k.judge(v, c).parts[n].ok, `${id} yüzey${n + 1} ${a}`).toBe(gap(bounce(sc.lamps[n].dir, sc.tiles[n].angle), v.out) <= 6);
        }
      }
    }
    for (const { k, v, id } of layouts('gap')) {
      const sc = k.scene(v, k.init(v)), got = shine(sc).lit;
      expect([...got], id).toEqual([`w${v.sol}`]);
      let dirIn = sc.lamps[0].dir;
      const first = sc.tiles[0], n = vec(first.angle + 90), back = vec(dirIn + 180);
      const i = Math.round(gap(dirIn + 180, ang(dot(n, back) >= 0 ? n : [-n[0], -n[1]])));
      for (const c of k.controls(v, k.init(v))) {
        const parts = k.judge(v, { ...k.init(v), w: v.sol, deg: i, [c.id]: c.value }).parts;
        expect(okOf(parts), `${id} ${c.id}=${c.value}`).toBe(c.value === (c.id === 'w' ? v.sol : i));
      }
    }
    for (const { k, v, id } of layouts('chalk')) {
      const c = k.init(v), sc = k.scene(v, c);
      const wrong = sc.items.filter((q: any) => q.kind === 'claim').map((q: any, n: number) => gap(q.dir, bounce(sc.lamps[n].dir, sc.tiles[n].angle)) > 6);
      const marks = Object.fromEntries(wrong.map((w: boolean, n: number) => [`w${n}`, w ? 1 : 2]));
      expect(k.judge(v, { ...c, ...marks }).parts[0].ok, id).toBe(true);
      for (const n of range(3)) expect(k.judge(v, { ...c, ...marks, [`w${n}`]: 3 - (marks as any)[`w${n}`] }).parts[0].ok, id).toBe(false);
      wrong.forEach((w: boolean, n: number) => { if (w) checkRay(k, v, { ...c, ...marks }, `r${n}`, `yansiyan${n + 1}`, sc.lamps[n].dir, sc.tiles[n].angle, id); });
    }
    for (const { k, v, id } of layouts('note')) {
      for (let l = 0; l < 33; l++) {
        const c = { ...k.init(v), l }, sc = k.scene(v, c);
        checkRay(k, v, c, 'ray', 'yansiyan', sc.lamps[0].dir, sc.tiles[0].angle, `${id} l=${l}`);
      }
    }
  });

  it('su: lekeler çizilen dalga çizgisinden hesaplanır', () => {
    for (const { k, v, id } of layouts('water')) for (const calm of v.sluice ? [0, 1] : [0]) {
      const c = { ...k.init(v), calm }, sc = k.scene(v, c);
      const water = sc.items.find((q: any) => q.kind === 'water'), pts: P[] = C.waterLine(water);
      const wallY = sc.items.find((q: any) => q.kind === 'strip').y;
      sc.lamps.forEach((l: any, n: number) => {
        const d = vec(l.dir);
        const hits = pts.slice(1).map((q, j) => ({ q: seg([l.x, l.y], d, pts[j], q), s: to(pts[j], q) })).filter((h) => h.q).sort((a, b) => a.q!.t - b.q!.t);
        expect(hits.length, `${id} ışın ${n + 1} suya değmiyor`).toBeGreaterThan(0);
        const at = hits[0].q!.at, out = vec(bounce(l.dir, hits[0].s));
        expect(Math.abs(at[0] - water.hits[n].x), `${id} ışın ${n + 1} başka yere çarpıyor`).toBeLessThan(0.02);
        const x = at[0] + out[0] * ((wallY - at[1]) / out[1]);
        let right = 0;
        for (let s = 0; s < 15; s++) {
          const ok = k.judge(v, { ...c, [`s${n}`]: s }).parts.find((q: any) => q.step === `leke${n + 1}`).ok;
          expect(ok, `${id} leke${n + 1} ${s / 2} (ışık ${x.toFixed(2)})`).toBe(Math.abs(s / 2 - x) <= 0.45);
          if (ok) right++;
        }
        // Dalgalıyken leke duvarın dışına kaçabilir; çözülen durumda (savaklıda durgun su) her leke duvarda olmalı.
        if (!v.sluice || calm) expect(right, `${id} leke${n + 1} işaretlenemiyor`).toBeGreaterThan(0);
      });
    }
  });

  it('nöbetçi, vitrin, yüzey avı ve dosya: her cevap çizilenden doğrulanır', () => {
    for (const { k, v, id } of layouts('guards')) {
      let good = 0;
      for (const s of all({ surf: [0, 1], a: TURNS, k0: [0, 1], k1: [0, 1], k2: [0, 1] })) {
        const c = { ...k.init(v), ...s }, sc = k.scene(v, c);
        const post = sc.items.find((q: any) => q.kind === 'post'), who = sc.items.filter((q: any) => q.kind === 'sprite'), duty = sc.items.find((q: any) => q.kind === 'badge');
        const sees = who.map((w: any) => s.surf === 1 || gap(bounce(sc.lamps[0].dir, sc.tiles[0].angle), to(post.p, w.p)) <= 7);
        const want = who.map((w: any) => !duty || (w.p[0] === duty.p[0] && w.p[1] === duty.p[1]));
        const truth = sees.every((x: boolean, i: number) => x === want[i]) && sees.every((x: boolean, i: number) => x === !!(s as any)[`k${i}`]) && (s.surf === 1) === !duty;
        expect(okOf(k.judge(v, c).parts), `${id} ${JSON.stringify(s)}`).toBe(truth);
        if (truth) good++;
      }
      expect(good, id).toBeGreaterThan(0);
    }
    for (const { k, v, id } of layouts('glare')) {
      let good = 0;
      const space = v.fixed ? all({ glass: [0, 1], k0: [0, 1], k1: [0, 1], k2: [0, 1] }) : all({ a: TURNS });
      for (const s of space) {
        const c = { ...k.init(v), ...s }, sc = k.scene(v, c);
        const who = sc.items.filter((q: any) => q.kind === 'sprite'), glass = sc.tiles[0];
        const out = bounce(sc.lamps[0].dir, glass.angle);
        const dazzle = who.map((w: any) => !(v.fixed && s.glass === 1) && gap(out, to([glass.x, glass.y], w.p)) <= 22.01);
        if (v.fixed) {
          if (s.glass === 0) expect(dazzle.some(Boolean), `${id} parlak cam kimseyi kamaştırmıyor: o da doğru olurdu`).toBe(true);
          const truth = s.glass === 1 && dazzle.every((x: boolean, i: number) => x === !!(s as any)[`k${i}`]);
          expect(okOf(k.judge(v, c).parts), `${id} ${JSON.stringify(s)}`).toBe(truth);
          if (truth) good++;
        } else {
          const along = Math.abs(dot(vec(sc.lamps[0].dir), vec(glass.angle))) > Math.cos(10 * RAD);
          const parts = k.judge(v, { ...c, ray: Math.round(out / 5) * 5 % 360 }).parts;
          expect(okOf(parts), `${id} a=${s.a} giden ${out}`).toBe(!along && !dazzle.some(Boolean));
          if (okOf(parts)) good++;
          if (!along) checkRay(k, v, c, 'ray', 'yansiyan', sc.lamps[0].dir, glass.angle, `${id} a=${s.a}`);
        }
      }
      expect(good, id).toBeGreaterThan(0);
    }
    for (const { k, v, id } of layouts('hunt')) {
      v.items.forEach((item: string, i: number) => {
        const beams = k.scene(v, { ...k.init(v), test: i }).beams, outs = beams.map((b: P[]) => to(b[1], b[2]));
        const parallel = outs.every((o: number) => gap(o, outs[0]) < 1);
        expect(parallel, `${id} ${item}`).toBe(C.SMOOTH[item]);
        for (const b of [1, 2]) expect(k.judge(v, { ...k.init(v), [`b${i}`]: b }).parts[i].ok, `${id} ${item} sepet ${b}`).toBe(b === (parallel ? 1 : 2));
      });
    }
    for (const { k, v, id } of layouts('casefile')) {
      const sc = k.scene(v, k.init(v)), spots = sc.items.filter((q: any) => q.kind === 'candidate'), windows = sc.items.filter((q: any) => q.kind === 'sprite');
      const lamp: P = [sc.lamps[0].x, sc.lamps[0].y], wide = windows.length > 1;
      const reaches: boolean[] = spots.map((s: any) => {
        if (wide) return s.rough; // yalnız dağıtan yüzey iki uzak pencereyi birden aydınlatır
        if (s.rough) return false;
        const out = vec(bounce(to(lamp, s.p), s.a)), f: P = [windows[0].p[0] - s.p[0], windows[0].p[1] - s.p[1]], a = dot(f, out);
        return a > 0 && Math.sqrt(Math.max(0, dot(f, f) - a * a)) < 0.45;
      });
      expect(reaches.filter(Boolean).length, `${id} tek suçlu olmalı: ${reaches}`).toBe(1);
      const who = reaches.indexOf(true);
      for (const which of range(spots.length)) for (const ray of RAYS) {
        const parts = k.judge(v, { ...k.init(v), which, ray }).parts;
        if (!wide && spots[which].rough) { expect(okOf(parts), `${id} pürüzlü ${which}`).toBe(false); continue; }
        expect(parts[0].ok, `${id} yüzey ${which}`).toBe(which === who);
        if (which === who) expect(parts[1].ok, `${id} ışın ${ray}`).toBe(windows.some((w: any) => gap(ray, to(spots[who].p, w.p)) <= 6));
      }
    }
  });

  it('büyüteçte çizilen yüzey, tahtada o an görülen yüzeydir ve normal ona diktir', () => {
    for (const name of R.ORDER) for (const { k, v, id } of layouts(name)) {
      const c = copy(k.init(v));
      for (let n = 0; n < 200; n++) { const a = C.next(k, v, c); if (a === 'light') break; C.act(k, v, c, a); }
      for (const state of [copy(k.init(v)), c]) {
        const p = k.proof(v, state), sc = k.scene(v, state);
        expect(p.normal % 5, `${id} normal`).toBe(0);
        expect(Math.abs(bounce(p.in, p.normal - 90) / 5 - Math.round(bounce(p.in, p.normal - 90) / 5)), `${id} yansıyan`).toBeLessThan(1e-6);
        expect(dot(vec(p.normal), vec(p.in + 180)), `${id} normal ışığın geldiği yanda`).toBeGreaterThan(-1e-9);
        const tile = sc.tiles.find((t: any) => t.type === 'mirror' && !t.water && !p.mat?.rough && Math.hypot(t.x - p.H[0], t.y - p.H[1]) < 0.05);
        // Ayna ışığa neredeyse paralelse yansıma yoktur; büyüteç o durumda doğru aynayı gösterir.
        if (tile && Math.abs(dot(vec(p.in), vec(tile.angle))) < Math.cos(10 * RAD)) expect(Math.abs(dot(vec(p.normal), vec(tile.angle))), `${id} normal aynaya dik değil`).toBeLessThan(1e-6);
        const water = sc.items.find((q: any) => q.kind === 'water');
        if (water) { const h = water.hits.find((q: any) => Math.abs(q.x - p.H[0]) < 0.01); expect(Math.abs(dot(vec(p.normal), vec(h.a))), `${id} normal dalgaya dik değil`).toBeLessThan(1e-6); }
      }
    }
  });
});
