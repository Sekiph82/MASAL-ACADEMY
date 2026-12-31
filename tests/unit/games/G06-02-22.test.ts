// Elektrik Dedektifi (G06-02-22) — kural ve konu testleri. Fen bilgisi aşağıda oyun kodundan bağımsız yazılmıştır.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-02-22', dir = join(gamesDir, ID), R = loadRules(ID);
const fresh = (seed = 1): any => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8')), tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.step}: ${id}`).toContain(id); R.apply(S, R.actions(S).find((a: any) => a.id === id)); return S.events; };
// Bölüm sırası değişti, kimlikler değişmedi: testler bölümü kimliğiyle açar.
const idx = (l: string): number => R.LEVELS.findIndex((x: any) => x.id === `${ID}-${l}`);
const at = (l: string | number, seed = 1) => { const S = fresh(seed), li = typeof l === 'number' ? l : idx(l); R.LEVELS.slice(0, li).forEach((x: any) => { S.completed[x.id] = { right: 1, total: 1 }; S.open[x.id] = true; }); R.jumpTo(S, li); return S; };
const until = (S: any, ok: (S: any) => boolean) => { for (let n = 0; n < 300 && !ok(S); n++) act(S, R.expected(S)); expect(ok(S)).toBe(true); };

// Konu bilgisi: düşük gerilimli pil ve test lambasıyla devreye giren kısım iletir mi?
const FACT: Record<string, boolean> = {
  bakir: true, kasik: true, anahtar: true, folyo: true, kalem: true, kablo: true, tuzlu: true, kasikM: true, cubukG: true,
  saf: false, cetvel: false, tahta: false, cam: false, silgi: false, ip: false, seramik: false, kagit: false, kasikP: false, cubukP: false,
  // Yağmurlu değirmen: saf suyla yapılmış şekerli su ve yağ lambayı yakmaz; kuru bez yakmaz, tuzlu suyla ıslanan bez yakar.
  seker: false, yag: false, bez: false, islakBez: true, lastik: false, civi: true,
  // Pazar eşyaları (metal halka, çıplak uç, metal kepçe tutulduğunda).
  fis: true, atas: true, kasikSap: true,
};

describe('fen doğruluğu', () => {
  it('her nesne gerçekteki gibi davranır; listede denetlenmemiş nesne yok', () => {
    expect(Object.keys(R.KINDS).sort()).toEqual(Object.keys(FACT).sort());
    for (const [k, v] of Object.entries(FACT)) expect(R.closes(k), k).toBe(v);
  });
  it('kalemin tahtası ve kablonun kılıfı iletmez; uçtan dışa ölçüm yolu kapatmaz', () => {
    for (const k of ['kalem', 'kablo']) { expect(R.conducts(k, 0, 3)).toBe(true); expect(R.conducts(k, 1, 2)).toBe(false); expect(R.conducts(k, 0, 1)).toBe(false); }
    for (const k of ['tuzlu', 'saf']) expect(R.conducts(k, 2, 3), 'cam kap').toBe(false);
  });
  it('prizle deney yapılmayacağı yazılı', () => { expect(tr['ui.safety']).toMatch(/pil/); expect(tr['ui.safety']).toMatch(/Prizle asla/); });
  it('ikizler aynı resmi kullanır, resmi olmayan nesne yok', () => {
    expect(R.KINDS.kasikM.look).toBe(R.KINDS.kasikP.look); expect(R.KINDS.cubukG.look).toBe(R.KINDS.cubukP.look);
    for (const [k, v] of Object.entries<any>(R.KINDS)) expect(existsSync(join(dir, 'game/assets/items', `${v.look || k}.webp`)), k).toBe(true);
  });
});

describe('akış', () => {
  it('doğru yol on bölümü oyun sırasıyla ve ustalıkla bitirir', () => {
    for (const seed of [1, 2, 7, 42]) {
      const S = fresh(seed), events: any[] = [];
      for (const id of R.solve(S)) { const a = R.actions(S).find((x: any) => x.id === id); expect(R.tags(S, a).every((x: string) => x.endsWith(':follow'))).toBe(true); R.apply(S, a); events.push(...S.events); }
      expect(R.status(S)).toBe('won');
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done.map((e) => e.payload.levelId.slice(-3))).toEqual(['L01', 'L02', 'L05', 'L03', 'L06', 'L07', 'L08', 'L09', 'L10', 'L04']);
      const solo = done.filter((e) => e.payload.phase === 'independent' || e.payload.phase === 'transfer'); expect(solo).toHaveLength(6);
      for (const e of solo) { expect(e.payload.tasksIndependentCorrect).toBe(e.payload.tasksTotal); expect(e.payload.tasksTotal).toBeGreaterThanOrEqual(2); }
      expect(Object.keys(S.mastered).map((x) => x.slice(-3)).sort()).toEqual(['L03', 'L04', 'L07', 'L08', 'L09', 'L10']);
    }
  });
  it('karanlık yol varken dalga ilerlemez', () => {
    const S = at('L02'); act(S, 'start'); act(S, 'wave'); expect(ids(S)).not.toContain('advance'); expect(ids(S)).toContain('bench');
  });
  it('dalganın ortasında fener kopar; yalnız yeni bir iletken onarır', () => {
    const S = at('L02'); until(S, (s) => s.step === 'fight' && R.dark(s) < 0); expect(R.heroLit(S)).toBe(true);
    act(S, 'advance'); expect(R.heroLit(S)).toBe(false); expect(ids(S)).not.toContain('advance');
    until(S, (s) => s.step === 'fight' && R.dark(s) < 0); act(S, 'advance'); expect(S.step).toBe('end');
  });
  it('son bölümde ikizleri ayırmak zorunlu: yeterli iletken yalnız üç, yalıtkan yalnız iki', () => {
    const S = at('L04'), k = S.items.map((x: any) => x.k); expect(k.filter((x: string) => FACT[x])).toHaveLength(3); expect(k.filter((x: string) => !FACT[x] && x !== 'saf')).toHaveLength(2);
  });
  it('tekrar gelişte malzemeler değişir', () => { const S = at('L03'), a = S.items.map((x: any) => x.k).sort().join(); S.step = 'end'; S.result = { repair: null, pass: true }; act(S, 'again'); expect(S.items.map((x: any) => x.k).sort().join()).not.toBe(a); });
});

