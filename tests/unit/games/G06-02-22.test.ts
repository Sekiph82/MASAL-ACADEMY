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
const at = (li: number, seed = 1) => { const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li); return S; };
const until = (S: any, ok: (S: any) => boolean) => { for (let n = 0; n < 300 && !ok(S); n++) act(S, R.expected(S)); expect(ok(S)).toBe(true); };

// Konu bilgisi: düşük gerilimli pil ve test lambasıyla devreye giren kısım iletir mi?
const FACT: Record<string, boolean> = {
  bakir: true, kasik: true, anahtar: true, folyo: true, kalem: true, kablo: true, tuzlu: true, kasikM: true, cubukG: true,
  saf: false, cetvel: false, tahta: false, cam: false, silgi: false, ip: false, seramik: false, kagit: false, kasikP: false, cubukP: false,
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
  it('doğru yol dört bölümü ustalıkla bitirir', () => {
    for (const seed of [1, 2, 7, 42]) {
      const S = fresh(seed), events: any[] = [];
      for (const id of R.solve(S)) { const a = R.actions(S).find((x: any) => x.id === id); expect(R.tags(S, a).every((x: string) => x.endsWith(':follow'))).toBe(true); R.apply(S, a); events.push(...S.events); }
      expect(R.status(S)).toBe('won');
      const done = events.filter((e) => e.type === 'level_completed'); expect(done).toHaveLength(4);
      for (const e of done.slice(2)) expect(e.payload.tasksIndependentCorrect).toBe(e.payload.tasksTotal);
      expect(done.slice(2).every((e) => e.payload.tasksTotal >= 2)).toBe(true);
    }
  });
  it('karanlık yol varken dalga ilerlemez', () => {
    const S = at(1); act(S, 'start'); act(S, 'wave'); expect(ids(S)).not.toContain('advance'); expect(ids(S)).toContain('bench');
  });
  it('dalganın ortasında fener kopar; yalnız yeni bir iletken onarır', () => {
    const S = at(1); until(S, (s) => s.step === 'fight' && R.dark(s) < 0); expect(R.heroLit(S)).toBe(true);
    act(S, 'advance'); expect(R.heroLit(S)).toBe(false); expect(ids(S)).not.toContain('advance');
    until(S, (s) => s.step === 'fight' && R.dark(s) < 0); act(S, 'advance'); expect(S.step).toBe('end');
  });
  it('son bölümde ikizleri ayırmak zorunlu: yeterli iletken yalnız üç, yalıtkan yalnız iki', () => {
    const S = at(3), k = S.items.map((x: any) => x.k); expect(k.filter((x: string) => FACT[x])).toHaveLength(3); expect(k.filter((x: string) => !FACT[x] && x !== 'saf')).toHaveLength(2);
  });
  it('tekrar gelişte malzemeler değişir', () => { const S = at(2), a = S.items.map((x: any) => x.k).sort().join(); S.step = 'end'; S.result = { repair: null }; act(S, 'again'); expect(S.items.map((x: any) => x.k).sort().join()).not.toBe(a); });
});

it('keşfet bölümünde yanan da yanmayan da ölçülmeden şalter kapanmaz', () => {
  const S = at(0); until(S, (s) => s.step === 'work' && s.paths[s.cur].put.every((x: any) => x !== null)); expect(ids(S)).not.toContain('switch');
  until(S, (s) => s.step === 'fight'); expect(S.items.map((x: any) => x.shelf).sort()).toEqual(['il', 'ya']);
});

