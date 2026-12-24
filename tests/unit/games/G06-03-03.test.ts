import { describe, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gamesDir, loadRules } from '../helpers/game-rules';

const id = 'G06-03-03', dir = join(gamesDir, id), R = loadRules(id);
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const codes = new Map<string, string[]>(manifest.levels.map((l: any) => [l.levelId, l.errorCodes]));
const win: any = {}; for (const f of ['content.js', 'labirent.js']) new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(win);
const Z = win.KE_MAZE, C = win.KE_CONTENT;
const step = (s: any, a: string) => { expect(R.actions(s).map((x: any) => x.id), a).toContain(a); R.apply(s, { id: a }); };
vi.setConfig({ testTimeout: 120000 }); // makine yüklüyken de sonuç süreye bağlı olmasın
const seeds = Array.from({ length: 40 }, (_, i) => i + 1);

// Oyun verisinden bağımsız, elle yazılmış denetim listesi: [cümle, hedef, eş (yoksa -), zıt].
const FACTS: [string, string, string, string][] = [
  ['Siyah kedi damda uyuyor.', 'siyah', 'kara', 'beyaz'], ['Yaşlı adam banka oturdu.', 'yaşlı', 'ihtiyar', 'genç'], ['Zengin tüccar köye okul yaptırdı.', 'zengin', 'varlıklı', 'fakir'],
  ['Hızlı tren köprüden geçti.', 'hızlı', 'süratli', 'yavaş'], ['Cesur çocuk mağaraya girdi.', 'cesur', 'yürekli', 'korkak'], ['Kirli gömleği sepete attı.', 'kirli', 'pis', 'temiz'],
  ['Zor soruyu sona bıraktı.', 'zor', 'güç', 'kolay'], ['Islak havluyu ipe astı.', 'ıslak', 'yaş', 'kuru'], ['Savaş yıllarca sürdü.', 'savaş', 'harp', 'barış'], ['Cevap bir mektupla geldi.', 'cevap', 'yanıt', 'soru'],
  ['Bu yılki kâr deftere yazıldı.', 'kâr', 'kazanç', 'zarar'], ['Ödül törende duyuruldu.', 'ödül', 'mükâfat', 'ceza'], ['Arkadaşının adını hatırladı.', 'hatırladı', 'anımsadı', 'unuttu'],
  ['Göldeki kuşlar bu yıl arttı.', 'arttı', 'çoğaldı', 'azaldı'], ['Toplantıyı öğleyin bitirdi.', 'bitirdi', 'tamamladı', 'başlattı'], ['Dedem eski radyoyu onardı.', 'onardı', 'tamir etti', 'bozdu'],
  ['Kaplumbağa ağır adımlarla ilerledi.', 'ağır', 'yavaş', 'hızlı'], ['Ağır sandığı iki kişi kaldırdı.', 'ağır', '-', 'hafif'], ['İnce kitabı bir günde okudu.', 'ince', '-', 'kalın'], ['İnce bir davranışla yerini verdi.', 'ince', 'nazik', 'kaba'],
  ['Duvarı açık maviye boyadılar.', 'açık', '-', 'koyu'], ['Açık pencereden serçe girdi.', 'açık', '-', 'kapalı'], ['Sert rüzgâr şapkasını uçurdu.', 'sert', 'şiddetli', 'hafif'],
];
// Cümlede ikinci bir doğru gibi savunulabilecek sözcükler (elle yazıldı): koridora hiç düşmemeli.
const ALSO: Record<string, string[]> = { 'Sert rüzgâr şapkasını uçurdu.': ['hızlı', 'yavaş', 'yumuşak'], 'Duvarı açık maviye boyadılar.': ['kapalı'] };
const factOf = (item: string) => FACTS.find(([s]) => s === R.put(item, R.ITEMS[item].t))!;

