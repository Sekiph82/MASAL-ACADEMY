import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../helpers/game-rules';

// Her cümledeki her sayı görev verisinden yeniden hesaplanır.
const file = JSON.parse(readFileSync(join(root, 'content/v9/science/sink-float/tasks.json'), 'utf8'));
const tasks: any[] = Array.isArray(file) ? file : file.tasks;
const r2 = (x: number) => Math.round(x * 100) / 100;
const nums = (t: string) => (t.match(/\d+(?:,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
const goals: Record<string, string> = { '÷': '/', '×': '*', '−': '-', '+': '+' };

/** Kalıpla yazılan cümlelerde sayıların tam dizisi; diğerlerinde null. */
function exact(q: any): number[] | null {
  if (q.kind === 'cut') {
    const d = r2(q.sample ? q.sample.m / q.sample.v : q.barM / q.barV), cm3 = r2(q.want / d);
    const slice = q.mode === 'rest' ? (10 * q.sliceV - cm3) / q.sliceV : cm3 / q.sliceV;
    return [...(q.sample ? [q.sample.m, q.sample.v] : [q.barM, q.barV]), d, q.want, cm3, r2(slice)];
  }
  if (q.kind === 'sort') return q.parcels.flatMap((p: any, i: number) => [i + 1, p.m, p.v, r2(p.m / p.v)]);
  if (q.kind === 'layer') return [...q.order.map((i: number) => r2(q.liquids[i].m / q.liquids[i].v)), r2(q.bead.m / q.bead.v)];
  if (q.kind === 'crane') {
    const d = q.table.find((x: any) => x.name === q.material).d;
    return q.ask === 'm' ? [1, d, d, q.v, r2(d * q.v)] : [1, d, q.m, d, r2(q.m / d)];
  }
  return null;
}
/** Elle yazılan cümlelerde geçebilecek sayılar. */
function derived(q: any) {
  const set = new Set<number>([1]);
  const add = (o: any) => {
    if (!o || typeof o.m !== 'number' || typeof o.v !== 'number') return;
    for (const x of [o.m, o.v, o.m / o.v]) set.add(r2(x));
    if (typeof o.initial === 'number') { set.add(o.initial); set.add(o.initial + o.v); }
  };
  add(q); add(q.sample); add(q.a); add(q.b); add(q.c); add(q.alt); add(q.liquid);
  if (q.way === 'load') set.add(q.v - q.m); // dubaya eklenecek ağırlık
  for (const o of q.objects ?? []) { add(o); set.add(o.before); set.add(o.after); }
  for (const list of [q.samples, q.liquids, q.parcels, q.beads]) for (const o of list ?? []) add(o);
  if (q.rows) for (const row of q.rows) { add({ m: row.m, v: row.after - row.before }); set.add(row.before); set.add(row.after); }
  if (q.kind === 'tool') { add({ m: q.m, v: q.v }); for (const w of q.waters) { set.add(w); set.add(w + q.v); } set.add(q.max); }
  if (q.line !== undefined) set.add(q.line);
  if (q.shell !== undefined) set.add(q.shell);
  if (q.lamp !== undefined) set.add(q.lamp);
  return set;
}

describe('Batıyor mu? • cümlelerdeki sayılar', () => {
  it.each(tasks.map((q) => [q.id, q]))('%s', (_id, q: any) => {
    const sentences = [q.cue, q.why, q.claim?.text].filter(Boolean) as string[];
    for (const text of sentences) {
      // yazılı her işlem doğru olmalı (zincir: a ÷ b = c ÷ d = e biçimi de)
      for (const m of text.matchAll(/(\d+(?:,\d+)?) ([÷×−+]) (\d+(?:,\d+)?) = (\d+(?:,\d+)?)/g)) {
        const [a, b, c] = [m[1], m[3], m[4]].map((x) => Number(x.replace(',', '.')));
        const op = goals[m[2]], got = op === '/' ? a / b : op === '*' ? a * b : op === '-' ? a - b : a + b;
        expect(r2(got), text).toBe(c);
      }
    }
    const want = exact(q);
    if (want) expect(nums(q.why), q.why).toEqual(want);
    const allowed = derived(q);
    for (const d of (q.kind === 'cut' ? [] : sentences)) if (!(want && d === q.why)) for (const n of nums(d))
      expect(allowed.has(n) || (q.claim && n === q.claim.x), `${n}: ${d}`).toBe(true);
  });
});
