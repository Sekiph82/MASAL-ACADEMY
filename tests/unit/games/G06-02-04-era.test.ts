// Kuvvet Arenası (G06-02-04) ERA yeniden yapımı — fizik motoru, 200 görev yapılandırması ve asset paketi testleri.
// (KA-M2 görev yapılandırması, KA-M3 fizik, KA-M1 assetler.) Görünüm testleri E2E'dedir.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules } from '../helpers/game-rules';

const ID = 'G06-02-04';
const GAME = join(gamesDir, ID, 'game');
const R = loadRules(ID);
const load = (file: string) => { const w: Record<string, any> = {}; new Function('window', readFileSync(join(GAME, file), 'utf8'))(w); return w; };
const P = load('physics.js').KA_PHYSICS;
const CFG = load('task-config.js').KA_TASK_CONFIG;
const A = load('era-assets.js').ERA_ASSETS;
const main = readFileSync(join(GAME, 'main.js'), 'utf8');

describe(`${ID} fizik motoru (gerçek mekanik)`, () => {
  it('net kuvvet 0: duran durur, hareketli aynı süratle sürer (kendiliğinden durmaz)', () => {
    const rest = P.simulate({ v0dir: 0, stages: ['still'], net: 0 });
    expect(rest.vEnd).toBe(0); expect(rest.xEnd).toBe(0);
    const go = P.simulate({ v0dir: 1, stages: ['steady'], net: 0 });
    expect(go.samples.every((s: any) => Math.abs(s.v - P.V0) < 1e-9)).toBe(true);
    expect(go.xEnd).toBeCloseTo(P.V0 * P.STAGE_S, 1);
  });
  it('harekete zıt net kuvvet yavaşlatır; yön anında (ve aşama içinde) ters dönmez', () => {
    for (const net of [-2, -5, -12, -40]) {
      const s = P.simulate({ v0dir: 1, stages: ['slower'], net });
      expect(s.samples.every((x: any) => x.v >= 0)).toBe(true);
      expect(s.vEnd).toBeLessThan(P.V0); expect(s.vEnd).toBeGreaterThan(0);
      for (let i = 1; i < s.samples.length; i++) expect(s.samples[i].v).toBeLessThanOrEqual(s.samples[i - 1].v + 1e-12);
    }
  });
  it('aynı yönlü net kuvvet hızlandırır; duran cisim net kuvvet yönünde harekete başlar', () => {
    const f = P.simulate({ v0dir: -1, stages: ['faster'], net: -6 });
    expect(f.vEnd).toBeLessThan(-P.V0);
    expect(P.simulate({ v0dir: 0, stages: ['startR'], net: 4 }).vEnd).toBeGreaterThan(0);
    expect(P.simulate({ v0dir: 0, stages: ['startL'], net: -4 }).vEnd).toBeLessThan(0);
    // büyük net kuvvet → daha büyük hız değişimi
    expect(P.simulate({ stages: ['startR'], net: 8 }).vEnd).toBeGreaterThan(P.simulate({ stages: ['startR'], net: 3 }).vEnd);
  });
  it('fren aşaması cismi durdurur, durduktan sonra geri gitmez', () => {
    const s = P.simulate({ v0dir: 1, stages: ['steady', 'stop', 'still'], net: 0 });
    expect(s.events).toContain('stopped');
    const after = s.samples.filter((x: any) => x.t > P.STAGE_S * 2);
    expect(after.every((x: any) => x.v === 0)).toBe(true);
    expect(s.samples.every((x: any) => x.v >= 0)).toBe(true);
  });
  it('ölçüm tutarlılığı: yol = hızın zaman integrali; v8 N·2 s ölçeği 2,4 m/s', () => {
    const s = P.simulate({ stages: ['startR'], net: 8 });
    expect(s.vEnd).toBeCloseTo(2.4, 1);
    let x = 0; for (let i = 1; i < s.samples.length; i++) x += s.samples[i].v * P.DT;
    expect(s.xEnd).toBeCloseTo(x, 6);
  });
  it('kuralların bütün deney sonuçları fizikle aynı yöne çıkar (200 görev, çözücü rotası)', () => {
    const S = R.init(1); let n = 0; let sims = 0;
    while (!S.done && n++ < 20000) {
      const good = R.goodActions(S); const a = R.actions(S).find((x: any) => good.has(x.id)); R.apply(S, a);
      if (S.events.some((e: any) => e.type === 'sim') && S.sim) {
        sims++;
        const v0 = (CFG[S.sim.taskId] && CFG[S.sim.taskId].initial.v0) || 0;
        const stages = S.sim.stages || [S.sim.outcome];
        const r = P.simulate({ v0dir: v0, stages, net: S.sim.net });
        const last = stages[stages.length - 1];
        if (last === 'still') expect(r.vEnd).toBe(0);
        if (last === 'startR') expect(r.vEnd).toBeGreaterThan(0);
        if (last === 'startL') expect(r.vEnd).toBeLessThan(0);
        if (last === 'steady' && stages.length === 1) expect(Math.abs(r.vEnd)).toBeCloseTo(P.V0, 6);
        if (last === 'faster' && stages.length === 1) expect(Math.abs(r.vEnd)).toBeGreaterThan(P.V0);
        if (last === 'slower' && stages.length === 1) { expect(Math.abs(r.vEnd)).toBeLessThan(P.V0); expect(Math.sign(r.vEnd)).toBe(Math.sign(v0)); }
      }
    }
    expect(S.served).toBe(200); expect(sims).toBeGreaterThan(50);
  });
});

