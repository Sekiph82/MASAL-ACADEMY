// Yaşam Bahçesi (G06-02-09) — kural testleri. Konu bilgisi oyunun tablosundan değil, buradaki bağımsız anahtardan denetlenir.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';
import { bol, OBEKLER } from '../../../games/grade-06/G06-02-09/engine/src/yasam/bolme';

const ID = 'G06-02-09';
const R = loadRules(ID);
const dir = join(gamesDir, ID);
const json = (f: string) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const manifest = json('masal.json');
const tr = json('game/i18n/tr.json');
const fresh = (seed = 1): any => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const ids = (S: any): string[] => R.actions(S).filter((a: any) => !a.idle).map((a: any) => a.id);
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) throw new Error(`${S.step}: ${id} yasal değil`); R.apply(S, a); return S.events as any[]; };
const at = (li: number, seed = 1) => { const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li); act(S, 'start'); return S; };
/** Doğru hamlelerle istenen türdeki işe kadar gider. */
const upTo = (S: any, test: (t: any) => boolean) => { while (!test(R.task(S)) || S.step === 'bitti') act(S, R.expected(S)); return S; };

/** Açık koşullardan ilkini seçip önermeyi kurar. */
const pick = (S: any, guess: string): string => { const id = ids(S).find((x) => x.startsWith('sor-'))!; act(S, id); act(S, `tahmin-${guess}`); act(S, 'kurdum'); return id.slice(4); };

describe(`${ID} konu bilgisi`, () => {
  it('çimlenme: su, uygun sıcaklık ve oksijen gerekir; ışık fasulye için şart değildir', () => {
    for (const su of [true, false]) for (const isi of [true, false]) for (const hava of [true, false]) for (const isik of [true, false])
      expect(R.sprouts({ su, isi, hava, isik })).toBe(su && isi && hava);
    expect(['su', 'isi', 'isik'].map((v) => R.needed(v))).toEqual([true, true, false]);
  });

  it('tozlaşma: yalnız aynı türün poleni, yalnız tepecikte işe yarar', () => {
    for (let seed = 1; seed <= 20; seed++) for (const li of [1, 3]) {
      const S = at(li, seed), f = R.task(S).flowers as string[];
      f.slice(1).forEach((tur, i) => {
        const T = JSON.parse(JSON.stringify(S)); act(T, `al-${i + 1}-bascik`);
        for (const yer of ['bascik', 'tac']) { const U = JSON.parse(JSON.stringify(T)); act(U, `kon-${yer}`); expect(U.step).toBe('kondur'); }
        act(T, 'kon-tepecik'); expect(T.step).toBe(tur === f[0] ? 'tup' : 'topla');
      });
      expect(f.slice(1).filter((x) => x === f[0])).toHaveLength(1);
    }
  });

  it('işaret sayısı doğru türü ele vermez', () => {
    for (let seed = 1; seed <= 20; seed++) for (const li of [1, 3]) {
      const S = at(li, seed), marks = R.task(S).flowers.slice(1).map((_: string, i: number) => ids(S).filter((x) => x.startsWith(`al-${i + 1}-`)).map((x) => x.split('-')[2]).join());
      expect(new Set(marks).size).toBe(1);
    }
  });

  it('polen başçıktan alınır; tüp yalnız yumurtalıkta döllenmeyle biter', () => {
    const S = at(0); act(S, 'al-1-tepecik'); expect(S.fb.err).toBe('E_PART'); act(S, 'al-1-tac'); expect(S.pollen).toBeNull();
    act(S, 'al-1-bascik'); act(S, 'kon-tepecik');
    act(S, 'tup-bascik'); act(S, 'tup-tac'); expect(S.step).toBe('tup');
    act(S, 'tup-yumurtalik'); expect(S.step).toBe('meyve');
  });

  it('tohumun yapısı taşıyıcıyı belirler', () => {
    const key: Record<string, string> = { tuylu: 'ruzgar', etli: 'hayvan', cengelli: 'kurk' }, seen = new Set<string>();
    const S = at(1);
    while (S.step !== 'end') {
      const t = R.task(S);
      if (S.step === 'yay') { seen.add(t.seed); for (const c of Object.values(key)) if (c !== key[t.seed]) { act(S, `yay-${c}`); expect(S.step).toBe('yay'); } act(S, `yay-${key[t.seed]}`); expect(S.step).toBe('bitti'); } else act(S, R.expected(S));
    }
    expect([...seen].sort()).toEqual(['cengelli', 'etli', 'tuylu']);
  });

  it('yeni yerler: tek eksik var ve onu yalnız doğru hamle giderir', () => {
    const key: Record<string, string> = { sera: 'polen', buz: 'isi', batak: 'hava', magara: 'isik', col: 'su' }, seen = new Set<string>();
    for (let seed = 1; seed <= 25; seed++) {
      const S = at(4, seed);
      while (S.step !== 'end') { const t = R.task(S); if (S.step !== 'onar') { act(S, R.expected(S)); continue; } seen.add(t.place); for (const x of t.tools) if (x !== key[t.place]) { act(S, `onar-${x}`); expect(S.step).toBe('onar'); } act(S, `onar-${key[t.place]}`); expect(S.step).toBe('bitti'); }
    }
    expect([...seen].sort()).toEqual(Object.keys(key).sort());
  });
});

