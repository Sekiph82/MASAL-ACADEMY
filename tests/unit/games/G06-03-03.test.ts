import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-03-03', dir = join(gamesDir, id), R = loadRules(id);
const read = (f: string) => readFileSync(join(dir, f), 'utf8');
const manifest = JSON.parse(read('masal.json'));
const bank = JSON.parse(read('design/gorevler.json'));
const meb = JSON.parse(read('design/meb.json'));
const tr: Record<string, string> = JSON.parse(read('game/i18n/tr.json'));
const codes = new Map<string, string[]>(manifest.levels.map((l: any) => [l.levelId, l.errorCodes]));
const win: any = {}; for (const f of ['gorevler.js', 'content.js', 'labirent.js']) new Function('window', read('game/' + f))(win);
const Z = win.KE_MAZE, C = win.KE_CONTENT;
vi.setConfig({ testTimeout: 180000 }); // makine yüklüyken de sonuç süreye bağlı olmasın
const seeds = Array.from({ length: 30 }, (_, i) => i + 1);
const halls = R.LEVELS.map((_: any, i: number) => i), mazeHalls = halls.filter((i: number) => !['sinav', 'meb'].includes(R.LEVELS[i].mech));
const step = (s: any, a: string) => { expect(R.actions(s).map((x: any) => x.id), `${R.level(s).id} ${s.step} ${a}`).toContain(a); R.apply(s, { id: a }); };
const openAll = (seed: number) => { const s = R.init(seed); for (const l of R.LEVELS) s.open[l.id] = true; return s; };
const at = (li: number, seed: number) => { const s = openAll(seed); if (li) R.jumpTo(s, li); return s; };
const wrongNow = (s: any) => R.actions(s).find((a: any) => R.tags(s, a).some((t: string) => t.endsWith(':violate')));
// Taşıma işlerinde yanlış, hedefte verilir: önce yanlış bir sözcük ağza alınır.
const violate = (s: any) => {
  const w = wrongNow(s); if (w || s.step !== 'maze' || s.cargo) return w;
  const good = R.expected(s);
  return R.actions(s).find((a: any) => { if (!/^word-/.test(a.id) || a.id === good) return false; const c = JSON.parse(JSON.stringify(s)); R.apply(c, a); return !!c.cargo && !!wrongNow(c); });
};
const low = (x: string) => x.toLocaleLowerCase('tr');
const tokens = (x: string) => ` ${low(x).split(/[^a-zçğıöşüâîû]+/).filter(Boolean).join(' ')} `;
const rng = (seed: number) => { let r = seed * 7919 + 1; return (n: number) => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return (r >>> 16) % n; }; };

