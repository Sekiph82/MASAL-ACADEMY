import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-06-07';
const dir = join(gamesDir, ID);
const R = loadRules(ID);
const win: Record<string, any> = {};
new Function('window', readFileSync(join(dir, 'game', 'content.js'), 'utf8'))(win);
const TASKS = win.IS_CONTENT.TASKS as any[];
const step = (S: any, id: string) => { R.apply(S, { id }); return S; };
const legal = (S: any): string[] => R.actions(S).map((a: any) => a.id);
/** Doğru yolu izler; yardım istemez. */
const solveUntil = (S: any, stop: (s: any) => boolean) => { for (let i = 0; i < 300 && !stop(S); i++) step(S, [...R.goodActions(S)][0] as string); return S; };
/** Verilen bilgileri toplar, nesneyi verilen yere götürür, gerekçeyi seçer. */
function act(S: any, item: string, target: string, note: string) {
  const v = R.variant(S);
  for (const s of v.spots) step(S, `look-${s.id}`);
  for (const a of v.asks) step(S, `ask-${a.id}`);
  step(S, `take-${item}`); step(S, `give-${target}`); step(S, `why-${note}`);
  return S;
}

describe(`${ID} kurallar`, () => {
  it('belirlenimci ve doğru yolla biter; dört iş de yardımsız sayılmaz (ilki rehberli)', () => {
    expect(R.init(7)).toEqual(R.init(7));
    const S = solveUntil(R.init(7), (s) => s.stage === 'done');
    expect(S.stage).toBe('done');
    expect(S.count).toEqual({ total: 4, correct: 4, independent: 3 });
    expect(R.solve(R.init(3)).length).toBeGreaterThan(20);
  });
  it('dört işin kimliği, yeri ve durumu farklı', () => {
    expect(new Set(TASKS.map((t) => t.id)).size).toBe(4);
    expect(new Set(TASKS.map((t) => t.bg)).size).toBe(4);
    const notes = TASKS.flatMap((t) => t.variants.map((v: any) => v.spots.map((s: any) => s.note).join('|')));
    expect(new Set(notes).size).toBe(notes.length);
  });
  it('her nesne-yer çiftinin doğal sonucu yazılı; kayıtlı bilgiler gerçek', () => {
    for (const t of TASKS) for (const v of t.variants) {
      for (const n of v.key) expect(R.noteText(v, n), `${t.id} ${n}`).toBeTruthy();
      for (const i of t.items) for (const g of t.targets) if (!v.accept.includes(`${i.id}@${g.id}`)) {
        const bad = R.badOf(v, i.id, g.id);
        expect(bad, `${t.id} ${i.id}@${g.id}`).toBeTruthy();
        expect(R.CODES).toContain(bad[0]);
      }
    }
  });
  it('tek bir kural bütün durumları çözmez: hiçbir nesne, yer ya da “bekle” her yerde doğru değil', () => {
    const all = TASKS.flatMap((t) => t.variants);
    const items = new Set(all.flatMap((v: any) => v.accept.map((a: string) => a.split('@')[0])));
    for (const i of items) expect(all.every((v: any) => v.accept.some((a: string) => a.startsWith(`${i}@`))), i as string).toBe(false);
    expect(all.some((v: any) => v.accept.some((a: string) => a.startsWith('bekle@')))).toBe(true);
    // Aynı işin durumları arasında doğru nesne değişir.
    for (const t of TASKS.filter((x) => x.variants.length > 1)) expect(new Set(t.variants.map((v: any) => v.accept[0].split('@')[0])).size, t.id).toBeGreaterThan(1);
    // Konuşma satırı ve etiketler doğru nesnenin adını söylemez.
    for (const t of TASKS) for (const i of t.items.filter((x: any) => x.id !== 'bekle')) expect(`${t.title} ${t.intro}`.toLocaleLowerCase('tr')).not.toContain(i.label.toLocaleLowerCase('tr'));
  });
  it('araba en az iki bilgiyle açılır; parmak kayması yanlış sayılmaz (geri bırakılır)', () => {
    const S = R.init(1);
    expect(legal(S).some((i) => i.startsWith('take-'))).toBe(false);
    step(S, 'look-yer'); step(S, 'ask-nasil');
    step(S, 'take-araba'); step(S, 'drop');
    expect(S.stage).toBe('explore');
    step(S, 'take-araba'); step(S, 'give-kapi'); step(S, 'back');
    expect(S.stage).toBe('hold');
    expect(S.errors).toEqual({});
  });
  it('her hata kodu tetiklenir ve deneme olayı eksiksiz', () => {
    const seen = new Set<string>();
    for (const [item, target, note, code] of [['torba', 'kapi', 'a-nasil', 'E_ONUR'], ['araba', 'kisi', 'a-nasil', 'E_IHTIYAC'], ['bekle', 'kisi', 'a-nasil', 'E_BEKLE'], ['torba', 'kisi', 's-ev', 'E_KANIT']] as const) {
      const S = act(R.init(1), item, target, note);
      const e = S.events.find((x: any) => x.type === 'attempt').payload;
      expect(e).toMatchObject({ correct: false, errorCode: code, stepId: 'help', levelId: `${ID}-L01` });
      seen.add(code);
    }
    expect([...seen].sort()).toEqual([...R.CODES].sort());
  });
  it('yanlış, ipuçlu ya da gerekçesiz çözüm ustalık vermez: aynı beceri yeni durumla gelir', () => {
    for (const how of ['wrong', 'hint', 'evidence']) {
      const S = solveUntil(R.init(5), (s) => s.k === 1 && s.stage === 'explore');
      if (how === 'hint') step(S, 'hint');
      if (how === 'wrong') act(S, 'top', 'yan', 'a-otur');
      else act(S, 'simit', 'yan', how === 'evidence' ? 's-alan' : 'a-otur');
      step(S, 'next');
      expect([S.k, S.vi, S.stage], how).toEqual([1, 1, 'explore']);
      expect(S.count.total).toBe(1);
      solveUntil(S, (s) => s.stage === 'card');
      expect(S.count.independent).toBe(1);
    }
  });
  it('rehberli örnekte yanlış yapan aynı örneği yeniden dener; ipucu yok', () => {
    const S = act(R.init(1), 'su', 'kisi', 'a-nasil');
    step(S, 'next');
    expect([S.k, S.vi, S.stage, S.notes.length]).toEqual([0, 0, 'explore', 0]);
    expect(legal(S)).not.toContain('hint');
  });
  it('rastgele dokunan biri bağımsız işlerde ender tutturur', () => {
    const { pick } = tools(11);
    let tries = 0, clean = 0;
    for (let n = 0; n < 1500; n++) {
      const S = solveUntil(R.init(n + 1), (s) => s.k === 2 && s.stage === 'explore');
      for (let i = 0; i < 80 && S.stage !== 'result'; i++) step(S, pick(legal(S).filter((x) => !['idle', 'hint', 'drop', 'back'].includes(x))) as string);
      if (S.stage !== 'result') continue;
      tries++; if (S.result.clean) clean++;
    }
    expect(tries).toBeGreaterThan(1000);
    expect(clean / tries).toBeLessThan(0.15);
  });
  it('kayıt aynen döner; bozuk ya da eski kayıt reddedilir', () => {
    const S = solveUntil(R.init(9), (s) => s.k === 2 && s.stage === 'why');
    const back = R.migrate(JSON.parse(JSON.stringify(S)));
    expect(back).toEqual({ ...S, events: [] });
    expect(solveUntil(back, (s) => s.stage === 'done').count.total).toBe(4);
    for (const bad of [null, {}, { ...S, v: 0 }, { ...S, k: 9 }, { ...S, vi: 9 }, { ...S, notes: ['s-yok'] }]) expect(R.migrate(bad)).toBeNull();
  });
  it('olaylar: seviye başı, rehber sonu, seviye sonu; kayıtta ve olaylarda ad yok', () => {
    const S = R.init(1), types: string[] = S.events.map((e: any) => e.type);
    for (let i = 0; i < 300 && S.stage !== 'done'; i++) { step(S, [...R.goodActions(S)][0] as string); types.push(...S.events.map((e: any) => e.type)); }
    expect(types.filter((x) => x === 'level_started')).toHaveLength(4);
    expect(types.filter((x) => x === 'tutorial_completed')).toHaveLength(1);
    expect(types.filter((x) => x === 'level_completed')).toHaveLength(4);
    expect(types.filter((x) => x === 'attempt')).toHaveLength(4);
    expect(JSON.stringify(S)).not.toMatch(/nickname|profile/);
  });
  it('görseller, sesler ve dil anahtarları yerinde', () => {
    const arts = new Set<string>(['nermin-bak', 'nermin-selam', 'kid-dur', 'kid-uzat', 'kid-mutlu']);
    for (const t of TASKS) {
      arts.add(t.bg);
      for (const i of t.items) if (!['i-bekle', 'i-kucak', 'i-cagir'].includes(i.art)) arts.add(i.art);
      for (const v of t.variants) { arts.add(v.pose); arts.add(v.good.pose); for (const b of Object.values(v.bad) as any[]) if (b[3]) arts.add(b[3]); for (const p of [...(v.props ?? []), ...(v.extra ?? []), ...(v.good.shows ?? [])]) arts.add(p.art); }
    }
    for (const a of arts) expect(existsSync(join(dir, 'game', 'assets', `${a}.webp`)), a).toBe(true);
    const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
    const main = readFileSync(join(dir, 'game', 'main.js'), 'utf8');
    for (const m of main.matchAll(/t\('([a-z]+\.[A-Za-z]+)'/g)) expect(tr[m[1]!], m[1]).toBeTruthy();
    for (const k of ['look', 'take', 'give', 'why', 'result', 'card']) expect(tr[`goal.${k}`]).toBeTruthy();
    const audio = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'audio', 'audio-manifest.json'), 'utf8'));
    for (const m of main.matchAll(/play\('([a-z-]+)'\)/g)) expect(audio.sounds[m[1]!], m[1]).toBeTruthy();
  });
});