describe(`${ID} deney`, () => {
  it('yalnız sorulan koşul farklıysa geçerlidir; öbür yedi düzenin her biri nedeniyle reddedilir', () => {
    for (const li of [2, 3]) for (let seed = 1; seed <= 8; seed++) {
      const S = upTo(at(li, seed), (t) => t.kind === 'deney'), v = pick(S, 'evet');
      for (let m = 0; m < 8; m++) {
        const T = JSON.parse(JSON.stringify(S)), want: Record<string, boolean> = { su: !(m & 1), isi: !(m & 2), isik: !(m & 4) };
        for (const k of Object.keys(want)) if (T.set[k] !== want[k]) act(T, `kur-${k}`);
        act(T, 'baslat');
        const off = Object.keys(want).filter((k) => !want[k]);
        expect(T.fb.err || '').toBe(off.length !== 1 ? 'E_CONTROL' : off[0] === v ? '' : 'E_VARIABLE');
        expect(T.run.b).toBe(want.su && want.isi);
      }
    }
  });
  it('önermeyi öğrenci kurar: koşulu ve sonucu kendi seçer, ikisi de olmadan deneye geçilmez', () => {
    const S = at(2); expect(S.step).toBe('hipotez'); expect(S.v).toBeNull();
    expect(ids(S).filter((x) => x.startsWith('sor-'))).toHaveLength(3); expect(ids(S)).not.toContain('kurdum');
    act(S, 'sor-isik'); expect(ids(S)).not.toContain('kurdum'); act(S, 'sor-isi'); act(S, 'tahmin-hayir'); act(S, 'kurdum');
    expect(S).toMatchObject({ step: 'deney', v: 'isi', guess: false });
  });
  it('önerme puanlanmaz; doğru sonuç kararı önermeye ve gözleme bağlıdır (sekiz durum)', () => {
    const sprouts: Record<string, boolean> = { su: false, isi: false, isik: true };
    for (const v of Object.keys(sprouts)) for (const g of ['evet', 'hayir']) {
      const S = at(2); act(S, `sor-${v}`); expect(act(S, `tahmin-${g}`)).toEqual([]); act(S, 'kurdum'); act(S, `kur-${v}`); act(S, 'baslat');
      const right = (g === 'evet') === sprouts[v] ? 'destek' : 'yok', T = JSON.parse(JSON.stringify(S));
      act(S, `sonuc-${right}`); expect(S.first[R.task(S).key]).toMatchObject({ ok: true });
      act(T, `sonuc-${right === 'yok' ? 'destek' : 'yok'}`); expect(T.fb.err).toBe('E_CONCLUDE'); expect(T.step).toBe('sonuc');
    }
  });
  it('3. ve 4. bölümde üç koşul da sınanır; sınanan koşul yeniden seçilemez', () => {
    for (const v of ['su', 'isi', 'isik']) {
      const S = at(2), got: string[] = []; act(S, `sor-${v}`); S.unlocked = 3;
      while (S.step !== 'end') { if (S.step === 'sonuc') got.push(S.v); act(S, R.expected(S)); }
      act(S, 'ileri'); while (S.step !== 'end') { if (S.step === 'sonuc') got.push(S.v); if (S.step === 'hipotez') for (const x of got) expect(ids(S)).not.toContain(`sor-${x}`); act(S, R.expected(S)); }
      expect(got.sort()).toEqual(['isi', 'isik', 'su']);
    }
  });
  it('bağımsız bölümde yatak dağınık başlar: hiçbir şeye dokunmadan başlatmak yetmez', () => {
    for (let seed = 1; seed <= 12; seed++) { const S = upTo(at(3, seed), (t) => t.kind === 'deney'); pick(S, 'evet'); act(S, 'baslat'); expect(S.fb.err).toBe('E_VARIABLE'); }
  });
});