describe('Kelime Eşleştirme: salonlar ve görev havuzu', () => {
  const ORDER = ['01', '02', '06', '07', '03', '08', '09', '04', '10', '05', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21'].map((n) => `${id}-L${n}`);
  it('21 salon plandaki sırada; manifest, başlık ve hata yönlendirmesi oyunla aynı', () => {
    expect(R.LEVELS.map((l: any) => l.id)).toEqual(ORDER);
    expect(manifest.levels.map((l: any) => [l.levelId, l.title, l.phase])).toEqual(R.LEVELS.map((l: any) => [l.id, tr['level.' + l.key], l.phase]));
    for (const l of manifest.levels) expect(l.outcomeIds).toEqual(['G6-TR-67']);
    expect(manifest.errorToLevel).toEqual(R.ERROR_TO_LEVEL); expect(manifest.rulesDeps).toEqual(['gorevler.js', 'content.js', 'labirent.js']);
  });
  it('oyundaki görevler görev bankasının tamamıdır (örnek görev yok); MEB listesi birebir', () => {
    expect(R.TASKS.map((t: any) => t.id).sort()).toEqual(bank.tasks.map((t: any) => t.id).sort());
    expect(Object.values<any>(R.TASKS).some((t) => t.sample)).toBe(false);
    for (const l of R.LEVELS) if (l.mech !== 'meb') expect(R.poolOf(l.key).length, l.id).toBeGreaterThanOrEqual(5);
    expect(R.MEB.tests.map((t: any) => t.questions.map((q: any) => [q.no, q.answer, q.topic, q.repairHall]))).toEqual(meb.tests.map((t: any) => t.questions.map((q: any) => [q.no, q.answer, q.topic, q.repairHall])));
    expect(R.MEB.tests.flatMap((t: any) => t.questions)).toHaveLength(20);
    for (const t of R.MEB.tests) for (const q of t.questions) expect(Object.keys(q).sort()).toEqual(['answer', 'no', 'page', 'repairHall', 'topic']); // soru metni, seçenek, görsel yok
  });
  it('her salonun kendi haritası komşusundan farklıdır; en az altı harita kullanılır', () => {
    const maps = R.LEVELS.filter((l: any) => !['sinav', 'meb'].includes(l.mech)).map((l: any) => l.map);
    expect(new Set(maps).size).toBeGreaterThanOrEqual(6); expect(Z.MAPS.length).toBeGreaterThanOrEqual(6);
    maps.forEach((m: number, i: number) => i && expect(m).not.toBe(maps[i - 1]));
  });
  it('her salonun kural kartı ve hedef yazıları vardır', () => {
    for (const l of R.LEVELS) if (l.mech !== 'meb') for (let n = 0; n < l.intro; n++) expect(tr[`less.${l.key}.${n}.t`], l.id).toBeTruthy();
    for (const g of R.GROUPS) expect(tr['group.' + g]).toBeTruthy();
    for (const [k, v] of Object.entries(tr)) { expect(v, k).not.toMatch(/Pac-?Man/i); if (!/^(meb\.|level\.L21|state\.meb|end\.)/.test(k)) expect(v, k).not.toMatch(/MEB/); expect(v, k).not.toMatch(/resmî cevap|cevap anahtarı/i); }
  });
});

describe('Kelime Eşleştirme: her salonun kuralı', () => {
  it('bilen oyuncu her salonu bitirir: ilk denemede hepsi doğru, yıldız alır', () => {
    for (const li of halls) for (const seed of seeds) {
      const s = at(li, seed); if (R.LEVELS[li].mech === 'meb') continue;
      for (let n = 0; n < 80 && s.step !== 'end'; n++) step(s, R.expected(s));
      expect(s.step, R.LEVELS[li].id).toBe('end'); expect(s.result.pass).toBe(true); expect(s.result.first).toBe(s.result.base); expect(s.wrong).toEqual([]); expect(s.star[R.LEVELS[li].id], `${R.LEVELS[li].id} yıldız`).toBe(true);
    }
  });
  it('yanlış hamle ilerletmez, koduyla kaydedilir; salon yine bitirilir', () => {
    const seen = new Set<string>();
    for (const li of halls) for (const seed of seeds) {
      const s = at(li, seed); if (R.LEVELS[li].mech === 'meb') continue; let wronged = false;
      for (let n = 0; n < 120 && s.step !== 'end'; n++) {
        const bad = !wronged ? violate(s) : null;
        if (bad) {
          const task = R.cur(s).id, ti = s.ti; step(s, bad.id); if (!s.events.some((x: any) => x.type === 'attempt')) continue; wronged = true;
          const e = s.events.find((x: any) => x.type === 'attempt').payload; expect(e.correct).toBe(false); expect(codes.get(e.levelId), `${e.levelId} ${e.errorCode}`).toContain(e.errorCode); seen.add(e.errorCode);
          if (s.step !== 'page') { expect(R.cur(s).id).toBe(task); expect(s.ti).toBe(ti); expect(s.note.err).toBe(e.errorCode); }
        } else step(s, R.expected(s));
      }
      expect(s.step, R.LEVELS[li].id).toBe('end'); expect(wronged, R.LEVELS[li].id).toBe(true); expect(s.star[R.LEVELS[li].id]).toBeFalsy();
    }
    for (const c of seen) expect(Object.keys(manifest.errorToLevel)).toContain(c);
  });
  it('yanlışın nedeni doğru cevabı ele vermez', () => {
    const leaks: string[] = [];
    for (const t of Object.values<any>(R.TASKS)) {
      const v = R.view(t.id); if (v.mode === 'gate' || v.mode === 'pair' || v.mode === 'exam') continue;
      const rights: string[] = v.mode === 'twin' ? v.sentences.map((x: any) => x.word) : v.mode === 'sirala' ? v.cards.filter((x: any) => x.yes).map((x: any) => x.w) : v.mode === 'ayikla' ? v.fit
        : v.mode === 'kur' ? v.slots : v.mode === 'iz' ? [v.mean.ok, v.clue.ok] : v.mode === 'sahne' || v.mode === 'zincir' ? [] : [v.right];
      for (const w of [...(v.lure || []).map((x: any) => x.w ?? x), ...(v.no || []).map((x: any) => x.w), ...(v.wrong || []).map((x: any) => x.w), v.ant, v.syn, v.near, v.sense].filter(Boolean)) {
        if (rights.includes(w)) continue;
        for (const code of ['E_OPPOSITE', 'E_SAME', 'E_NEAR', 'E_OTHER', 'E_SENSE']) {
          const why = R.whyOf(v, w, code); for (const right of rights) if (why && tokens(why).includes(tokens(right))) leaks.push(`${t.id} ${w}→${right}: ${why}`);
        }
      }
      if (v.hint) for (const right of rights) if (tokens(v.hint).includes(tokens(right))) leaks.push(`${t.id} ipucu ${right}: ${v.hint}`);
    }
    expect([...new Set(leaks)]).toEqual([]);
  });
  it('üç başarısız bitirişten sonra yol açılır, kimse kilitlenmez', () => {
    const li = R.LEVELS.findIndex((l: any) => l.key === 'L04'), next = R.LEVELS[li + 1].id, s = R.init(9); for (let i = 0; i <= li; i++) s.open[R.LEVELS[i].id] = true; R.jumpTo(s, li);
    for (let v = 1; v <= 3; v++) { while (s.step !== 'end') { const w = violate(s); step(s, w && !s.missed ? w.id : R.expected(s)); } expect(!!s.open[next]).toBe(v >= 3); if (v < 3) step(s, 'again'); }
  });
  it('ön deneme: üçü de ilk denemede doğruysa grup geçilir; tek yanlışta geçilmez', () => {
    for (const g of R.GROUPS) for (const clean of [true, false]) {
      const first = R.LEVELS.findIndex((l: any) => l.group === g), s = openAll(4); if (first) R.jumpTo(s, first); step(s, 'pre-' + g); let wronged = clean;
      while (s.step !== 'end') { const w = !wronged ? violate(s) : null; step(s, w ? w.id : R.expected(s)); if (s.wrong.length) wronged = true; }
      expect(s.result.pass, g).toBe(clean); for (const l of R.LEVELS.filter((x: any) => x.group === g)) expect(!!s.skipped[l.id], l.id).toBe(clean);
    }
  });
});

describe('Kelime Eşleştirme: tekrar yok, kayıt, bitiş', () => {
  it('havuz tükenmeden aynı görev yeniden gelmez', () => {
    for (const li of mazeHalls.concat(halls.filter((i: number) => R.LEVELS[i].mech === 'sinav'))) for (const seed of seeds.slice(0, 10)) {
      const l = R.LEVELS[li]; if (l.mech === 'onarim') continue;
      const s = at(li, seed), pool = R.poolOf(l.key).length, seen = new Set<string>(li ? [] : []);
      for (let v = 0; v < 40 && seen.size < pool; v++) {
        const left = pool - seen.size;
        while (s.step !== 'end') step(s, R.expected(s));
        const got: string[] = [...s.tasks];
        const fresh = got.filter((x) => !seen.has(x)); expect(fresh.length, `${l.id} geliş ${v + 1}: ${got.join()} (kalan ${left})`).toBe(Math.min(left, got.length)); got.forEach((x) => seen.add(x)); step(s, 'again');
      }
      expect(seen.size, l.id).toBe(pool);
    }
  });
  it('eski beş salonlu kayıt açılır: açık salonlar açık kalır, bitirilenler ve yıldızlar korunur', () => {
    const old: any = { seed: 7, li: 2, unlocked: 3, visits: { [`${id}-L03`]: 2 }, completed: { [`${id}-L01`]: { first: 3, base: 3 }, [`${id}-L02`]: { first: 3, base: 3 }, [`${id}-L03`]: { first: 2, base: 4 } }, mastered: { [`${id}-L02`]: true }, fails: {}, tasks: [{ item: 'x', kind: 'syn' }], step: 'syn', board: [] };
    const s = R.migrate(structuredClone(old)); expect(s.v).toBe(2); expect(R.level(s).id).toBe(`${id}-L03`);
    for (const n of ['01', '02', '06', '07', '03', '08', '09', '04']) expect(s.open[`${id}-L${n}`], n).toBe(true);
    expect(s.open[`${id}-L17`]).toBeFalsy(); expect(Object.keys(s.completed)).toEqual(Object.keys(old.completed)); expect(s.star[`${id}-L02`]).toBe(true); expect(s.tasks.every((t: any) => R.view(t))).toBe(true);
    step(s, R.expected(s)); expect(R.migrate(s)).toBe(s);
  });
  it('yeni kayıt geri yüklenince aynı yerden sürer', () => {
    for (const li of halls) { if (R.LEVELS[li].mech === 'meb') continue; const s = at(li, 3); for (let i = 0; i < 3; i++) step(s, R.expected(s)); const c = JSON.parse(JSON.stringify(s)); while (s.step !== 'end') step(s, R.expected(s)); while (c.step !== 'end') step(c, R.expected(c)); expect(c.result).toEqual(s.result); }
  });
  it('son salon (Büyük Hokka) bitince oyun biter, üç seçenek sunulur, sınav salonları açılır', () => {
    const li = R.LEVELS.findIndex((l: any) => l.id === `${id}-L17`), s = R.init(2); for (let i = 0; i <= li; i++) s.open[R.LEVELS[i].id] = true; R.jumpTo(s, li);
    while (s.step !== 'end') step(s, R.expected(s));
    expect(s.ending).toBe(true); expect(R.status(s)).toBe('won'); for (const l of R.LEVELS) expect(s.open[l.id], l.id).toBe(true);
    const a = R.actions(s).map((x: any) => x.id); for (const k of ['nostar', 'unseen', 'exam']) expect(a).toContain(k);
    for (const k of ['nostar', 'unseen', 'exam']) { const c = JSON.parse(JSON.stringify(s)); R.apply(c, { id: k }); expect(c.li, k).not.toBe(li); expect(c.done).toBe(false); }
  });
  it('baştan sona tek yol: her salon sırayla açılır', () => {
    const s = R.init(5); const route = R.solve(s); for (const a of route) step(s, a); expect(s.done).toBe(true); expect(Object.keys(s.completed).length).toBeGreaterThanOrEqual(17);
  });
  it('MEB masası: konu konu sonuç, zayıf konunun salonu; doğru harf ancak ikinci denemede; hiçbir şey kilitlenmez', () => {
    const li = R.LEVELS.findIndex((l: any) => l.mech === 'meb'), s = at(li, 1); expect(s.step).toBe('meb'); const test = R.MEB.tests[s.mt];
    expect(R.actions(s).map((a: any) => a.id)).not.toContain('mebfinish');
    for (let round = 1; round <= 2; round++) {
      test.questions.forEach((q: any, i: number) => step(s, `meb-${q.no}-${i ? q.answer : 'ABCD'[('ABCD'.indexOf(q.answer) + 1) % 4]}`));
      step(s, 'mebfinish'); const r = R.mebResult(s);
      expect(r.weak).toBe(test.questions[0].topic); expect(R.LEVELS[r.repair].key).toBe(test.questions[0].repairHall); expect(r.showKey).toBe(round === 2);
      expect(Object.values<any>(r.topics).reduce((n, x) => n + x.total, 0)).toBe(test.questions.length);
      for (const e of s.events) if (e.type === 'attempt' && e.payload.errorCode) expect(codes.get(e.payload.levelId)).toContain(e.payload.errorCode);
      if (round === 1) step(s, 'mebretry');
    }
    step(s, 'mebrepair'); expect(R.level(s).key).toBe(test.questions[0].repairHall);
  });
});

describe('Kelime Eşleştirme: bilmeden oynayan', () => {
  const independent = halls.filter((i: number) => R.LEVELS[i].phase === 'independent');
  const bot = (pick: (a: any[], n: number) => any) => (li: number, seed: number) => {
    const s = at(li, seed); let n = 0;
    while (s.step !== 'end' && n++ < 400) { const a = R.actions(s).filter((x: any) => /^(learn|word|lens|fly|opt|next)/.test(x.id)); if (!a.length) break; R.apply(s, { id: pick(a, n).id }); }
    return s;
  };
  it('rastgele seçim bağımsız salonları nadiren geçer, yıldız almaz', () => {
    let pass = 0, runs = 0, stars = 0;
    for (const li of independent) for (let seed = 1; seed <= 300; seed++) { const r = rng(seed * 31 + li); const s = bot((a) => a[r(a.length)])(li, seed); runs++; if (s.step === 'end' && s.result.pass) pass++; if (s.star[R.LEVELS[li].id]) stars++; }
    console.log(`rastgele seçim: ${runs} oyun, geçen ${pass}, yıldız ${stars}`); expect(pass / runs).toBeLessThan(0.05); expect(stars / runs).toBeLessThan(0.02);
  });
  it('hep ilk nesneye giden bağımsız salonları geçemez', () => {
    let pass = 0, runs = 0;
    for (const li of independent) for (let seed = 1; seed <= 100; seed++) { const s = bot((a) => a[0])(li, seed); runs++; if (s.step === 'end' && s.result.pass) pass++; }
    console.log(`hep ilk: ${runs} oyun, geçen ${pass}`); expect(pass / runs).toBeLessThan(0.05);
  });
});

describe('Kelime Eşleştirme: labirent', () => {
  const cells = (m: any) => m.rows.flatMap((l: string, y: number) => [...l].map((c, x) => ({ c, x, y }))).filter((q: any) => q.c !== '#');
  const near = (m: any, q: any) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => ({ x: q.x + a!, y: q.y + b! })).filter((n) => (m.rows[n.y]?.[n.x] ?? '#') !== '#');
  it('çıkmaz sokak yok; bütün sözcükler dolu olsa bile her yere ulaşılır; sözcükler seyrek ve yatay koridorda', () => {
    for (const m of Z.MAPS) {
      expect(m.rows).toHaveLength(Z.H); for (const l of m.rows) expect(l).toHaveLength(Z.W);
      const all = cells(m), open = all.filter((q: any) => q.c !== 'w'); for (const q of all) expect(near(m, q).length, `${q.x},${q.y}`).toBeGreaterThan(1);
      const seen = new Set([`${m.desk.x},${m.desk.y}`]), st = [m.desk]; while (st.length) for (const n of near(m, st.pop())) { const k = `${n.x},${n.y}`; if (!seen.has(k) && m.rows[n.y][n.x] !== 'w') { seen.add(k); st.push(n); } }
      expect(seen.size).toBe(open.length); expect(m.slots.length).toBeGreaterThanOrEqual(10);
      for (const a of m.slots) { expect(m.rows[a.y][a.x - 1]).not.toBe('#'); expect(m.rows[a.y][a.x + 1]).not.toBe('#'); for (const b of m.slots) if (a !== b) expect(Math.abs(a.x - b.x) >= 4 || Math.abs(a.y - b.y) >= 2).toBe(true); }
    }
  });
  const mk = (o = {}) => Z.create({ map: 0, words: [0, 1, 2, 3, 4, 5].map((i) => ({ i, w: 's' + i, slot: i })), blots: 4, seed: 2, ...o });
  const run = (sim: any, n = 4000) => { const ev: any[] = []; for (let i = 0; i < n && sim.moving; i++) { sim.update(16); ev.push(...sim.drain()); } return ev; };
  it('kitap kurdu durunca zaman durur: lekeler kıpırdamaz, yavaş okuma cezalanmaz', () => {
    const sim = mk(); sim.press('up'); run(sim, 400); sim.halt(); const before = JSON.stringify(sim.ghosts); for (let i = 0; i < 5000; i++) sim.update(16); expect(JSON.stringify(sim.ghosts)).toBe(before);
  });
  it('sözcüğün önüne gelmek ısırmaz: okunur, ikinci basışla ısırılır ya da hükümsüz kenara itilir', () => {
    const sim = mk({ words: [{ i: 0, w: 's', slot: 7 }], blots: 0 }); sim.press('right'); let ev = run(sim); expect(ev.some((e) => e.type === 'face')).toBe(true); expect(ev.some((e) => e.type === 'bite')).toBe(false);
    const dir = sim.facing.dir; expect(sim.shove()).toBe(true); expect(sim.drain()).toEqual([]); expect(sim.words[0].aside).toBe(true);
    sim.press(dir); ev = run(sim); expect(ev.some((e) => e.type === 'face' || e.type === 'bite')).toBe(false); expect(sim.words[0]).toMatchObject({ on: true, aside: false });
    expect(sim.travel(sim.words[0])).toBe(true); ev = run(sim); expect(ev.map((e) => e.type)).toContain('face'); expect(ev.map((e) => e.type)).not.toContain('bite');
    sim.press(sim.facing.dir); expect(sim.drain()).toEqual([{ type: 'bite', kind: 'word', i: 0 }]);
    expect(sim.travel(sim.words[0])).toBe(true); expect(sim.drain()).toEqual([{ type: 'bite', kind: 'word', i: 0 }]); // önündeki sözcüğe ikinci dokunuş
  });
  it('yeni sözcükler kitap kurdunun üstüne düşmez; sözcük karosunda dururken de yola çıkılır', () => {
    for (let map = 0; map < Z.MAPS.length; map++) for (const at of Z.MAPS[map].slots) {
      const sim = mk({ map, words: [], blots: 0 }); sim.hero.x = at.x * 16 + 8; sim.hero.y = at.y * 16 + 8; const near = Z.MAPS[map].slots.indexOf(at);
      sim.setWords([0, 1, 2, 3, 4, 5].map((i) => ({ i, w: 's' + i, slot: (near + i) % Z.MAPS[map].slots.length }))); expect(new Set(sim.words.map((w: any) => w.slot)).size).toBe(6);
      for (const w of sim.words) expect(Math.abs(w.x - at.x) + Math.abs(w.y - at.y)).toBeGreaterThan(1);
      expect(sim.travel(sim.words[0])).toBe(true); run(sim); expect(sim.facing).toMatchObject({ kind: 'word', i: 0 });
    }
  });
  it('dokunarak her sözcüğe, fenere ve sözcük taşıyan her kanatlı kitaba ulaşılır', () => {
    for (let map = 0; map < Z.MAPS.length; map++) for (let i = 0; i < 6; i++) {
      const sim = mk({ map, blots: 0 }); expect(sim.travel(sim.words[i])).toBe(true); expect(run(sim).map((e) => e.type)).not.toContain('bite'); expect(sim.facing).toMatchObject({ kind: 'word', i });
      const b = mk({ map, blots: 0 }); b.setWords([]); b.placeLens(); expect(b.lens).toBeTruthy(); expect(b.travel(b.lens)).toBe(true); expect(run(b).at(-1)?.type).toBe('lens');
      b.startFlip(); const k = i % 4; let hit = false; for (let n = 0; n < 60 && !hit; n++) { if (!b.moving) { if (b.facing && b.facing.i !== k) b.shove(); b.chase(k); } expect(b.drain().concat(run(b, 300)).map((e: any) => e.type)).not.toContain('bite'); hit = b.facing?.i === k; } expect(hit, `harita ${map}, kitap ${k}`).toBe(true);
    }
  });
  it('yakalanmak yalnız masaya döndürür: kırıntılar ve sözcükler kalır, lekeler yavaşlar', () => {
    const sim = mk(); let seen = 0; const D = ['up', 'left', 'down', 'right'];
    for (let i = 0; i < 60000 && !seen; i++) { if (!sim.moving) sim.press(D[(i * 7 + (i >> 3)) % 4]); const n = sim.eaten; sim.update(16); for (const e of sim.drain()) if (e.type === 'caught') { seen++; expect(sim.eaten).toBeGreaterThanOrEqual(n); expect(sim.heroTile()).toEqual(sim.map.desk); expect(sim.words.every((w: any) => w.on)).toBe(true); expect(sim.caught).toBe(1); } if (!seen && sim.facing) sim.shove(); }
    expect(seen).toBe(1);
  });
  it('rastgele yürüyüşte takılı durum oluşmaz: hiçbir zaman hareketsiz kalınmaz, lekeler yol dışına çıkmaz', () => {
    for (let map = 0; map < Z.MAPS.length; map++) for (const flip of [false, true]) {
      const sim = mk({ map, seed: map + 5 }); if (flip) { sim.setWords([]); sim.startFlip(); } let r = map * 31 + 7; const D = ['up', 'left', 'down', 'right'];
      for (let i = 0; i < 20000; i++) {
        if (!sim.moving) { const p = sim.heroTile(); expect(D.some((d) => sim.walk(p.x + Z.VEC[d].x, p.y + Z.VEC[d].y))).toBe(true); }
        r = (Math.imul(r, 1103515245) + 12345) >>> 0; if (!sim.moving || (r >>> 8) % 30 === 0) sim.press(D[(r >>> 16) % 4]); sim.update(16);
        for (const e of sim.drain()) if (e.type === 'bite') sim.reject(e.kind, e.i);
        for (const g of [sim.hero, ...sim.ghosts, ...sim.flyers]) if (!sim.walk(Math.floor(g.x / 16), Math.floor(g.y / 16))) throw new Error(`duvarda: ${JSON.stringify(g)}`);
      }
      expect(sim.eaten).toBeGreaterThan(sim.total * 0.3);
    }
  });
});

