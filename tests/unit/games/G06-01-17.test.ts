// Şehir Mimarı (G06-01-17) — oyuna özel kural testleri (GAME_CONTRACT.md §8 kapı 1): sözleşme + alan matematiği + hata kodları.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-01-17';
const R = loadRules(ID);
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(gamesDir, ID, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(gamesDir, ID, 'game', 'i18n', 'tr.json'), 'utf8'));
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };

describe(`${ID} kuralları`, () => {
  it('aynı tohum aynı görevler, farklı tohum farklı', () => {
    expect(JSON.stringify(fresh(3).tasks)).toBe(JSON.stringify(fresh(3).tasks));
    expect(JSON.stringify(fresh(3).tasks)).not.toBe(JSON.stringify(fresh(4).tasks));
  });

  it('doğrulama tanığı oyunu bitirir; her karar eylemi kurala uyar; olaylar tutarlı', () => {
    for (const seed of [1, 7, 42]) {
      const S = fresh(seed);
      const route = R.solve(S);
      const events: any[] = [];
      for (const id of route) {
        const a = R.actions(S).find((x: any) => x.id === id);
        expect(R.tags(S, a).every((t: string) => t.endsWith(':follow'))).toBe(true);
        R.apply(S, a); events.push(...S.events);
      }
      expect(R.status(S)).toBe('won');
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done).toHaveLength(R.LEVELS.length);
      expect(done.every((e) => e.payload.tasksIndependentCorrect === e.payload.tasksTotal)).toBe(true);
      expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
    }
  });

  it('rastgele oyunda üretilen her hata kodu o seviyenin manifest listesinde', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>();
    for (let seed = 1; seed <= 6; seed++) {
      const t = tools(seed * 31);
      for (let li = 0; li < R.LEVELS.length; li++) {
        const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li);
        for (let n = 0; n < 300 && R.status(S) === 'playing' && S.li === li; n++) {
          R.apply(S, t.pick(R.actions(S).filter((a: any) => a.id !== 'listen')));
          for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode && !declared.get(e.payload.levelId)?.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`);
        }
      }
    }
    expect([...stray]).toEqual([]);
  });

  it('ulaşılabilen her ipucu anahtarı (1–3) ve görev metni tr.json içinde', () => {
    const missing = new Set<string>();
    for (const seed of [1, 2, 3]) {
      const S = fresh(seed);
      for (const l of R.LEVELS) for (const t of S.tasks[l.id]) for (const st of t.steps) {
        for (const n of [1, 2, 3]) { const k = st.kind === 'field' ? `hint.${st.id}.${n}` : `hint.${st.kind}${t.unit}.${n}`; if (!(k in tr)) missing.add(k); }
        if (st.label && !(st.label in tr)) missing.add(st.label);
        if (st.prompt && !(st.prompt.key in tr)) missing.add(st.prompt.key);
        for (const o of st.options || []) { if (!(o.text in tr)) missing.add(o.text); if (o.why && !(o.why in tr)) missing.add(o.why); }
        for (const w of st.wrong || []) if (!(w.key in tr)) missing.add(w.key);
      }
    }
    expect([...missing]).toEqual([]);
  });

  it('yardımlı doğru çözüm bağımsız başarı sayılmaz', () => {
    const S = fresh(5);
    const li = R.LEVELS.findIndex((l: any) => l.phase === 'independent');
    S.unlocked = li; R.jumpTo(S, li);
    act(S, 'hint');
    const events: any[] = [];
    while (S.li === li && R.status(S) === 'playing') { const id = R.solve(S, 1)[0]; if (!id) break; act(S, id); events.push(...S.events); }
    const done = events.find((e) => e.type === 'level_completed');
    expect(done.payload.tasksIndependentCorrect).toBe(done.payload.tasksTotal - 1);
  });

  it('rastgele oyun bağımsız seviyede ustalık vermez', () => {
    const li = R.LEVELS.findIndex((l: any) => l.phase === 'independent');
    for (let seed = 1; seed <= 10; seed++) {
      const S = fresh(seed); const t = tools(seed); S.unlocked = li; R.jumpTo(S, li);
      const events: any[] = [];
      for (let n = 0; n < 400 && S.li === li && R.status(S) === 'playing'; n++) { R.apply(S, t.pick(R.actions(S).filter((a: any) => a.id !== 'listen'))); events.push(...S.events); }
      const done = events.find((e) => e.type === 'level_completed');
      if (done) expect(done.payload.tasksIndependentCorrect / done.payload.tasksTotal).toBeLessThan(0.8);
    }
  });

  it('alan matematiği: dikdörtgen, L parsel (iki kesim de aynı toplam), havuzlu park', () => {
    for (const seed of [1, 2, 3, 9]) {
      const S = fresh(seed);
      for (const l of R.LEVELS) for (const T of S.tasks[l.id]) {
        const d = T.data; const total = T.steps.find((x: any) => ['area', 'total', 'grass'].includes(x.id));
        if (d.shape === 'rect') expect(Number(total.expect)).toBe(d.W * d.H);
        if (d.shape === 'L') {
          expect(Number(total.expect)).toBe(d.W * d.H - d.nw * d.nh);
          const cuts = T.steps[0].cuts;
          expect(cuts.filter((c: any) => c.ok).map((c: any) => c.id).sort()).toEqual([`h${d.nh}`, `v${d.W - d.nw}`].sort());
          expect(new Set(cuts.map((c: any) => c.id)).size).toBe(4);
          // her iki geçerli kesimde parçaların toplamı L alanına eşit
          expect((d.W - d.nw) * d.H + d.nw * (d.H - d.nh)).toBe(Number(total.expect));
          expect((d.W - d.nw) * d.nh + d.W * (d.H - d.nh)).toBe(Number(total.expect));
        }
        if (d.shape === 'pool') { expect(Number(total.expect)).toBe(d.W * d.H - d.pw * d.ph); expect(d.px + d.pw).toBeLessThanOrEqual(d.W); expect(d.py + d.ph).toBeLessThanOrEqual(d.H); }
        // tanımlı yanlış cevaplar doğru cevapla ve birbiriyle çakışmaz (belirsiz hata kodu yok)
        for (const f of T.steps.filter((x: any) => x.kind === 'field' && x.expect !== '0')) {
          const vals = [f.expect, ...(f.wrong || []).map((w: any) => String(w.value))];
          expect(new Set(vals).size, `${T.id}:${f.id} ${vals}`).toBe(vals.length);
        }
      }
    }
    expect(R.LEVELS[0].id).toBe('G06-01-17-L01');
    const S = fresh(1); expect(S.tasks['G06-01-17-L01'][0].data).toMatchObject({ W: 8, H: 5, area: 40 });
  });

  it('her hata kodu dünyadaki yanlış eylemle tetiklenir ve errorToLevel ile eşlenir', () => {
    const seen = new Set<string>();
    const type = (S: any, v: number) => { for (const ch of String(v)) act(S, `key-${ch}`); act(S, 'check'); for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode) seen.add(e.payload.errorCode); for (let k = 0; k < 4; k++) act(S, 'key-del'); };
    const go = (li: number) => { const S = fresh(2); S.unlocked = li; R.jumpTo(S, li); return S; };
    let S = go(0); for (let i = 0; i < 5; i++) act(S, 'lay-row'); type(S, 26); type(S, 13); type(S, 41);
    S = go(2); const T = R.task(S); const bad = T.steps[0].cuts.find((c: any) => !c.ok); act(S, `cut-${bad.id}`); for (const e of S.events) if (e.payload?.errorCode) seen.add(e.payload.errorCode);
    act(S, `cut-${T.steps[0].cuts.find((c: any) => c.ok).id}`); type(S, T.data.A); type(S, T.data.B); type(S, T.data.W * T.data.H); type(S, T.data.A);
    S = go(3); const P = R.task(S).data; type(S, P.big); type(S, P.pa); type(S, P.big); type(S, P.big + P.pa);
    expect([...seen].sort()).toEqual(Object.keys(manifest.errorToLevel).sort());
    for (const [code, lv] of Object.entries(manifest.errorToLevel)) expect(R.ERROR_TO_LEVEL[code]).toBe(lv);
  });
});
