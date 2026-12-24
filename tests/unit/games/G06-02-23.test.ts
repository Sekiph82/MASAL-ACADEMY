// Yeşil Dünya (G06-02-23): kural ve içerik testleri.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-02-23', dir = join(gamesDir, ID), R = loadRules(ID);
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const at = (li: number, seed = 1) => { const s = R.init(seed); s.unlocked = 3; R.jumpTo(s, li); return s; };
const act = (s: any, id: string) => { expect(R.actions(s).map((a: any) => a.id)).toContain(id); R.apply(s, { id }); };
const prove = (s: any, lane: number) => { act(s, `open-${lane}`); act(s, `row-${s.lanes[lane].threat.rows.findIndex((r: any) => r.kind === 'cause')}`); act(s, 'close'); };

describe(`${ID} kuralları`, { timeout: 60_000 }, () => {
  it('aynı tohum aynı maçı, farklı tohum farklı veriyi verir', () => {
    expect(JSON.stringify(at(2, 3))).toBe(JSON.stringify(at(2, 3)));
    expect(JSON.stringify(at(2, 3).lanes)).not.toBe(JSON.stringify(at(2, 4).lanes));
  });

  it('tanık yol her tohumda bütün bölümleri yanlışsız bitirir ve hiçbir alan sessizleşmez', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const s = R.init(seed), events: any[] = [];
      for (const id of R.solve(s)) { expect(R.tags(s, { id }).every((x: string) => x.endsWith(':follow'))).toBe(true); act(s, id); events.push(...s.events); if (s.step === 'report') expect(s.result.silent).toEqual([]); }
      expect(R.status(s)).toBe('won');
      expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
      expect(events.filter((e) => e.type === 'level_completed')).toHaveLength(4);
    }
  });

  it('defter: tek neden satırı var; o her yıl artar, sonuç her yıl azalır, geç satır yalnız 3. yılda artar', () => {
    let late = 0;
    for (let seed = 1; seed <= 15; seed++) for (let li = 0; li < 4; li++) {
      const s = at(li, seed); let guard = 0;
      while (s.step === 'play' && guard++ < 200) {
        for (const l of s.lanes) if (l.threat) {
          const by = (k: string) => l.threat.rows.filter((r: any) => r.kind === k);
          expect(l.threat.rows).toHaveLength(4); expect(by('cause')).toHaveLength(1); expect(by('result')).toHaveLength(1);
          const [a, b, c] = by('cause')[0].v; expect(a < b && b < c).toBe(true);
          const [x, y, z] = by('result')[0].v; expect(x > y && y > z).toBe(true);
          for (const r of by('flat')) expect(new Set(r.v).size).toBe(1);
          for (const r of by('late')) { late++; expect(r.v[0] === r.v[1] && r.v[2] > r.v[1]).toBe(true); expect(li).toBeGreaterThan(1); }
        }
        R.apply(s, { id: R.expected(s) });
      }
    }
    expect(late).toBeGreaterThan(0);
  });

  it('uymayan önlem emek harcar, tehdidi azaltmaz, kart elde kalır', () => {
    const s = at(0); prove(s, 1); act(s, 'card-denetim'); act(s, 'lane-1');
    expect(s.lanes[1].threat.str).toBe(2); expect(s.essence).toBe(1); expect(s.hand).toContain('denetim');
    expect(s.events[0].payload.errorCode).toBe('E_WRONG_MEASURE');
  });

  it('kanıtsız doğru önlem yarım işler, kanıtla tam işler', () => {
    const s = at(0); act(s, 'card-aritma'); act(s, 'lane-1'); expect(s.lanes[1].threat.str).toBe(1); expect(s.fb.key).toBe('noproof');
    const p = at(0); prove(p, 1); act(p, 'card-aritma'); act(p, 'lane-1'); expect(p.lanes[1].threat?.id).not.toBe('atik'); expect(p.log2[0]).toMatchObject({ id: 'atik', clean: true });
  });

  it('iklim değişikliğini tek önlem çözmez; ikisi birlikte çözer', () => {
    const s = at(1); s.lanes[1].threat = { ...s.lanes[1].threat, id: 'kurak', proof: true, eased: [], str: 2 }; s.hand = ['damla', 'damla', 'enerji']; s.essence = 6;
    act(s, 'card-damla'); act(s, 'lane-1'); expect(s.lanes[1].threat.str).toBe(1);
    act(s, 'card-damla'); act(s, 'lane-1'); expect(s.events[0].payload.errorCode).toBe('E_ONE_FIX'); expect(s.lanes[1].threat.str).toBe(1);
    act(s, 'card-enerji'); act(s, 'lane-1'); expect(s.log2.map((x: any) => x.id)).toContain('kurak');
  });

  it('besinsiz tüketici tur sonunda gider; fidan bozkırda ve kesim sürerken tutmaz', () => {
    const s = at(1); s.hand = ['balikcil', 'fidan']; s.essence = 6; act(s, 'card-balikcil'); act(s, 'lane-1'); expect(s.events[0].payload.errorCode).toBe('E_FOOD_LINK');
    s.lanes[2].hp = 3; act(s, 'card-fidan'); act(s, 'lane-2'); expect(s.events[0].payload.errorCode).toBe('E_PLACE'); expect(s.lanes[2].hp).toBe(3);
    act(s, 'end'); expect(s.lanes[1].back).toBeNull(); expect(s.hand).toContain('balikcil');
    const k = at(1); k.lanes[0].threat = { ...k.lanes[1].threat, id: 'kesim' }; k.lanes[0].hp = 3; k.hand = ['fidan']; act(k, 'card-fidan'); act(k, 'lane-0'); expect(k.events[0].payload.errorCode).toBe('E_ORDER');
  });

  it('bağımsız bölümde satırlar art arda denenemez', () => {
    const s = at(2), i = s.lanes.findIndex((l: any) => l.threat); act(s, `open-${i}`); act(s, `row-${s.lanes[i].threat.rows.findIndex((r: any) => r.kind !== 'cause')}`);
    expect(R.actions(s).some((a: any) => a.id.startsWith('row-'))).toBe(false); act(s, 'close'); act(s, 'end');
    if (s.lanes[i].threat) { act(s, `open-${i}`); expect(R.actions(s).some((a: any) => a.id.startsWith('row-'))).toBe(true); }
  });

  it('hiçbir şey yapmayan oyuncu nedeni gösteren tekrar ekranına ulaşır', () => {
    for (let li = 0; li < 4; li++) { const s = at(li); for (let n = 0; n < 40 && s.step === 'play'; n++) act(s, 'end'); expect(s.step).toBe('lost'); expect(s.result.silent.length).toBeGreaterThan(1); act(s, 'again'); expect(s.step).toBe('play'); }
  });

  it('rastgele oyun: hata kodları manifestte, ustalık yok, oyun kilitlenmez', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)])), stray = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) for (let li = 0; li < 4; li++) {
      const s = at(li, seed), rnd = tools(seed * 7 + li); let n = 0;
      while (s.step === 'play' && n++ < 3000) {
        const list = R.actions(s).filter((a: any) => !a.idle && !a.id.startsWith('level-')); expect(list.length).toBeGreaterThan(0); R.apply(s, rnd.pick(list));
        for (const e of s.events) if (e.type === 'attempt' && e.payload.errorCode && !declared.get(e.payload.levelId)!.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`);
      }
      expect(s.step).not.toBe('play'); if (li > 1) expect(s.mastered[R.LEVELS[li].id]).toBeUndefined();
    }
    expect([...stray]).toEqual([]);
  });

  it('her kart, tehdit ve satırın metni ve görseli var', () => {
    const miss: string[] = [], key = (k: string) => { if (!(k in tr)) miss.push(k); }, pic = (n: string) => { if (!existsSync(join(dir, 'game/assets/img', `${n}.webp`))) miss.push(n); };
    for (const [id, c] of Object.entries<any>(R.CARDS)) { key(`card.${id}`); key(`desc.${id}`); pic(id); if (c.type === 'measure') key(`wrong.${id}`); }
    for (const [id, d] of Object.entries<any>(R.T)) { key(`thr.${id}`); key(`solved.${id}`); key(`sym.${d.down[0]}`); pic(`t-${id}`); for (const r of [d.down, d.up, ...d.flat]) key(`row.${r[0]}`); }
    for (const h of Object.keys(R.HAB)) { key(`hab.${h}`); pic(h); }
    expect(miss).toEqual([]);
  });
});