describe('Kelime Eşleştirme: paket', () => {
  it('her varlık manifestte, sha256 tutuyor; Phaser 4.3.0 yerel; kod dış adrese bağlanmaz', () => {
    const m = JSON.parse(read('game/assets/manifest.json'));
    for (const a of m.assets) { const p = join(dir, 'game/assets', a.path); expect(existsSync(p), a.path).toBe(true); expect(createHash('sha256').update(readFileSync(p)).digest('hex'), a.path).toBe(a.source.sha256); expect(manifest.assetLicenses).toContain(a.source.license); }
    expect(m.assets.find((a: any) => a.kind === 'engine').source.sha256).toBe('6b0258dbe3caae278134e43b08d69820a9723ab1ae82c4ac365d9b839ad3131c');
    for (const f of ['index.html', 'style.css', 'main.js', 'sahne.js', 'labirent.js', 'rules.js', 'content.js', 'ses.js']) expect(read('game/' + f), f).not.toMatch(/https?:\/\//);
    // Tek dış adres: çocuğun kendi açtığı MEB test sayfaları.
    for (const u of read('game/gorevler.js').match(/https?:\/\/[^"\\ ]+/g) ?? []) expect(u).toMatch(/^https:\/\/[a-z0-9.]+\.(eba|meb)\.gov\.tr\//);
    expect(read('game/main.js')).not.toMatch(/_blank|test\.url;/); // MEB soruları dışarıda değil, sayfanın içinde açılır
    const names = [...read('game/sahne.js').match(/const IMG = \[(.*?)\]/)![1]!.matchAll(/'([^']+)'/g)].map((x) => x[1]); for (const n of names) expect(m.assets.some((a: any) => a.path === `img/${n}.webp`), n).toBe(true);
  });
});

describe('Kelime Eşleştirme: inceleme düzeltmeleri', () => {
  // Yalnız dokunarak oynayan: doğru nesneye (fenere, dosta) dokunur; durunca yeniden dokunur.
  function tapOnly(li: number, seed: number) {
    const s = at(li, seed); while (s.step === 'lesson') R.apply(s, { id: 'learn' });
    const sim = Z.create({ map: R.level(s).map, blots: R.level(s).blots, seed: s.seed + s.li }); const legs: number[] = []; let dealt = '', taps = 0, caught = 0, repeat = 0, last = '';
    while (s.step !== 'end' && taps < 120) {
      const key = `${s.deal}:${s.step}:${s.stage}:${s.board.map((b: any) => b.k + !!b.held).join()}`;
      if (key !== dealt) { dealt = key; sim.halt(); sim.facing = null; if (s.step === 'ant') { if (!sim.flip) { sim.setWords([]); sim.startFlip(s.labels.length); } } else { if (sim.flip) sim.endFlip(); sim.lens = null; sim.setWords(s.step === 'maze' ? s.board.map((b: any, i: number) => ({ i, w: b.w, slot: b.slot, fixed: b.fixed })) : []); if (s.step === 'lens') sim.placeLens(); } }
      if (s.step === 'maze') for (const w of sim.words) w.on = !s.board[w.i].held && !s.tried.includes(s.board[w.i].k);
      const good = R.expected(s), n = Number(good.split('-')[1]); taps++; repeat = key + good === last ? repeat + 1 : 1; last = key + good; expect(repeat, `aynı hedef için dokunuş (${R.level(s).id}, tohum ${seed}, ${good})`).toBeLessThanOrEqual(8);
      if (good === 'lens') sim.travel(sim.lens); else if (s.step === 'maze') sim.travel(sim.words.find((w: any) => w.i === n)); else { if (sim.facing && sim.facing.i !== n) sim.shove(); sim.chase(n); }
      const from = sim.elapsed;
      for (let i = 0; i < 3000; i++) {
        let done = false;
        for (const e of sim.drain()) {
          if (e.type === 'caught') { caught++; done = true; }
          if (e.type === 'lens') { R.apply(s, { id: 'lens' }); done = true; }
          if (e.type === 'bite') { const flyer = e.kind === 'fly'; R.apply(s, { id: `${e.kind}-${e.i}` }); expect(s.note).toBeNull(); if (s.praise && !s.praise.part) sim.reward(); if (flyer) for (const j of s.joined) if (!sim.flyers[j]?.joined) sim.join(j); sim.facing = null; done = true; }
        }
        if (done || (!sim.moving && !sim.waiting)) break; sim.update(40);
      }
      if (s.step === 'maze') legs.push(Math.round((sim.elapsed - from) / 100) / 10);
    }
    return { end: s.step === 'end', taps, caught, legs };
  }
  it('dokunarak oynayan hiçbir salonda takılmaz ve sonsuz yakalanmaya düşmez', () => {
    let worst = 0, catches = 0; const legs: number[] = [];
    for (const li of mazeHalls) for (const seed of [...seeds.slice(0, 8), 101, 303]) { const r = tapOnly(li, seed); expect(r.end, `${R.LEVELS[li].id}, tohum ${seed}: ${r.taps} dokunuş, ${r.caught} yakalanma`).toBe(true); worst = Math.max(worst, r.caught); legs.push(...r.legs); catches += r.caught; }
    console.log(`dokunarak: en çok yakalanma ${worst}, toplam ${catches}`); expect(worst).toBeLessThanOrEqual(10);
    const l = legs.filter((x) => x > 0).sort((a, b) => a - b); console.log(`bir hedefe gidiş (sn, ${l.length} yürüyüş): ortanca ${l[l.length >> 1]}, en uzun ${l.at(-1)}`); expect(l[Math.floor(l.length * 0.95)]).toBeLessThan(18); expect(l.at(-1)).toBeLessThan(45);
  });
  it('aynı sözcükte iki yakalanmadan sonra lekeler uzakta ve geç uyanır', () => {
    const sim = Z.create({ map: 0, words: [], blots: 4, seed: 3 }); const start = sim.ghosts.map((g: any) => [g.x, g.y, g.hold]);
    sim.tries = 2; sim.reset(); for (const [i, g] of sim.ghosts.entries()) { expect(g.hold).toBeGreaterThan(start[i]![2]); expect(Math.abs(g.x - sim.hero.x)).toBeGreaterThan(Math.abs(start[i]![0] - sim.hero.x) - 40); }
    sim.tries = 4; sim.reset(); expect(sim.ghosts.every((g: any) => g.hold === Infinity)).toBe(true); sim.reward(); expect(sim.ghosts.every((g: any) => g.hold === 0)).toBe(true);
  });
  it('leke yalnız kazanılınca kurur: uzun yolda ya da saklanırken kurumaz, uyanık kalır', () => {
    let walked = 0, scattered = 0;
    for (let map = 0; map < Z.MAPS.length; map++) for (let seed = 1; seed <= 12; seed++) {
      const sim = Z.create({ map, words: [0, 1, 2, 3, 4].map((i) => ({ i, w: 's' + i, slot: i })), blots: 4, seed }); 
      for (let n = 0; n < 12; n++) { const lamps = sim.lamps; sim.travel(sim.words[(n * 3 + seed) % 5]); for (let i = 0; i < 1500 && (sim.moving || sim.waiting); i++) { sim.update(40); walked++; if (sim.scatter > 0) scattered++; if (sim.stun > 0) expect(sim.lamps).toBeGreaterThan(0); if (sim.lamps > lamps) break; } if (sim.facing) sim.shove(); }
    }
    expect(walked).toBeGreaterThan(5000); expect(scattered).toBeGreaterThan(0);
  });
  it('fenerde sözcükleri kanatlı kitaplar taşır; lekeler düşman kalır ve yakalar', () => {
    let caught = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const sim = Z.create({ map: 2, words: [], blots: 4, seed }); sim.startFlip(); expect(sim.flyers).toHaveLength(4); const D = ['up', 'left', 'down', 'right']; let r = seed;
      for (let i = 0; i < 6000; i++) { r = (Math.imul(r, 1103515245) + 12345) >>> 0; if (!sim.moving) sim.press(D[(r >>> 16) % 4]); sim.update(16); for (const e of sim.drain()) { if (e.type === 'caught') { caught++; expect(sim.flyers).toHaveLength(4); } if (e.type === 'face') expect(e.kind).toBe('fly'); if (e.type === 'bite') sim.shove(); } }
      sim.endFlip(); expect(sim.flyers).toEqual([]);
    }
    expect(caught).toBeGreaterThan(0);
  });
  it('yıldız lambası dolunca mürekkep kurur, cevaba dokunmaz; gizli raf yalnız yol ekler', () => {
    const sim = Z.create({ map: 0, words: [], blots: 0, seed: 1 }); sim.charge = Z.LAMP - 1; sim.press('right'); for (let i = 0; i < 300 && !sim.lamps; i++) sim.update(16); expect(sim.lamps).toBe(1); expect(sim.stun).toBeGreaterThan(0); expect(sim.words).toEqual([]);
    for (let m = 0; m < Z.MAPS.length; m++) { const a = Z.create({ map: m }), before = a.total, q = a.openShelf(); expect(q).toBeTruthy(); expect(a.walk(q.x, q.y)).toBe(true); expect(a.total).toBe(before + 1); expect(a.openShelf()).toBeNull(); expect(Z.create({ map: m }).walk(q.x, q.y)).toBe(false); const p = a.perch(); expect(a.walk(p.x, p.y)).toBe(false); }
  });
});

describe('Kelime Eşleştirme: ikinci inceleme düzeltmeleri', () => {
  const li = (key: string) => R.LEVELS.findIndex((l: any) => l.key === key);
  it('eş/zıt maddelerinin göreve özel çeldiricileri var; hiçbiri doğru cevapla ya da hedefle aynı değil', () => {
    for (const t of C.TASKS.filter((x: any) => (x.kind === 'syn' || x.kind === 'ant') && x.hall !== 'L19' && x.hall !== 'L20')) {
      const it = C.ITEMS[t.item]; expect(it.lure?.length, t.id).toBeGreaterThanOrEqual(3);
      for (const w of it.lure) expect([it.t, it.syn, it.ant, ...(it.not || [])], `${t.id} ${w}`).not.toContain(w);
    }
    expect(C.ITEMS.sade.lure).not.toContain('basit');
  });
  it('Mektup yolu ustalığı tek gelişte verilmez; ikinci hatasız gelişte verilir', () => {
    const i = li('L16'), id = R.LEVELS[i].id, s = at(i, 5);
    const play = () => { for (let n = 0; n < 40 && s.step !== 'end'; n++) step(s, R.expected(s)); };
    play(); expect(s.star[id]).toBe(true); expect(s.mastered[id]).toBeFalsy();
    const again = at(i, 5); again.clean = { [id]: 1 }; for (let n = 0; n < 40 && again.step !== 'end'; n++) step(again, R.expected(again)); expect(again.mastered[id]).toBe(true);
  });
});

describe('Kelime Eşleştirme: elle yapılan yeni işler', () => {
  const ofKey = (k: string) => R.LEVELS.findIndex((l: any) => l.key === k);
  const start = (k: string, seed = 3) => { const s = at(ofKey(k), seed); while (s.step === 'lesson') R.apply(s, { id: 'learn' }); return s; };
  const word = (s: any, w: string) => 'word-' + s.board.findIndex((b: any) => b.w === w && !b.held);
  it('sıralama: yanlış sepet sözcüğü geri verir; sepetler açık kalır', () => {
    const s = start('L02'), t = R.cur(s), yes = t.cards.find((c: any) => c.yes).w;
    step(s, word(s, yes)); step(s, 'word-' + s.board.findIndex((b: any) => b.k === 'no'));
    expect(s.note.err).toBe('E_OTHER'); expect(s.cargo).toBeNull(); expect(s.board.find((b: any) => b.w === yes).held).toBeFalsy(); expect(s.tried).toEqual([]);
  });
  it('ayıklama: eksik toplayınca sepet boşalır, eksik sözcük söylenmez', () => {
    const s = start('L05'), t = R.cur(s); step(s, word(s, t.fit[0])); step(s, 'word-' + s.board.findIndex((b: any) => b.t === 'desk'));
    expect(s.note).toMatchObject({ err: 'E_OTHER', w: null }); expect(s.filled).toEqual([]); expect(R.cur(s).id).toBe(t.id);
  });
  it('sahne: aynı anlamlı sözcük sahneyi değiştirmez; zıt sözcük değiştirir', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const s = start('L08', seed), t = R.cur(s), [o, now] = t.parts.find((p: any) => p[1] !== p[2]);
      step(s, word(s, C.PROPS[o][1 + now][1])); expect(s.note.err).toBe('E_SAME'); expect(s.filled).toEqual([]);
      step(s, R.expected(s)); expect(s.filled.length === 1 || s.ti === 1).toBe(true);
    }
  });
  it('zincir: her halkada o anki kurala uyan tek sözcük tahtadadır', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const s = start('L18', seed);
      while (s.step !== 'end') { const l = R.links(s, R.cur(s)); expect(s.board.filter((b: any) => !b.held && l.ok.includes(b.w)).length, `${R.cur(s).id} ${l.rel} ${l.last}`).toBeGreaterThanOrEqual(1); step(s, R.expected(s)); }
    }
  });
  it('iz sürme: önce ipucu sözü, sonra anlam', () => {
    const s = start('L19'), t = R.cur(s); step(s, word(s, t.clue.ok)); expect(s.proof).toBe(true); expect(s.ti).toBe(0);
    expect(s.board.map((b: any) => b.w).sort()).toEqual([t.mean.ok, ...t.mean.no].sort()); step(s, word(s, t.mean.ok)); expect(s.ti).toBe(1);
  });
  it('yineleme metninde hiçbir aday iki kez geçmez ve her çeldiricinin kendi açıklaması vardır', () => {
    for (const t of Object.values<any>(R.TASKS).filter((x) => x.hall === 'L14')) {
      const v = R.view(t.id), all = tokens(v.text.replace('{}', v.right));
      for (const w of [v.t, v.right, ...t.lone]) expect(all.split(tokens(w)).length, `${t.id} ${w}`).toBeLessThanOrEqual(2);
      for (const w of t.lone) expect(v.why[w], `${t.id} ${w}`).toBeTruthy();
    }
  });
  it('çeldirici taraması: bir sözcüğün eşi ya da zıddı olarak geçen hiçbir sözcük aynı sözcüğe çeldirici değildir; her maddede yakın bir çeldirici var', () => {
    const items = Object.values<any>(bank.items).filter((i) => i.syn && i.ant), known: Record<string, Set<string>> = {};
    for (const i of items) { known[low(i.t)] ??= new Set(); known[low(i.t)]!.add(low(i.syn)); known[low(i.t)]!.add(low(i.ant)); }
    for (const i of items) {
      expect(i.lure?.[0] ?? i.near, i.t).toBeTruthy();
      for (const w of i.lure ?? []) expect([low(i.t), low(i.syn), low(i.ant)], `${i.t} ${w}`).not.toContain(low(w));
      for (const w of [i.lure?.[0], i.near].filter(Boolean)) if (!i.sense) expect(known[low(i.t)]!.has(low(w)), `${i.t} ${w}`).toBe(false);
    }
  });
});

