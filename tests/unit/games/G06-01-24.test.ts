import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(__dirname, '..', '..', '..', 'games', 'grade-06', 'G06-01-24', 'game');
const win: any = {};
new Function('window', readFileSync(join(dir, 'content.js'), 'utf8'))(win);
new Function('window', readFileSync(join(dir, 'rules.js'), 'utf8'))(win);
const R = win.GAME_RULES;
const C = win.MA_CONTENT;

const step = (S: any) => { const good = R.goodActions(S); const a = R.actions(S).find((x: any) => good.has(x.id)); R.apply(S, { id: a.id }); return S.events; };
const toTask = (S: any, t: number, phase = 'guided') => { let n = 0; while ((R.level(S).t !== t || R.level(S).phase !== phase) && n++ < 4000) step(S); };
const variants = () => C.TASKS.flatMap((t: any) => Array.from({ length: t.variants }, (_, v) => ({ t, v, item: t.make(v, 5) })));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const mm = (x: string) => { const [n, u] = x.split(' '); return Math.round(Number(n.replace(',', '.')) * (u === 'km' ? 1e6 : u === 'm' ? 1000 : u === 'cm' ? 10 : 1)); };
const sum = (s: any, bag: number[]) => bag.reduce((n, i) => n + s.items[i].v, 0);

describe('G06-01-24 içerik', () => {
  it('31 farklı görev, her birinde doğrulanmış çıktı kodu ve resmî kod; kartta tek kısa cümle', () => {
    expect(C.TASKS).toHaveLength(31);
    expect(new Set(C.TASKS.map((t: any) => t.title)).size).toBe(31);
    for (const t of C.TASKS) { expect(t.code).toMatch(/^G6-MAT-[1-9]$/); expect(t.official).toMatch(/^MAT\.6\.(1\.[1-8]|2\.1)$/); }
    for (const { item } of variants()) for (const s of item) expect(s.ask.length, s.ask).toBeLessThanOrEqual(60);
  });
  it('her taşıma görevinin çözümü hedefi tam verir; sandık, taş ve kol cevabı tektir', () => {
    for (const { t, v, item } of variants()) for (const s of item) {
      const id = `${t.id} v${v}`;
      if (s.way === 'carry') { const got = s.mode === 'product' ? s.solution.reduce((n: number, i: number) => n * s.items[i].v, 1) : sum(s, s.solution); expect(got, id).toBe(s.want); expect(s.solution.length, id).toBeGreaterThan(0); }
      else if (s.way === 'smash') expect(s.solution.length, id).toBeGreaterThan(0);
      else expect(s.answer, id).toBeGreaterThanOrEqual(0);
    }
  });
  it('cevaplar bağımsız hesapla tutar', () => {
    for (const { t, item } of variants()) {
      const s = item[0];
      if (t.id === 'T01') { expect(s.want * 10).toBe(mm(s.head)); for (const i of s.items) expect(i.v * 10).toBe(mm(i.label)); }
      if (t.id === 'T05') { const [a, b] = s.head.split(' − '); expect(s.want * 10).toBe(mm(a) - mm(b)); }
      if (t.id === 'T02') { const [a, b] = s.head.split(' · ').map(Number); expect(s.want).toBe((a * b) / gcd(a, b)); }
      if (t.id === 'T03') for (const r of item) expect(r.items.filter((i: any) => i.v % 6 === 0).map((i: any) => i.v)).toEqual([r.items[r.answer].v]);
      if (t.id === 'T04') { const [a, b] = s.head.match(/\d+/g).map(Number); expect(s.want).toBe(gcd(a, b)); expect(item[1].want).toBe(a / s.want + b / s.want); }
      if (t.id === 'T06') for (const [k, r] of item.entries()) expect(r.items[r.answer].v).toBe(((r.a * r.b) / gcd(r.a, r.b)) * (k + 1));
      if (t.id === 'T07') { const primes = s.items.map((i: any) => i.v).filter((n: number) => n > 1 && ![...Array(n).keys()].slice(2).some((d) => n % d === 0)); expect(s.solution.map((i: number) => s.items[i].v).sort((a: number, b: number) => a - b)).toEqual(primes.sort((a: number, b: number) => a - b)); expect(item[1].want).toBe(primes.reduce((x: number, y: number) => x + y, 0)); }
      if (t.id === 'T08') for (const r of item) { const d = Number(r.items[r.solution[0]].label), n = r.h * 100 + d * 10 + r.u; expect(n % 9).toBe(0); expect(n % 5).toBe(0); }
      if (t.id === 'T09') expect(s.solution.every((i: number) => [2, 3, 5, 7].includes(s.items[i].v))).toBe(true);
      if (t.id === 'T10') { expect(s.want).toBe(gcd(s.a, s.b)); expect(item[1].want).toBe((s.a * s.b) / (s.want * s.want)); }
      if (t.id === 'T11') expect(s.want).toBe((s.len * s.p) / 100);
      if (t.id === 'T12') for (const r of item) expect(r.want * r.x).toBe(r.l * r.y);
      if (t.id === 'T13') expect(s.want * s.b).toBe(s.a * s.U);
      if (t.id === 'T14') expect(s.want + s.k).toBe(s.t);
      if (t.id === 'T15') expect(s.n * s.want + s.k).toBe(s.t);
      if (t.id === 'T16') expect(item[1].want).toBe(Math.min(s.price * (1 - s.p / 100), s.other));
      if (t.id === 'T17') { expect(s.want).toBe(Number(s.head.split(' ')[0])); for (const i of s.items) expect(i.v).toBe(mm(i.label)); }
      if (t.id === 'T18') expect(item[1].want * s.n).toBe(s.L * 100);
      if (t.id === 'T19') { const [a, b] = s.head.split(' + '); expect(s.want * 1000).toBe(mm(a) + mm(b)); }
      if (t.id === 'T20') { expect(s.want).toBe(s.n - (s.n * s.p) / 100); expect(item[1].want * s.k).toBe(s.want); }
    }
  });
  it('tek dokunuşla tek cevap: atlanan ve çekilen doğru yer hep aynı sırada durmaz', () => {
    const at: Record<string, Set<number>> = {};
    for (const { t, item } of variants()) if (['T03', 'T06', 'T18'].includes(t.id)) (at[t.id] ||= new Set()).add(item[0].answer);
    for (const id of Object.keys(at)) expect(at[id].size, id).toBeGreaterThan(1);
  });
});

