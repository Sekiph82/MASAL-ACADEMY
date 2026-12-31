// Baş Editör (G06-03-17) — 20 iş: kural, içerik, tekrar, tahminle geçilemezlik ve kayıt testleri.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-03-17', dir = join(gamesDir, ID), R = loadRules(ID);
const w: any = {};
new Function('window', readFileSync(join(dir, 'game', 'content.js'), 'utf8'))(w);
const all = w.BE_CONTENT.LEVELS as any[];
/** Dizgi işleri (20) ve kesme işleri ayrı sınanır; sıra numarası içerik numarasıdır. */
const levels = all.filter((l) => l.view !== 'slice').sort((a, b) => a.n - b.n);
const cuts = all.filter((l) => l.view === 'slice');
new Function('window', readFileSync(join(dir, 'game', 'kesme.js'), 'utf8'))(w);
const K = w.KESME;
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const fresh = (seed = 1): any => R.init(seed, tools(seed));
const say = (m: any): string => String(tr[m.key]).replace(/\{(\w+)\}/g, (_, v) => String(m.vars[v] ?? ''));
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.li}/${S.queue[S.i].k}: ${id}`).toContain(id); R.apply(S, { id }); return S.events as any[]; };
const good = (S: any, sink: any[] = []) => { sink.push(...act(S, [...R.goodActions(S)][0] as string)); };
const finish = (S: any, sink: any[] = []) => { let n = 0; while (S.stage !== 'done' && n++ < 3000) good(S, sink); return S; };
/** İlgili işin ilk (rehberli) maddesine kadar doğru oynar. */
const atLevel = (n: number, seed = 1) => { const S = fresh(seed); let k = 0; while (R.level(S).n !== n && k++ < 3000) good(S); return S; };
const toWork = (S: any) => { let k = 0; while (S.queue[S.i].guided && k++ < 60) good(S); return S; };

describe('içerik', () => {
  it('yirmi işin yirmisi de ayrı bir iştir (ayrı sahne, ayrı talimat)', () => {
    expect(levels).toHaveLength(20);
    expect(new Set(levels.map((l) => l.view)).size).toBe(20);
    expect(new Set(levels.map((l) => l.order)).size).toBe(20);
    expect(R.LEVELS.map((l: any) => l.id)).toEqual(all.map((l) => l.id));
  });
  it('her maddenin tek doğrusu, hata kodu, hata mesajı ve açıklaması var', () => {
    for (const l of levels) {
      expect(new Set(l.items.map((i: any) => i.k)).size, l.id).toBe(l.items.length);
      for (const it of l.items) {
        expect(it.ok, `${l.id} ${it.k}`).toBeTruthy();
        expect(R.answer(it).includes('…')).toBe(false);
        for (const s of it.slots || []) { expect(s.a, `${l.id} ${it.k}`).toBeGreaterThanOrEqual(0); expect(new Set(s.o).size).toBe(s.o.length); expect(tr[`fb.${s.c}`], s.c).toBeTruthy(); expect(tr[`reader.${s.c}`], s.c).toBeTruthy(); }
        if (it.seq) { expect(tr[`fb.${l.code}`]).toBeTruthy(); expect(tr[`reader.${l.code}`]).toBeTruthy(); }
      }
    }
  });
  it('balondaki her söz en çok 20 kelime', () => {
    const texts = [...Object.entries(tr).filter(([k]) => /^(fb|reader)\./.test(k)).map(([, v]) => v as string), ...levels.flatMap((l) => [`${l.ask} Parlayan yere dokun.`, ...l.items.map((i: any) => i.ok)])];
    for (const t of texts) expect(t.split(/\s+/).length, t).toBeLessThanOrEqual(20);
  });
  it('başlık ve talimat o işin cevabını yazmaz', () => {
    for (const l of levels) for (const it of l.items) if (it.seq) expect(`${l.title} ${l.order}`).not.toContain(it.seq.ans);
  });
  it('fotoğraf ve sahne dosyaları var', () => {
    const names = levels.flatMap((l) => l.items.flatMap((i: any) => [i.photo, i.other, i.pic, ...(i.pics || [])])).filter(Boolean);
    for (const n of names) expect(existsSync(join(dir, 'game', 'assets', `${n}.webp`)), n).toBe(true);
  });
  it('1. işin her doğru cümlesi kaynak dosyasında geçiyor', () => {
    const source = readFileSync(join(dir, 'design', 'KAYNAK.md'), 'utf8');
    for (const it of levels[0].items) expect(source).toContain(R.answer(it));
  });
});

// Makine yüklüyken çok tohumlu döngüler 5 sn’yi aşabiliyor.
describe('akış', { timeout: 60_000 }, () => {
  it('doğru yol yirmi sayfayı basar; her işte rehberli + yardımsız tekrarlar', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const events: any[] = []; const S = finish(fresh(seed), events);
      expect(S.stage).toBe('done');
      expect(S.pages).toHaveLength(all.length);
      for (const p of S.pages) if (all[p.li].view !== 'slice') expect(p.rows.length, all[p.li].id).toBeGreaterThanOrEqual(all[p.li].need + 1);
      const done = events.filter((e) => e.type === 'level_completed').map((e) => e.payload);
      expect(done.map((d) => d.levelId)).toEqual(all.map((l) => l.id));
      for (const d of done) expect(d.tasksIndependentCorrect).toBeGreaterThanOrEqual(2);
    }
  });
  it('açılış dizilişi cevabı ele vermez: bazen zaten doğru, çoğu zaman değil', () => {
    const seen = new Map<string, Set<boolean>>();
    for (let seed = 1; seed <= 200; seed++) {
      for (const n of [1, 3, 9, 12, 20]) {
        const l = levels[n - 1];
        const S = seed <= 25 || n === 1 ? toWork(atLevel(n, seed)) : null;
        if (!S) continue;
        const it = R.item(S), right = R.textOf(it, S.val) === R.answer(it);
        (seen.get(l.id) || seen.set(l.id, new Set()).get(l.id)!).add(right);
      }
    }
    // Dört yerli provada açılışın doğru denk gelmesi seyrek; orada yalnız “hep doğru gelmesin” aranır.
    for (const [id, set] of seen) expect(set.has(false), id).toBe(true);
    expect([...seen.get(levels[0].id)!].sort()).toEqual([false, true]);
  });
  it('4, 5, 13 ve 16. işte bir baskıyı kör dokunuşla tutturmak %20’nin altındadır', () => {
    for (const n of [4, 5, 13, 16]) {
      for (const it of levels[n - 1].items) {
        const odds = it.slots.reduce((p: number, s: any) => p / s.o.length, 1);
        expect(odds, `${levels[n - 1].id} ${it.k}`).toBeLessThan(0.2);
      }
    }
  });
  it('seçmeli işlerde hiçbir şey seçili gelmez ve seçmeden basılamaz', () => {
    for (const l of levels.filter((x) => x.start === 'unset')) { const S = atLevel(l.n); expect(S.val.every((v: number) => v === -1), l.id).toBe(true); expect(ids(S)).not.toContain('go'); }
  });
  it('tepsiye hiç dokunmadan hep basmak gazeteyi bitiremez', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const S = fresh(seed);
      for (let n = 0; n < 400 && S.stage !== 'done'; n++) act(S, S.stage === 'work' ? 'go' : S.stage === 'misprint' ? 'fix' : S.stage === 'page' ? 'turn' : 'next');
      expect(S.li).toBe(0);
    }
  });
  it.each([
    ['hep ayır', () => true],
    ['hep birleştir', () => false],
    ['fotoğrafta iki canlı varsa ayır', (it: any) => ['araba-bag', 'araba-ek2', 'kedi-ek', 'kedi-bag', 'balon-ek2', 'balon-bag'].includes(it.k)],
  ] as [string, (it: any) => boolean][])('1. iş “%s” alışkanlığıyla ilk baskıda bitmez', (_n, rule) => {
    for (let seed = 1; seed <= 100; seed++) {
      const S = toWork(fresh(seed)); let wrong = 0;
      for (let n = 0; n < 40 && S.li === 0 && S.stage !== 'page'; n++) {
        if (S.stage === 'work') { const it = R.item(S), gap = it.daAt - 1, want = rule(it) ? 1 : 0; if (S.val[gap] !== want) act(S, `s-${gap}-${want}`); act(S, 'go'); if ((S.stage as string) === 'misprint') wrong++; }
        if (wrong) break;
        good(S);
      }
      expect(wrong, `seed ${seed}`).toBeGreaterThan(0);
    }
  });
  it('yanlış basılınca sıradakine geçilmez; ipucuyla çözülen sayfayı kapatmaz', () => {
    const S = toWork(fresh(3)); const len = S.queue.length;
    while (S.i < len - 1 || S.stage !== 'work') good(S); // planlı son iş
    act(S, 'hint'); expect(ids(S)).not.toContain('hint');
    const gap = R.item(S).daAt - 1; if (S.val[gap] === R.item(S).slots[gap].a) act(S, `s-${gap}-${1 - S.val[gap]}`);
    act(S, 'go'); expect(S.stage).toBe('misprint'); expect(ids(S)).not.toContain('next'); act(S, 'fix');
    expect(ids(S)).toContain('hint'); act(S, 'hint'); expect(S.fb.key).toBe('hint.2');
    while (S.li === 0 && S.stage !== 'page') good(S);
    expect(S.queue.length).toBeGreaterThan(len);
  });
  it('yanlış olan yer hangi işteyse o işin koduyla bildirilir', () => {
    for (const l of levels) {
      const S = atLevel(l.n), it = R.item(S);
      expect(R.level(S).id).toBe(l.id);
      if (it.seq) { act(S, ids(S).find((a) => a.startsWith('add-'))!); if (R.text(S) !== R.answer(it)) expect(act(S, 'go')[0].payload.errorCode).toBe(l.code); continue; }
      it.slots.forEach((s: any, i: number) => { const want = i === 0 ? (s.a + 1) % s.o.length : s.a; if (S.val[i] !== want) act(S, `s-${i}-${want}`); });
      const code = act(S, 'go')[0].payload.errorCode;
      expect(R.ERROR_TO_LEVEL[code], `${l.id} ${code}`).toBeTruthy();
      expect([it.slots[0].c, 'E_SINIR']).toContain(code);
    }
  });
});

describe('kesme işleri', { timeout: 60_000 }, () => {
  const toCut = (n: number, seed = 1) => toWork(atLevel(n, seed));
  const slot = (S: any, bad: boolean) => S.queue[S.i].words.findIndex((k: string, i: number) => !!R.byKey(S.li, k).a === bad && S.val[i] === 0);
  const cutAt = (S: any, i: number) => { const it = R.byKey(S.li, S.queue[S.i].words[i]); return it.a ? R.cutOf(it) : K.gaps(it.t)[0]; };
  it('ilk kesme işi ikinci sıradadır ve her maddenin tek bir kesik yeri vardır', () => {
    expect(all[1].view).toBe('slice');
    for (const l of cuts) for (const it of l.items) {
      expect(tr[`fb.${it.c}`], it.k).toBeTruthy(); expect(it.why.split(/\s+/).length, it.why).toBeLessThanOrEqual(20);
      expect(K.width(it.t), it.t).toBeLessThanOrEqual(540);
      if (!it.a) continue;
      const k = R.cutOf(it), c = Array.from(it.t);
      expect(`${c.slice(0, k).join('')} ${c.slice(k).join('')}`, it.k).toBe(it.a);
      expect(K.gaps(it.t)).toContain(k);
    }
  });
  it('uçuş belirlenimcidir, tepede durur ve ekranda kalır', () => {
    for (let n = 0; n < 12; n++) {
      let seen = 0;
      for (let t = 0; t < 40; t += 0.05) {
        const a = K.pose(n, t, 'Bendede kalem var.');
        expect(K.pose(n, t, 'Bendede kalem var.')).toEqual(a);
        expect(K.airborne(t).includes(n)).toBe(a.live);
        if (!a.live) continue;
        seen++; expect(a.x).toBeGreaterThan(0); expect(a.x).toBeLessThan(K.W); expect(Math.abs(a.angle)).toBeLessThan(0.14);
      }
      expect(seen).toBeGreaterThan(80);
    }
  });
  it('havada üçe kadar şerit olur; hiçbir anda yazılar üst üste binmez', () => {
    const texts = cuts.flatMap((l) => l.items.map((i: any) => i.t as string));
    for (const t of texts) expect(K.width(t), t).toBeLessThanOrEqual(K.MAXW);
    const longest = [...texts].sort((a, b) => K.width(b) - K.width(a))[0], shortest = [...texts].sort((a, b) => K.width(a) - K.width(b))[0];
    /** Döndürülmüş şeridin kapladığı kutu. */
    const box = (p: any, text: string) => { const c = Math.abs(Math.cos(p.angle)), s = Math.abs(Math.sin(p.angle)), hw = (K.width(text) * c + K.HEIGHT * s) / 2, hh = (K.width(text) * s + K.HEIGHT * c) / 2; return [p.x - hw, p.x + hw, p.y - hh, p.y + hh]; };
    let overlaps = 0, three = 0, two = 0, frames = 0;
    for (const set of [[longest, longest, longest], [longest, shortest, longest], [shortest, longest, shortest]]) for (let t = 0; t < 4 * K.PERIOD; t += 0.01) {
      const live = K.airborne(t).map((n: number) => ({ p: K.pose(n, t, set[n % 3]), text: set[n % 3] })).filter((x: any) => x.p.y < K.H - K.HEIGHT / 2);
      frames++; if (live.length >= 2) two++; if (live.length === 3) three++;
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
        const a = box(live[i].p, live[i].text), b = box(live[j].p, live[j].text);
        if (Math.min(a[1], b[1]) - Math.max(a[0], b[0]) > 0 && Math.min(a[3], b[3]) - Math.max(a[2], b[2]) > 0) overlaps++;
      }
    }
    expect(overlaps).toBe(0);
    expect(two / frames).toBeGreaterThan(0.6);
    expect(three / frames).toBeGreaterThan(0.4);
  });
  it('atışlar boş şeritleri sırayla alır: biri aynı anda iki kez uçmaz, kesilen bir daha gelmez', () => {
    const st = { of: {} as Record<number, number>, next: 0 }, flown = new Set<number>();
    for (let t = 0; t < 60; t += 0.05) {
      const air = K.launch(st, t, 5, (i: number) => i !== 3).map((n: number) => st.of[n]).filter((i: number) => i >= 0);
      expect(new Set(air).size).toBe(air.length);
      air.forEach((i: number) => flown.add(i));
    }
    expect([...flown].sort()).toEqual([0, 1, 2, 4]);
  });
  it('yalnız kâğıdı baştan başa geçen parmak keser; şerit boyunca yatay savurma kesmez', () => {
    const t = 'Bendede kalem var.', p = { x: 400, y: 300, angle: 0 };
    const stroke = (pts: [number, number][]) => { const st = {}; let hit: number | null = null; for (let i = 1; i < pts.length; i++) hit = K.through(st, p, t, { x: pts[i - 1][0], y: pts[i - 1][1] }, { x: pts[i][0], y: pts[i][1] }) ?? hit; return hit; };
    expect(stroke([[400, 220], [400, 380]])).toBe(0);
    expect(stroke([[400, 380], [405, 300], [410, 220]])).not.toBeNull();
    expect(stroke([[300, 260], [420, 300], [500, 345]])).not.toBeNull();
    expect(stroke([[100, 285], [400, 299], [700, 318]])).toBeNull();
    expect(stroke([[100, 300], [700, 301]])).toBeNull();
    expect(stroke([[400, 300], [400, 420]])).toBeNull();
    expect(stroke([[400, 220], [400, 305], [520, 285]])).toBeNull();
  });
  it('yanlış yerden kesince söylenen neden o yazıya uyar', () => {
    for (const l of cuts) for (const it of l.items.filter((x: any) => x.a)) {
      const want = / ya da /i.test(it.a) ? /veya/ : /^Hem de|\bhem de\b/i.test(it.a) ? /üstelik/ : it.c === 'E_KI_BAGLAC' ? /bağlayan “ki”/ : it.c === 'E_MI_BITISIK' ? /“mi”/ : /“o da”/;
      expect(it.what, it.t).toMatch(want);
      if (!/o da/.test(String(want))) expect(it.what, it.t).not.toContain('o da');
    }
  });
  it('kesik yeri bir parmak eninde doğru yere oturur; uzağa vurulursa oturmaz', () => {
    const t = 'Kitapda aldım.';
    expect(K.snap(t, K.gapX(t, 5) + 28, 5)).toBe(5);
    expect(K.snap(t, K.gapX(t, 2), 5)).toBe(2);
    const p = { x: 400, y: 300, angle: 0.1 };
    expect(K.crossing(p, t, { x: 400, y: 200 }, { x: 400, y: 400 })).not.toBeNull();
    expect(K.crossing(p, t, { x: 100, y: 200 }, { x: 100, y: 400 })).toBeNull();
    expect(K.crossing({ ...p, angle: 0 }, t, { x: 300, y: 290 }, { x: 500, y: 291 })).toBeNull();
  });
  it('yanlış bitişikler kesilince iş biter; doğru yazı kesilirse dalga temiz sayılmaz', () => {
    for (const l of cuts) {
      const S = toCut(l.n), i = slot(S, false);
      const ev = act(S, `cut-${i}-${cutAt(S, i)}`);
      expect(ev[0].payload.correct).toBe(false);
      expect(ev[0].payload.errorCode).toBe(R.byKey(S.li, S.queue[S.i].words[i]).c);
      expect(S.val[i]).toBe(-1); expect(S.wrong).toBe(1); expect(S.stage).toBe('work');
      for (let n = 0; n < 9 && S.stage === 'work'; n++) good(S);
      expect(S.stage).toBe('printed'); expect(S.streak).toBe(0);
    }
  });
  it('rastgele savurmak kesme işini geçirmez', () => {
    let passed = 0;
    for (const l of cuts) for (let seed = 1; seed <= 60; seed++) {
      const S = toCut(l.n, seed), li = S.li, rnd = tools(seed + 99);
      let clock = 0; const air = { of: {} as Record<number, number>, next: 0 };
      for (let n = 0; n < 1500 && S.li === li && S.stage !== 'page'; n++) {
        if (S.stage === 'printed') { act(S, 'next'); continue; }
        clock += 0.2;
        const a = { x: rnd.rand() * K.W, y: rnd.rand() * K.H }, b = { x: a.x + rnd.rand() * 300 - 150, y: a.y + rnd.rand() * 500 - 250 };
        S.queue[S.i].words.forEach((k: string, i: number) => {
          if (S.stage !== 'work' || S.val[i] !== 0) return;
          const it = R.byKey(li, k), n = K.launch(air, clock, S.queue[S.i].words.length, (s: number) => S.val[s] === 0).find((m: number) => air.of[m] === i), p = n === undefined ? null : K.pose(n, clock, it.t), x = p ? K.crossing(p, it.t, a, b) : null;
          if (x !== null) act(S, `cut-${i}-${K.snap(it.t, x, it.a ? R.cutOf(it) : 0)}`);
        });
      }
      if (S.li !== li || S.stage === 'page') passed++;
    }
    expect(passed).toBe(0);
  });
});

describe('yardım sözü ekrandaki sayfaya uyar', { timeout: 120_000 }, () => {
  it('son okumanın ilk işinde söz kapalı İpucu’na yollamaz, nedeni söyler', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const S = atLevel(20, seed); expect(S.queue[S.i].guided).toBe(true); spoil(S); act(S, 'go');
      for (const step of ['yanlış', 'dönüş']) {
        const line = say(R.message(S));
        expect(ids(S), step).not.toContain('hint'); expect(line).not.toContain('İpucu'); expect(line).toMatch(/satıra bak\. .{20,}/);
        if (step === 'yanlış') act(S, 'fix');
      }
    }
  });
  /** Sayfa yanlışken hiçbir söz “temiz / her şey doğru” diyemez. */
  const CLEAN = /temiz|yanlış satır yok|kuralına uygun|hepsi doğru/i;
  const spoil = (S: any) => {
    const it = R.item(S);
    if (it.seq) { while (R.text(S) === R.answer(it) || !R.text(S)) act(S, ids(S).find((a) => a.startsWith('add-'))!); return; }
    const i = it.slots.findIndex((x: any) => x.o.length > 1);
    for (let n = 0; n < it.slots.length; n++) if (n !== i && S.val[n] !== it.slots[n].a) act(S, `s-${n}-${it.slots[n].a}`);
    const bad = (it.slots[i].a + 1) % it.slots[i].o.length;
    if (S.val[i] !== bad) act(S, `s-${i}-${bad}`);
  };
  it('her dizgi işinde yanlış sayfada ipuçları ve uyarılar “temiz” demez', () => {
    for (const l of levels) for (let seed = 1; seed <= 6; seed++) {
      const S = toWork(atLevel(l.n, seed));
      spoil(S); act(S, 'go'); expect(S.stage, l.id).toBe('misprint');
      expect(say(R.message(S)), l.id).not.toMatch(CLEAN);
      act(S, 'fix');
      for (let n = 0; n < 4 && ids(S).includes('hint'); n++) { act(S, 'hint'); const line = say(R.message(S)); expect(line, `${l.id} ipucu ${S.hint}`).not.toMatch(CLEAN); expect(line).not.toContain('{'); }
    }
  });
  it('son okumada yardım üç adımdır: kaç satır, hangi konu, hangi satır; doğrusu yazılmaz', () => {
    const l = levels[19];
    for (let seed = 1; seed <= 30; seed++) {
      const S = toWork(atLevel(l.n, seed)); spoil(S); act(S, 'go'); act(S, 'fix');
      const it = R.item(S), bad = it.slots.filter((s: any, i: number) => S.val[i] !== s.a);
      act(S, 'hint'); expect(R.message(S)).toMatchObject({ key: 'hint.front1', vars: { n: bad.length } });
      act(S, 'hint'); expect(R.message(S).key).toBe('hint.front2');
      act(S, 'hint'); const m = R.message(S); expect(m.key).toBe('hint.front3');
      const shown = S.queue[S.i].order.filter((i: number) => i < it.slots.length)[m.vars.line - 1];
      expect(S.val[shown]).not.toBe(it.slots[shown].a);
      for (const k of ['hint.front1', 'hint.front2', 'hint.front3']) expect(say({ key: k, vars: m.vars })).not.toContain(it.slots[shown].o[0]);
    }
    for (const x of l.items) for (const s of x.slots) { expect(s.rule).toBeTruthy(); expect(s.why).not.toContain(s.o[0]); expect(s.why.split(/\s+/).length).toBeLessThanOrEqual(17); }
  });
});

describe('kayıt', () => {
  it('bozuk kayıt hata atmaz; baştan güvenle başlanır', () => {
    const base = () => { const S = atLevel(5); return JSON.parse(JSON.stringify(S)); };
    const breaks: ((s: any) => void)[] = [
      (s) => { s.val = []; }, (s) => { s.pages = [null]; }, (s) => { delete s.errors; }, (s) => { delete s.total; }, (s) => { s.queue = []; },
      (s) => { s.queue[s.i] = null; }, (s) => { s.rows = null; }, (s) => { s.li = 99; }, (s) => { s.stage = 'x'; }, (s) => { delete s.r2; },
      (s) => { s.val = [9, 9, 9]; }, (s) => { delete s.fb; }, (s) => { s.pages[0].rows = [null]; }, (s) => { delete s.queue[s.i].order; },
    ];
    for (const [n, f] of breaks.entries()) for (const v of [4, 3]) { const s = base(); s.v = v; f(s); let out: any; expect(() => { out = R.migrate(s); }, `${n}`).not.toThrow(); if (out) { expect(() => finish(out), `${n} v${v}`).not.toThrow(); expect(out.stage).toBe('done'); } }
    for (const junk of [1, 'x', [], {}, { v: 3 }, { v: 3, pages: [null], li: 2 }]) expect(R.migrate(junk)).toBeNull();
  });
  it('sürüm 3 kaydında atlanan kesme işleri sonradan açılır; yapılanlar korunur', () => {
    const v3 = (S: any) => ({ ...JSON.parse(JSON.stringify(S)), v: 3, li: levels.findIndex((l) => l.n === R.level(S).n), pages: S.pages.filter((p: any) => all[p.li].view !== 'slice').map((p: any) => ({ rows: p.rows })) });
    for (const n of [3, 9, 20]) {
      const S = atLevel(n), T = R.migrate(v3(S));
      expect(R.level(T).n).toBe(n); const kept = T.pages.length; expect(kept).toBe(n - 1);
      const events: any[] = []; finish(T, events);
      expect(T.stage).toBe('done'); expect(T.pages).toHaveLength(all.length);
      expect(new Set(events.filter((e) => e.type === 'level_completed').map((e) => e.payload.levelId)).size).toBe(all.length - kept);
    }
    // Gazeteyi bitirmiş eski kayıt: beş kesme işi açılır.
    const done = finish(fresh(4)); const old = R.migrate({ ...v3(done), stage: 'done', li: 19 });
    expect(old.stage).toBe('page'); finish(old); expect(old.pages).toHaveLength(all.length);
  });
  it('kesme işleri yokken alınmış (sürüm 3) kayıt aynı işten sürer', () => {
    const S = atLevel(6); for (let n = 0; n < 2; n++) good(S);
    const old = { ...JSON.parse(JSON.stringify(S)), v: 3, li: 5, pages: S.pages.filter((p: any) => all[p.li].view !== 'slice').map((p: any) => ({ rows: p.rows })) };
    const T = R.migrate(old);
    expect(R.level(T).n).toBe(6); expect(T.pages.map((p: any) => all[p.li].n)).toEqual([1, 2, 3, 4, 5]);
    finish(T); expect(T.stage).toBe('done');
  });
  it('yarıda alınan kayıt aynı yerden, aynı kuyrukla sürer', () => {
    for (const steps of [3, 40, 130, 220]) {
      const S = fresh(9); for (let n = 0; n < steps; n++) good(S);
      const T = R.migrate(JSON.parse(JSON.stringify(S)));
      expect(ids(T)).toEqual(ids(S)); expect([T.li, T.i, T.val]).toEqual([S.li, S.i, S.val]);
      finish(S); finish(T); expect(T.pages).toEqual(S.pages);
    }
  });
  it('tanınmayan ya da bozuk kayıt reddedilir', () => {
    expect(R.migrate(null)).toBeNull();
    expect(R.migrate({ v: 1 })).toBeNull();
    const S = fresh(); S.queue[0].k = 'yok'; expect(R.migrate(S)).toBeNull();
  });
});