describe('Kelime Eşleştirme: iz sürme ve kanıt', () => {
  it('ipucu sözü en uzun seçenek olarak ele vermez; bütün seçenekler metindedir', () => {
    for (const t of Object.values<any>(R.TASKS).filter((x) => x.hall === 'L19' || x.hall === 'L15')) {
      const v = R.view(t.id);
      for (const w of [v.clue.ok, ...v.clue.no]) expect(v.text, `${t.id} ${w}`).toContain(w);
      if (t.hall === 'L19') expect(Math.max(...v.clue.no.map((w: string) => w.length)), t.id).toBeGreaterThan(v.clue.ok.length);
    }
  });
});

describe('Kelime Eşleştirme: aynı sözcükler dönüp durmaz', () => {
  // Doğru cevap olan (hedef ya da karşılık) bir sözcük, hangi görevde hangi rolle görünürse görünsün en çok iki salonda geçer. Sınav ve MEB salonu ölçme olduğu için sayılmaz.
  it('bir sözcük en çok iki salonda geçer', () => {
    const key = new Map<string, Set<string>>(), any = new Map<string, Set<string>>();
    const put = (m: Map<string, Set<string>>, w: any, h: string) => { if (typeof w !== 'string' || !w) return; const k = low(w); if (!m.has(k)) m.set(k, new Set()); m.get(k)!.add(h); };
    for (const t of bank.tasks) {
      if (t.hall === 'L20') continue;
      const i = bank.items[t.item], w = (x: any) => (typeof x === 'string' ? x : x?.w);
      const keys = [i.t, i.syn, i.ant, i.right, i.word, i.culprit, ...(t.pair ?? []), ...(Array.isArray(i.pair) ? i.pair : []), ...(i.fit ?? []), ...(i.slots ?? []), ...(i.same ?? []), ...(i.opp ?? []), i.mean?.ok, ...(i.cards ?? []).filter((c: any) => c.yes).map(w), ...(i.sentences ?? []).map((x: any) => x.word),
        ...(i.parts ?? []).map((p: any) => C.PROPS[p[0]][1][0])].filter((x) => x !== 'sahne' && x !== 'kur');
      const rest = [i.near, i.sense, ...(t.lone ?? []), ...[i.lure, i.lone, i.no, i.words, i.wrong, i.cards, i.mean?.no].flatMap((a: any) => (a ?? []).map(w))];
      for (const x of keys) { put(key, x, t.hall); put(any, x, t.hall); }
      for (const x of rest) put(any, x, t.hall);
    }
    const over = [...key.keys()].filter((k) => any.get(k)!.size > 2).map((k) => `${k}: ${[...any.get(k)!].sort().join(' ')}`);
    expect(over).toEqual([]);
  });
});
