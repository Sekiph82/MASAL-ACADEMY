// Devre Mühendisi (G06-02-21) — kural ve konu testleri. Fizik aşağıda oyun kodundan bağımsız yazılmıştır.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-02-21', dir = join(gamesDir, ID), R = loadRules(ID);
const fresh = (seed = 1): any => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8')), tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const SEEDS = Array.from({ length: 48 }, (_, i) => i + 1);
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${R.task(S).id} ${S.step}: ${id}`).toContain(id); R.apply(S, { id }); return S.events; };
const good = (S: any): string => [...R.goodActions(S)][0] as string;
const to = (seed: number, taskId: string) => { const S = fresh(seed); while (R.task(S).id !== taskId || S.step === 'rest') act(S, good(S)); return S; };
const attempt = (S: any) => {
  const g = ids(S).find((x) => x.startsWith('guess-'));
  if (g && S.cfg.guess === null) act(S, g);
  return act(S, 'switch').find((e: any) => e.type === 'attempt').payload;
};

describe('fizik', () => {
  it('direnç boyla artar, dik kesit alanıyla azalır, cinse bağlıdır; direnç artınca lamba sönükleşir', () => {
    for (const m of ['bakir', 'demir', 'nikel']) for (const th of ['cok', 'ince', 'kalin']) {
      for (let len = 1; len < 8; len++) expect(R.resistance(m, th, len + 1)).toBeGreaterThan(R.resistance(m, th, len));
    }
    for (const m of ['bakir', 'demir', 'nikel']) { expect(R.resistance(m, 'cok', 4)).toBeGreaterThan(R.resistance(m, 'ince', 4)); expect(R.resistance(m, 'ince', 4)).toBeGreaterThan(R.resistance(m, 'kalin', 4)); }
    expect(R.resistance('nikel', 'ince', 4)).toBeGreaterThan(R.resistance('demir', 'ince', 4));
    expect(R.resistance('demir', 'ince', 4)).toBeGreaterThan(R.resistance('bakir', 'ince', 4));
    for (let r = 0; r <= 141; r += 3) expect(R.bright(r + 3)).toBeLessThan(R.bright(r));
  });
  it('kararların parlaklık farkı ekranda seçilecek kadar büyük', () => {
    const b = (m: string, th: string, n: number) => R.bright(R.resistance(m, th, n));
    expect(b('bakir', 'ince', 4) - b('demir', 'ince', 4)).toBeGreaterThan(0.15);
    for (let n = 1; n < 8; n++) expect(b('nikel', 'ince', n) - b('nikel', 'ince', n + 1), `boy ${n}`).toBeGreaterThanOrEqual(0.049);
    expect(b('demir', 'ince', 4) - b('nikel', 'ince', 4)).toBeGreaterThan(0.2);
    expect(b('demir', 'ince', 4) - b('nikel', 'kalin', 4)).toBeGreaterThan(0.08); // T5: "parlak" yanlışı gözle ayrılır
  });
  it('reostada devreye giren tel, takılı uçtan sürgüye kadardır', () => {
    for (let p = 0; p <= 8; p++) { expect(R.coilLength('a', p)).toBe(p); expect(R.coilLength('b', p)).toBe(8 - p); }
  });
});

describe('akış', () => {
  it('her tohumda doğru yol beş hatırlatma, sekiz iş, üç sınav durumu ve ikinci sokağın dört bölümünü bitirir; atlama yok', () => {
    for (const seed of SEEDS) {
      const S = fresh(seed);
      for (const id of R.solve(S)) { expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true); expect(ids(S)).toContain(id); R.apply(S, { id }); }
      expect(R.status(S)).toBe('won');
      expect(S.records.map((r: any) => r.id)).toEqual(['K1', 'K2', 'K3', 'K4', 'K5', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'E1', 'E2', 'E3', ...['B', 'C', 'M', 'D'].flatMap((p) => [1, 2, 3, 4].map((n) => p + n))]);
      expect(S.mastery).toBe(true);
      // Gösterimli ilk iş yardımlı sayılır; öteki her iş doğru yolda temizdir.
      expect(S.records.filter((r: any) => !r.clean).map((r: any) => r.id)).toEqual(['B1', 'C1', 'M1', 'D1']);
    }
  });
  it('aynı tohum aynı görevleri, farklı tohumlar farklı yön ve hedefleri verir', () => {
    expect(fresh(7).tasks).toEqual(fresh(7).tasks);
    const uniq = (f: (t: any[]) => string) => new Set(SEEDS.map((s) => f(fresh(s).tasks))).size;
    const by = (t: any[], id: string) => t.find((x) => x.id === id);
    expect(uniq((t) => by(t, 'T2').goal)).toBe(2); expect(uniq((t) => by(t, 'T4').goal)).toBe(2);
    expect(uniq((t) => `${by(t, 'T6').goal}${by(t, 'T6').slideRight}${by(t, 'T6').part}`)).toBe(8);
    expect(uniq((t) => `${by(t, 'T7').end}${by(t, 'T7').ref}`)).toBeGreaterThanOrEqual(4);
  });
  it('doğru cevap hep aynı yerde durmaz', () => {
    for (const k of ['T1', 'T2', 'T4', 'T5', 'T8']) expect(new Set(SEEDS.map((s) => good(to(s, k)))).size, k).toBeGreaterThan(1);
    expect(new Set(SEEDS.map((s) => good(to(s, 'T6'))))).toEqual(new Set(['end-a', 'end-b']));
  });
  it('başlangıç durumu hiçbir işi kendiliğinden çözmez', () => {
    for (const seed of SEEDS) for (const k of ['T1', 'T2', 'T4', 'T5', 'T7']) { expect(R.judge(to(seed, k)).ok, `${seed} ${k}`).toBe(false); expect(ids(to(seed, k)), `${seed} ${k}`).not.toContain('switch'); }
  });
});

describe('yanlışlar', () => {
  const wrongs: [string, string, string[]][] = [
    ['T1', 'E_LEN', ['len-1']], ['T1', 'E_UNCHANGED', ['len-2']], ['T1', 'E_BRIGHT', ['len-4']], ['T1', 'E_DARK', ['len-7']], // tohum 4: sabit kıskaç 0'da
    ['T3', 'E_SAMEKIND', ['demir.ince', 'demir.kalin', 'bakir.ince']], ['T3', 'E_FAIR', ['demir.ince', 'bakir.kalin', 'nikel.ince']],
  ];
  it.each(wrongs)('%s: %s', (k, code, picks) => {
    const S = to(4, k), q = R.task(S);
    for (const p of picks) act(S, p.includes('.') ? 'put-' + q.rack.indexOf(p) : p);
    const a = attempt(S);
    expect(a).toMatchObject({ correct: false, errorCode: code, taskId: k });
    expect(ids(S)).toContain('fix'); expect(ids(S)).not.toContain('next');
  });
  it('adil yarış yalnız ince tellerle kurulabilir; üç lamba gözle ayrılır', () => {
    const S = to(3, 'T3'), q = R.task(S);
    for (const m of ['nikel', 'bakir', 'demir']) act(S, 'put-' + q.rack.indexOf(`${m}.ince`));
    expect(attempt(S).correct).toBe(true);
    const b = [...S.res.lamps].sort((x: number, y: number) => y - x);
    expect(Math.min(b[0] - b[1], b[1] - b[2])).toBeGreaterThan(0.15);
    expect(q.rack.filter((x: string) => x.endsWith('.kalin')).length).toBeLessThan(3);
  });
  it('1. işte hiçbir delik ve "hep en uzun" alışkanlığı tohumların üçte birinden fazlasında tutmaz', () => {
    for (let hole = 0; hole <= 8; hole++) {
      let right = 0, offered = 0;
      for (const seed of SEEDS) { const S = to(seed, 'T1'); if (!ids(S).includes('len-' + hole)) continue; offered++; act(S, 'len-' + hole); if (R.judge(S).ok) right++; }
      expect(right / SEEDS.length, `delik ${hole}`).toBeLessThanOrEqual(1 / 3);
      expect(offered).toBeGreaterThan(0);
    }
    let longest = 0;
    for (const seed of SEEDS) { const S = to(seed, 'T1'), q = R.task(S); act(S, 'len-' + R.holes(q).sort((x: number, y: number) => R.holeLen(q, y) - R.holeLen(q, x))[0]); if (R.judge(S).ok) longest++; }
    expect(longest / SEEDS.length, 'hep en uzun').toBeLessThanOrEqual(1 / 3);
  });
  it('5. işte hiçbir makara kalınlığı tohumların dörtte birinden fazlasında doğru değil', () => {
    for (const th of ['ckalin', 'kalin', 'ince', 'cok']) {
      const right = SEEDS.filter((seed) => { const S = to(seed, 'T5'); act(S, 'spool-' + R.task(S).rack.indexOf('nikel.' + th)); return R.judge(S).ok; }).length;
      expect(right / SEEDS.length, th).toBeLessThanOrEqual(0.3);
    }
  });
  it('son iş yardımsız: ipucu yok; sıralama fizikle belirli, altı dizilişten biri doğru', () => {
    for (const seed of SEEDS) {
      const base = to(seed, 'T8'), q = R.task(base);
      expect(ids(base)).not.toContain('hint');
      const b = q.items.map(R.itemBright);
      expect(b[0] - b[1]).toBeGreaterThan(0.14); expect(b[1] - b[2]).toBeGreaterThan(0.14);
      let right = 0;
      for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
        const S = JSON.parse(JSON.stringify(base)); p.forEach((i) => act(S, 'put-' + i));
        const a = attempt(S);
        if (a.correct) right++; else { expect(a.errorCode).toBe('E_ORDER'); expect(R.judge(S).at).toBeGreaterThanOrEqual(0); }
      }
      expect(right, `${seed}`).toBe(1);
    }
  });
  it('tahmin puanı etkilemez; devre değişince tahmin düşer', () => {
    const S = to(1, 'T3'), q = R.task(S);
    for (const m of ['nikel', 'bakir', 'demir']) act(S, 'put-' + q.rack.indexOf(`${m}.ince`));
    expect(ids(S)).not.toContain('switch');
    act(S, 'guess-0'); expect(ids(S)).toContain('switch');
    act(S, 'take-2'); expect(S.cfg.guess).toBeNull();
    act(S, 'put-' + q.rack.indexOf('demir.ince')); act(S, 'guess-0');
    expect(attempt(S).correct).toBe(true); expect(S.res.guessed).toBe(false);
  });
  it('kalınlık, cins, telafi ve reosta hataları kendi koduyla düşer', () => {
    const codes = new Set<string>();
    for (const seed of SEEDS) for (const k of ['T2', 'T4', 'T5', 'T6', 'T7']) {
      const base = to(seed, k);
      const picks = ids(base).filter((x) => /^(spool|end|pos)-/.test(x));
      const options = k === 'T6' ? picks.filter((x) => x.startsWith('end')).flatMap((e) => picks.filter((x) => x.startsWith('pos')).map((p) => [e, p])) : picks.map((p) => [p]);
      let right = 0;
      for (const o of options) {
        const S = JSON.parse(JSON.stringify(base)); o.forEach((x) => act(S, x));
        const a = attempt(S);
        if (a.correct) right++;
        else { codes.add(a.errorCode); expect(manifest.levels[0].errorCodes).toContain(a.errorCode); const key = feedbackKey(k, R.task(S), S); expect(tr[key], `${seed} ${k} ${o}: ${key}`).toBeTruthy(); }
      }
      // Her kararda rastgele bir seçimin tutma olasılığı en çok dörtte birdir.
      expect(right / options.length, `${seed} ${k}`).toBeLessThanOrEqual(0.25);
    }
    expect([...codes].sort()).toEqual(['E_COMP', 'E_END', 'E_KIND', 'E_MUCH', 'E_RHEO', 'E_START', 'E_THICK', 'E_UNCHANGED']);
  });
  // main.js'teki anahtar kuralının bağımsız karşılığı: her yanlışın bir açıklaması var.
  const feedbackKey = (k: string, q: any, S: any) => {
    const e = S.res.err; let key = `${k}.${e}`;
    if (e === 'E_UNCHANGED') return key;
    if (k === 'T2' || k === 'T6') key += '.' + q.goal;
    if (e === 'E_KIND' || e === 'E_COMP' || e === 'E_RHEO') key += '.' + S.res.dir;
    return key;
  };
  it('ipucu ya da düzeltmeyle bulunan doğru temiz sayılmaz', () => {
    const S = to(4, 'T1'); act(S, 'len-1'); act(S, 'switch'); act(S, 'fix'); act(S, 'len-6'); act(S, 'switch'); act(S, 'next');
    act(S, 'hint'); while (R.task(S).id === 'T2') act(S, good(S));
    expect(S.records.filter((r: any) => r.id[0] === 'T').map((r: any) => r.clean)).toEqual([false, false]);
  });
  it('rastgele oyun nadiren temiz vardiya çıkarır', () => {
    let stars = 0; const N = 200;
    for (let n = 0; n < N; n++) {
      const rnd = tools(n + 11), S = fresh(n + 1);
      for (let i = 0; i < 100000 && !S.done; i++) { const a = R.actions(S).filter((x: any) => !x.idle && x.id !== 'hint'); R.apply(S, rnd.pick<any>(a)); }
      expect(S.done).toBe(true);
      if (S.mastery) stars++;
    }
    console.log('rastgele: ustalık', stars, '/', N);
    expect(stars / N).toBeLessThan(0.05);
  }, 30000);
});

describe('Karanlık Şehir (hatırlatma)', () => {
  it('her arızada yalnız bir yer lambayı yakar; akım yalnız yol tamamken vardır', () => {
    const faults = new Set<string>(), goals = new Set<string>();
    for (const seed of SEEDS) for (const k of ['K1', 'K2', 'K3', 'K4', 'K5']) {
      const base = to(seed, k), q = R.task(base);
      (k === 'K5' ? goals : faults).add(q.fault || q.goal);
      expect(R.darkView(base).lit, `${seed} ${k}`).toBe(k === 'K5');
      expect(ids(base)).not.toContain('switch');
      const picks = ids(base).filter((x) => x.startsWith('spot-'));
      let right = 0;
      for (const p of picks) {
        const S = JSON.parse(JSON.stringify(base)); act(S, p);
        const a = attempt(S);
        if (a.correct) { right++; expect(R.darkView(S)).toMatchObject({ lit: true, gap: null, loose: false, open: false, same: false }); }
        else { expect(a.errorCode).toBe(k === 'K5' ? 'E_COUNT' : 'E_SPOT'); if (k !== 'K5') expect(R.darkView(S).lit).toBe(false); }
      }
      // Yanlış uca takılı tel: iki telden biri (ya da pil ucundaki fiş) boş uca taşınınca devre tamamlanır.
      expect(right, `${seed} ${k}`).toBe(q.fault === 'same' ? 3 : 1);
    }
    expect([...faults].sort()).toEqual(['empty', 'flip', 'lamp', 'same', 'sw', 'w1', 'w2']);
    expect(goals.size).toBe(3);
  });
  it('her onarım devreye bakılarak ölçülür; yanan her çizimde teller pilin ayrı uçlarındadır', () => {
    for (const seed of SEEDS) for (const k of ['K1', 'K2', 'K3', 'K4']) {
      const base = to(seed, k), q = R.task(base);
      for (const p of R.SPOTS) {
        const S = JSON.parse(JSON.stringify(base)); act(S, 'spot-' + p); act(S, 'switch');
        expect(S.res.ok, `${seed} ${k} ${p}`).toBe(R.works(R.repair(R.broken(q), p)));
      }
      expect(R.works(R.broken(q))).toBe(false);
    }
  });
  it('üçüncü işin arızası ardışık oyunlarda değişir', () => {
    for (let seed = 1; seed < 40; seed++) expect(fresh(seed).tasks[2].fault, `${seed}`).not.toBe(fresh(seed + 1).tasks[2].fault);
  });
  it('bölüm, sekiz iş ve sınav arasında durak vardır; durakta yalnız devam edilir', () => {
    const S = fresh(3), rests: string[] = [];
    while (!S.done) { if (S.step === 'rest') { rests.push(`${R.task(S).id}`); expect(ids(S)).toEqual(['resume', 'listen']); } act(S, good(S)); }
    expect(rests).toEqual(['T1', 'E1', 'B1', 'C1', 'M1', 'D1']);
  });
  it('pil artınca parlaklık artar, seri lamba artınca azalır', () => {
    expect(R.glowOf(3, 1)).toBeGreaterThan(R.glowOf(2, 1)); expect(R.glowOf(2, 1)).toBeGreaterThan(R.glowOf(1, 1)); expect(R.glowOf(2, 2)).toBeLessThan(R.glowOf(2, 1));
  });
  it('6. sınıf sayımına girmez ve atlanmaz', () => {
    const S = fresh(2); while (!S.done) act(S, good(S));
    expect(S.records.filter((r: any) => r.id[0] === 'K')).toHaveLength(5);
    const L = fresh(2), done: any[] = [];
    while (!L.done) done.push(...act(L, good(L)).filter((e: any) => e.type === 'level_completed').map((e: any) => e.payload));
    expect(done.map((e) => [e.levelId.slice(-3), e.tasksTotal])).toEqual([['L01', 11], ['L02', 4], ['L03', 4], ['L04', 4], ['L05', 4]]);
  });
});

describe('reostanın iki sahnesi', () => {
  it('ikinci sahnede kablo öteki uca geçer; örnek sayısını uca bakmadan koymak en çok dörtte bir tutar', () => {
    let both = 0;
    for (const seed of SEEDS) {
      const S = to(seed, 'T7'), q = R.task(S), end = S.cfg.end;
      let right = R.judge({ ...S, cfg: { ...S.cfg, pos: q.ref } }).ok;
      act(S, good(S)); act(S, 'switch'); expect(S.res.ok).toBe(true); act(S, 'next');
      expect(R.task(S).id).toBe('T7'); expect(S.cfg.end).not.toBe(end); expect(ids(S)).not.toContain('switch');
      right = right && R.judge({ ...S, cfg: { ...S.cfg, pos: q.ref2 } }).ok;
      if (right) both++;
    }
    expect(both / SEEDS.length).toBeLessThanOrEqual(0.3);
  });
});

describe('ustalık sınavı', () => {
  it('üç durum üç özelliği birlikte ister; iki yön de sorulur, üçüncüde biri sabittir', () => {
    for (const seed of SEEDS) {
      const [a, b, c] = fresh(seed).tasks.filter((x: any) => x.kind === 'exam');
      expect(new Set([a.goal, b.goal]).size).toBe(2); expect(a.fixed).toBeNull(); expect(c.fixed).toBeTruthy();
      expect(ids(to(seed, 'E1'))).not.toContain('hint');
    }
    for (const k of ['m', 't', 'len']) expect(new Set(SEEDS.map((s) => { const q = fresh(s).tasks.find((x: any) => x.kind === 'exam'); return q.order[k].indexOf(R.BEST[q.goal][k]); })).size, k).toBe(3);
  });
  it.each([['len', 'T1'], ['t', 'T2'], ['m', 'T4']])('%s yanlışsa %s işine döner, sonra yeni sınav gelir', (prop, job) => {
    const S = to(5, 'E1');
    for (let i = 0; i < 3; i++) { const q = R.task(S); if (q.fixed?.prop !== prop) { const g = q.order[prop].findIndex((v: any) => v !== R.BEST[q.goal][prop]); act(S, `pick-${prop}-${g}`); }
      for (let n = 0; n < 4 && !(S.cfg.pick.m && S.cfg.pick.t && S.cfg.pick.len); n++) { const k = ['m', 't', 'len'].find((x) => S.cfg.pick[x] === null)!; act(S, `pick-${k}-${R.task(S).order[k].indexOf(R.BEST[q.goal][k])}`); }
      act(S, 'switch'); expect(ids(S)).toEqual(expect.arrayContaining(['next'])); expect(ids(S)).not.toContain('fix'); act(S, 'next'); }
    expect(S.mastery).toBe(false);
    expect(R.task(S)).toMatchObject({ id: job, repeat: true });
    let first: any = null;
    while (!S.done) first = act(S, good(S)).find((e: any) => e.type === 'level_completed' && e.payload.levelId.endsWith('L01')) ?? first;
    expect(S.mastery).toBe(true);
    expect(first.payload.tasksIndependentCorrect).toBeLessThan(3);
  });
  it('tek özelliği bilen ustalığa ulaşamaz; her şeyi rastgele seçen de', () => {
    for (const known of ['len', 't', 'm']) {
      let pass = 0; const N = 600;
      for (let n = 1; n <= N; n++) {
        const rnd = tools(n * 31), S = to(n, 'E1');
        for (let i = 0; i < 3; i++) { const q = R.task(S); for (const k of ['m', 't', 'len']) if (q.fixed?.prop !== k) act(S, `pick-${k}-${k === known ? q.order[k].indexOf(R.BEST[q.goal][k]) : rnd.pick<number>([0, 1, 2])}`); act(S, 'switch'); act(S, 'next'); }
        if (S.mastery) pass++;
      }
      expect(pass / N, known).toBeLessThan(0.1);
    }
  }, 30000);
});

describe('metin ve varlık', () => {
  it('öğrenci metninde formül ve Ohm Yasası yok; güvenlik ve kaynak yazısı var', () => {
    const all = Object.values(tr).join(' ');
    expect(all).not.toMatch(/Ohm Yasası|Ohm kanunu|R\s*=|V\s*=|I\s*=|[0-9]\s*(Ω|ohm)/i);
    expect(tr['ui.rheostat']).toMatch(/birimi ohm, Ω/); // program s.140: direncin birimi verilir, hesap yapılmaz
    expect(tr['ui.safety']).toMatch(/Prizle asla/); expect(tr['ui.credit']).toMatch(/PhET.*CC BY-NC 4\.0/);
    expect(manifest.title + tr.title).not.toMatch(/PhET/i);
  });
  it('manifestteki her görsel yerinde', () => {
    const m = JSON.parse(readFileSync(join(dir, 'game/assets/manifest.json'), 'utf8'));
    for (const a of m.assets) expect(existsSync(join(dir, 'game/assets', a.path)), a.path).toBe(true);
    for (const f of ['cast3', 'street', 'bedroom', 'theatre', 'bakery', 'boat', 'bench', 'cast']) expect(m.assets.some((a: any) => a.path === f + '.webp'), f).toBe(true);
  });
});

describe('ikinci sokak: bölüm içi tekrar', () => {
  const L = ['B', 'C', 'M', 'D'];
  const wrong = (S: any) => { // yanlış bir seçim kur ve şalteri indir
    const q = R.task(S);
    if (q.kind === 'hid') { act(S, 'try-' + q.rack.findIndex((w: any) => ['m', 't', 'len'].every((k) => w[k] === q.box[k]))); act(S, 'ans-' + q.answers.findIndex((v: any) => v !== q.value)); }
    if (q.kind === 'seg') { act(S, 'seg-' + ((q.bad + 1) % 4)); act(S, 'part-0'); }
    if (q.kind === 'knob') { act(S, 'post-a'); act(S, 'post-b'); act(S, 'coil-0'); }
    if (q.kind === 'log') {
      if (q.mode === 'gap') act(S, 'ans-' + q.answers.findIndex((v: any) => v !== q.answer));
      if (q.mode === 'err') act(S, 'row-' + ((q.bad + 1) % 4));
      // Kendi içinde adil olmayan ikili: ilk kayıtla ondan iki özellikte ayrılan.
      if (q.mode === 'pair') { const pair = [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].filter((j) => j > i).map((j) => [i, j])).find(([i, j]) => R.only(q.rows, [i, j]).length > 1)!; for (const i of pair) act(S, 'row-' + i); }
    }
    const a = attempt(S); expect(a.correct).toBe(false); act(S, 'fix'); return a;
  };
  it('her bölüm en az dört iş: gösterimli, hatırlatmalı, sonra yardımsız; ilk işte durum değişir', () => {
    for (const seed of SEEDS) for (const level of R.EXTRA) {
      const jobs = fresh(seed).tasks.filter((q: any) => q.lid === level.id);
      expect(jobs.map((q: any) => q.help)).toEqual([2, 1, 0, 0]);
      expect(new Set(jobs.slice(0, 3).map((q: any) => q.hide ?? q.fault ?? q.range ?? q.mode)).size).toBe(3);
    }
  });
  it('yardımsız doğru çözüm yoksa aynı bölümde yeni durum gelir; iki kez takılınca bir hatırlatmalı iş, sonra yine yardımsız', () => {
    for (const p of L) {
      const S = to(5, p + '1'), lid = R.task(S).lid;
      while (R.task(S).lid === lid && R.task(S).n < 7) { if (S.step === 'rest') act(S, 'resume'); const a = wrong(S); expect(manifest.errorToLevel[a.errorCode]).toBe(lid); expect(tr[`${R.task(S).kind}.goal`] ?? true).toBeTruthy(); while (S.step === 'build') act(S, good(S)); act(S, 'next'); }
      const helps = S.tasks.filter((q: any) => q.lid === lid).map((q: any) => q.help);
      expect(helps.length).toBeGreaterThanOrEqual(8);
      expect(helps.slice(4, 8)).toEqual([1, 0, 1, 0]);
      expect(S.tasks.filter((q: any) => q.lid === lid).map((q: any) => q.id)).toEqual(helps.map((_: any, i: number) => p + (i + 1)));
    }
  });
  it('alışkanlık (ilk seçenek, rastgele) yardımsız işi üçte birden fazla çözemez', () => {
    const rate: Record<string, number[]> = {};
    for (let n = 1; n <= 300; n++) for (const p of L) for (const [i, mode] of (['first', 'random'] as const).entries()) {
      const rnd = tools(n * 13 + i), S = to(n, p + '3'); if (S.step === 'rest') act(S, 'resume');
      for (let k = 0; k < 60 && S.step === 'build'; k++) { const all = ids(S).filter((x) => x !== 'listen' && x !== 'hint'); act(S, all.includes('switch') ? 'switch' : mode === 'first' ? all[k % all.length] : rnd.pick<string>(all)); }
      (rate[p + mode] ??= [0, 0])[0] += S.step === 'result' && S.res.ok ? 1 : 0; rate[p + mode][1] += 1;
    }
    for (const [key, [ok, total]] of Object.entries(rate)) expect(ok / total, key).toBeLessThanOrEqual(0.34);
  }, 150000);
  it('kutunun cevabı yalnız denemeler tek olasılık bıraktığında kabul edilir: her kutu, her deneme takımı, her cevap', () => {
    // Oyundan bağımsız hesap: r = özdirenç × boy / kesit. Çocuk sayıları değil yalnız yönleri bilir.
    const rho: any = { bakir: 1, demir: 3, nikel: 9 }, area: any = { cok: 0.5, ince: 1, kalin: 2, ckalin: 4 };
    const r = (w: any) => rho[w.m] * w.len / area[w.t];
    const knows = (x: any, y: any) => { const d = [rho[x.m] - rho[y.m], area[y.t] - area[x.t], x.len - y.len].map(Math.sign).filter(Boolean); return d.length === 0 ? 0 : d.every((v) => v === d[0]) ? d[0] : null; };
    const seenBoxes = new Set<string>();
    let beyondFair = 0;
    for (const seed of SEEDS) for (const id of ['B1', 'B2', 'B3', 'B4']) {
      const base = to(seed, id); if (base.step === 'rest') act(base, 'resume');
      const q = R.task(base);
      seenBoxes.add(`${q.hide}:${JSON.stringify(q.box)}`);
      for (let set = 1; set < 32; set++) {
        const tried = [0, 1, 2, 3, 4].filter((i) => set & (1 << i));
        const left = (cmp: (x: any, y: any) => number | null) => q.answers.filter((v: any) => tried.every((i) => { const k = cmp({ ...q.box, [q.hide]: v }, q.rack[i]); return k === null || k === Math.sign(r(q.box) - r(q.rack[i])); }));
        const mine = left(knows), exact = left((x, y) => Math.sign(r(x) - r(y)));
        const fairSet = tried.every((i) => ['m', 't', 'len'].every((k) => k === q.hide || q.rack[i][k] === q.box[k]));
        if (fairSet) expect(mine).toEqual(exact);
        for (const [n, v] of q.answers.entries()) {
          const S = JSON.parse(JSON.stringify(base)); for (const i of tried) act(S, 'try-' + i); act(S, 'ans-' + n);
          const a = attempt(S);
          expect(a.correct, `${seed} ${id} ${tried} ${v}`).toBe(mine.length === 1 && mine[0] === v && v === q.value);
          if (!a.correct) expect(a.errorCode).toBe(v === q.value ? 'E_KANIT' : 'E_GIZLI');
          if (a.correct && fairSet && !tried.some((i) => q.rack[i][q.hide] === q.value)) beyondFair++;
          if (a.correct) expect(exact).toEqual([q.value]);
        }
      }
    }
    expect(seenBoxes.size).toBeGreaterThanOrEqual(9);
    expect(beyondFair).toBeGreaterThan(0);
  }, 60000);
  it('nikel-krom 6 kutusu: 4 ile denemede kutu daha loşsa 6 cevabı kanıtlıdır', () => {
    let found = 0;
    for (const seed of SEEDS) {
      const S = to(seed, 'B1'); if (S.step === 'rest') act(S, 'resume');
      const q = R.task(S); if (q.hide !== 'len' || q.value !== 6) continue;
      act(S, 'try-' + q.rack.findIndex((w: any) => w.len === 4 && w.m === q.box.m && w.t === q.box.t)); act(S, 'ans-' + q.answers.indexOf(6));
      expect(attempt(S).correct).toBe(true); found++;
    }
    expect(found).toBeGreaterThan(0);
  });
  it('loş direkte dört parça farklıdır, yalnız biri akımı çok zorlar ve yalnız uygun yedek lambayı sağlam direk kadar yakar', () => {
    const faults = new Set<string>();
    for (const seed of SEEDS) for (const k of ['C1', 'C2', 'C3', 'C4']) {
      const base = to(seed, k); if (base.step === 'rest') act(base, 'resume');
      const q = R.task(base), res = q.segs.map((w: any) => R.resistance(w.m, w.t, w.len));
      faults.add(q.fault);
      expect(new Set(q.segs.map((w: any) => `${w.m}.${w.t}.${w.len}`)).size).toBe(4);
      const order = [...res].sort((x: number, y: number) => y - x);
      expect(order[0] / order[1], `${seed} ${k}`).toBeGreaterThanOrEqual(4);
      expect(res[q.bad]).toBe(Math.max(...res));
      let right = 0;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
        const S = JSON.parse(JSON.stringify(base)); act(S, 'seg-' + i); act(S, 'part-' + j);
        const ok = attempt(S).correct;
        if (ok) { right++; expect(S.res.b).toBeGreaterThanOrEqual(S.res.want); } else expect(S.res.b, `${seed} ${k} ${i} ${j}`).toBeLessThan(S.res.want);
      }
      expect(right, `${seed} ${k}`).toBe(1);
      expect(R.judge(base).want - R.judge(base).was, `${seed} ${k}`).toBeGreaterThan(0.18);
    }
    expect(faults.size).toBe(3);
  });
  it('onarım cümlesi ekrandaki eski ve yeni telle uyuşur: her tohum, her arıza, her kabul edilen yedek', () => {
    const win: any = {};
    new Function('window', readFileSync(join(dir, 'game', 'lab.js'), 'utf8'))(win);
    const t = (k: string, vars: any = {}) => String(tr[k] ?? `??${k}`).replace(/\{(\w+)\}/g, (_: string, n: string) => String(vars[n]));
    const lab = win.LAB({ t, R }), rho: any = { bakir: 1, demir: 3, nikel: 9 }, area: any = { cok: 0.5, ince: 1, kalin: 2, ckalin: 4 };
    const kinds = new Set<string>();
    for (const seed of SEEDS) for (const k of ['C1', 'C2', 'C3', 'C4']) {
      const base = to(seed, k); if (base.step === 'rest') act(base, 'resume');
      const q = R.task(base), old = q.segs[q.bad];
      for (let j = 0; j < 3; j++) {
        const S = JSON.parse(JSON.stringify(base)); act(S, 'seg-' + q.bad); act(S, 'part-' + j);
        if (!attempt(S).correct) continue;
        const put = q.rack[j], said = lab.feedback(q, S.res, S.cfg), where = `${seed} ${k}: ${said}`;
        expect(said, where).not.toContain('??');
        expect(said.includes('daha kalın'), where).toBe(area[put.t] > area[old.t]);
        expect(said.includes('daha iyi ileten'), where).toBe(rho[put.m] < rho[old.m]);
        expect(said.includes('daha kısa'), where).toBe(put.len < old.len);
        expect(/daha (kalın|iyi ileten|kısa)/.test(said), where).toBe(true);
        for (const w of [old, put]) expect(said, where).toContain(`${t('t.' + w.t)}, ${w.len} birim`.toLocaleLowerCase('tr'));
        kinds.add(q.fault);
      }
    }
    expect(kinds.size).toBe(3);
  });
  it('deney lambası iki kez bağlanır ve ancak bir tele dokunulunca', () => {
    const S = to(3, 'C1'); if (S.step === 'rest') act(S, 'resume');
    expect(ids(S)).not.toContain('probe');
    act(S, 'seg-0'); act(S, 'probe'); expect(ids(S)).not.toContain('probe');
    act(S, 'part-1'); act(S, 'probe'); act(S, 'seg-2');
    expect(ids(S)).not.toContain('probe');
    expect(S.cfg.probed).toEqual(['s0', 'p1']);
  });
  it('yanlış seçimden sonra deney lambasının bir hakkı geri gelir', () => {
    const S = to(3, 'C1'); if (S.step === 'rest') act(S, 'resume');
    const q = R.task(S);
    act(S, 'seg-0'); act(S, 'probe'); act(S, 'seg-1'); act(S, 'probe');
    act(S, 'seg-' + ((q.bad + 1) % 4)); act(S, 'part-0'); expect(attempt(S).correct).toBe(false); act(S, 'fix');
    act(S, 'seg-' + q.bad); expect(ids(S).includes('probe')).toBe(!S.cfg.probed.includes('s' + q.bad));
    expect(S.cfg.extra).toBe(1);
  });
  it('ölçüm defteri: tek adil ikili, ölçülmemiş telin yeri ve sıraya uymayan tek kayıt, oyundan bağımsız hesapla', () => {
    const rho: any = { bakir: 1, demir: 3, nikel: 9 }, area: any = { cok: 0.5, ince: 1, kalin: 2, ckalin: 4 };
    const r = (w: any) => rho[w.m] * w.len / area[w.t];
    const seen: Record<string, Set<string>> = { pair: new Set(), gap: new Set(), err: new Set() };
    for (const seed of SEEDS) for (const k of ['D1', 'D2', 'D3', 'D4']) {
      const base = to(seed, k); if (base.step === 'rest') act(base, 'resume');
      const q = R.task(base), where = `${seed} ${k} ${q.mode}`;
      const run = (moves: string[]) => { const S = JSON.parse(JSON.stringify(base)); for (const m of moves) act(S, m); return attempt(S); };
      if (q.mode === 'pair') {
        let right = 0;
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
          const diff = ['m', 't', 'len'].filter((p) => q.rows[i][p] !== q.rows[j][p]), a = run(['row-' + i, 'row-' + j]);
          expect(a.correct, where).toBe(diff.length === 1 && diff[0] === q.ask);
          if (a.correct) { right++; expect(q.rows[i].light, where).not.toBe(q.rows[j].light); seen.pair.add(`${i}${j}`); }
        }
        expect(right, where).toBe(1);
      } else if (q.mode === 'gap') {
        const last = q.rows[3 - 1], others = q.rows.slice(0, 2).map(r);
        const want = r(last) < Math.min(...others) ? 'over' : r(last) > Math.max(...others) ? 'under' : 'between';
        q.answers.forEach((v: string, i: number) => expect(run(['ans-' + i]).correct, where).toBe(v === want));
        seen.gap.add(want);
      } else {
        const sorted = [...q.rows].sort((a: any, b: any) => r(a) - r(b)).map((w: any) => w.light);
        const falls = (l: number[]) => l.every((x, i) => i === 0 || x < l[i - 1]);
        const culprits = sorted.map((_, i) => i).filter((i) => falls(sorted.filter((__, j) => j !== i)));
        expect(falls(sorted), where).toBe(false);
        expect(culprits, where).toHaveLength(1);
        const bad = q.rows.findIndex((w: any) => w.light === sorted[culprits[0]]);
        q.rows.forEach((_: any, i: number) => expect(run(['row-' + i]).correct, where).toBe(i === bad));
        seen.err.add(String(culprits[0]));
      }
    }
    expect([seen.pair.size, seen.gap.size, seen.err.size]).toEqual([6, 3, 4]);
  });
  it('önceki sürümün (v4) kaydına ölçüm defteri eklenir; biten oyun ondan açılır', () => {
    const S = fresh(5); while (R.task(S).id !== 'C2') act(S, good(S));
    const old = { ...JSON.parse(JSON.stringify(S)), v: 4, tasks: S.tasks.filter((q: any) => q.kind !== 'log') };
    const a = R.migrate(old);
    expect([a.v, R.task(a).id, a.tasks.filter((q: any) => q.kind === 'log').length]).toEqual([5, 'C2', 4]);
    const done = { ...old, done: true, step: 'done', ti: old.tasks.length - 1 };
    const b = R.migrate(done);
    expect([b.done, b.step, R.task(b).id]).toEqual([false, 'rest', 'D1']);
  });
  it('görünüşe göre alışkanlık suçluyu üçte birden fazla bulamaz (en uzun, en ince, nikel olan, en küçük lamba değil ilk kart)', () => {
    const area: any = { cok: 0.5, ince: 1, kalin: 2, ckalin: 4 };
    const habits: Record<string, (w: any) => number> = { uzun: (w) => w.len, ince: (w) => -area[w.t], nikel: (w) => +(w.m === 'nikel'), kalin: (w) => area[w.t], kisa: (w) => -w.len };
    const jobs = SEEDS.flatMap((s) => fresh(s).tasks.filter((q: any) => q.kind === 'seg'));
    for (const [name, score] of Object.entries(habits)) {
      const rate = jobs.reduce((sum: number, q: any) => { const top = Math.max(...q.segs.map(score)), pick = q.segs.filter((w: any) => score(w) === top); return sum + (pick.includes(q.segs[q.bad]) ? 1 / pick.length : 0); }, 0) / jobs.length;
      expect(rate, name).toBeLessThanOrEqual(0.3);
    }
  });
  it('reostada yalnız bir uç, sürgü ve doğru sargı birlikte işe yarar', () => {
    for (const seed of SEEDS) {
      const base = to(seed, 'M1'); if (base.step === 'rest') act(base, 'resume');
      const codes: string[] = []; let right = 0;
      for (const pair of [['a', 'b'], ['a', 'c'], ['b', 'c']]) for (let i = 0; i < 3; i++) {
        const S = JSON.parse(JSON.stringify(base)); for (const p of pair) act(S, 'post-' + p); act(S, 'coil-' + i);
        const a = attempt(S); if (a.correct) right++; else codes.push(a.errorCode);
      }
      expect(right).toBe(1); expect(new Set(codes)).toEqual(new Set(['E_SLIDE', 'E_TERS', 'E_ARALIK']));
    }
  });
  it('önceki sürümün (v3) kaydında loş cadde işleri yeniden kurulur; yardım düzeni ve ilerleme korunur', () => {
    const S = to(7, 'C2'); if (S.step === 'rest') act(S, 'resume');
    const old = JSON.parse(JSON.stringify(S)); old.v = 3;
    old.tasks = old.tasks.map((q: any) => (q.kind === 'seg' ? { id: q.id, lid: q.lid, n: q.n, help: q.help, solo: q.solo, rule: q.rule, kind: 'seg', scene: q.scene, fault: 'len', bad: 0, segs: [], rack: [] } : q));
    old.cfg.tried = [];
    const a = R.migrate(old);
    expect([a.v, a.ti, R.task(a).id, R.task(a).help, R.task(a).set, a.step]).toEqual([5, S.ti, 'C2', 1, 2, 'build']);
    expect(a.cfg.probed).toEqual([]);
    while (R.task(a).id === 'C2') act(a, good(a));
  });
  it('canlı sürümün (v2) kaydı açılır: yarım iş sürer, biten oyun yeni bölümlerden açılır', () => {
    const S = fresh(4); while (R.task(S).id !== 'T3') act(S, good(S));
    const old = { ...JSON.parse(JSON.stringify(S)), v: 2, tasks: S.tasks.filter((q: any) => !q.lid) };
    const a = R.migrate(old);
    expect([a.v, a.ti, R.task(a).id, a.tasks.length]).toEqual([5, S.ti, 'T3', 32]);
    const done = { ...old, done: true, step: 'done', ti: old.tasks.length - 1 };
    const b = R.migrate(done);
    expect([b.done, b.step, R.task(b).id]).toEqual([false, 'rest', 'B1']);
  });
});