it('keşfet bölümünde yanan da yanmayan da ölçülmeden şalter kapanmaz', () => {
  const S = at('L01'); until(S, (s) => s.step === 'work' && s.paths[s.cur].put.every((x: any) => x !== null)); expect(ids(S)).not.toContain('switch');
  until(S, (s) => s.step === 'fight'); expect(S.items.map((x: any) => x.shelf).sort()).toEqual(['il', 'ya']);
});

describe('yanlış kararlar', () => {
  const bench = (li: string, kinds?: string[]) => { const S = at(li); if (kinds) kinds.forEach((k, i) => { S.items[i].k = k; }); act(S, 'start'); act(S, 'lantern-0'); return S; };
  it('ölçmeden karar olmaz; yanlış okuma kanıtı siler', () => {
    const S = bench('L03', ['bakir', 'cam', 'folyo', 'ip']); act(S, 'item-0'); act(S, 'guess-il');
    expect(act(S, 'shelf-il').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_NOTEST');
    act(S, 'probe-0'); act(S, 'probe-1'); expect(S.reading.lit).toBe(true);
    expect(act(S, 'shelf-ya').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_READ');
    expect(act(S, 'shelf-il').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_NOTEST');
  });
  it('kalemin yalnız tahtasını ölçmek yetmez', () => {
    const S = bench('L02', ['kalem', 'kablo', 'silgi', 'tahta']); act(S, 'item-0'); act(S, 'probe-1'); act(S, 'probe-2'); expect(S.reading.lit).toBe(false);
    expect(act(S, 'shelf-ya').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_PART');
  });
  const shelve = (S: any, i: number) => { act(S, `item-${i}`); if (ids(S).includes('guess-il')) act(S, 'guess-il'); const [a, b] = R.KINDS[S.items[i].k].main; act(S, `probe-${a}`); act(S, `probe-${b}`); act(S, FACT[S.items[i].k] ? 'shelf-il' : 'shelf-ya'); };
  const put = (S: any, i: number, g: number) => { if (S.sel !== i) act(S, `item-${i}`); act(S, `gap-${g}`); };
  it('boşluğa yalıtkan E_OPEN, ayırıcıya iletken E_LEAK, saf su ölçüme göre kabul edilir', () => {
    const S = bench('L03', ['bakir', 'cam', 'folyo', 'saf']); for (const i of [0, 1, 2, 3]) shelve(S, i);
    put(S, 1, 0); put(S, 0, 1); act(S, 'switch'); expect(S.fb.err).toBe('E_OPEN'); expect(S.paths[0].lit).toBe(false);
    act(S, 'gap-0'); put(S, 2, 0); act(S, 'switch'); expect(S.fb.err).toBe('E_LEAK');
    act(S, 'gap-1'); put(S, 3, 1); act(S, 'switch'); expect(S.fb.ok, 'saf su iletmedi: ayırıcı olarak kabul edilir').toBe(true); expect(S.paths[0].lit).toBe(true);
  });
  it('ipucuyla çözüm bağımsız sayılmaz', () => {
    const S = at('L03'); act(S, 'start'); act(S, 'lantern-0'); act(S, 'hint'); let done: any; for (let n = 0; n < 200 && !done; n++) done = act(S, R.expected(S)).find((e: any) => e.type === 'level_completed');
    expect(done.payload.tasksIndependentCorrect).toBeLessThan(done.payload.tasksTotal);
  });
});

describe('inceleme 2026-12-24: açık ve kapalı yol', () => {
  const main = readFileSync(join(dir, 'game/main.js'), 'utf8');
  it('kritik 1: yalıtkan hiçbir metinde yolu "kapalı" tutmaz; açık = elektrik geçmez', () => {
    for (const [k, v] of Object.entries<string>(tr)) expect(v, k).not.toMatch(/kapalı (tut|kal)/);
    expect(tr['say.relitTwo']).toMatch(/kaçak yolu açık tuttu/); expect(tr['end.L03']).toMatch(/Yalıtkan, elektriğin geçmemesi gereken yolu açık tutar/);
    expect(tr['err.E_LEAK'], 'iletken parça yolu açmaz, kapatır').toMatch(/kaçak yolu kapattı/);
    const rules = readFileSync(join(dir, 'design/knowledge.json'), 'utf8'); expect(rules).not.toMatch(/kapalı tut/);
  });
  it('kritik 2: metin ve şema açık yolda akım göstermez', () => {
    expect(tr['err.E_OPEN']).toMatch(/hiçbir yerinde elektrik akmıyor/); expect(tr['err.E_OPEN']).not.toMatch(/durdu/);
    // Akan tane yalnız akım varken çizilir: kaçak yol, lambası yanan (ama kılıfı yüzünden reddedilen) asa ve yanan ölçüm (parça ve kutu).
    const flows = main.split('\n').filter((l) => /class="flow/.test(l)); expect(flows).toHaveLength(4);
    expect(flows.filter((l) => /^\s*if \((err === 'E_LEAK'|tool && glow)\)/.test(l))).toHaveLength(2);
    expect(main).toMatch(/const glow = p\.lit \|\| \(seen === 'E_GRIP' && R\.lampOn\(S, p\)\);/);
    expect(main).toMatch(/if \(r && r\.lit\) \{[\s\S]{0,120}body \+= crate \? `<path class="flow"/);
  });
  it('kritik 2: fenerde ve kule kablosunda açık yolda hiç ışık tanesi çizilmez; son dalga dokunmadan kazanılmaz', () => {
    const out = execFileSync(process.execPath, [join(dir, 'qa/dovus.cjs'), 'test'], { encoding: 'utf8' }), r = JSON.parse(out.split('SONUC ')[1]);
    expect(r.acik).toBe(0); expect(r.yalnizFener).toBeGreaterThan(0); expect(r.kapali).toBeGreaterThan(r.yalnizFener);
    expect(r.rahatBos).toBe('süre'); expect(r.rahatZayif).toBe('temiz');
  }, 90_000);
  it('iki parça da yanlışsa pile yakın olan belirler: kaçak öndeyse akım vardır, "akım yok" denmez', () => {
    const run = (li: string, il: string, ya: string) => {
      const S = at(li); act(S, 'start'); act(S, 'lantern-0'); const p = S.paths[0];
      S.items.forEach((x: any) => { x.shelf = FACT[x.k] ? 'il' : 'ya'; }); // bağımsız bölümde bütün parçalar sınanmış olmalı
      [[il, 'il'], [ya, 'ya']].forEach(([k, need], i) => { S.items[i].k = k; S.items[i].shelf = FACT[k] ? 'il' : 'ya'; const g = p.need.indexOf(need); p.put[g] = i; S.items[i].in = [0, g]; });
      act(S, 'switch'); return S.fb.err;
    };
    expect(run('L03', 'cam', 'bakir')).toBe('E_OPEN'); expect(run('L04', 'cam', 'bakir')).toBe('E_LEAK'); expect(run('L04', 'cam', 'ip')).toBe('E_OPEN');
  });
});

describe('tahmin ve dış kısım', () => {
  it('3. ve 4. bölümde ölçmeden önce tahmin istenir; tahmin puanlanmaz', () => {
    for (const li of ['L03', 'L04']) {
      const S = at(li); act(S, 'start'); act(S, 'lantern-0'); act(S, 'item-0');
      expect(ids(S)).toEqual(expect.arrayContaining(['guess-il', 'guess-ya'])); expect(ids(S).some((x) => x.startsWith('probe-'))).toBe(false);
      const wrong = FACT[S.items[0].k] ? 'guess-ya' : 'guess-il'; expect(act(S, wrong).some((e: any) => e.type === 'attempt')).toBe(false); expect(S.first).toEqual({});
      const [a, b] = R.KINDS[S.items[0].k].main; act(S, `probe-${a}`); act(S, `probe-${b}`); act(S, FACT[S.items[0].k] ? 'shelf-il' : 'shelf-ya');
      expect(S.fb.ok).toBe(true); expect(S.fb.guess).toBe(wrong.slice(6)); expect(ids(S).some((x) => x.startsWith('guess-'))).toBe(false);
    }
    const S = at('L02'); act(S, 'start'); act(S, 'lantern-0'); act(S, 'item-0'); expect(ids(S)).not.toContain('guess-il');
  });
  it('2. bölümde iki maddeli parçanın dışı ölçülmeden yola takılmaz; rafta yalıtkan kısım kalır', () => {
    const S = at('L02'); act(S, 'start'); act(S, 'lantern-0'); const i = S.items.findIndex((x: any) => x.k === 'kablo');
    act(S, `item-${i}`); act(S, 'probe-0'); act(S, 'probe-3'); act(S, 'shelf-il'); expect(ids(S)).not.toContain('gap-0');
    expect(act(S, 'shelf-ya').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_PART');
    act(S, 'probe-1'); act(S, 'probe-2'); expect(S.reading.lit).toBe(false);
    expect(act(S, 'shelf-il').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_READ');
    act(S, 'probe-1'); act(S, 'probe-2'); act(S, 'shelf-ya'); expect(S.items[i].skin).toBe('ya'); act(S, 'gap-0'); expect(S.paths[0].put[0]).toBe(i);
    until(S, (s) => s.step === 'end'); expect(S.items.filter((x: any) => x.skin === 'ya').length).toBeGreaterThanOrEqual(2);
  });
});

it('Hanamori içindeki iki alt kaynak varlık manifestinde yazılı', () => {
  const code = JSON.parse(readFileSync(join(dir, 'game/assets/manifest.json'), 'utf8')).code.map((c: any) => `${c.source.name}@${c.source.commit || ''}:${c.source.license}`);
  expect(code).toEqual(expect.arrayContaining(['shader-skills@6b5b79a:MIT', 'glsl-studies@fbd8580:MIT']));
});

describe('rastgele dokunma', () => {
  it('ustalık vermez, bildirilmeyen hata üretmez, hiçbir durumda kilitlenmez', () => {
    const declared = new Map(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)])), stuck: string[] = [];
    for (let seed = 1; seed <= 12; seed++) for (let li = 0; li < R.LEVELS.length; li++) {
      const S = at(li, seed), t = tools(seed * 31 + li);
      for (let n = 0; n < 400 && S.li === li && S.step !== 'end'; n++) {
        const legal = R.actions(S).filter((a: any) => !a.idle); if (!legal.some((a: any) => a.id === R.expected(S))) stuck.push(`${li}/${seed}/${n} ${S.step} ${R.expected(S)}`); R.apply(S, t.pick(legal));
        for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode) if (!(declared.get(e.payload.levelId) as Set<string>).has(e.payload.errorCode)) stuck.push(`${e.payload.levelId} ${e.payload.errorCode}`);
      }
      if (['independent', 'transfer'].includes(R.LEVELS[li].phase)) expect(S.mastered[R.LEVELS[li].id]).toBeUndefined();
    }
    expect([...new Set(stuck)]).toEqual([]);
  }, 60_000);
});

// Tahminle oynayan iki bot. "Körlemesine": ölçüm yapabilir ama kararlarını lambaya bakmadan verir.
describe('ölçüp lambaya bakmayan oyuncu bağımsız bölümlerde ustalık alamaz', () => {
  const blind = (l: string, seed: number) => {
    const S = at(l, seed), t = tools(seed * 977 + idx(l)), coin = <T,>(a: T[]) => t.pick(a);
    for (let n = 0; n < 900 && S.step !== 'end'; n++) {
      let id: string = R.expected(S); const legal = ids(S);
      if (S.step === 'work') {
        const p = S.paths[S.cur];
        if (/^shelf-/.test(id)) id = coin(['shelf-il', 'shelf-ya']);
        else if (p.type === 'claim' && (id === 'show' || id === 'stamp')) id = coin(legal.filter((x) => x === 'show' || x === 'stamp'));
        else if (p.type === 'claim' && id.startsWith('item-')) id = coin(legal.filter((x) => x.startsWith('item-')));
        else if (p.type === 'box' && (id.startsWith('c-') || id === 'switch')) {
          if (p.tested.length && p.cable.length < 2) id = `c-${coin([0, 1, 2, 3].filter((x) => !p.cable.includes(x)))}`; else id = 'switch';
        } else if (p.type === 'box' && p.tested.length) id = p.cable.length < 2 ? `c-${coin([0, 1, 2, 3].filter((x) => !p.cable.includes(x)))}` : 'switch';
        // boşluğa ya da asaya rastgele parça: yargı ne çıkarsa çıksın takar
        else if (id.startsWith('gap-') && S.sel !== null && t.chance(0.5)) id = coin(legal.filter((x) => x.startsWith('gap-')));
      }
      if (!legal.includes(id)) id = R.expected(S);
      R.apply(S, { id });
    }
    return S;
  };
  it('400 tohumda ustalık oranı düşük kalır', () => {
    const rate: Record<string, number> = {};
    for (const l of ['L03', 'L07', 'L08', 'L09', 'L10', 'L04']) {
      let won = 0; for (let seed = 1; seed <= 400; seed++) if (blind(l, seed).mastered[`${ID}-${l}`]) won++;
      rate[l] = won / 400;
    }
    console.log('körlemesine ustalık', rate);
    for (const [l, v] of Object.entries(rate)) expect(v, l).toBeLessThan(0.1);
  }, 120_000);
  it('rastgele dokunan oyuncu hiçbir bölümü kendiliğinden bitiremez', () => {
    const finished: Record<string, number> = {};
    for (const l of R.LEVELS.map((x: any) => x.id.slice(-3))) for (let seed = 1; seed <= 40; seed++) {
      const S = at(l, seed), t = tools(seed * 71 + idx(l));
      for (let n = 0; n < 40 && S.step !== 'end'; n++) R.apply(S, { id: t.pick(ids(S).filter((x) => x !== 'listen' && x !== 'advance')) });
      if (S.step === 'end') finished[l] = (finished[l] || 0) + 1;
    }
    expect(finished).toEqual({});
  });
});

describe('eski kayıt (dört bölümlük oyun, HEAD 0271f6b ile üretildi)', () => {
  const old = JSON.parse(readFileSync(join(dir, 'qa/old-saves-v1.json'), 'utf8'));
  const load = (k: string) => R.migrate(JSON.parse(JSON.stringify(old[k])));
  const open = (S: any) => R.LEVELS.map((l: any) => l.id).filter((id: string) => S.open[id]).map((id: string) => id.slice(-3));
  const play = (S: any, ok: (s: any) => boolean) => { for (let n = 0; n < 900 && !ok(S); n++) act(S, R.expected(S)); expect(ok(S)).toBe(true); };
  it('eski oyunu bitiren: bütün bölümler açık, bitirdikleri bitmiş, sıradaki yeni bölüm', () => {
    const S = load('finished');
    expect(R.level(S).id).toBe(`${ID}-L04`); expect(open(S)).toHaveLength(10); expect(Object.keys(S.completed)).toHaveLength(4); expect(S.done).toBe(false);
    act(S, 'onward'); expect(R.level(S).id).toBe(`${ID}-L05`);
    play(S, (s) => s.done); expect(Object.keys(S.completed)).toHaveLength(10);
  });
  it('yarıda kalan bölümler aynı işi sürdürür; biten bölümler biter kalır', () => {
    const a = load('l02work'); expect(R.level(a).id).toBe(`${ID}-L02`); expect(open(a)).toEqual(['L01', 'L02']); expect(a.step).toBe('work'); expect(a.items.some((i: any) => i.ev.length)).toBe(true);
    play(a, (s) => s.step === 'end'); act(a, 'onward'); expect(R.level(a).id).toBe(`${ID}-L05`);
    const b = load('l02end'); expect(R.level(b).id).toBe(`${ID}-L02`); act(b, 'onward'); expect(R.level(b).id).toBe(`${ID}-L05`); expect(open(b)).toContain('L03');
    const c = load('l03fight'); expect(R.level(c).id).toBe(`${ID}-L03`); expect(open(c)).toEqual(['L01', 'L02', 'L05', 'L03']); expect(c.step).toBe('fight');
    play(c, (s) => s.step === 'end'); expect(open(c)).toContain('L06'); act(c, 'onward'); expect(R.level(c).id).toBe(`${ID}-L05`);
  });
  it('eski L04 ortasından devam eden bitirir, sonra araya giren bölümleri sırayla oynar', () => {
    const S = load('l04intro'); expect(R.level(S).id).toBe(`${ID}-L04`); expect(open(S)).toEqual(['L01', 'L02', 'L05', 'L03', 'L04']);
    play(S, (s) => s.step === 'end'); expect(S.done).toBe(false); act(S, 'onward'); expect(R.level(S).id).toBe(`${ID}-L05`);
    play(S, (s) => s.done); expect(Object.keys(S.completed)).toHaveLength(10);
  });
  it('çevrilmemiş kayıt doğrudan kurallara verilse de açılır', () => { const S = JSON.parse(JSON.stringify(old.l02work)); act(S, R.expected(S)); expect(S.v).toBe(2); });
});

describe('yeni hata kodları: her biri kendi nedeni ve tekrar bölümüyle', () => {
  const attempt = (events: any[]) => events.find((e: any) => e.type === 'attempt').payload;
  const probe = (S: any, i: number) => { if (S.sel !== i) act(S, `item-${i}`); if (ids(S).includes('guess-il')) act(S, 'guess-il'); const [a, b] = R.gripOf(S.items[i]); if (S.probe.length === 2) { /* yeni ölçüm */ } act(S, `probe-${a}`); act(S, `probe-${b}`); };
  it('E_FAULT: sağlam parçayı bozuk saymak; parça yerine döner; ölçmeden kutuya atılmaz', () => {
    const S = at('L05'); act(S, 'start'); act(S, 'lantern-0'); const p = S.paths[0];
    const g = p.put.findIndex((i: number) => FACT[S.items[i].k]), i = p.put[g]; act(S, `gap-${g}`); expect(S.sel).toBe(i);
    expect(attempt(act(S, 'bin')).errorCode).toBe('E_NOTEST'); probe(S, i); expect(S.reading.lit).toBe(true);
    expect(attempt(act(S, 'bin')).errorCode).toBe('E_FAULT'); expect(p.put[g]).toBe(i); expect(S.items[i].gone).toBeUndefined();
    expect(R.ERROR_TO_LEVEL.E_FAULT).toBe(`${ID}-L05`);
  });
  it('L05: bozuk parça ölçülüp atılmadan, deneme yanılma ile yol sayılmaz', () => {
    const S = at('L05'); act(S, 'start'); act(S, 'lantern-0'); const p = S.paths[0];
    const bad = p.put.findIndex((i: number) => !FACT[S.items[i].k]), spare = S.items.findIndex((x: any) => x.p === 0 && x.in === null && FACT[x.k]);
    const i = p.put[bad]; act(S, `gap-${bad}`); probe(S, spare); act(S, `gap-${bad}`); expect(attempt(act(S, 'switch')).errorCode).toBe('E_NOTEST'); expect(S.fb.why).toBe('left'); expect(p.lit).toBe(false);
    probe(S, i); act(S, 'bin'); act(S, 'switch'); expect(p.lit).toBe(true);
  });
  it('E_WET: kuru ile ıslağı bir tutmak (karar, yuva ve yağmurdan sonra)', () => {
    const S = at('L06'); act(S, 'start'); act(S, 'lantern-0');
    const wet = S.items.findIndex((x: any) => x.k === 'islakBez'), dry = S.items.findIndex((x: any) => x.k === 'bez');
    probe(S, wet); expect(attempt(act(S, 'shelf-ya')).errorCode).toBe('E_WET'); probe(S, dry); expect(attempt(act(S, 'shelf-il')).errorCode).toBe('E_WET');
    until(S, (s) => s.step === 'fight' && R.dark(s) < 0); act(S, 'advance'); const p = S.paths[1];
    expect(p.type).toBe('wet'); expect(S.items[p.put[0]].k).toBe('islakBez'); expect(S.items[p.put[0]].ev).toEqual([]);
    act(S, 'bench'); expect(attempt(act(S, 'switch')).errorCode).toBe('E_WET'); expect(p.lit).toBe(false);
  });
  it('E_GRIP: tutulan yere iletken; iç yola yalıtkan E_OPEN', () => {
    const S = at('L07'); act(S, 'start'); act(S, 'lantern-0'); const p = S.paths[0];
    S.items.forEach((x: any, i: number) => { probe(S, i); act(S, FACT[x.k] ? 'shelf-il' : 'shelf-ya'); });
    const yes = S.items.map((x: any, i: number) => [x, i]).filter(([x]: any) => FACT[x.k]).map(([, i]: any) => i);
    act(S, `item-${yes[0]}`); act(S, 'gap-0'); act(S, `item-${yes[1]}`); act(S, 'gap-1'); expect(attempt(act(S, 'switch')).errorCode).toBe('E_GRIP'); expect(p.lit).toBe(false);
  });
  it('E_CLAIM: sözü çürütmeyen eşya kanıt olmaz; çürütülemeyen söz üç metalle mühürlenir', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const S = at('L08', seed); act(S, 'start'); expect(S.step).toBe('fight'); expect(ids(S)).not.toContain('advance');
      act(S, 'bench'); const p = S.paths[0], uses = (i: number) => R.CLAIMS[p.claim](R.PROPS[S.items[i].k] || {}, FACT[S.items[i].k]);
      const no = S.items.findIndex((_: any, i: number) => !uses(i)); probe(S, no); expect(attempt(act(S, 'show')).errorCode, `${p.claim} ${S.items[no].k}`).toBe('E_CLAIM'); expect(p.lit).toBe(false);
      expect(attempt(act(S, 'stamp')).errorCode).toBe('E_CLAIM');
    }
    const S = at('L08'); act(S, 'start'); until(S, (s) => s.step === 'work' && s.paths[s.cur].claim === 'allmetal');
    const early = JSON.parse(JSON.stringify(S)); early.items.forEach((x: any) => { x.ev = []; }); R.apply(early, { id: 'stamp' }); expect(early.fb.err).toBe('E_CLAIM');
    until(S, (s) => s.paths[3].lit); expect(R.metalsTried(S)).toBeGreaterThanOrEqual(3);
    expect(tr['ok.claim.allmetal']).toMatch(/kesin ispat olmaz/);
  });
  it('her çürütülebilir söz için çantada karşı örnek var, her ziyarette', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const S = at('L08', seed);
      for (const p of S.paths.slice(0, 3)) expect(S.items.some((x: any) => R.CLAIMS[p.claim](R.PROPS[x.k] || {}, FACT[x.k])), `${seed} ${p.claim}`).toBe(true);
      expect(S.items.filter((x: any) => R.PROPS[x.k]?.metal).length).toBeGreaterThanOrEqual(3);
      expect(S.items.some((x: any) => R.CLAIMS.allmetal(R.PROPS[x.k] || {}, FACT[x.k]))).toBe(false);
    }
  });
  it('E_PAIR: ölçmeden ya da yanmayan çifte bağlamak', () => {
    const S = at('L09'); act(S, 'start'); act(S, 'lantern-0'); const p = S.paths[0], [a, b] = p.wire, other = [0, 1, 2, 3].filter((x) => x !== a && x !== b);
    act(S, `c-${a}`); act(S, `c-${b}`); expect(attempt(act(S, 'switch')).errorCode).toBe('E_PAIR'); expect(S.fb.why).toBe('untested'); expect(p.lit).toBe(false);
    act(S, `t-${a}`); act(S, `t-${other[0]}`); expect(S.reading.lit).toBe(false); act(S, `c-${b}`); act(S, `c-${other[0]}`); act(S, 'switch'); expect(S.fb.why).toBe('unlit');
    act(S, `t-${a}`); act(S, `t-${b}`); expect(S.reading.lit).toBe(true); act(S, `c-${other[0]}`); act(S, `c-${b}`); act(S, 'switch'); expect(p.lit).toBe(true);
  });
  it('L10: önce tutulan yer seçilir; yanlış yer E_PART; kanıt o yere göre aranır', () => {
    const S = at('L10'); act(S, 'start'); act(S, 'lantern-0'); act(S, 'item-0');
    expect(ids(S).some((x) => x.startsWith('guess-') || x.startsWith('shelf-'))).toBe(false);
    const it0 = S.items[0], grip = R.gripOf(it0), other = R.KINDS[it0.k].pts.map((_: any, i: number) => i).filter((i: number) => !grip.includes(i));
    act(S, `probe-${other[0]}`); act(S, `probe-${other[1]}`); expect(S.fb.err).toBe('E_PART'); expect(S.reading).toBeNull();
    act(S, `probe-${grip[0]}`); act(S, `probe-${grip[1]}`); expect(S.fb.ok).toBe(true); expect(ids(S)).toContain('guess-il');
    for (let seed = 1; seed <= 30; seed++) {
      const s = at('L10', seed), ks = [...new Set(s.items.map((x: any) => x.k))]; expect(ks).toHaveLength(3);
      for (const k of ks) expect(s.items.filter((x: any) => x.k === k).map((x: any) => R.closesIt(x)).sort(), 'aynı eşya iki cevap verir').toEqual([false, true]);
    }
  });
  it('manifest her yeni kodu kendi bölümüne döndürür', () => {
    for (const [code, l] of Object.entries(R.ERROR_TO_LEVEL)) expect(manifest.errorToLevel[code]).toBe(l);
    expect(manifest.levels.map((l: any) => l.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
  });
});

it('tekrar gelişte yeni bölümlerde de eşya ya da düzen değişir', () => {
  for (const l of ['L05', 'L07', 'L08', 'L09', 'L10']) {
    const look = (S: any) => JSON.stringify([S.items.map((x: any) => `${x.k}${x.m || ''}`), S.paths.map((p: any) => p.wire || p.claim || '')]);
    let same = 0; for (let seed = 1; seed <= 10; seed++) { const S = at(l, seed), a = look(S); S.step = 'end'; S.result = { repair: null, pass: true }; act(S, 'again'); if (look(S) === a) same++; }
    expect(same, l).toBeLessThanOrEqual(1);
  }
});

it('ekrandaki her nesne, parça, hata ve öykü metni tr.json içinde', () => {
  const need = ['err.E_NOTEST', 'err.E_PART', 'err.E_PLAN', 'err.E_OPEN', 'err.E_LEAK', 'err.E_FAULT', 'err.E_WET_bez', 'err.E_WET_islakBez', 'err.E_GRIP', 'err.E_LEFT', 'err.E_PAIR.untested', 'err.E_PAIR.unlit', 'err.READ_il', 'err.READ_ya', 'err.SKIN', 'guess.hit', 'guess.miss', 'say.guess', 'say.idle', 'ui.noFlow'];
  for (const [k, v] of Object.entries<any>(R.KINDS)) { need.push(`item.${v.look || k}`); if (v.look || v.shell && ['kalem', 'kablo', 'tuzlu', 'saf'].includes(k)) need.push(`fact.${k}`); for (const p of v.pts) need.push(`part.${p[2]}`); }
  for (const k of R.MIXED) for (const p of R.KINDS[k].pts) need.push(`as.${k}.${p[2]}`, `spot.${k}.${p[2]}`);
  for (const l of R.LEVELS) { const i = l.id.slice(-3); need.push(`story.${i}.t`, `story.${i}.b`, `end.${i}`, `say.fight.${i}`); }
  for (const c of Object.keys(R.CLAIMS)) need.push(`claim.${c}`, `ok.claim.${c}`);
  expect(need.filter((k) => !(k in tr))).toEqual([]);
});

it('yağmur bölümü ıslak elle prize dokunulmayacağını söyler; kuşkulu eşyalar yok', () => {
  expect(tr['end.L06']).toMatch(/Islak elle prize ve elektrikli alete asla dokunma/);
  for (const [k, v] of Object.entries<string>(tr)) expect(v, k).not.toMatch(/limon|ıslak (tahta|odun)/i);
});

describe('pazar yazı tura ile geçilmez', () => {
  // Yeri doğru seçer, doğru ölçer, sonra lambaya bakmadan "İletir / İletmez" atar; yanılınca yeniden ölçüp doğrusunu söyler.
  it('1000 oyuncunun %5\'inden azı geçer', () => {
    let pass = 0, mastered = 0;
    for (let seed = 1; seed <= 1000; seed++) {
      const S = at('L10', seed), t = tools(seed * 7919), tried = new Set<number>();
      for (let n = 0; n < 900 && S.step !== 'end'; n++) {
        let id: string = R.expected(S);
        if (id.startsWith('shelf-') && !tried.has(S.sel)) { tried.add(S.sel); id = t.pick(['shelf-il', 'shelf-ya']); }
        R.apply(S, { id });
      }
      expect(S.step).toBe('end'); if (S.result.pass) pass++; if (S.mastered[`${ID}-L10`]) mastered++;
    }
    console.log('pazarda yazı tura geçiş', pass, 'ustalık', mastered);
    expect(pass).toBeLessThan(50); expect(mastered).toBeLessThan(50);
  }, 120_000);
});

describe('bölüm atlanmaz; geçilmeyen bölüm hemen aynı yerde yeniden oynanır', () => {
  // Ölçer, sonra lambaya uymayan kararı bir kez verir, sonra doğrusunu: bağımsız bölümde ilk denemeler yanlış kalır.
  const fail = (S: any) => { const tried = new Set<number>(); for (let n = 0; n < 900 && S.step !== 'end'; n++) { let id: string = R.expected(S); if (id.startsWith('shelf-') && !tried.has(S.sel)) { tried.add(S.sel); id = id === 'shelf-il' ? 'shelf-ya' : 'shelf-il'; } act(S, id); } };
  it('yeni kayıtta yalnız sıradaki bölüm oynanır', () => {
    const S = fresh(1); for (let i = 1; i < R.LEVELS.length; i++) expect(R.jumpTo(S, i), String(i)).toBe(false);
  });
  it('kaç kez takılırsa takılsın ileri gidilmez; tek ana yol yeni parçalarla tekrar', () => {
    for (const l of ['L03', 'L07', 'L10']) {
      const S = at(l, 3), li = idx(l);
      for (let turn = 1; turn <= 5; turn++) {
        fail(S); expect(S.result.pass, l).toBe(false);
        expect(ids(S).filter((x) => x !== 'listen')).toEqual(['again']); expect(R.expected(S)).toBe('again');
        expect(S.completed[R.LEVELS[li].id]).toBeUndefined(); expect(R.playable(S, li + 1)).toBe(false); expect(R.jumpTo({ ...S, open: { ...S.open } }, li + 1)).toBe(false);
        act(S, 'again'); expect(S.li).toBe(li); expect(S.step).toBe('intro');
      }
      for (let n = 0; n < 900 && S.step !== 'end'; n++) act(S, R.expected(S));
      expect(S.result.pass).toBe(true); expect(ids(S)).toContain('onward');
    }
  });
});

// Kilitlenme yok: rastgele ama kurallara uygun oynanan her durumdan bölümün sonuna bir yol vardır.
describe('kilitlenme yok', () => {
  const finish = (S: any) => { for (let n = 0; n < 1200 && S.step !== 'end'; n++) { const id = R.expected(S); if (!ids(S).includes(id)) return `${S.step} ${id}`; R.apply(S, { id }); } return S.step === 'end' ? null : 'bitmiyor'; };
  it('L04: öbür kulede kararsız parça bırakılsa da ilk kule onarılır', () => {
    const S = at('L04', 1); act(S, 'start'); act(S, 'lantern-1'); const i = R.trayOf(S, S.paths[1])[0]; act(S, `item-${i}`); act(S, 'gap-0'); act(S, 'leave'); act(S, 'wave'); act(S, 'bench');
    expect(S.items[i].in).toBeNull(); expect(ids(S)).toContain(`item-${i}`); expect(finish(S)).toBeNull();
  });
  it('bütün bölümler, rastgele oyun', () => {
    let states = 0; const bad: string[] = [];
    for (const l of R.LEVELS) for (let seed = 1; seed <= 40; seed++) {
      const id = l.id.slice(-3), S = at(id, seed), rnd = tools(seed * 101 + idx(id));
      for (let n = 0; n < 500 && S.step !== 'end'; n++) {
        const legal = ids(S).filter((x) => x !== 'listen' && x !== 'hint');
        // Yarı yarıya doğru hamle: rastgele oyun derine de insin.
        const want = R.expected(S), next: string = (n * 7 + seed) % 20 < 9 && legal.includes(want) ? want : rnd.pick(legal);
        R.apply(S, { id: next });
        if (n % 7 === 0) { states++; const err = finish(JSON.parse(JSON.stringify(S))); if (err) { bad.push(`${id} seed ${seed} adım ${n}: ${err}`); break; } }
      }
    }
    expect(bad.slice(0, 5)).toEqual([]); expect(states).toBeGreaterThan(5000);
  }, 170_000);
});

describe('fiş: metal noktalar yalıtkan halkanın aynı yanında', () => {
  it('iki iletken nokta aynı metal bölümde, iki yalıtkan nokta siyah tutma yerinde', () => {
    // fis.webp: siyah tutma yeri 0.04–0.36, uzun metal 0.37–0.71, beyaz halka 0.72–0.77
    const [a, b, c, d] = R.KINDS.fis.pts.map((p: any) => p[0]);
    for (const x of [a, b]) { expect(x).toBeGreaterThan(0.37); expect(x).toBeLessThan(0.70); }
    for (const x of [c, d]) { expect(x).toBeGreaterThan(0.04); expect(x).toBeLessThan(0.36); }
    expect(b - a).toBeGreaterThan(0.15); expect(d - c).toBeGreaterThan(0.15);
  });
});

describe('pazarda yalnız İletir/İletmez kararları geçme belirler', () => {
  // Her eşyada önce yanlış yeri seçer (places), istenen sayıda kararı da ters verir (verdicts).
  const market = (seed: number, places: boolean, verdicts: number) => {
    const S = at('L10', seed); const missed = new Set<number>(), flipped = new Set<number>();
    for (let n = 0; n < 1500 && S.step !== 'end'; n++) {
      let id: string = R.expected(S); const it = S.sel === null ? null : S.items[S.sel];
      if (places && it?.m && !it.plan && !S.probe.length && !missed.has(S.sel)) {
        const other = R.KINDS[it.k].pts.map((_: any, q: number) => q).filter((q: number) => !R.gripOf(it).includes(q));
        missed.add(S.sel); R.apply(S, { id: `probe-${other[0]}` }); R.apply(S, { id: `probe-${other[1]}` }); continue;
      }
      if (id.startsWith('shelf-') && flipped.size < verdicts && !flipped.has(S.sel)) { flipped.add(S.sel); id = id === 'shelf-il' ? 'shelf-ya' : 'shelf-il'; }
      R.apply(S, { id });
    }
    return { S, missed: missed.size };
  };
  it('kararların hepsi doğruysa yerler ne olursa olsun geçer', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { S, missed } = market(seed, true, 0);
      expect(missed).toBeGreaterThanOrEqual(3); expect(S.step).toBe('end'); expect(S.result.pass, `seed ${seed}`).toBe(true); expect(S.result.right).toBe(S.result.total);
    }
  });
  it('kalınan kartta söylenecek sayı gerçek sayıdır, hiç 0 olmaz', () => {
    for (let seed = 1; seed <= 20; seed++) for (const k of [0, 1, 3]) {
      const { S } = market(seed, true, k), said = Object.values<any>(S.first).filter((x) => x.step === 'kanit' && !x.ok).length;
      expect(said).toBe(k); expect(S.result.pass).toBe(k === 0);
    }
  });
});
