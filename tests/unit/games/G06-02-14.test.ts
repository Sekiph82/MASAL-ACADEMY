// Renk Laboratuvarı (G06-02-14): bilim kuralı, görev ve kaynak testleri.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules } from '../helpers/game-rules';

const ID = 'G06-02-14', dir = join(gamesDir, ID), R = loadRules(ID);
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const act = (s: any, id: string) => { if (!R.actions(s).some((a: any) => a.id === id)) throw new Error(`yasal değil: ${id}`); R.apply(s, { id }); };
const play = (s: any, until: (s: any) => boolean) => { let g = 0; while (!until(s) && g++ < 400) act(s, R.expected(s)); return s; };
const at = (li: number, seed = 1) => { const s = R.init(seed); s.unlocked = 3; R.jumpTo(s, li); return s; };
const gate = (s: any, kind: string) => play(s, (x) => x.step === 'gate' && R.task(x).kind === kind);

describe(`${ID} bilim kuralı`, () => {
  it('yüzey yalnız yansıttığı ve ışıkta bulunan rengi geri gönderir', () => {
    const table: Record<string, Record<string, string>> = {
      beyaz: { beyaz: 'beyaz', kirmizi: 'kirmizi', yesil: 'yesil', mavi: 'mavi' },
      siyah: { beyaz: 'siyah', kirmizi: 'siyah', yesil: 'siyah', mavi: 'siyah' },
      kirmizi: { beyaz: 'kirmizi', kirmizi: 'kirmizi', yesil: 'siyah', mavi: 'siyah' },
      yesil: { beyaz: 'yesil', kirmizi: 'siyah', yesil: 'yesil', mavi: 'siyah' },
      mavi: { beyaz: 'mavi', kirmizi: 'siyah', yesil: 'siyah', mavi: 'mavi' },
    };
    for (const [surface, row] of Object.entries(table)) for (const [lamp, want] of Object.entries(row)) {
      expect(R.nameOf(R.look(surface, lamp)), `${surface} taş, ${lamp} ışık`).toBe(want);
      expect(R.seen(surface, lamp)).toBe(want !== 'siyah');
    }
  });
  it('gelen ışık = yansıyan + soğurulan', () => {
    for (const s of ['beyaz', 'siyah', 'kirmizi', 'yesil', 'mavi']) for (const l of ['beyaz', 'kirmizi', 'yesil', 'mavi'])
      expect(R.look(s, l).reduce((a: number, b: number) => a + b) + R.amount(s, l)).toBe(R.COLORS[l].reduce((a: number, b: number) => a + b));
  });
  it('beyaz ışıkta tayfın bütün renkleri, tek renkli fenerde yalnız o renk var', () => {
    expect(R.lit('beyaz').every(Boolean)).toBe(true);
    for (const l of ['kirmizi', 'yesil', 'mavi']) expect(R.BAND.filter((_: string, i: number) => R.lit(l)[i])).toEqual([l]);
  });
});