describe('Kelime Eşleştirme: konu doğruluğu', () => {
  it('her cümlenin eşi ve zıddı bağımsız listeyle aynı; liste ile içerik birebir örtüşür', () => {
    expect(Object.keys(R.ITEMS)).toHaveLength(FACTS.length);
    for (const [k, it] of Object.entries<any>(R.ITEMS)) { const f = factOf(k); expect(f, k).toBeTruthy(); expect([it.t, it.syn ?? '-', it.ant]).toEqual(f.slice(1)); }
  });
  it('labirentte her an tek doğru vardır; oyunun doğru saydığı sözcük bağımsız listedekidir', () => {
    for (const seed of seeds) {
      const s = R.init(seed);
      for (const a of R.solve(s)) {
        if (s.step === 'syn' || s.step === 'ant') {
          const c = R.cur(s), f = factOf(c.item), want = s.step === 'syn' ? f[2] : f[3], o = R.options(s);
          expect(new Set(o).size).toBe(o.length); expect(o.filter((w: string) => !R.judge(s, w))).toEqual([want]); expect(o).not.toContain(c.t);
          for (const w of ALSO[f[0]] ?? []) expect(o, `${f[0]} / ${w}`).not.toContain(w);
          expect(o).toContain(s.step === 'syn' ? f[3] : f[2] === '-' ? R.ITEMS[c.item].near : f[2]);
          expect(o.length).toBe(s.step === 'syn' ? R.level(s).words : 4);
          // Hedefle aynı sözcüğün başka cümledeki eşi, burada ikinci doğru gibi durmaz.
          for (const g of FACTS) if (g[1] === f[1] && g !== f && g[2] !== '-' && g[2] !== want) expect(s.step === 'syn' && o.includes(g[2])).toBe(false);
        }
        step(s, a);
      }
      expect(R.status(s)).toBe('won');
    }
  });
  it('yanlışın açıklaması sözcüğü cümlede dener, nedenini söyler ve doğru cevabı ele vermez', () => {
    for (const [k, it] of Object.entries<any>(R.ITEMS)) for (const kind of ['syn', 'ant']) {
      if (!it[kind]) continue; const s: any = { tasks: [{ item: k, kind }], ti: 0, li: 4 };
      for (const w of [it.syn, it.ant, it.near, it.sense].filter((x: string) => x && x !== it[kind])) {
        const err = R.judge(s, w), x = R.explain({ item: k, w, err }), right = it[kind];
        expect(err).toMatch(/^E_/); expect(x.tryout.toLocaleLowerCase('tr')).toContain(w); expect(x.gloss, w).toBeTruthy();
        for (const text of [x.gloss, x.why ?? '', R.HINT[k]]) expect(text.toLocaleLowerCase('tr').split(/[^a-zçğıöşüâ]+/), `${k}/${w}: ${text}`).not.toContain(right);
      }
    }
  });
});