describe('G06-01-24 birinci dünya', () => {
  const stops = Object.entries(C.STOPS) as [string, any][];
  it('yedi küçük oyun (6 durak + canavar meydanı) dörder level, patron iki level: 30 level ve bir sayı köprüsü geçişi', () => {
    const levels = R.LEVELS.filter((l: any) => !l.crossing);
    expect(levels).toHaveLength(30); expect(R.LEVELS.filter((l: any) => l.crossing)).toHaveLength(1);
    expect(new Set(levels.map((l: any) => l.task)).size).toBe(30);
    for (const g of R.GROUPS) expect(levels.filter((l: any) => R.groupOf(l) === g).length, g).toBe(g === 'P' ? 2 : 4);
  });
  it('durak sorularının cevabı tektir ve soru metni kısadır; kasada cevap seçeneği yoktur', () => {
    for (const [key, d] of stops) for (const id of d.ids) for (let v = 0; v < 5; v++) for (const s of C.stop(key, id, v)) {
      const at = `${key} ${id} v${v}`;
      expect(s.ask.length, at).toBeLessThanOrEqual(60);
      if (s.way === 'kick') { const labels = s.items.map((i: any) => i.label); expect(new Set(labels).size, at + labels.join()).toBe(labels.length); expect(s.items.filter((i: any) => !i.err), at).toHaveLength(1); expect(s.items[s.answer].err, at).toBeUndefined(); }
      if (s.way === 'dial') { expect(Number.isInteger(s.want) && s.want > 0 && s.want < 1000, at).toBe(true); expect(s.items).toHaveLength(0); }
      if (s.way === 'carry') expect(sum(s, s.solution), at).toBe(s.want);
    }
  });
  it('durak cevapları bağımsız hesapla tutar', () => {
    const n = (s: any) => Number(String(s.items[s.answer].label).split(' ')[0].split('/')[0]);
    for (let v = 0; v < 5; v++) {
      const one = (key: string, id: string) => C.stop(key, id, v)[0];
      expect([2, 3].every((d) => n(one('M', 'T07')) % d !== 0 || n(one('M', 'T07')) === d)).toBe(true);
      const w = one('M', 'T21'); expect(n(w)).toBe(w.wall[0] * w.wall[1]);
      expect(n(one('S', 'T03')) % 6).toBe(0); expect(n(one('S', 'T23')) % 4).toBe(0); expect(n(one('S', 'T08')) % 45).toBe(0);
      const [a, b] = one('P', 'T29').title.match(/\d+/g).map(Number); expect(n(one('P', 'T29'))).toBe(gcd(a, b));
      for (const id of ['T14', 'T25']) { const s = one('V', id), [x, t] = s.title.match(/\d+/g).map(Number); expect(id === 'T14' ? x + s.want : x * s.want).toBe(t); }
    }
  });
  it('dünya bitince istenen küçük oyun yeniden açılır ve bitince dünya yine tamamdır', () => {
    const S = R.init(5); let n = 0; while (!S.done && n++ < 4000) step(S);
    R.apply(S, { id: 'replay-M' }); expect(S.done).toBe(false); expect(R.level(S).stop).toBe('M');
    n = 0; while (!S.done && n++ < 400) step(S); expect(S.done).toBe(true);
  });
});