describe(`${ID} akış`, () => {
  it('aynı tohum aynı görevler; tohum ve tekrar görevleri değiştirir', () => {
    expect(JSON.stringify(fresh(3).tasks)).toBe(JSON.stringify(fresh(3).tasks));
    expect(new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(fresh(s).tasks))).size).toBeGreaterThan(4);
    const S = at(4), before = JSON.stringify(S.tasks[4]); while (S.step !== 'end') act(S, R.expected(S)); act(S, 'tekrar'); expect(JSON.stringify(S.tasks[4])).not.toBe(before);
  });

  it('doğru oyun biter; her karar kurala uyar', () => {
    for (const seed of [1, 7, 42]) {
      const S = fresh(seed), events: any[] = [];
      for (const id of R.solve(S)) { expect(R.tags(S, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true); events.push(...act(S, id)); }
      expect(R.status(S)).toBe('won'); expect(Object.keys(S.mastered)).toHaveLength(2);
      expect(events.filter((e) => e.type === 'level_completed')).toHaveLength(5);
      expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct)).toBe(true);
    }
  });

  it('rastgele dokunma ustalık vermez; hata kodları manifestte; çıkmaz yok; bütün sözler tr.json içinde', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    let mastered = 0, passed = 0, runs = 0; const stray = new Set<string>(), missing = new Set<string>(), seen = new Set<string>();
    const need = (k: string) => { if (!(k in tr)) missing.add(k); };
    for (let seed = 1; seed <= 60; seed++) for (let li = 0; li < 5; li++) {
      const t = tools(seed * 31 + li), S = fresh(seed); S.unlocked = li; R.jumpTo(S, li);
      for (let n = 0; n < 900 && S.step !== 'end'; n++) {
        const list = ids(S); if (!list.includes(R.expected(S)) || new Set(list).size !== list.length) throw new Error(`çıkmaz: ${S.step} ${list}`);
        for (const e of act(S, t.pick(list))) if (e.type === 'attempt' && e.payload.errorCode) { seen.add(e.payload.errorCode); if (!declared.get(e.payload.levelId)!.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`); }
        const f = S.fb; if (!f) continue;
        if (f.k === 'al' && f.err) need(`yanlis.al.${f.part}`); if (f.k === 'kon' && f.err === 'E_PART') need(`yanlis.kon.${f.part}`); if (f.k === 'tup' && f.err) need(`yanlis.tup.${f.part}`);
        if (f.k === 'yay') need(f.err ? `yanlis.yay.${f.seed}.${f.carrier}` : `ok.yay.${f.seed}`); if (f.k === 'sonuc') need(f.err ? `yanlis.sonuc.${f.v}` : `ok.sonuc.${f.v}`);
        if (f.k === 'onar') { need(f.err ? `yanlis.yer.${f.place}` : `ok.yer.${f.place}`); need(`arac.oldu.${f.tool}`); need(`yer.${f.place}`); need(`goal.yer.${f.place}`); }
        if (f.k === 'hint') need(S.step === 'yay' ? `hint.yay.${R.task(S).seed}` : `hint.${S.step}`);
      }
      expect(S.step).toBe('end');
      if (li >= 3) { runs++; if (S.result.pass) passed++; if (S.mastered[R.LEVELS[li].id]) mastered++; }
    }
    expect([...stray]).toEqual([]); expect([...missing]).toEqual([]);
    expect([...seen].sort()).toEqual(Object.keys(R.ERROR_TO_LEVEL).sort());
    expect(mastered).toBe(0); expect(passed / runs).toBeLessThan(0.1);
  }, 60_000);

  it('yardımlı doğru çözüm bağımsız sayılmaz; başarısız bölüm eksik konuya yollar', () => {
    const S = at(3); act(S, 'ipucu'); while (S.step !== 'end') act(S, R.expected(S));
    expect(S.result).toMatchObject({ pass: true }); expect(S.mastered).toEqual({});
    const T = at(4); while (T.step !== 'end') { if (T.step === 'onar') act(T, `onar-${R.task(T).tools.find((x: string) => x !== R.PLACES[R.task(T).place].tool)}`); act(T, R.expected(T)); }
    expect(T.result.pass).toBe(false); act(T, 'onarim'); expect(T.li).toBeLessThan(3);
  });

  it('sözde ne ele veren ne de yanlış bilgi veren cümle: ışık çimlenme şartı olarak geçmez', () => {
    expect(tr['ok.kapak']).toMatch(/oksijen de gerekir/); expect(tr['ok.sonuc.isik']).toMatch(/karanlıkta da çimlendi/);
    for (const [k, v] of Object.entries(tr) as [string, string][]) expect(/çimlen\w* için[^.?]*ışık[^.?]*(şart|gerekir)/.test(v), k).toBe(false);
    for (const p of ['sera', 'buz', 'batak', 'magara', 'col']) expect(tr[`yanlis.yer.${p}`], p).toMatch(/\?$/);
  });

  it('son bölüm geçilmeden oyun kazanılmış sayılmaz; kaçıncı geliş olursa olsun eksik konu yolu açık kalır', () => {
    const S = at(4);
    for (let visit = 1; visit <= 4; visit++) {
      while (S.step !== 'end') { if (S.step === 'onar') act(S, `onar-${R.task(S).tools.find((x: string) => x !== R.PLACES[R.task(S).place].tool)}`); act(S, R.expected(S)); }
      expect(S.result).toMatchObject({ right: 0, pass: false }); expect(S.done).toBe(false); expect(R.status(S)).toBe('playing'); expect(ids(S)).toContain('onarim');
      act(S, 'tekrar'); act(S, 'start');
    }
  });

  it('cevap önceden söylenmez: 4. bölümden önce sıcaklık gereği, 5. bölümde eksik koşulun adı geçmez', () => {
    for (const k of ['ok.kapak', 'end.2', 'story.2.b', 'say.gosteri', 'say.hipotez']) expect(tr[k], k).not.toMatch(/sıcaklı[kğ]|soğuk/i);
    const leak: Record<string, RegExp> = { buz: /buz|soğuk|°C|ılık değil|kar /i, batak: /su(yla|lu)? |bataklık|hava/i, magara: /karanlık|ışık|mağara/i, col: /kuru|susuz|nem|kumul|çöl/i, sera: /böcek|(^| )arı|cam|polen|tozlaş/i };
    for (const [p, re] of Object.entries(leak)) for (const k of [`yer.${p}`, `goal.yer.${p}`]) expect(tr[k], k).not.toMatch(re);
  });

  it('motor derlemesi çevrimdışı: dış adres ve kaynak kayıtları yok', () => {
    const js = readFileSync(join(dir, 'game/assets/motor/yasam.js'), 'utf8');
    expect(js).not.toMatch(/https?:\/\/(?!www\.w3\.org)/); expect(js).not.toMatch(/\.mp3/);
  });
});

describe('açılış: boya programı köşe türüne göre bölünür', () => {
  // Geometrinin küçük taklidi: her üçgenin üç köşesi aynı türde.
  const geo = (kinds: number[]) => {
    const groups: { start: number; count: number; materialIndex: number }[] = [];
    const index = { array: Uint16Array.from(kinds.flatMap((_, t) => [3 * t, 3 * t + 1, 3 * t + 2])), needsUpdate: false };
    const g = { index, groups, getAttribute: () => ({ getX: (v: number) => kinds[Math.floor(v / 3)] }), clearGroups: () => { groups.length = 0; }, addGroup: (start: number, count: number, materialIndex: number) => groups.push({ start, count, materialIndex }) };
    return g;
  };
  it('her üçgen tam bir kez, kendi türünün öbeğinde çizilir; öbek sırası maskeyle aynıdır', () => {
    const kinds = [9, -11, 0, 5, 1, -2, 10, 7, -12, 3, 0, 8, -1];
    const g = geo(kinds), mask = bol(g as never), bits = OBEKLER.filter((b) => mask & b);
    expect(g.groups.map((x) => x.materialIndex)).toEqual(bits.map((_, i) => i));
    expect(g.groups.reduce((a, x) => a + x.count, 0)).toBe(3 * kinds.length);
    const seen: number[] = [];
    g.groups.forEach((group, i) => {
      for (let k = group.start; k < group.start + group.count; k += 3) {
        const t = g.index.array[k] / 3, kind = Math.abs(kinds[t]);
        expect([g.index.array[k + 1], g.index.array[k + 2]]).toEqual([3 * t + 1, 3 * t + 2]);
        expect(kind < 0.5 ? 1 : kind < 1.5 ? 2 : kind < 7.5 ? 4 : kind > 8.5 ? 16 : 8, `tür ${kinds[t]}`).toBe(bits[i]);
        seen.push(t);
      }
    });
    expect(seen.sort((a, b) => a - b)).toEqual(kinds.map((_, t) => t));
    const before = [...g.index.array]; expect(bol(g as never)).toBe(mask); expect([...g.index.array]).toEqual(before);
  });
  it('gölgelendiricide her dal bir öbeğe bağlı; derlenmiş motor beş öbeği taşır', () => {
    const frag = readFileSync(join(dir, 'engine/src/glsl/sculpt.frag.glsl'), 'utf8');
    const chain = frag.slice(frag.indexOf('vec3 color=vec3(0.);'), frag.indexOf('float grounded')).split(/\r?\n/).filter((l) => /^ {4}(\} else )?(if |\{)|^ {4}\} else/.test(l) && !/^ {4}\}\s*$/.test(l));
    expect(chain.length).toBe(10);
    for (const line of chain) expect(line).toContain('(KINDS&');
    expect(readFileSync(join(dir, 'game/assets/motor/yasam.js'), 'utf8')).toContain('(KINDS&16)!=0');
  });
});