describe('Kelime Eşleştirme: öğrenme kuralları', () => {
  it('yanlış sözcük ilerletmez, kaydedilir, geri dönülür; ilk deneme sayılmaz', () => {
    const s = R.init(3); while (s.step === 'lesson') step(s, 'learn');
    const bad = s.board.findIndex((b: any) => R.judge(s, b.w)), c = R.cur(s).id; step(s, 'word-' + bad);
    expect(R.cur(s).id).toBe(c); expect(s.note.w).toBe(s.board[bad].w); expect(R.actions(s).map((a: any) => a.id)).not.toContain('word-' + bad);
    const e = s.events.find((x: any) => x.type === 'attempt').payload; expect(e.correct).toBe(false); expect(codes.get(e.levelId)).toContain(e.errorCode);
    step(s, R.expected(s)); expect(s.firstRight).toBe(0); expect(s.right).toBe(1);
  });
  it('bütün hata kodları oynanarak tetiklenir ve o bölümün manifestinde vardır', () => {
    const seen = new Set<string>();
    for (const seed of seeds.slice(0, 12)) for (const li of [0, 1, 2, 3, 4]) {
      const s = R.init(seed); s.unlocked = 4; if (li) R.jumpTo(s, li);
      for (let n = 0; n < 80 && s.step !== 'end'; n++) { const w = R.actions(s).find((a: any) => R.tags(s, a).some((t: string) => t.endsWith(':violate'))); step(s, w ? w.id : R.expected(s)); for (const e of s.events) if (e.type === 'attempt' && e.payload.errorCode) { seen.add(e.payload.errorCode); expect(codes.get(e.payload.levelId)).toContain(e.payload.errorCode); } }
      expect(s.step).toBe('end');
    }
    expect([...seen].sort()).toEqual(Object.keys(manifest.errorToLevel).sort());
  });
  it('rastgele seçim ustalık vermez ve son kapıyı ancak nadiren açar', () => {
    let pass = 0, runs = 0;
    for (const li of [3, 4]) for (let seed = 1; seed <= 400; seed++) {
      const s = R.init(seed); s.unlocked = 4; R.jumpTo(s, li); let r = seed * 7919;
      while (s.step !== 'end') { const a = R.actions(s).filter((x: any) => /^(learn|word|lens|blot)/.test(x.id)); r = (Math.imul(r, 1103515245) + 12345) >>> 0; R.apply(s, a[(r >>> 16) % a.length]); }
      runs++; if (s.result.pass) pass++; expect(!!s.mastered[R.level(s).id] && s.wrong.length > 0).toBe(false);
    }
    expect(pass / runs).toBeLessThan(0.05);
  });
  it('ipucu alınan çözüm bağımsız sayılmaz; yıldız yalnız yardımsız ve hatasız çözüme verilir', () => {
    for (const hint of [false, true]) { const s = R.init(5); s.unlocked = 4; R.jumpTo(s, 3); let asked = false; while (s.step !== 'end') { if (hint && !asked && ['syn', 'ant'].includes(s.step)) { step(s, 'hint'); asked = true; } step(s, R.expected(s)); } expect(!!s.mastered[R.level(s).id]).toBe(!hint); }
  });
  it('yanlıştan sonra sorulmamış başka bir görev eklenir; yeniden gelişte görevler değişir', () => {
    for (const seed of seeds) for (const li of [3, 4]) {
      const s = R.init(seed); s.unlocked = 4; R.jumpTo(s, li); const plan = s.tasks.map((t: any) => t.item + t.kind); while (!['syn', 'ant'].includes(s.step)) step(s, R.expected(s));
      step(s, R.actions(s).find((a: any) => R.tags(s, a).some((t: string) => t.endsWith(':violate'))).id);
      expect(s.tasks).toHaveLength(5); expect(plan).not.toContain(s.tasks[4].item + s.tasks[4].kind);
      R.jumpTo(s, li); expect(s.tasks.map((t: any) => t.item + t.kind).sort()).not.toEqual(plan.slice().sort());
    }
  });
  it('her bölüm, geçişte de, kendi öğretim kartlarıyla başlar', () => {
    const s = R.init(4), shown = [0, 0, 0, 0, 0];
    for (const a of R.solve(s)) { if (s.step === 'lesson') shown[s.li]!++; step(s, a); }
    expect(shown).toEqual(C.LEVELS.map((l: any) => l.intro));
    for (const li of [1, 2, 3, 4]) { R.jumpTo(s, li); expect(s.step).toBe('lesson'); }
  });
  it('üç başarısız gelişten sonra yol açılır, kimse kilitlenmez', () => {
    const s = R.init(9); s.unlocked = 3; R.jumpTo(s, 3);
    for (let v = 1; v <= 3; v++) { while (s.step !== 'end') { const w = R.actions(s).find((a: any) => R.tags(s, a).some((t: string) => t.endsWith(':violate'))); step(s, w && !s.tried.length ? w.id : R.expected(s)); } expect(s.unlocked).toBe(v < 3 ? 3 : 4); expect(s.mastered[R.level(s).id]).toBeFalsy(); if (v < 3) step(s, 'again'); }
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
      expect(seen.size).toBe(open.length); expect(m.slots.length).toBeGreaterThanOrEqual(8);
      for (const a of m.slots) { expect(m.rows[a.y][a.x - 1]).not.toBe('#'); expect(m.rows[a.y][a.x + 1]).not.toBe('#'); for (const b of m.slots) if (a !== b) expect(Math.abs(a.x - b.x) >= 4 || Math.abs(a.y - b.y) >= 2).toBe(true); }
    }
  });
  const mk = (o = {}) => Z.create({ map: 0, words: [0, 1, 2, 3, 4, 5].map((i) => ({ i, w: 's' + i, slot: i })), blots: 4, seed: 2, ...o });
  const run = (sim: any, n = 4000) => { const ev: any[] = []; for (let i = 0; i < n && sim.moving; i++) { sim.update(16); ev.push(...sim.drain()); } return ev; };
  it('kitap kurdu durunca zaman durur: lekeler kıpırdamaz, yavaş okuma cezalanmaz', () => {
    const sim = mk(); sim.press('up'); run(sim, 400); sim.halt(); const before = JSON.stringify(sim.ghosts); for (let i = 0; i < 5000; i++) sim.update(16); expect(JSON.stringify(sim.ghosts)).toBe(before);
  });
  it('sözcüğün önünde durur; aynı yön ısırır, başka yön geçer', () => {
    const sim = mk({ words: [{ i: 0, w: 's', slot: 7 }], blots: 0 }); sim.press('right'); let ev = run(sim); expect(ev.some((e) => e.type === 'face')).toBe(true); expect(ev.some((e) => e.type === 'bite')).toBe(false);
    const f = sim.facing; sim.press('left'); expect(sim.facing).toBeNull(); expect(sim.moving).toBe(true); expect(sim.drain()).toEqual([]);
    sim.travel(sim.words.find((w: any) => w.i === f.i)); ev = run(sim); expect(ev.filter((e) => e.type === 'bite')).toEqual([{ type: 'bite', kind: 'word', i: f.i }]);
  });
  it('yeni sözcükler kitap kurdunun üstüne düşmez; sözcük karosunda dururken de yola çıkılır', () => {
    for (let map = 0; map < 3; map++) for (const at of Z.MAPS[map].slots) {
      const sim = mk({ map, words: [], blots: 0 }); sim.hero.x = at.x * 16 + 8; sim.hero.y = at.y * 16 + 8; const near = Z.MAPS[map].slots.indexOf(at);
      sim.setWords([0, 1, 2, 3, 4, 5].map((i) => ({ i, w: 's' + i, slot: (near + i) % Z.MAPS[map].slots.length }))); expect(new Set(sim.words.map((w: any) => w.slot)).size).toBe(6);
      for (const w of sim.words) expect(Math.abs(w.x - at.x) + Math.abs(w.y - at.y)).toBeGreaterThan(1);
      expect(sim.travel(sim.words[0])).toBe(true); expect(run(sim).at(-1)).toMatchObject({ type: 'bite', i: 0 });
    }
  });
  it('dokunarak her sözcüğe, fenere ve sözcük taşıyan her lekeye ulaşılır', () => {
    for (let map = 0; map < 3; map++) for (let i = 0; i < 6; i++) {
      const sim = mk({ map, blots: 0 }); expect(sim.travel(sim.words[i])).toBe(true); expect(run(sim).at(-1)).toMatchObject({ type: 'bite', i });
      const b = mk({ map }); b.setWords([]); b.placeLens(); expect(b.lens).toBeTruthy(); b.awake = 0; expect(b.travel(b.lens)).toBe(true); expect(run(b).at(-1)?.type).toBe('lens');
      b.startFlip(); const k = i % 4; let hit = false; for (let n = 0; n < 60 && !hit; n++) { if (!b.moving) { if (b.facing && b.facing.i !== k) b.reject('blot', b.facing.i); b.chase(k); } hit = b.drain().concat(run(b, 300)).some((e: any) => e.type === 'bite' && e.i === k); } expect(hit, `harita ${map}, leke ${k}`).toBe(true);
    }
  });
  it('yakalanmak yalnız masaya döndürür: kırıntılar ve sözcükler kalır, lekeler yavaşlar', () => {
    const sim = mk(); let seen = 0; const D = ['up', 'left', 'down', 'right'];
    for (let i = 0; i < 60000 && !seen; i++) { if (!sim.moving) sim.press(D[(i * 7 + (i >> 3)) % 4]); const n = sim.eaten; sim.update(16); for (const e of sim.drain()) if (e.type === 'caught') { seen++; expect(sim.eaten).toBeGreaterThanOrEqual(n); expect(sim.heroTile()).toEqual(sim.map.desk); expect(sim.words.every((w: any) => w.on)).toBe(true); expect(sim.caught).toBe(1); } }
    expect(seen).toBe(1);
  });
  it('rastgele yürüyüşte takılı durum oluşmaz: hiçbir zaman hareketsiz kalınmaz, lekeler yol dışına çıkmaz', () => {
    for (let map = 0; map < 3; map++) for (const flip of [false, true]) {
      const sim = mk({ map, seed: map + 5 }); if (flip) { sim.setWords([]); sim.startFlip(); } let r = map * 31 + 7; const D = ['up', 'left', 'down', 'right'];
      for (let i = 0; i < 20000; i++) {
        if (!sim.moving) { const p = sim.heroTile(); expect(D.some((d) => sim.walk(p.x + Z.VEC[d].x, p.y + Z.VEC[d].y))).toBe(true); }
        r = (Math.imul(r, 1103515245) + 12345) >>> 0; if (!sim.moving || (r >>> 8) % 30 === 0) sim.press(D[(r >>> 16) % 4]); sim.update(16);
        for (const e of sim.drain()) if (e.type === 'bite') sim.reject(e.kind, e.i);
        for (const g of [sim.hero, ...sim.ghosts]) if (!sim.walk(Math.floor(g.x / 16), Math.floor(g.y / 16))) throw new Error(`duvarda: ${JSON.stringify(g)}`);
      }
      expect(sim.eaten).toBeGreaterThan(sim.total * 0.3);
    }
  });
});

