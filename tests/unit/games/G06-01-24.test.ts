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
    const s = R.stepOf(S); R.apply(S, { id: `pick-${s.items.findIndex((_: any, i: number) => i !== s.answer)}` });
    expect(S.events[0].payload.errorCode).toMatch(/^E_T03_/); expect(S.step).toBe(0);
  });
  it('kayıt geri yüklenince aynı görev sürer, bozuk ya da eski kayıt reddedilir', () => {
    const S = R.init(9);  
    const T = R.migrate(JSON.parse(JSON.stringify(S)));
    expect(T.hold).toBe(S.hold); expect(T.item).toEqual(S.item); expect(R.taskId(T)).toBe(R.taskId(S));
    expect(R.migrate({ v: 1, li: 0 })).toBeNull(); const old = { v: 3, seed: 5, item: [], used: {}, errors: {}, completed: { 'G06-01-24-L04': true } }; const M = R.migrate(old); expect(M.v).toBe(5); expect(Object.keys(M.completed).length).toBeGreaterThan(0); expect(R.migrate({ v: 3, li: 99 })).toBeNull(); expect(R.migrate(null)).toBeNull();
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

describe('G06-01-24 patron ve kayıt', () => {
  it('patronun her levelinde üç aşama ayrı küçük oyunlardan gelir ve yanlış kendi konusunun hata kodunu verir', () => {
    for (const id of C.STOPS.P.ids) for (let v = 0; v < 8; v++) { const q = C.stop('P', id, v); expect(new Set(q.map((s: any) => s.tid)).size).toBe(3); for (const s of q) { const w = (s.answer + 1) % s.items.length; expect(C.diagnose(id, 0, s, w).code.startsWith(`E_${s.tid}_`)).toBe(true); expect(R.ERROR_TO_LEVEL[C.diagnose(id, 0, s, w).code], s.tid).toBeTruthy(); } }
  });
  it('boş öğeli ya da bozuk kayıt açılmaz', () => {
    const base = () => JSON.parse(JSON.stringify(R.init(1)));
    for (const broke of [(b: any) => (b.item = []), (b: any) => (b.item = [{}]), (b: any) => (b.step = 7), (b: any) => delete b.errors, (b: any) => delete b.kept, (b: any) => (b.li = '3')]) { const b = base(); broke(b); expect(R.migrate(b)).toBeNull(); }
    expect(R.migrate(base())).not.toBeNull();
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

// İkinci, bağımsız çözücü: yalnız ekrandaki başlığı ve seçenek yazısını okur; üreticinin içindeki doğru cevabı kullanmaz.
const ints = (s: string) => (s.match(/\d+/g) || []).map(Number);
const isPrime = (n: number) => n > 1 && !Array.from({ length: Math.max(0, n - 2) }, (_, i) => i + 2).some((d) => n % d === 0);
const primesOf = (n: number) => { const f: number[] = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
const digitSum = (n: number) => String(n).split('').reduce((a, d) => a + Number(d), 0);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const rule = (l: string) => { const m = l.match(/^(\d*)n(?: ([+−]) (\d+))?$/)!; const a = Number(m[1] || 1), b = m[2] ? (m[2] === '+' ? 1 : -1) * Number(m[3]) : 0; return (n: number) => a * n + b; };
const tableRow = (t: string) => (t.startsWith('Tablo') ? [...t.matchAll(/→(\d+)/g)].map((m) => Number(m[1])) : ints(t.split(t.includes('→') ? 'taş:' : ':')[1]));

/** Seçenek doğru mu? Başlıktaki verilerden hesaplanır. */
function truth(id: string, title: string): (label: string) => boolean {
  const x = ints(title);
  switch (id) {
    case 'T07': return (l) => isPrime(Number(l));
    case 'T21': { const n = x[0]; return (l) => { const f = l.split(' × ').map(Number); return f.every(isPrime) && f.reduce((a, b) => a * b, 1) === n; }; }
    case 'T10': return (l) => ints(l)[0] === gcd(x[0], x[1]);
    case 'T22': return (l) => Number(l) === new Set(primesOf(x[0])).size;
    case 'T03': return (l) => Number(l) % 6 === 0;
    case 'T23': return (l) => Number(l) % 4 === 0;
    case 'T08': return (l) => Number(l) % 45 === 0;
    case 'T24': return (l) => x[0] % Number(l) !== 0;
    case 'T12': { const d = Number(title.match(/1\/(\d+)/)![1]), l_ = ints(title.replace(/1\/\d+/, ''))[0]; return (l) => Number(l) === l_ * d; }
    case 'T18': { const m = Number(title.match(/(\d+) (?:m|metrelik)\b/)![1]), k = x.find((v, i) => i !== x.indexOf(m))!; return (l) => l === `${m}/${k} m`; }
    case 'T27': { const [, a, b] = title.match(/(\d+)\/(\d+)/)!.map(Number), n = ints(title.replace(/\d+\/\d+/, ''))[0]; return (l) => Number(l) * b === n * a; }
    case 'T28': { const p = Number(title.match(/%(\d+)/)![1]), n = ints(title.replace(/%\d+/, ''))[0]; return (l) => Number(l) * 100 === n * p; }
    case 'T29': return (l) => Number(l) === gcd(x[0], x[1]);
    case 'T30': { const row = tableRow(title); return (l) => { const f = rule(l); return row.every((v, i) => f(i + 1) === v); }; }
    case 'T13': { const a = Math.min(x[0], x[1]), b = Math.max(x[0], x[1]); return (l) => { const [p, q] = l.split('/').map(Number); return p * b === a * q; }; }
    case 'T11': { const p = Number(title.match(/%(\d+)/)![1]), n = ints(title.replace(/%\d+/, ''))[0]; return (l) => ints(l)[0] * 100 === n * p; }
    case 'T16': { const p = Number(title.match(/%(\d+)/)![1]), n = ints(title.replace(/%\d+/, ''))[0]; return (l) => ints(l)[0] * 100 === n * (100 - p); }
    case 'T20': { const p = Number(title.match(/%(\d+)/)![1]), [n, k] = ints(title.replace(/%\d+/, '')); return (l) => Number(l) * k * 100 === n * (100 - p); }
  }
  throw new Error(`çözücü yok: ${id}`);
}
/** Yanlışın nedeni o sayı için doğru mu? */
function reasonHolds(id: string, title: string, label: string, code: string, text: string) {
  const bad: string[] = [], w = Number(label), x = ints(title), ok = (c: boolean, why: string) => { if (!c) bad.push(`${why} :: ${title} / ${label} / ${text}`); };
  for (const m of text.matchAll(/(\d+) = ((?:\d+ × )+\d+)/g)) ok(Number(m[1]) === m[2].split(' × ').reduce((a, b) => a * Number(b), 1), 'çarpım');
  for (const m of text.matchAll(/((?:\d+ × )+\d+) = (\d+), (\d+) etmez/g)) ok(m[1].split(' × ').reduce((a, b) => a * Number(b), 1) === Number(m[2]) && m[2] !== m[3], 'etmez');
  for (const m of text.matchAll(/(\d+), (\d+)’\S+ bölünmez: (\d+) artar/g)) ok(Number(m[1]) % Number(m[2]) === Number(m[3]) && Number(m[3]) > 0, 'kalan');
  for (const m of text.matchAll(/rakam toplamı (\d+)/g)) ok(digitSum(w) === Number(m[1]), 'rakam toplamı');
  for (const m of text.matchAll(/(\d+) asal değil/g)) ok(!isPrime(Number(m[1])), 'asal değil');
  if (code === 'UC' || code === 'IKI' || code === 'HIC') ok(code === 'UC' ? w % 2 === 1 && w % 3 === 0 || (w % 2 === 1 && w % 3 === 0) : code === 'IKI' ? w % 2 === 0 && w % 3 !== 0 : w % 2 === 1 && w % 3 !== 0, code);
  if (id === 'T24') { const m = text.match(/^(\d+) ÷ (\d+) = (\d+)/)!; ok(Number(m[1]) === x[0] && Number(m[2]) === w && Number(m[3]) * w === x[0], 'bölüm'); }
  if (id === 'T23') ok(Number(label.slice(-2)) % 4 !== 0 && text.includes(label.slice(-2)), 'son iki rakam');
  if (id === 'T08') ok(text.includes('0 ya da 5') ? w % 5 !== 0 : w % 5 === 0 && w % 9 !== 0, '9 ve 5');
  if (id === 'T29') { const [a, b] = x; if (code === 'BUYUK') ok(a % w === 0 && b % w === 0 && w < gcd(a, b), 'daha büyüğü var'); if (code === 'BOLMEZ') ok(a % w !== 0 || b % w !== 0, 'bölmez'); if (code === 'KAT') ok(w > a, 'büyük'); }
  if (id === 'T10') { const [a, b] = x, v = ints(label)[0]; if (code === 'KARO') ok(a % v === 0 && b % v === 0 && v < gcd(a, b), 'daha büyüğü var'); else ok(a % v !== 0 || b % v !== 0, 'bölmez'); }
  if (id === 'T22') { const f = primesOf(x[0]); if (code === 'TEKRAR') ok(w === f.length, 'tekrarlı'); if (code === 'BOLEN') ok(w === Array.from({ length: x[0] }, (_, i) => i + 1).filter((d) => x[0] % d === 0).length, 'bölen sayısı'); ok(text.includes([...new Set(f)].join(', ')), 'asal listesi'); }
  if (id === 'T30') { const m = text.match(/n = (\d+) için .* = (-?\d+), tabloda (\d+)/)!, row = tableRow(title); ok(rule(label)(Number(m[1])) === Number(m[2]) && row[Number(m[1]) - 1] === Number(m[3]) && m[2] !== m[3], 'kural'); }
  if (id === 'T27' && code === 'PARCA') { const b = Number(title.match(/\d+\/(\d+)/)![1]), n = ints(title.replace(/\d+\/\d+/, ''))[0]; ok(w * b === n, 'bir parça'); }
  if ((id === 'T27' || id === 'T28') && code === 'KALAN') { const right = [...Array(1000).keys()].find((v) => truth(id, title)(String(v)))!; ok(w === ints(title.replace(/\d+\/\d+|%\d+/, ''))[0] - right, 'geriye kalan'); }
  if (id === 'T12') { const m = text.match(/(\d+) bardak (\d+) litre eder/); if (m) ok(Number(m[1]) === Number(m[2]) * Number(title.match(/1\/(\d+)/)![1]), 'litre'); }
  return bad;
}
/** Kasanın cevabı başlıktan. */
function dialAnswer(id: string, t: string) {
  const x = ints(t);
  if (id === 'T14') { const [a, b, r] = x; return (r - b) * a; }
  if (id === 'T15') { const [k, e, r] = x; return (r - e) / k; }
  if (id === 'T25') { let row: number[], m: number; if (t.startsWith('Adım')) { row = x.slice(4, 8); m = x[8]; } else if (t.startsWith('Örüntü')) { row = x.slice(0, 4); m = x[4]; } else { row = [...t.matchAll(/→(\d+)/g)].map((z) => Number(z[1])); m = x[x.length - 1]; } const d = row[1] - row[0]; expect(row[3] - row[2]).toBe(d); return row[0] + (m - 1) * d; }
  const f = rule(t.match(/\d*n [+−] \d+/)![0]), m = t.match(/n = (\d+)/);
  if (m) return f(Number(m[1]));
  const target = Number((t.match(/= (\d+) ise/) || t.match(/(\d+) koltuk kaçıncı/))![1]);
  return [...Array(200).keys()].find((n) => f(n) === target)!;
}
const MMS: Record<string, number> = { mm: 1, cm: 10, m: 1000, km: 1000000 };
const toMM = (s: string) => { const [n, u] = s.split(' '); return Math.round(Number(n.replace(',', '.')) * MMS[u]); };

describe('G06-01-24 ikinci çözücü: her sorunun her seçeneği', () => {
  const N = 70; // durak başına soru dizisi; tekrarlar da bunlardan gelir
  it('seçmeli sorularda tam bir doğru seçenek vardır, anahtar odur ve her yanlışın nedeni o sayı için doğrudur', () => {
    const bad: string[] = []; let options = 0, questions = 0;
    for (const [key, d] of Object.entries(C.STOPS) as [string, any][]) if (!'NV'.includes(key)) for (const id of d.ids) for (let v = 0; v < N; v++) for (const s of C.stop(key, id, v)) {
      questions++; options += s.items.length;
      const tid = s.tid, f = truth(tid, s.title), right = s.items.map((i: any) => i.label).filter(f);
      if (right.length !== 1 || right[0] !== s.items[s.answer].label) bad.push(`${id} ${s.title}: doğru=${right.join(',')} anahtar=${s.items[s.answer].label}`);
      if (new Set(s.items.map((i: any) => i.label)).size !== (['T13', 'T11', 'T16', 'T20'].includes(tid) ? 3 : 4)) bad.push(`${id} ${s.title}: seçenek ${s.items.map((i: any) => i.label)}`);
      for (const i of s.items) if (i.err) bad.push(...reasonHolds(tid, s.title, i.label, i.err[0], i.err[1]));
      if (!C.method(s)?.steps.length) bad.push(`${tid} yöntem yok`);
      if (!s.hint || !s.ask) bad.push(`${id} ipucu yok`);
    }
    expect(bad.slice(0, 12)).toEqual([]);
    expect(questions).toBeGreaterThan(3000); expect(options).toBeGreaterThan(12000);
  });
  it('kasanın cevabı başlıktan hesaplananla aynıdır', () => {
    for (const id of C.STOPS.V.ids) for (let v = 0; v < N; v++) for (const s of C.stop('V', id, v)) { expect(s.want, `${id} ${s.title}`).toBe(dialAnswer(id, s.title)); expect(Number.isInteger(s.want) && s.want > 0 && s.want < 1000, s.title).toBe(true); }
  });
  it('canavar sorularında tam bir doğru blok vardır', () => {
    for (const id of C.MONSTERS.concat('T06')) for (let v = 0; v < C.TASKS.find((t: any) => t.id === id).variants; v++) {
      const [a1, b1] = ints(C.monster(id, v)[0].head);
      C.monster(id, v).forEach((s: any, k: number) => {
        if (s.mode !== 'one') { expect(s.items.filter((i: any) => isPrime(i.v)).length).toBeGreaterThan(0); expect(s.solution.reduce((p: number, i: number) => p * s.items[i].v, 1)).toBe(ints(s.big)[0]); return; }
        const want = id === 'T04' ? (k ? (a1 + b1) / gcd(a1, b1) : gcd(a1, b1)) : id === 'T06' ? Math.floor(Number(s.ask.match(/(\d+)\. saniye/)![1]) / lcm(a1, b1)) : lcm(a1, b1);
        expect(s.items.filter((i: any) => i.v === want), `${id} v${v} ${s.big}`).toHaveLength(1);
        expect(s.want).toBe(want);
      });
    }
  });
  it('kulede blok yazıları değerleriyle aynıdır, çözüm hedefi tam verir, hedef yazısı yalnız verileni söyler', () => {
    for (const id of C.STOPS.N.ids) for (let v = 0; v < N; v++) {
      const s = C.stop('N', id, v)[0], at = `${id} v${v} ${s.title}`, unit = MMS[s.unit];
      for (const i of s.items) expect(toMM(i.label), at + i.label).toBe(i.v * unit);
      const sum_ = s.solution.reduce((n: number, i: number) => n + s.items[i].v * unit, 0);
      expect(sum_, at).toBe(s.want * unit);
      if (id === 'T05') { const built = toMM(s.ask.match(/^[\d,]+ \S+/)![0]); expect(sum_, at).toBe(toMM(s.goal) - built); expect(s.goal, at).not.toBe(C.len(s.want, s.unit)); }
      else if (id === 'T19') { const [a, b] = s.goal.split(' + '); expect(sum_, at).toBe(toMM(a) + toMM(b)); }
      else expect(toMM(s.goal), at).toBe(sum_);
      if (id !== 'T19') expect(new Set(s.items.map((i: any) => i.v)).size, at).toBe(s.items.length);
    }
  });
  it('her tekrar yeni bir sorudur: bir görevin ilk 20 sorusunun başlığı farklıdır', () => {
    for (const [key, d] of Object.entries(C.STOPS) as [string, any][]) for (const id of d.ids) {
      const t = Array.from({ length: 8 }, (_, v) => C.stop(key, id, v)).flat().slice(0, 20).map((s: any) => s.title + (s.items || []).map((i: any) => i.label).sort().join() + (key === 'N' ? s.ask : ''));
      expect(new Set(t).size, `${key} ${id}`).toBe(t.length);
    }
  });
  it('uzunluk yazımı: mm, cm, m, km', () => {
    expect(C.len(950, 'mm')).toBe('950 mm'); expect(C.len(40, 'cm')).toBe('40 cm'); expect(C.len(240, 'cm')).toBe('2,4 m'); expect(C.len(90, 'cm')).toBe('90 cm'); expect(C.len(1200, 'cm')).toBe('12 m');
    expect(C.len(1550, 'm')).toBe('1,55 km'); expect(C.len(550, 'm')).toBe('550 m'); expect(C.len(2.5, 'km')).toBe('2,5 km'); expect(C.len(12, 'mm')).toBe('12 mm');
  });
  it('sayı ekleri okunuşa göre gelir', () => {
    expect([40, 60, 42, 56].map((n) => C.ek(n, 'acc'))).toEqual(['40’ı', '60’ı', '42’yi', '56’yı']);
    expect([30, 20, 14, 40, 22].map((n) => C.ek(n, 'poss'))).toEqual(['30’u', '20’si', '14’ü', '40’ı', '22’si']);
    expect([3, 4, 6, 9, 10, 100].map((n) => C.ek(n, 'dat'))).toEqual(['3’e', '4’e', '6’ya', '9’a', '10’a', '100’e']);
    expect([6, 3].map((n) => C.ek(n, 'gen'))).toEqual(['6’nın', '3’ün']); expect(C.ek(24, 'abl')).toBe('24’ten');
  });
});

describe('G06-01-24 kule kartı: Kulen + Kalan her adımda hedefi verir', () => {
  it('dört kule görevi, bütün soruları, her blok adımı', () => {
    const toM = (x: string) => mm(x.trim());
    for (const id of C.STOPS.N.ids as string[]) for (let v = 0; v < 24; v++) for (const s of C.stop('N', id, v)) {
      const goal = s.goal.split(' + ').reduce((n: number, p: string) => n + toM(p), 0);
      const hazir = s.ask.match(/^([\d,]+ \S+) hazır/)?.[1];
      for (let k = 0; k <= s.solution.length; k++) {
        const t = C.towerBar(s, s.solution.slice(0, k), true), at = `${id} ${v} adım ${k}: ${s.goal} | ${t.now} | ${t.left}`;
        const now = t.now.match(/^Kulen: ([\d,]+ \S+)/)![1], left = t.left.match(/^Kalan: ([\d,]+ \S+)$/)![1];
        expect(toM(now) + toM(left), at).toBe(goal);
        if (k === 0) expect(toM(now), at).toBe(hazir ? toM(hazir) : 0);
        if (k === s.solution.length) expect(toM(left), at).toBe(0);
      }
    }
  });
});

describe('G06-01-24 küçük adım: ikinci yanlıştan sonra tek parçalık soru, sonra asıl soru', () => {
  const all = () => [
    ...C.TASKS.flatMap((t: any) => Object.entries(C.STOPS).filter(([, d]: any) => d.ids.includes(t.id)).flatMap(([key]: any) => Array.from({ length: 8 }, (_, v) => C.stop(key, t.id, v)).flat())),
    ...C.MONSTERS.concat('T06').flatMap((id: string) => Array.from({ length: 8 }, (_, v) => C.monster(id, v)).flat()),
  ];
  it('her soru türünün küçük adımı var, üç ayrı seçenekli, asıl sorudan farklı', () => {
    for (const q of all()) {
      const m = C.mini(q), at = `${q.tid} ${q.title || q.head}`;
      expect(m, at).toBeTruthy();
      expect(new Set(m.options).size, at).toBe(3);
      expect(m.ask, at).not.toMatch(/undefined|NaN/); expect(m.options.join(' '), at).not.toMatch(/undefined|NaN/);
      expect(m.answer, at).toBeGreaterThanOrEqual(0);
      const calc = m.ask.match(/(\d+) ([÷×−]) (\d+) = \?$/);
      if (calc) { const [, a, op, b] = calc; expect(Number(m.options[m.answer]), at).toBe(op === '÷' ? +a / +b : op === '×' ? +a * +b : +a - +b); }
    }
  });
  it('akış: bir yanlışta küçük adım yok, ikincide var; yanlış cevap açıklar, doğru cevap asıl soruya döndürür', () => {
    const S = R.init(7); const wrong = () => { const st = R.stepOf(S); const i = st.items.findIndex((x: any) => x.v !== st.want); R.apply(S, { id: `take-${i}` }); R.apply(S, { id: 'put' }); };
    const ask = R.stepOf(S).head; wrong(); expect(S.mini).toBeNull(); wrong(); expect(S.mini).toBeTruthy();
    expect(R.actions(S).map((a: any) => a.id)).toEqual(['mini-0', 'mini-1', 'mini-2', 'listen']);
    R.apply(S, { id: `mini-${(S.mini.answer + 1) % 3}` }); expect(S.mini).toBeTruthy(); expect(S.say.tone).toBe('warn');
    step(S); expect(S.mini).toBeNull(); expect(R.stepOf(S).head).toBe(ask);
  });
});

describe('G06-01-24 dosyalar', () => {
  it('oyunun bütün betikleri sözdizimi olarak geçerli (tarayıcı modülü olarak)', async () => {
    const { spawnSync } = await import('node:child_process');
    for (const f of ['main.js', ...readdirSync(join(dir, 'js')).map((x) => `js/${x}`)]) {
      const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(join(dir, f), 'utf8'), encoding: 'utf8' });
      expect(r.status, `${f}: ${r.stderr.slice(0, 200)}`).toBe(0);
    }
  });
});

// ---------- Öğretim içeriği: üretilen HER soruda resim, tahta ve yanlış nedeni o sorunun sayılarıyla ve cevabıyla tutar. ----------
const stageSrc = readFileSync(join(dir, 'js', 'stage.js'), 'utf8');
const picture: (v: any) => string = new Function(`const clamp = (x, a, b) => Math.max(a, Math.min(b, x)); const esc = String; ${stageSrc.match(/function picture\(v\) \{[\s\S]*?\r?\n\}/)![0]} return picture;`)();
const everyStop = () => Object.entries(C.STOPS as Record<string, any>).flatMap(([key, d]) => d.ids.flatMap((id: string) => Array.from({ length: 70 }, (_, v) => C.stop(key, id, v).map((s: any, k: number) => ({ id, k, s }))).flat()));
const everyMonster = () => C.MONSTERS.concat('T06').flatMap((id: string) => Array.from({ length: C.TASKS.find((t: any) => t.id === id).variants }, (_, v) => C.monster(id, v).map((s: any, k: number) => ({ id, k, s }))).flat());
/** Sorunun bütün yanlış cevaplarının nedenleri. */
function reasons({ id, k, s }: any): { v: any; code: string; text: string }[] {
  if (s.way === 'kick') return s.items.flatMap((i: any, n: number) => (i.err ? [{ v: i.label, ...C.diagnose(id, k, s, n) }] : []));
  if (s.way === 'dial') return [...s.wrong.map((w: any) => w[0]), s.want + 1].map((n: number) => ({ v: n, ...C.diagnose(id, k, s, String(n).split('').map(Number)) }));
  if (s.way === 'feed' && s.mode === 'one') return s.items.flatMap((i: any, n: number) => (i.v === s.want ? [] : [{ v: i.v, ...C.diagnose(id, k, s, [n]) }]));
  if (s.way === 'feed') return s.items.map((i: any, n: number) => ({ v: i.v, ...C.diagnose(id, k, s, [n]) }));
  return [s.solution.slice(1), [...s.solution, 0]].map((bag) => ({ v: C.value(s, bag), ...C.diagnose(id, k, s, bag) }));
}
const texts = (q: any) => { const m = C.method(q.s), mini = C.mini(q.s); return [...reasons(q).map((r) => r.text), ...(m ? m.steps : []), ...(mini ? [mini.ask, mini.why] : []), q.s.title, q.s.big, q.s.ask, q.s.expl, q.s.hint].filter(Boolean) as string[]; };
const count = (html: string) => (html.match(/<i[ >]/g) || []).length;

describe('G06-01-24 yöntem resmi: çizilen adet söylenen adettir', () => {
  it('her sorunun resmi başlıktaki sayıları ve cevabı gösterir', () => {
    const bad: string[] = [], seen = new Set<string>();
    for (const q of everyStop()) {
      const { s } = q, tid = s.tid, vis = C.method(s)?.vis; if (!vis) continue; seen.add(tid);
      const html = picture(vis), n = count(html), title = s.title as string, right = s.way === 'kick' ? s.items[s.answer].label : '';
      const no = (why: string) => bad.push(`${tid} ${title}: ${why}`);
      if (tid === 'T07') { if (n !== 21) no(`21 yerine ${n}`); }
      else if (tid === 'T12') { if (n !== Number(right)) no(`cevap ${right}, çizilen ${n}`); }
      else if (tid === 'T18') { const [a, b] = right.match(/\d+/g)!.map(Number); if ((html.match(/<span/g) || []).length !== a || n !== a * b || !html.includes(`--c:${b}"`) || html.includes('pies')) no(`${a} tane 1 metrelik şerit, her biri ${b} parça değil`); }
      else if (tid === 'T13') { const [a, b] = right.match(/\d+/g)!.map(Number); if (n !== a) no(`${a} bütün yerine ${n}`); if (!html.includes(`--n:${b}"`)) no(`parça sayısı ${b} değil`); }
      else if (vis.k === 'bar') { const frac = title.match(/(\d+)\/(\d+)/), p = title.match(/%(\d+)/), want = frac ? [Number(frac[2]), Number(frac[1])] : [10, Number(p![1]) / 10]; const fill = [...html.matchAll(/--f:(\d+)%/g)].reduce((a, m) => a + Number(m[1]), 0) / 100; if (n !== want[0] || Math.abs(fill - want[1]) > 0.01) no(`çubuk ${fill}/${n}, beklenen ${want[1]}/${want[0]}`); }
      else if (vis.k === 'table') { const row = tid === 'T30' ? tableRow(title) : null, cells = [...html.split('sayı</th>')[1].matchAll(/<td>(-?\d+)<\/td>/g)].map((m) => Number(m[1])); if (!cells.every((v) => title.includes(String(v))) || (row && row.join() !== cells.join())) no(`tablo ${cells}`); }
      else if (vis.k === 'scale') { if (!ints(title).includes(Number(vis.r))) no(`terazi ${vis.r}`); for (const x of ints(vis.l)) if (!ints(title).includes(x)) no(`terazi ${vis.l}`); }
    }
    expect(bad.slice(0, 8)).toEqual([]);
    expect([...seen].sort()).toEqual(expect.arrayContaining(['T07', 'T11', 'T12', 'T13', 'T14', 'T15', 'T16', 'T18', 'T20', 'T25', 'T27', 'T28', 'T30']));
  });
});

describe('G06-01-24 tahta, yanlış nedeni ve küçük adım sorulan soruyu anlatır', () => {
  it('fener sorusu sayma sorusudur: 0 sayılmaz, tahtadaki katlar sorulan ana kadardır, sayınca cevap çıkar', () => {
    const bad: string[] = [];
    for (const q of everyMonster().filter((x: any) => x.id === 'T06')) {
      const { s } = q, [a, b] = ints(s.head), m = s.ask.match(/^0’dan sonra (\d+)\. saniye/);
      if (!m) { bad.push(`sayımın başı belirsiz: ${s.ask}`); continue; }
      const end = Number(m[1]), l = lcm(a, b), answer = Math.floor(end / l), at = `${s.big} ${end}`;
      if (s.want !== answer || end % l === 0) bad.push(`cevap ${at}`);
      const lists = C.method(s).steps.slice(0, 2).map((x: string) => ints(x.split(':')[1]));
      for (const [k, n] of [a, b].entries()) if (lists[k].join() !== Array.from({ length: Math.floor(end / n) }, (_, i) => n * (i + 1)).join()) bad.push(`tahta listesi ${at}: ${lists[k]}`);
      if (lists[0].filter((x: number) => lists[1].includes(x)).length !== answer) bad.push(`tahtadan sayınca cevap çıkmıyor ${at}`);
      for (const r of reasons(q)) {
        const t = `${at} / ${r.v}: ${r.text}`;
        if (/katı|daha küçüğü/.test(r.text)) bad.push(`ortak kat sorusu gibi ${t}`);
        if (/^Fazla/.test(r.text) && !(r.v > answer && r.v * l > end)) bad.push(t);
        if (/^Eksik/.test(r.text) && !(r.v < answer)) bad.push(t);
        if (/yanma sayısı/.test(r.text) && r.v !== Math.floor(end / a) && r.v !== Math.floor(end / b)) bad.push(t);
        if (/ilk ortak yanış/.test(r.text) && r.v !== l) bad.push(t);
      }
      const mini = C.mini(s); if (!/KEZ/i.test(mini.ask) || Number(mini.options[mini.answer]) !== ints(mini.ask).length) bad.push(`küçük adım saymaya götürmüyor: ${mini.ask}`);
    }
    expect(bad.slice(0, 8)).toEqual([]);
  });
  it('kat ve bölen tahtalarında cevap listelerde görünür', () => {
    for (const q of everyMonster().filter((x: any) => x.id === 'T02' || (x.id === 'T04' && x.k === 0))) {
      const lists = C.method(q.s).steps.slice(0, 2).map((x: string) => ints(x.split(':')[1])), common = lists[0].filter((x: number) => lists[1].includes(x));
      expect(q.id === 'T02' ? Math.min(...common) : Math.max(...common), q.s.head).toBe(q.s.want);
    }
  });
  it('soruda olmayan bir şeyden (meyve, pide, elmas, kaleci…) söz edilmez', () => {
    const nouns = [/elma(?!s)/i, /armut/i, /pide/i, /simi[td]/i, /elmas/i, /bilet/i, /çıkartma/i, /kaleci/i, /albüm/i, /bardak/i, /fener/i];
    const bad: string[] = [];
    for (const q of [...everyStop(), ...everyMonster()]) {
      const asked = [q.s.title, q.s.big, q.s.ask, q.s.tag, q.s.head].join(' ');
      for (const t of texts(q)) for (const n of [...nouns, ...(/elma|armut|meyve/i.test(asked) ? [] : [/meyve/i])]) if (n.test(t) && !n.test(asked)) bad.push(`${q.s.tid} ${asked.slice(0, 60)} :: ${t}`);
    }
    expect([...new Set(bad)].slice(0, 8)).toEqual([]);
  });
  it('sekize bölme sorulmaz', () => {
    for (const q of everyStop().filter((x: any) => x.s.tid === 'T24')) { const m = C.mini(q.s), big = q.s.title.match(/\d+/)[0]; expect(m.ask, q.s.title).toMatch(new RegExp(`^${big} ÷ \\d+ = \\?`)); expect(Number.isInteger(Number(m.options[m.answer])), m.ask).toBe(true); } // küçük adım sorunun kendi sayısıyla
    for (const q of everyStop().filter((x: any) => x.s.tid === 'T24')) expect(q.s.items.map((i: any) => Number(i.label)), q.s.title).not.toContain(8);
  });
});

describe('G06-01-24 sayı ekleri: her sayı, her yazı', () => {
  // Bağımsız okuyucu: sayıyı sözcükle yazar, eki son sözcüğe ekler.
  const words = (n: number): string => (n >= 1000 ? `${n >= 2000 ? words(Math.floor(n / 1000)) + ' ' : ''}bin${n % 1000 ? ' ' + words(n % 1000) : ''}` : n >= 100 ? `${n >= 200 ? words(Math.floor(n / 100)) + ' ' : ''}yüz${n % 100 ? ' ' + words(n % 100) : ''}` : n >= 10 ? ['on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'][Math.floor(n / 10) - 1] + (n % 10 ? ' ' + words(n % 10) : '') : ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'][n]);
  const abl = (n: number) => { const w = words(n), v = w.match(/[aeıioöuü]/g)!.pop()!; return `${/[çfhkpsşt]$/.test(w) ? 't' : 'd'}${'aıou'.includes(v) ? 'a' : 'e'}n`; };
  it('ayrılma eki 0–3000 arasında okunuşa uyar', () => {
    for (let n = 0; n <= 3000; n++) expect(C.ek(n, 'abl'), String(n)).toBe(`${n}’${abl(n)}`);
  });
  it('oyundaki bütün yazılarda sayıdan sonraki ek doğrudur; lira “₺’nın” alır', () => {
    const kinds = ['acc', 'poss', 'dat', 'gen', 'loc', 'abl'], bad: string[] = [];
    for (const q of [...everyStop(), ...everyMonster()]) for (const t of texts(q)) {
      if (/₺’n[iuü]n/.test(t)) bad.push(t);
      for (const m of t.matchAll(/(?<![\d,])(\d+)’([a-zçğıöşü]+)/g)) if (!/^l[iıuü]/.test(m[2]) && !kinds.some((k) => C.ek(Number(m[1]), k) === `${m[1]}’${m[2]}`)) bad.push(`${m[0]} :: ${t}`);
      for (const m of t.matchAll(/(?<![\d,])(\d+)’([dt][ae]n)(?![a-zçğıöşü])/g)) if (m[2] !== abl(Number(m[1]))) bad.push(`${m[0]} :: ${t}`);
    }
    expect([...new Set(bad)].slice(0, 8)).toEqual([]);
  });
});

describe('G06-01-24 eski kayıt: yeni sorular, ilerleme korunur', () => {
  it('v4 kaydı açılır: biten leveller kalır, sorular yeniden üretilir', () => {
    const S = R.init(9); let n = 0; while (Object.keys(S.completed).length < 6 && n++ < 400) step(S);
    const old = JSON.parse(JSON.stringify(S)); old.v = 4; old.item = [{ way: 'carry', items: [{ v: 40, label: 'undefined' }], want: 1 }]; old.step = 0;
    const T = R.migrate(old);
    expect(T.v).toBe(5); expect(Object.keys(T.completed)).toEqual(Object.keys(S.completed)); expect(T.li).toBe(R.LEVELS.findIndex((l: any) => !S.completed[l.id])); expect(JSON.stringify(T.item)).not.toContain('undefined');
    expect(R.migrate(JSON.parse(JSON.stringify(T))).item).toEqual(T.item);
  });
});

describe('G06-01-24 tuşlanan cevapta listede olmayan yanlış', () => {
  it('neden sorulan soruya göredir: örüntüde eşitlik denmez', () => {
    for (const id of C.STOPS.V.ids) for (let v = 0; v < 70; v++) for (const s of C.stop('V', id, v)) {
      const t = C.diagnose(id, 0, s, String(s.want + 1000).split('').map(Number)).text;
      expect(t, s.title).not.toContain('undefined');
      if (/eşitlik/.test(t)) expect(/adım|Örüntü|Tablo|Değeri|kaç eder/.test(s.title), `${s.title} :: ${t}`).toBe(false);
    }
  });
});

describe('G06-01-24 ekrandaki söz ekrandaki şeyle aynıdır', () => {
  it('doğru cevaptan sonraki başlık boş “60 → 60” olmaz; çarpımda kurulan işlem yazar', () => {
    let n = 0;
    for (const { s } of everyMonster() as any[]) {
      const chosen = s.product ? s.solution : [s.items.findIndex((i: any) => i.v === s.want)], t: string = C.flash(s, chosen);
      expect(t, s.big).not.toMatch(/^(\S+) → \1$/);
      if (s.product) { expect(t).toMatch(/×.*= \d+$/); expect(t.split(' = ')[0].split(' × ').reduce((a, x) => a * Number(x), 1)).toBe(s.want); n++; }
    }
    expect(n).toBeGreaterThan(20);
  });
  it('sepet ve fener sorularında başlıktaki sayının neyi saydığı yazılır', () => {
    let n = 0;
    for (const { id, s } of everyMonster() as any[]) if (id === 'T04' || id === 'T06') { expect(C.flash(s, s.solution || []), s.big).toMatch(/ (sepet|meyve|kez)$/); n++; }
    expect(n).toBeGreaterThan(10);
  });
  it('kule yöntemindeki her çevirme gerçekten birim değiştirir (“60 cm = 60 cm” yazmaz)', () => {
    let n = 0;
    for (const id of C.STOPS.N.ids) for (let v = 0; v < 70; v++) for (const s of C.stop('N', id, v)) { const line: string = C.method(s).steps[0]; const pairs = [...line.matchAll(/([\d,]+ [a-z]+) = ([\d,]+ [a-z]+)/g)]; if (!line.startsWith('Hepsini')) continue; expect(pairs.length, line).toBeGreaterThan(0); for (const m of pairs) { expect(m[1].split(' ')[1], line).not.toBe(m[2].split(' ')[1]); expect(mm(m[1]), line).toBe(mm(m[2])); } n++; }
    expect(n).toBeGreaterThan(50);
  });
  it('canavar gösteriminde “2 = 2” gibi boş bir satır yoktur', () => {
    const fn = stageSrc.match(/function demo\(sp\) \{[\s\S]*?\r?\n\}/)![0];
    expect(fn).toContain('Örnek 30: önce 2 ver');
    expect(fn).toMatch(/lines = list\.map\(\(_, k\) => \(k \?/);
  });
  it('yanlışta kaldırılan kule için neden, kaldırılan denemeyi anlattığını söyler', () => {
    let n = 0;
    for (const id of C.STOPS.N.ids) for (let v = 0; v < 70; v++) for (const s of C.stop('N', id, v)) for (const bag of [s.solution.slice(1), [...s.solution, 0]]) { const t = C.diagnose(id, 0, s, bag).text; if (!/Birimi/.test(t)) { expect(t, s.big).toMatch(/^Yaptığın kule .* Bloklar geri gitti\.$/); const d = t.match(/([\d,]+ (?:mm|cm|m|km)) /)![1]; expect(mm(d), t).toBe(Math.abs(mm(C.towerBar(s, [], true).left.replace('Kalan: ', '')) - mm(C.towerBar(s, bag, true).now.match(/Kulen: ([\d,]+ \S+)/)![1]) + mm(C.towerBar(s, [], true).now.match(/Kulen: ([\d,]+ \S+)/)![1]))); n++; } }
    expect(n).toBeGreaterThan(100);
  });
  it('yöntem tahtası yalnız kartta duran sorudan çizilir (tarayıcıda her karede de bakılır)', () => {
    const fn = stageSrc.match(/function methodBoard\(\) \{[\s\S]*?\r?\n\}/)![0];
    expect(fn).toContain('st.board');
    expect(fn).not.toMatch(/stepOf|C\.method/);
    expect(stageSrc).toMatch(/function drawCard\(\) \{[\s\S]{0,160}st\.board = null/);
    expect(stageSrc).toMatch(/export function card\(\) \{ drawCard\(\); if \(K\) methodBoard\(\); \}/);
  });
});
