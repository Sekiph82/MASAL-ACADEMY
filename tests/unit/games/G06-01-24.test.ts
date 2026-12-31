import { describe, it, expect } from 'vitest';
import { loadRules } from '../helpers/game-rules';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(__dirname, '..', '..', '..', 'games', 'grade-06', 'G06-01-24', 'game');
const win: any = {};
new Function('window', readFileSync(join(dir, 'content.js'), 'utf8'))(win);
new Function('window', readFileSync(join(dir, 'rules.js'), 'utf8'))(win);
const R = win.GAME_RULES;
const C = win.MA_CONTENT;
const run = (S: any, id: string) => { R.apply(S, { id }); return S.events; };
const playRoom = (S: any, room: number) => { let n = 0; while (!S.done && R.level(S).room === room && n++ < 200) { const good = R.goodActions(S); const a = R.actions(S).find((x: any) => good.has(x.id)); run(S, a.id); } };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const cm = (x: string) => { const [n, u] = x.split(' '); const v = Number(n.replace(',', '.')); return Math.round(u === 'm' ? v * 100 : u === 'mm' ? v / 10 : v); };

describe('G06-01-24 içerik', () => {
  it('köprü boşlukları yazılan birimlerden bağımsız hesapla da tam kapanır', () => {
    for (const it of [...C.T01, ...C.T05]) {
      expect(it.planks.map((p: any) => cm(p[1]))).toEqual(it.planks.map((p: any) => p[0]));
      expect(it.solution.reduce((n: number, i: number) => n + cm(it.planks[i][1]), 0)).toBe(it.gap);
    }
    for (const it of C.T01) expect(cm(it.label)).toBe(it.gap);
    for (const it of C.T05) expect(cm(it.total) - cm(it.built)).toBe(it.gap);
  });
  it('ortak kat, ortak bölen ve 6 ile bölünme cevapları bağımsız hesapla tutar', () => {
    for (const k of C.T02) expect(k.answer).toBe((k.a * k.b) / gcd(k.a, k.b));
    for (const g of C.T04) { expect(g.answer).toBe(gcd(g.a, g.b)); expect(g.each).toBe(g.a / g.answer + g.b / g.answer); }
    for (let seed = 1; seed < 40; seed++) for (const row of C.stonesItem(seed).rows) expect(row.filter((n: number) => n % 6 === 0)).toHaveLength(1);
  });
  it('doğru taş ve köprünün doğru kalasları hep aynı sırada durmaz', () => {
    const places = new Set<number>(); const orders = new Set<string>();
    for (let seed = 1; seed < 30; seed++) { places.add(C.stonesItem(seed).rows[0].findIndex((n: number) => n % 6 === 0)); orders.add(R.init(seed).order.join('')); }
    expect(places.size).toBe(4); expect(orders.size).toBeGreaterThan(5);
  });
});

describe('G06-01-24 kurallar', () => {
  it('doğru eylemlerle baştan sona biter; her görevin kimliği sabit ailede kalır', () => {
    const S = R.init(3); const seen: any[] = [];
    let n = 0; while (!S.done && n++ < 500) { const good = R.goodActions(S); seen.push(...run(S, R.actions(S).find((x: any) => good.has(x.id)).id)); }
    expect(R.status(S)).toBe('won');
    expect(seen.filter((e) => e.type === 'level_completed')).toHaveLength(R.LEVELS.length);
    for (const e of seen.filter((e) => e.type === 'attempt')) expect(e.payload.taskId).toMatch(/^G06-01-24-T0[1-5]-v\d+$/);
  });
  it('örnek görev yardımlı sayılır; tek başına seviyede yanlıştan sonra yeni görevle yardımsız çözmeden geçilmez', () => {
    const S = R.init(3);
    const first = []; while (S.rep === 0) { const good = R.goodActions(S); first.push(...run(S, R.actions(S).find((x: any) => good.has(x.id)).id)); }
    expect(first.find((e: any) => e.type === 'attempt').payload.hintLevel).toBe(3);
    while (S.li === 0) { const good = R.goodActions(S); run(S, R.actions(S).find((x: any) => good.has(x.id)).id); }
    const li = S.li;
    const wrong = S.order.find((i: number) => !S.item.solution.includes(i));
    run(S, `add-${wrong}`); const e = run(S, 'check'); expect(e[0].payload.correct).toBe(false); expect(R.ERROR_TO_LEVEL[e[0].payload.errorCode]).toBeTruthy();
    run(S, 'undo'); const before = S.vi;
    while (S.li === li && S.vi === before) { const good = R.goodActions(S); run(S, R.actions(S).find((x: any) => good.has(x.id)).id); }
    expect(S.li).toBe(li); expect(S.vi).not.toBe(before);
    playRoom(S, 0); expect(R.level(S).room).toBe(1);
  });
  it('yanlışın nedeni çocuğun kurduğu sayıyla söylenir', () => {
    const S = R.init(3); playRoom(S, 0);
    const { a, b } = S.item;
    for (let i = 0; i < a; i++) run(S, 'feed-1');
    const e = run(S, 'check');
    expect(e[0].payload.errorCode).toBe('E_KAT_DEGIL'); expect(S.say.text).toContain(`${a % b}`); expect(S.bag).toEqual([]);
  });
  it('yanlış taş 6 ile bölünme hatasını adlandırır ve aynı sırada kalır', () => {
    const S = R.init(3); playRoom(S, 0); playRoom(S, 1); expect(R.level(S).room).toBe(2);
    const bad = S.item.rows[0].findIndex((n: number) => n % 6 !== 0);
    const e = run(S, `hop-${bad}`);
    expect(e[0].payload.errorCode).toMatch(/^E_BOL_/); expect(S.step).toBe(0);
  });
  it('kayıt geri yüklenince aynı görev sürer, bozuk kayıt reddedilir', () => {
    const S = R.init(9); playRoom(S, 0); run(S, 'feed-1');
    const T = R.migrate(JSON.parse(JSON.stringify(S)));
    expect(T.bag).toEqual(S.bag); expect(T.item).toEqual(S.item); expect(R.taskId(T)).toBe(R.taskId(S));
    expect(R.migrate({ v: 1, li: 99 })).toBeNull(); expect(R.migrate(null)).toBeNull();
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
    expect(loadRules).toBeTypeOf('function');
  });
});