describe('Kelime Eşleştirme: paket', () => {
  it('her varlık manifestte, sha256 tutuyor; Phaser 4.3.0 yerel; dış adres yok', () => {
    const m = JSON.parse(readFileSync(join(dir, 'game/assets/manifest.json'), 'utf8'));
    for (const a of m.assets) { const p = join(dir, 'game/assets', a.path); expect(existsSync(p), a.path).toBe(true); expect(createHash('sha256').update(readFileSync(p)).digest('hex'), a.path).toBe(a.source.sha256); expect(manifest.assetLicenses).toContain(a.source.license); }
    expect(m.assets.find((a: any) => a.kind === 'engine').source.sha256).toBe('6b0258dbe3caae278134e43b08d69820a9723ab1ae82c4ac365d9b839ad3131c');
    for (const f of ['index.html', 'style.css', 'main.js', 'sahne.js', 'labirent.js', 'rules.js', 'content.js', 'ses.js']) expect(readFileSync(join(dir, 'game', f), 'utf8'), f).not.toMatch(/https?:\/\//);
    const names = [...readFileSync(join(dir, 'game/sahne.js'), 'utf8').match(/const IMG = \[(.*?)\]/)![1]!.matchAll(/'([^']+)'/g)].map((x) => x[1]); for (const n of names) expect(m.assets.some((a: any) => a.path === `img/${n}.webp`), n).toBe(true);
  });
  it('ders ekranlarının ve hata açıklamalarının metni var', () => {
    const tr = JSON.parse(readFileSync(join(dir, 'game/i18n/tr.json'), 'utf8'));
    C.LEVELS.forEach((l: any, li: number) => { for (let n = 0; n < l.intro; n++) for (const k of ['t', 'b']) expect(tr[`less.${li}.${n}.${k}`]).toBeTruthy(); }); for (const e of Object.keys(manifest.errorToLevel)) expect(tr['note.' + e]).toBeTruthy();
    for (const v of Object.values<string>(tr)) expect(v).not.toMatch(/Pac-?Man|MEB/i);
  });
});

describe('Kelime Eşleştirme: rastgele yürüyüş', () => {
  // main.js'teki akış: rastgele yön basışları labirentte yürür, ısırık kurala gider. Bilmeden basan bağımsız bölümü nadiren geçer.
  const D = ['up', 'left', 'down', 'right'];
  it('rastgele yön basışı bağımsız bölümleri geçirmez ve takılı bırakmaz', () => {
    let pass = 0, runs = 0, stars = 0, wrong = 0;
    for (const li of [3, 4]) for (let seed = 1; seed <= 60; seed++) {
      const s = R.init(seed); s.unlocked = 4; R.jumpTo(s, li); while (s.step === 'lesson') R.apply(s, { id: 'learn' });
      const sim = Z.create({ map: s.map, blots: R.level(s).blots, seed }); let dealt = '', r = seed * 7919 + li, n = 0;
      for (; n < 400000 && s.step !== 'end'; n++) {
        const key = `${s.deal}:${s.step}`;
        if (key !== dealt) { dealt = key; sim.halt(); sim.facing = null; if (s.step === 'ant') { sim.setWords([]); if (!sim.flip) sim.startFlip(); } else { if (sim.flip) sim.endFlip(); sim.lens = null; sim.setWords(s.step === 'syn' ? s.board.map((b: any, i: number) => ({ i, w: b.w, slot: b.slot })) : []); for (const w of sim.words) if (s.tried.includes(w.w)) w.on = false; if (s.step === 'lens') sim.placeLens(); } }
        r = (Math.imul(r, 1103515245) + 12345) >>> 0; if (!sim.moving || (r >>> 8) % 25 === 0) sim.press(D[(r >>> 16) % 4]); sim.update(40);
        for (const e of sim.drain()) {
          if (e.type === 'lens') R.apply(s, { id: 'lens' });
          if (e.type !== 'bite') continue; R.apply(s, { id: `${e.kind}-${e.i}` }); if (s.note) { wrong++; sim.reject(e.kind, e.i); } else sim.reward();
        }
      }
      expect(s.step, `bölüm ${li + 1}, tohum ${seed}`).toBe('end'); runs++; if (s.result.pass) pass++; if (s.mastered[R.level(s).id]) stars++;
    }
    console.log(`rastgele yürüyüş: ${runs} oyun, geçen ${pass}, yıldız ${stars}, yanlış ısırık ${wrong}`);
    expect(pass / runs).toBeLessThan(0.05); expect(stars).toBeLessThanOrEqual(2); // dört sözcüğü üst üste şansla bulma: yaklaşık 1/600
  });
});