describe('G06-01-24 kurallar', () => {
  it('doğru eylemlerle baştan sona biter; bütün levellerin rehberli ve tek başına bölümü tamamlanır', () => {
    const S = R.init(3); const seen: any[] = [];
    let n = 0; while (!S.done && n++ < 4000) seen.push(...step(S));
    expect(R.status(S)).toBe('won');
    expect(R.LEVELS.length).toBeGreaterThan(30);
    expect(seen.filter((e) => e.type === 'level_completed')).toHaveLength(R.LEVELS.length);
    expect(seen.filter((e) => e.type === 'attempt' && !e.payload.correct)).toHaveLength(0);
    for (const e of seen.filter((e) => e.type === 'attempt')) expect(e.payload.taskId).toMatch(/^G06-01-24-T\d\d-v\d+$/);
  });
  it('rastgele eylemlerle oyun bitmez', () => {
    let wins = 0;
    for (let k = 1; k <= 30; k++) { const S = R.init(k); const r = C.rnd(k + 77); for (let i = 0; i < 2000 && !S.done; i++) { const a = R.actions(S).filter((x: any) => !x.idle); R.apply(S, a[Math.floor(r() * a.length)]); } if (S.done) wins++; for (const c in S.errors) expect(R.ERROR_TO_LEVEL[c], c).toBeTruthy(); }
    expect(wins).toBe(0);
  });
  it('örnek görev yardımlı sayılır; tek başına bölümde yanlıştan sonra yeni sayılarla art arda iki kez yardımsız çözmeden geçilmez', () => {
    const S = R.init(3);
    const first: any[] = []; while (S.li === 0) first.push(...step(S));
    expect(first.find((e) => e.type === 'attempt').payload.hintLevel).toBe(3);
    toTask(S, 3, 'independent'); const li = S.li;
    expect(R.actions(S).some((x: any) => x.id.startsWith('feed-'))).toBe(false); // tek başına: kartta cevap bloğu yok
    const wrong = S.order.find((i: number) => !R.stepOf(S).solution.includes(i));
    R.apply(S, { id: `take-${wrong}` }); R.apply(S, { id: 'put' });
    expect(S.events[0].payload.correct).toBe(false); expect(R.ERROR_TO_LEVEL[S.events[0].payload.errorCode]).toMatch(/^G06-01-24-L\d\d$/); expect(S.bag).toEqual([]);
    const vi = S.vi; let n = 0; while (!S.completed[R.LEVELS[li].id] && n++ < 40) step(S);
    expect(S.completed[R.LEVELS[li].id]).toBeTruthy(); expect(n).toBeGreaterThanOrEqual(6); expect(S.li).not.toBe(li); expect(vi).toBeGreaterThanOrEqual(0);
  });
  it('dalgada çocuk canavar seçer; yarım kalan soru saklanır', () => {
    const S = R.init(3);
    const meet = R.actions(S).filter((x: any) => x.id.startsWith('meet-'));
    expect(meet.length).toBeGreaterThan(0);
    const li = S.li, item = JSON.stringify(S.item);
    R.apply(S, { id: meet[meet.length - 1].id }); expect(S.li).not.toBe(li);
    R.apply(S, { id: `meet-${li}` }); expect(S.li).toBe(li); expect(JSON.stringify(S.item)).toBe(item);
  });
  it('tek blokluk canavarda rastgele dokunuş %5 altında ustalık verir', () => {
    let mastered = 0; const N = 4000;
    for (let k = 0; k < N; k++) {
      const S = R.init(k + 1); const r = C.rnd(k * 7 + 1); for (const x of [0, 1, 2]) S.completed[R.LEVELS[x].id] = true;
      R.jumpTo(S, 3); let n = 0;
      while (n++ < 40 && !S.completed[R.LEVELS[3].id] && !Object.keys(S.errors).length) { const a = R.actions(S).filter((z: any) => !z.idle && z.type !== 'hint'); R.apply(S, a[Math.floor(r() * a.length)]); }
      if (S.completed[R.LEVELS[3].id]) mastered++;
    }
    expect(mastered / N).toBeLessThan(0.05);
  });
  it('tek başına bölümde hesap dünyada gösterilmez bilgisi: yalnız ilk rehberli görev örnektir', () => {
    const S = R.init(3); expect(R.modeled(S)).toBe(true);
    while (S.rep === 0) step(S); expect(R.modeled(S)).toBe(false);
  });
  it('yanlışın nedeni çocuğun attığı sayıyla söylenir', () => {
    const S = R.init(3); toTask(S, 1);
    const st = R.stepOf(S); const w = S.order.find((i: number) => !st.solution.includes(i));
    R.apply(S, { id: `feed-${w}` });
    expect(S.events[0].payload.errorCode).toMatch(/^E_T02_/); expect(S.say.text).toContain(`${st.items[w].v}`); expect(S.bag).toEqual([]);
  });
  it('yanlış taş 6 ile bölünme hatasını adlandırır ve aynı sırada kalır', () => {
    const S = R.init(3); toTask(S, 2);
    const s = R.stepOf(S); R.apply(S, { id: `pick-${s.items.findIndex((i: any) => i.v % 6 !== 0)}` });
    expect(S.events[0].payload.errorCode).toMatch(/^E_T03_/); expect(S.step).toBe(0);
  });
  it('kayıt geri yüklenince aynı görev sürer, bozuk ya da eski kayıt reddedilir', () => {
    const S = R.init(9);  
    const T = R.migrate(JSON.parse(JSON.stringify(S)));
    expect(T.hold).toBe(S.hold); expect(T.item).toEqual(S.item); expect(R.taskId(T)).toBe(R.taskId(S));
    expect(R.migrate({ v: 1, li: 0 })).toBeNull(); const old = { v: 3, seed: 5, item: [], used: {}, errors: {}, completed: { 'G06-01-24-L04': true } }; const M = R.migrate(old); expect(M.v).toBe(4); expect(Object.keys(M.completed).length).toBeGreaterThan(0); expect(R.migrate({ v: 3, li: 99 })).toBeNull(); expect(R.migrate(null)).toBeNull();
  });
});