describe(`${ID} görev yapılandırması (200 görev)`, () => {
  const ids = Object.keys(R.CONTENT).filter((id) => !id.includes('v'));
  it('her görev için yapılandırma var; alanlar eksiksiz', () => {
    expect(Object.keys(CFG).length).toBe(200);
    for (const id of Object.keys(CFG)) {
      const c = CFG[id];
      for (const k of ['background', 'scene', 'actors', 'guide', 'objects', 'toolOrder', 'initial', 'expected', 'animations', 'validation', 'remediation']) expect(c, `${id}.${k}`).toHaveProperty(k);
      expect(['arena', 'lab', 'depot']).toContain(c.background);
      if (['tug', 'push', 'push2', 'cart', 'mixed', 'ball', 'lift'].includes(c.scene)) expect(c.actors.length, id).toBe(c.initial.forces.filter((f: any) => f.role !== 'none' && !/direnç|sürtünme|hava/i.test(f.label || '')).length); // direnç kuvvetinin robotu yok
    }
    expect(ids.every((id) => CFG[id] || !/^\d{3}$/.test(id))).toBe(true);
  });
  it('yapılandırmadaki bütün görsel anahtarları asset paketinde var', () => {
    for (const c of Object.values<any>(CFG)) {
      for (const o of c.objects) expect(A[o], o).toBeTruthy();
      for (const a of c.actors) expect(A[`${a.sprite}/${a.pose}`], `${a.sprite}/${a.pose}`).toBeTruthy();
      expect(A[`${c.guide.who}/${c.guide.pose}`]).toBeTruthy();
    }
  });
  it('sınav görevleri (181–200) ipucu politikası: yardım yok', () => {
    for (let i = 181; i <= 200; i++) { const c = CFG[String(i)]; expect(c.phase).toBe('assessment'); expect(c.remediation.hint).toMatch(/yok/); }
  });
});

describe(`${ID} ERA asset paketi`, () => {
  it('177 asset; her dosya mevcut; 11 poz × 5 robot + 16 öğrenci pozu', () => {
    const keys = Object.keys(A);
    expect(keys.length).toBe(177);
    for (const k of keys) expect(existsSync(join(GAME, A[k].src)), A[k].src).toBe(true);
    for (const c of ['blue', 'green', 'orange', 'pink', 'yellow']) for (const p of ['idle', 'walk', 'run', 'push', 'pull', 'lift', 'cheer', 'brake']) expect(A[`robot-${c}/${p}`]).toBeTruthy();
    expect(keys.filter((k) => k.startsWith('student-')).length).toBe(16);
  });
  it('görünümün kullandığı bütün sabit asset anahtarları pakette var', () => {
    const used = [...main.matchAll(/'((?:arena|lab|depot|robot-[a-z]+|student-[a-z]+|crates|vehicles|daily|elastic|dynamometers|measure|lifting|ropes|weights|track|arena-props|arrows|effects|top-menu|qa-panels|control|buttons|data|research|rewards|brand)\/[a-z0-9-]+)'/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(30);
    for (const k of used) expect(A[k], k).toBeTruthy();
  });
  it('ölçüm aletleri temiz: kadranlıların iğne geometrisi var (değer kodla çizilir)', () => {
    for (const k of ['dynamometers/dyn-dial', 'control/meter', 'measure/stopwatch']) { expect(A[k].dial).toBeTruthy(); expect(A[k].dial.r).toBeGreaterThan(0); }
  });
});
