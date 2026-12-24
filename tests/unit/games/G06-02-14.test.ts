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
      const tries = events.filter((e) => e.type === 'attempt'); expect(tries).toHaveLength(15); expect(tries.every((e) => e.payload.correct)).toBe(true);
      expect(new Set(tries.map((e) => e.payload.taskId)).size).toBe(15); expect(s.lanterns).toBe(15);
    }
  }, 60_000);
  it('her seçimli geçitte tek doğru, her taş sırasında tek görünen taş var', () => {
    for (let seed = 1; seed <= 60; seed++) for (let li = 0; li < 4; li++) for (const t of at(li, seed).tasks) {
      if (t.kind === 'path') for (const row of t.rows) expect(row.filter((c: string) => R.seen(c, t.lamp))).toHaveLength(1);
      if (t.options && !t.marks) expect(t.options.filter((x: string) => R.judge({ ...t, choice: x }).ok), t.id).toHaveLength(1);
    }
  });
  it('ters sorularda cevap ışık modelinden tek çıkar; hiçbir yanlış seçenek de doğru değildir', () => {
    const look = (c: string, l: string) => R.nameOf(R.look(c, l));
    for (let seed = 1; seed <= 200; seed++) {
      for (const t of [...at(2, seed).tasks, ...at(3, seed).tasks]) {
        if (t.kind === 'clue') for (const row of t.rows) expect(row.options.filter((l: string) => row.clues.every(([c, v]: string[]) => look(c, l) === v)), t.id).toHaveLength(1);
        if (t.kind === 'which') for (const row of t.rows) expect(row.options.filter((c: string) => row.clues.every(([l, v]: string[]) => look(c, l) === v)), t.id).toHaveLength(1);
        if (t.kind === 'sign') for (const row of t.rows) expect(row.options.filter((l: string) => row.arrows.every((a: string) => look(a, l) === 'siyah')), t.id).toHaveLength(1);
        if (t.kind === 'shade') for (const row of t.rows) { expect(row.some((c: string) => R.seen(c, t.lamp))).toBe(true); expect(row.some((c: string) => !R.seen(c, t.lamp))).toBe(true); }
        if (t.kind === 'cape') expect(R.hides(t)).toHaveLength(2);
        if (t.kind === 'rays') expect(Object.keys(R.COLORS).filter((c) => R.seen(c, 'beyaz') && t.dark.every((l: string) => !R.seen(c, l))), t.id).toEqual([t.target]);
      }
    }
  });
  // Renk adı eşleştiren oyuncu: soruda ve notta adı geçen rengi seçer, geçmeyeni seçmez.
  const matcher = (s: any, rnd: () => number) => {
    const t = R.task(s), any = <T>(a: T[]) => a[Math.floor(rnd() * a.length)]!, mentioned: string[] = [];
    if (t.kind === 'shade' || t.kind === 'cape' || t.kind === 'ice') mentioned.push(t.lamp);
    if (t.kind === 'rays') mentioned.push(...t.dark, 'beyaz');
    if (s.step !== 'gate') return R.expected(s);
    if (R.actions(s).some((a: any) => a.id === 'submit')) return 'submit';
    if (t.kind === 'shade') { for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) if (t.rows[r][c] === t.lamp && !t.marks.includes(`${r}-${c}`)) return `stone-${r}-${c}`; return 'stone-0-0'; }
    if (R.ROWS.includes(t.kind)) { const r = t.picks.indexOf(null), row = t.rows[r], words = t.kind === 'sign' ? row.arrows : row.clues.flat(); const hit = row.options.filter((x: string) => words.includes(x)); return `pick-${r}-${any(hit.length ? hit : row.options)}`; }
    if (t.kind === 'rays') { const i = t.rays.indexOf(null); return `ray-${i}-${mentioned.includes(['kirmizi', 'yesil', 'mavi'][i]!) ? 1 : 0}`; }
    return `cloth-${mentioned[0]}`;
  };
  const prng = (seed: number) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  it('renk adı eşleştiren oyuncu 300 denemede bağımsız ve transfer bölümünü geçemez, tek bir geçit bile açamaz', () => {
    let gates = 0;
    for (const li of [2, 3]) for (let seed = 1; seed <= 300; seed++) {
      const s = at(li, seed), rnd = prng(seed * 7 + li), before = s.lanterns;
      for (let g = 0; g < 120; g++) act(s, matcher(s, rnd));
      expect(s.completed[R.LEVELS[li].id]).toBeUndefined(); gates += s.lanterns - before;
    }
    // Yalnız renk adı taşımayan beyaz/siyah köprü hedefi olmadığından hiçbir ters soru eşleştirmeyle tutmaz.
    expect(gates).toBe(0);
  }, 120_000);
  it('rastgele dokunan oyuncu 300 denemenin hiçbirinde oyunu bitiremez', () => {
    let won = 0, l3 = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = R.init(seed), rnd = prng(seed * 31 + 5);
      for (let g = 0; g < 1500 && !s.done; g++) { const a = R.actions(s).filter((x: any) => !x.idle && !['level', 'again', 'repair'].includes(x.type)); R.apply(s, a[Math.floor(rnd() * a.length)]); }
      if (s.done) won++; if (s.completed['G06-02-14-L03']) l3++;
    }
    expect(won).toBe(0); expect(l3).toBeLessThanOrEqual(12);
    console.log(`rastgele oyuncu: bitiren ${won}/300, bağımsız bölümü geçen ${l3}/300`);
  }, 120_000);
  it('her hata kodu doğru yanlıştan doğar ve seviyenin listesindedir', () => {
    const found = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) for (let li = 0; li < 4; li++) for (let k = 0; k < at(li, seed).tasks.length; k++) {
      const s = play(at(li, seed), (x) => x.ti === k && x.step === 'gate'), rnd = prng(seed * 101 + k + li);
      for (let g = 0; g < 40; g++) { const a = R.actions(s).filter((x: any) => !x.idle && ['stone', 'ray', 'plank', 'lamp', 'cloth', 'pick'].includes(x.type)); if (R.ready(R.task(s)) && g > 6) break; act(s, a[Math.floor(rnd() * a.length)].id); }
      if (!R.ready(R.task(s))) continue;
      act(s, 'submit'); const e = s.events.find((x: any) => x.type === 'attempt').payload; if (e.correct) continue;
      found.add(e.errorCode); expect(manifest.levels[li].errorCodes).toContain(e.errorCode);
      expect(s.step).toBe('missed'); act(s, 'retry'); expect(s.step).toBe('gate'); expect(R.ready(R.task(s))).toBe(false);
    }
    expect([...found].sort()).toEqual(Object.keys(R.ERROR_TO_LEVEL).sort());
  });
  const wrong = (s: any) => { const t = R.task(s); t.rows.forEach((row: string[], r: number) => row.forEach((c, i) => { if (R.seen(c, t.lamp)) act(s, `stone-${r}-${i}`); })); act(s, 'submit'); };
  it('yanlış ışıktan sonra rehberli bölümde taşların yeri karışır, seçimler silinir', () => {
    let moved = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = gate(at(1, seed), 'path'), t = R.task(s), before = JSON.stringify(t.rows);
      t.rows.forEach((row: string[], r: number) => act(s, `stone-${r}-${row.findIndex((c) => !R.seen(c, t.lamp))}`)); act(s, 'submit'); act(s, 'retry');
      expect(R.task(s).picks).toEqual([null, null, null]); if (JSON.stringify(R.task(s).rows) !== before) moved++;
    }
    expect(moved).toBeGreaterThan(17);
  });
  it('bağımsız bölümde yanlıştan sonra aynı konudan yeni geçit gelir; tek hata bölümü geçirir ama ustalık vermez', () => {
    const s = gate(at(2, 5), 'shade'), old = R.task(s).id; wrong(s); act(s, 'retry');
    expect(R.task(s).kind).toBe('shade'); expect(R.task(s).id).not.toBe(old); expect(R.task(s).marks).toEqual([]);
    play(s, (x) => x.step === 'report'); expect(s.mastered).toEqual({}); expect(s.report).toMatchObject({ total: 4, first: 3, repair: 'G06-02-14-L01' });
    expect(s.events.find((e: any) => e.type === 'level_completed').payload.tasksIndependentCorrect).toBe(3);
  });
  it('iki yanlışlı tur bölümü geçirmez: açıklamadan sonra yeni geçitler gelir, ceza yoktur', () => {
    const s = gate(at(2, 9), 'shade'); wrong(s); act(s, 'retry'); play(s, (x) => x.step === 'gate' && R.task(x).kind === 'clue');
    act(s, 'hint'); const t = R.task(s); t.rows.forEach((row: any, r: number) => act(s, `pick-${r}-${row.options.find((x: string) => !R.rowOk('clue', row, x))}`)); act(s, 'submit'); act(s, 'retry');
    const before = s.lanterns; play(s, (x) => x.step === 'round'); expect(s.completed['G06-02-14-L03']).toBeUndefined(); expect(s.lanterns).toBeGreaterThan(before);
    expect(s.report).toMatchObject({ of: 4, clean: 2, need: 3 }); act(s, 'more'); expect(s.tasks).toHaveLength(8); expect(s.step).toBe('gate');
    play(s, (x) => x.step === 'report'); expect(s.report).toMatchObject({ total: 8, first: 6 }); expect(s.mastered).toEqual({}); expect(s.completed['G06-02-14-L03']).toBeTruthy();
  });
  it('rapor notu ile "Tekrar çalış" düğmesi aynı bölümü gösterir', () => {
    const s = at(2, 4); gate(s, 'which'); const t = R.task(s);
    t.rows.forEach((row: any, r: number) => act(s, `pick-${r}-${row.options.find((x: string) => !R.rowOk('which', row, x))}`)); act(s, 'submit'); act(s, 'retry');
    play(s, (x) => x.step === 'report'); expect(s.report.repair).toBe('G06-02-14-L02'); expect(R.ERROR_TO_LEVEL[s.report.code]).toBe(s.report.repair);
  });
  it('ipucuyla geçilen geçit ustalık vermez; bağımsız bölümde en çok bir ipucu var', () => {
    const s = at(2, 3); act(s, 'hint'); expect(R.actions(s).map((a: any) => a.id)).not.toContain('hint'); play(s, (x) => x.step === 'report'); expect(s.report.first).toBe(3); expect(s.mastered).toEqual({});
  });
  it('taş ustasında çıkabilecek her hedefin ipucu ve açıklama metni vardır', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8')), targets = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) for (const li of [1, 2]) for (const t of at(li, seed).tasks) if (t.kind === 'rays') targets.add(t.target);
    expect([...targets].sort()).toEqual(['kirmizi', 'mavi', 'yesil']);
    for (const c of targets) for (const key of [`ok.rays.${c}`, `need.${c}`]) expect(tr[key], key).toBeTruthy();
  });
  it('oyun bitince bölüm tekrar oynanabilir ve onarım bölümü açılabilir', () => {
    const s = R.init(2); for (const id of R.solve(s)) act(s, id);
    expect(s.done).toBe(true); for (const i of [0, 1, 2, 3]) { const c = JSON.parse(JSON.stringify(s)); expect(R.jumpTo(c, i)).toBe(true); expect(c.done).toBe(false); expect(c.li).toBe(i); }
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
    expect(tr['ok.cape']).toContain('baştan ayağa örtüyor'); expect(tr['why.cape']).toContain('baştan ayağa');
  });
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
