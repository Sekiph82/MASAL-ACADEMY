import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';

const root = join(__dirname, '../../..'), dir = join(root, 'games/grade-06/G06-03-04');
const read = (p: string) => readFileSync(p, 'utf8'), win: any = {};
runInNewContext(read(join(dir, 'game/content-v9.js')), { window: win });
runInNewContext(read(join(dir, 'game/rules.js')), { window: win });
const R = win.GAME_RULES, masal = JSON.parse(read(join(dir, 'masal.json')));
const plan = JSON.parse(read(join(root, 'content/v9/turkish/idiom-land/tasks.json')));
const act = (s: any, id: string) => { expect(R.actions(s).map((a: any) => a.id)).toContain(id); R.apply(s, { id }); return s.events; };
const until = (s: any, ok: (s: any) => boolean) => { let n = 0; while (!ok(s) && n++ < 400) act(s, R.expected(s)); expect(ok(s)).toBe(true); return s; };
const at = (li: number, seed = 1) => until(R.init(seed), (s) => s.step !== 'map' && s.li === li);
const texts = (s: any) => s.built.map((i: number) => R.stones(s)[i].t);

describe('Deyimler Ülkesi', () => {
  it('sahne metinleri onaylı içerikle aynı', () => {
    const list = Array.isArray(plan) ? plan : plan.tasks;
    for (const [key, t] of Object.entries<any>(R.TASKS)) {
      const src = list.find((x: any) => String(x.id ?? x.taskId).endsWith(key.slice(1)));
      expect(src, key).toBeTruthy(); expect(JSON.stringify(src)).toContain(t.idiom);
      expect(R.KESE[t.idiom]).toBeTruthy();
    }
  });
  it('her tohumda sona ulaşılır, çıkmaz yok', () => {
    for (let seed = 1; seed <= 60; seed++) { const s = R.init(seed); for (const id of R.solve(s)) act(s, id); expect(s.done).toBe(true); expect(Object.keys(s.mastered)).toHaveLength(2); }
  }, 60000);
  it('sahneler bitmeden cümle kurulmaz; deyim sahnede kanıtıyla gösterilir', () => {
    const s = at(3); expect(s.step).toBe('look'); expect(R.actions(s).some((a: any) => a.id.startsWith('card-'))).toBe(false);
    until(s, (x) => x.step === 'proof'); const wrong = R.cur(s).spots.findIndex((p: any) => !p.proof);
    const e = act(s, 'proof-' + wrong).find((x: any) => x.type === 'attempt'); expect(e.payload).toMatchObject({ correct: false, stepId: 'kanit' }); expect(s.step).toBe('proof');
  });
  it('yanlış kart nedenini söyler, sahne bozulmaz', () => {
    for (const li of [1, 2, 3]) {
      const s = until(at(li), (x) => x.step === 'card'), i = R.cards(s).findIndex((c: any) => !c.ok); act(s, 'card-' + i);
      expect(act(s, 'send-card').find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_MISUSE');
      expect(s.msg.t.length).toBeGreaterThan(20); expect(s.msg.cry).toBeTruthy(); expect(s.oops).toBeTruthy(); expect(R.actions(s).map((a: any) => a.id)).not.toContain('card-' + i);
    }
  });
  it('bütün hata kodları üretilebilir ve manifestte tanımlı', () => {
    const seen = new Set<string>(['E_MISUSE']);
    for (let seed = 1; seed <= 6; seed++) for (let li = 0; li < R.LEVELS.length; li++) {
      const s = until(at(li, seed), (x) => x.step === 'build'), t = R.cur(s), list = R.stones(s);
      for (const d of list.filter((x: any) => x.err)) {
        const c = JSON.parse(JSON.stringify(s)); c.built = [...c.built.slice(0, 2)]; while (c.built.length < 2) act(c, 'stone-' + list.findIndex((x: any, i: number) => !x.err && !c.built.includes(i)));
        act(c, 'stone-' + list.indexOf(d)); const p = act(c, 'check').find((e: any) => e.type === 'attempt').payload;
        expect(p).toMatchObject({ correct: false, errorCode: d.err }); expect(c.msg.t).toBe(d.why); seen.add(d.err); expect(texts(c)).not.toContain(d.t);
        expect(masal.levels[li].errorCodes).toContain(d.err);
      }
      const c = JSON.parse(JSON.stringify(s)); c.built = t.answer.slice().reverse().map((w: string) => list.findIndex((x: any) => x.t === w)); expect(act(c, 'check')[0].payload.errorCode).toBe('E_ORDER'); seen.add('E_ORDER');
    }
    expect([...seen].sort()).toEqual(Object.keys(R.ERROR_TO_LEVEL).sort()); expect(R.ERROR_TO_LEVEL).toEqual(masal.errorToLevel);
  });
  it('eşdeğer söz dizilişleri kabul edilir', () => {
    let n = 0;
    for (const [key, t] of Object.entries<any>(R.TASKS)) for (const path of t.accept || []) {
      const li = R.LEVELS.findIndex((l: any) => l.tasks.includes(key)); let s: any = null;
      for (let seed = 1; seed < 9 && !s; seed++) { const x = until(at(li, seed), (y) => y.step === 'build'); if (x.q[x.qi] === key) s = x; }
      if (!s) continue; s.built = path.map((w: string) => R.stones(s).findIndex((x: any) => x.t === w)); act(s, 'check'); expect(s.msg?.bad).toBeFalsy(); n++;
    }
    expect(n).toBeGreaterThan(1);
  });
  it('bağımsız bölümde hata yeni bir sahne ekler; ipucu ya da hata temiz sayılmaz', () => {
    const s = until(at(3), (x) => x.step === 'build'), before = s.q.slice(); act(s, 'hint'); s.built = [0, 1, 2]; const list = R.stones(s); s.built[2] = list.findIndex((x: any) => x.err); s.built = [...new Set(s.built)]; while (s.built.length < 3) s.built.push(list.findIndex((_: any, i: number) => !s.built.includes(i)));
    act(s, 'check'); expect(s.q).toHaveLength(before.length + 1); expect(before).not.toContain(s.q.at(-1));
    until(s, (x) => x.step === 'done'); expect(s.clean).toBe(0);
    until(s, (x) => x.step === 'map'); expect(s.result).toMatchObject({ total: 3, clean: 2, master: true });
  });
  it('rastgele dokunuş ustalık vermez', () => {
    let m = 0; for (let seed = 1; seed <= 25; seed++) { let h = seed; const s = R.init(seed); for (let n = 0; n < 600 && !s.done; n++) { h = (h * 1103515245 + 12345) & 0x7fffffff; const a = R.actions(s).filter((x: any) => !x.idle && x.id !== 'leave'); act(s, a[(h >> 8) % a.length].id); } if (s.done) m++; }
    expect(m).toBe(0);
  }, 60000);
  it('doğru kart metin uzunluğundan ya da yerinden anlaşılmaz', () => {
    let longest = 0, shortest = 0, total = 0; const pos: Record<number, number> = {};
    for (let seed = 1; seed <= 40; seed++) for (const li of [1, 2, 3, 4]) { const s = at(li, seed); if (R.cur(s).kind !== 'kur') continue; const c = R.cards(s), L = c.map((x: any) => x.idiom.length), g = c.findIndex((x: any) => x.ok); total++; if (L[g] === Math.max(...L)) longest++; if (L[g] === Math.min(...L)) shortest++; pos[g] = (pos[g] || 0) + 1; }
    expect(longest / total).toBeLessThan(.5); expect(shortest / total).toBeLessThan(.5); expect(Object.keys(pos).length).toBeGreaterThan(2);
  }, 60000);
  it('kanıt etiketi anlamın sözcüğünü tekrarlamaz (cevap sızmaz)', () => {
    const stems = (x: string) => (x.toLocaleLowerCase('tr').match(/[a-zçğıöşü]{4,}/g) || []).map((w) => w.slice(0, 4));
    for (const l of R.LEVELS.slice(3)) for (const k of l.tasks) { const t = R.TASKS[k], ban = stems(R.KESE[t.idiom]); for (const p of t.spots) expect(stems(p.tag).filter((w) => ban.includes(w)), `${k}: ${p.tag}`).toEqual([]); }
  });
  it('kayıt geri yüklenir', () => { const s = until(at(2), (x) => x.step === 'build'), c = JSON.parse(JSON.stringify(s)); for (const id of R.solve(c)) act(c, id); expect(c.done).toBe(true); });
});