describe('G06-01-24 cevap ipucu vermez', () => {
  it('örnek olmayan her görevde bütün seçenekler aynı boy, aynı yükseklik, halkasız; doğru cevabın yeri değişir', () => {
    const place: Record<string, Set<number>> = {}; let plain = 0, examples = 0;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const S = R.init(seed);
      for (let n = 0; n < 4000 && !S.done; n++) {
        const acts = R.actions(S).filter((a: any) => /^(pick|feed|take|dig)-/.test(a.id));
        const looks = acts.map((a: any) => R.look(S, a.id));
        if (R.modeled(S)) examples++;
        else if (looks.length) {
          plain++;
          for (const l of looks) expect(l).toEqual({ scale: 1, lift: 0, ring: false });
          const sp = R.stepOf(S);
          if (sp.answer != null && S.order?.length > 1) (place[R.level(S).task] ||= new Set()).add(S.order.indexOf(sp.answer));
        }
        step(S);
      }
    }
    expect(plain).toBeGreaterThan(100);
    expect(examples).toBeGreaterThan(0);
    const fixed = Object.entries(place).filter(([, p]) => p.size < 2).map(([t]) => t);
    expect(Object.keys(place).length).toBeGreaterThan(5);
    expect(fixed).toEqual([]);
  });
});

describe('G06-01-24 paket', () => {
  it('ağ, öğretmen, aile kaydı, Higgsfield modeli ve ses kaydı pakette yok; paket 25 MB altında', () => {
    let size = 0; const files: string[] = [];
    const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else { files.push(p.replace(/\\/g, '/')); size += statSync(p).size; } } };
    walk(dir);
    expect(files.filter((f) => /land_|classroom|teacher|school|family|\.(mp3|ogg|wav|m4a)$/i.test(f))).toEqual([]);
    for (const f of files.filter((f) => /\/(js\/[^/]+|main)\.js$/.test(f))) expect(readFileSync(f, 'utf8'), f).not.toMatch(/aiTeacher|familySave|fetch\(['"`]https?:|fetch\(['"`]\/?api\/|audio\/files\.json/);
    expect(size).toBeLessThan(25 * 1024 * 1024);
    expect(existsSync(join(dir, 'THIRD_PARTY', 'Wildblocks-LICENSE.txt'))).toBe(true);
  });
  it('yükleme ekranında değiştirilmemiş ERA logosu var', () => {
    const html = readFileSync(join(dir, 'index.html'), 'utf8');
    expect(html).toContain('assets/era/logo-era.webp'); expect(html).toContain('alt="ERA Academy"');
    expect(readFileSync(join(dir, 'assets/era/logo-era.webp')).equals(readFileSync(join(dir, '../../../../apps/academy/public/brand/logo-era.webp')))).toBe(true);
  });
});