describe(`${ID} görevleri`, () => {
  it('aynı tohum aynı oyun; tanık yol 40 tohumda bütün bölümleri yanlışsız bitirir', () => {
    expect(JSON.stringify(R.init(7))).toBe(JSON.stringify(R.init(7)));
    for (let seed = 1; seed <= 40; seed++) {
      const s = R.init(seed), events: any[] = [];
      for (const id of R.solve(s)) { if (R.tags(s, { id }).some((x: string) => x.endsWith(':violate'))) throw new Error(`tanık yanlış: ${id}`); act(s, id); events.push(...s.events); }
      expect(R.status(s)).toBe('won'); expect(Object.keys(s.mastered)).toHaveLength(2);
      const at = events.filter((e) => e.type === 'attempt'); expect(at).toHaveLength(14); expect(at.every((e) => e.payload.correct)).toBe(true);
      expect(new Set(at.map((e) => e.payload.taskId)).size).toBe(14);
    }
  }, 60_000);
  it('her seçimli geçitte tek doğru, her taş sırasında tek görünen taş var', () => {
    for (let seed = 1; seed <= 60; seed++) for (let li = 0; li < 4; li++) for (const t of at(li, seed).tasks) {
      if (t.kind === 'path') for (const row of t.rows) expect(row.filter((c: string) => R.seen(c, t.lamp))).toHaveLength(1);
      if (t.options) expect(t.options.filter((x: string) => R.judge({ ...t, choice: x }).ok), t.id).toHaveLength(1);
    }
  });
  it('tabela: doğru ışıkta yanlış ok zeminle aynı, öteki ok siyah görünür', () => {
    for (let seed = 1; seed <= 20; seed++) { const t = at(3, seed).tasks[0]; expect(R.look(t.bad, t.bad)).toEqual(R.look('beyaz', t.bad)); expect(R.seen(t.good, t.bad)).toBe(false); }
  });
  it('her hata kodu doğru yanlıştan doğar ve seviyenin listesindedir', () => {
    const found = new Set<string>();
    for (let seed = 1; seed <= 25; seed++) for (let li = 0; li < 4; li++) for (let k = 0; k < at(li, seed).tasks.length; k++) {
      const s = play(at(li, seed), (x) => x.ti === k && x.step === 'gate'); let g = 0;
      while (!R.ready(R.task(s)) && g++ < 30) { const bad = R.actions(s).filter((a: any) => R.tags(s, a).some((x: string) => x.endsWith('violate'))); act(s, bad.length ? bad[(seed + g) % bad.length].id : R.expected(s)); }
      act(s, 'submit'); const e = s.events.find((x: any) => x.type === 'attempt').payload; if (e.correct) continue;
      found.add(e.errorCode); expect(manifest.levels[li].errorCodes).toContain(e.errorCode);
      expect(s.step).toBe('missed'); act(s, 'retry'); expect(s.step).toBe('gate');
    }
    expect([...found].sort()).toEqual(Object.keys(R.ERROR_TO_LEVEL).sort());
  });
  it('bağımsız bölümde yanlış, farklı verili yeni bir geçitle yeniden ölçülür ve ustalık vermez', () => {
    const s = gate(at(2, 5), 'path'), t = R.task(s); t.rows.forEach((row: string[], r: number) => act(s, `stone-${r}-${row.findIndex((c) => !R.seen(c, t.lamp))}`));
    act(s, 'submit'); expect(s.tasks).toHaveLength(5); expect(s.tasks[4].kind).toBe('path'); expect(s.tasks[4].rows).not.toEqual(t.rows);
    play(s, (x) => x.step === 'report'); expect(s.mastered).toEqual({}); expect(s.report).toMatchObject({ total: 5, first: 4, repair: 'G06-02-14-L01' });
    expect(s.events.find((e: any) => e.type === 'level_completed').payload.tasksIndependentCorrect).toBe(4);
  });
  it('ipucuyla geçilen geçit bağımsız sayılmaz; bağımsız bölümde en çok bir ipucu var', () => {
    const s = at(2, 3); act(s, 'hint'); expect(R.actions(s).map((a: any) => a.id)).not.toContain('hint'); play(s, (x) => x.step === 'report'); expect(s.report.first).toBe(3); expect(s.mastered).toEqual({});
  });
  it('rastgele seçimle ustalık çok seyrek', () => {
    let won = 0; const rnd = (n: number, k: number) => Math.floor((Math.sin(n * 12.9898 + k * 78.233) * 43758.5453 % 1 + 1) % 1 * 1e6);
    for (let seed = 1; seed <= 80; seed++) { const s = at(2, seed); let g = 0; while (s.step !== 'report' && g++ < 900) { const a = R.actions(s).filter((x: any) => !x.idle && !['level', 'hint'].includes(x.type)); act(s, a.some((x: any) => x.type === 'submit') && g % 3 === 0 ? 'submit' : a[rnd(seed, g) % a.length].id); } if (Object.keys(s.mastered).length) won++; }
    expect(won).toBeLessThanOrEqual(1);
  }, 60_000);
});

describe(`${ID} kaynakları`, () => {
  it('yeniden kullanılan her dosya manifestte, lisans metni pakette', () => {
    const lic = readFileSync(join(dir, 'game', 'assets', 'pip', 'LICENSE'), 'utf8'); expect(lic).toContain('Copyright (c) 2026 Linus (LinusKon)'); expect(lic).toContain('MIT License');
    const m = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8'));
    for (const a of m.assets) { const f = join(dir, 'game', 'assets', a.path); expect(existsSync(f), a.path).toBe(true); }
    const reused = m.assets.filter((a: any) => String(a.source?.url).includes('LinusKon/pip-and-pigment')); expect(reused.length).toBeGreaterThan(10);
    for (const a of reused) { expect(a.source.commit).toBe('e1e594f367813610df91dbce9003877be48d119b'); expect(createHash('sha256').update(readFileSync(join(dir, 'game', 'assets', a.path), 'utf8').replace(/\r\n/g, '\n')).digest('hex'), a.path).toBe(a.sha256); }
  });
});