describe('yanlış kararlar', () => {
  const bench = (li: number, kinds?: string[]) => { const S = at(li); if (kinds) kinds.forEach((k, i) => { S.items[i].k = k; }); act(S, 'start'); act(S, 'lantern-0'); return S; };
  it('ölçmeden karar olmaz; yanlış okuma kanıtı siler', () => {
    const S = bench(2, ['bakir', 'cam', 'folyo', 'ip']); act(S, 'item-0'); act(S, 'guess-il');
    expect(act(S, 'shelf-il').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_NOTEST');
    act(S, 'probe-0'); act(S, 'probe-1'); expect(S.reading.lit).toBe(true);
    expect(act(S, 'shelf-ya').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_READ');
    expect(act(S, 'shelf-il').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_NOTEST');
  });
  it('kalemin yalnız tahtasını ölçmek yetmez', () => {
    const S = bench(1, ['kalem', 'kablo', 'silgi', 'tahta']); act(S, 'item-0'); act(S, 'probe-1'); act(S, 'probe-2'); expect(S.reading.lit).toBe(false);
    expect(act(S, 'shelf-ya').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_PART');
  });
  const shelve = (S: any, i: number) => { act(S, `item-${i}`); if (ids(S).includes('guess-il')) act(S, 'guess-il'); const [a, b] = R.KINDS[S.items[i].k].main; act(S, `probe-${a}`); act(S, `probe-${b}`); act(S, FACT[S.items[i].k] ? 'shelf-il' : 'shelf-ya'); };
  const put = (S: any, i: number, g: number) => { if (S.sel !== i) act(S, `item-${i}`); act(S, `gap-${g}`); };
  it('boşluğa yalıtkan E_OPEN, ayırıcıya iletken E_LEAK, saf su yalnız açıklama', () => {
    const S = bench(2, ['bakir', 'cam', 'folyo', 'saf']); for (const i of [0, 1, 2, 3]) shelve(S, i);
    put(S, 1, 0); put(S, 0, 1); act(S, 'switch'); expect(S.fb.err).toBe('E_OPEN'); expect(S.paths[0].lit).toBe(false);
    act(S, 'gap-0'); put(S, 2, 0); act(S, 'switch'); expect(S.fb.err).toBe('E_LEAK');
    act(S, 'gap-1'); put(S, 3, 1); act(S, 'switch'); expect(S.fb.err).toBe('WET'); expect(S.events.some((e: any) => e.type === 'attempt')).toBe(false);
    act(S, 'gap-1'); put(S, 1, 1); act(S, 'switch'); expect(S.paths[0].lit).toBe(true);
  });
  it('ipucuyla çözüm bağımsız sayılmaz', () => {
    const S = at(2); act(S, 'start'); act(S, 'lantern-0'); act(S, 'hint'); let done: any; for (let n = 0; n < 200 && !done; n++) done = act(S, R.expected(S)).find((e: any) => e.type === 'level_completed');
    expect(done.payload.tasksIndependentCorrect).toBeLessThan(done.payload.tasksTotal);
  });
});

describe('inceleme 2026-12-24: açık ve kapalı yol', () => {
  const main = readFileSync(join(dir, 'game/main.js'), 'utf8');
  it('kritik 1: yalıtkan hiçbir metinde yolu "kapalı" tutmaz; açık = elektrik geçmez', () => {
    for (const [k, v] of Object.entries<string>(tr)) expect(v, k).not.toMatch(/kapalı (tut|kal)/);
    expect(tr['say.relitTwo']).toMatch(/kaçak yolu açık tuttu/); expect(tr['end.2']).toMatch(/Yalıtkan, elektriğin geçmemesi gereken yolu açık tutar/);
    expect(tr['err.E_LEAK'], 'iletken parça yolu açmaz, kapatır').toMatch(/kaçak yolu kapattı/);
    const rules = readFileSync(join(dir, 'design/knowledge.json'), 'utf8'); expect(rules).not.toMatch(/kapalı tut/);
  });
  it('kritik 2: metin ve şema açık yolda akım göstermez', () => {
    expect(tr['err.E_OPEN']).toMatch(/hiçbir yerinde elektrik akmıyor/); expect(tr['err.E_OPEN']).not.toMatch(/durdu/);
    const flows = main.split('\n').filter((l) => /class="flow/.test(l)); expect(flows).toHaveLength(2);
    expect(flows.every((l) => /^\s*if \((err === 'E_LEAK'|r && r\.lit)\)/.test(l)), flows.join('\n')).toBe(true);
  });
  it('kritik 2: fenerde ve kule kablosunda açık yolda hiç ışık tanesi çizilmez; son dalga dokunmadan kazanılmaz', () => {
    const out = execFileSync(process.execPath, [join(dir, 'qa/dovus.cjs'), 'test'], { encoding: 'utf8' }), r = JSON.parse(out.split('SONUC ')[1]);
    expect(r.acik).toBe(0); expect(r.yalnizFener).toBeGreaterThan(0); expect(r.kapali).toBeGreaterThan(r.yalnizFener);
    expect(r.rahatBos).toBe('süre'); expect(r.rahatZayif).toBe('temiz');
  }, 90_000);
  it('iki parça da yanlışsa pile yakın olan belirler: kaçak öndeyse akım vardır, "akım yok" denmez', () => {
    const run = (li: number, il: string, ya: string) => {
      const S = at(li); act(S, 'start'); act(S, 'lantern-0'); const p = S.paths[0];
      [[il, 'il'], [ya, 'ya']].forEach(([k, need], i) => { S.items[i].k = k; S.items[i].shelf = FACT[k] ? 'il' : 'ya'; const g = p.need.indexOf(need); p.put[g] = i; S.items[i].in = [0, g]; });
      act(S, 'switch'); return S.fb.err;
    };
    expect(run(2, 'cam', 'bakir')).toBe('E_OPEN'); expect(run(3, 'cam', 'bakir')).toBe('E_LEAK'); expect(run(3, 'cam', 'ip')).toBe('E_OPEN');
  });
});

describe('tahmin ve dış kısım', () => {
  it('3. ve 4. bölümde ölçmeden önce tahmin istenir; tahmin puanlanmaz', () => {
    for (const li of [2, 3]) {
      const S = at(li); act(S, 'start'); act(S, 'lantern-0'); act(S, 'item-0');
      expect(ids(S)).toEqual(expect.arrayContaining(['guess-il', 'guess-ya'])); expect(ids(S).some((x) => x.startsWith('probe-'))).toBe(false);
      const wrong = FACT[S.items[0].k] ? 'guess-ya' : 'guess-il'; expect(act(S, wrong).some((e: any) => e.type === 'attempt')).toBe(false); expect(S.first).toEqual({});
      const [a, b] = R.KINDS[S.items[0].k].main; act(S, `probe-${a}`); act(S, `probe-${b}`); act(S, FACT[S.items[0].k] ? 'shelf-il' : 'shelf-ya');
      expect(S.fb.ok).toBe(true); expect(S.fb.guess).toBe(wrong.slice(6)); expect(ids(S).some((x) => x.startsWith('guess-'))).toBe(false);
    }
    const S = at(1); act(S, 'start'); act(S, 'lantern-0'); act(S, 'item-0'); expect(ids(S)).not.toContain('guess-il');
  });
  it('2. bölümde iki maddeli parçanın dışı ölçülmeden yola takılmaz; rafta yalıtkan kısım kalır', () => {
    const S = at(1); act(S, 'start'); act(S, 'lantern-0'); const i = S.items.findIndex((x: any) => x.k === 'kablo');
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
    for (let seed = 1; seed <= 12; seed++) for (let li = 0; li < 4; li++) {
      const S = at(li, seed), t = tools(seed * 31 + li);
      for (let n = 0; n < 400 && S.li === li && S.step !== 'end'; n++) {
        const legal = R.actions(S).filter((a: any) => !a.idle); if (!legal.some((a: any) => a.id === R.expected(S))) stuck.push(`${li}/${seed}/${n} ${S.step}`); R.apply(S, t.pick(legal));
        for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode) if (!(declared.get(e.payload.levelId) as Set<string>).has(e.payload.errorCode)) stuck.push(`${e.payload.levelId} ${e.payload.errorCode}`);
      }
      if (li >= 2) expect(S.mastered[R.LEVELS[li].id]).toBeUndefined();
    }
    expect(stuck).toEqual([]);
  }, 30_000);
});

it('ekrandaki her nesne, parça, hata ve öykü metni tr.json içinde', () => {
  const need = ['err.E_NOTEST', 'err.E_PART', 'err.E_OPEN', 'err.E_LEAK', 'err.WET', 'err.READ_il', 'err.READ_ya', 'err.SKIN', 'skin.kalem', 'skin.kablo', 'guess.hit', 'guess.miss', 'say.guess', 'say.idle', 'ui.noFlow'];
  for (const [k, v] of Object.entries<any>(R.KINDS)) { need.push(`item.${v.look || k}`); if (v.look || v.shell && k !== 'x' && ['kalem', 'kablo', 'tuzlu', 'saf'].includes(k)) need.push(`fact.${k}`); for (const p of v.pts) need.push(`part.${p[2]}`); }
  for (const i of [0, 1, 2, 3]) need.push(`story.${i}.t`, `story.${i}.b`, `end.${i}`, `say.fight.${i}`);
  expect(need.filter((k) => !(k in tr))).toEqual([]);
});
