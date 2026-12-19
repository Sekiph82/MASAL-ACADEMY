// Faktör Fabrikası (G06-01-01) — oyuna özel kural testleri (GAME_CONTRACT.md §8 kapı 1).
// İçerik content/v9/math/factor-factory/tasks.json'dan (tools/sync-content.mjs) gelir; burada içerik ile kural motoru eşitlenir.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, root, tools } from '../helpers/game-rules';

const ID = 'G06-01-01';
const R = loadRules(ID);
const C = R.CONTENT;
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(gamesDir, ID, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(gamesDir, ID, 'game', 'i18n', 'tr.json'), 'utf8'));
const src = JSON.parse(readFileSync(join(root, 'content', 'v9', 'math', 'factor-factory', 'tasks.json'), 'utf8'));
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const flat = (x: any) => (x.type === 'adimli' ? x.steps : [x]);
const INDEP = new Set(['independent', 'exam', 'advanced']);

describe(`${ID} içerik eşitliği`, { timeout: 60000 }, () => {
  it('content-v9.js içerik hattının güncel çıktısı (elle kopya yok)', () => {
    const before = readFileSync(join(gamesDir, ID, 'game', 'content-v9.js'), 'utf8');
    execFileSync(process.execPath, [join(gamesDir, ID, 'tools', 'sync-content.mjs')]);
    expect(readFileSync(join(gamesDir, ID, 'game', 'content-v9.js'), 'utf8')).toBe(before);
  });
  it('100 özgün görevin hepsi oyunda; MEB yuvaları oyuna girmez', () => {
    const real = src.tasks.filter((t: any) => t.phase !== 'meb_slot').map((t: any) => t.id).sort();
    const inGame = R.LEVELS.flatMap((l: any) => l.taskIds).sort();
    expect(inGame).toEqual(real);
    expect(real).toHaveLength(100);
    expect(src.tasks.filter((t: any) => t.phase === 'meb_slot')).toHaveLength(15);
  });
  it('içerik cevap anahtarı kural motorunun hesabıyla aynı (çarpan, çift, kalan, çevre, çarpan sayısı)', () => {
    const bad: string[] = [];
    for (const t of Object.values<any>(C.tasks)) for (const x of flat(t.interaction)) {
      const n = x.n;
      if (x.type === 'liste' && JSON.stringify([...x.answer].sort((a: number, b: number) => a - b)) !== JSON.stringify(R.divisors(n))) bad.push(`${t.id} liste`);
      if (x.type === 'palet' && x.mode === 'all' && JSON.stringify(x.answer) !== JSON.stringify(R.pairs(n))) bad.push(`${t.id} palet`);
      if (x.type === 'palet' && x.mode === 'rows' && n % x.rows !== 0) bad.push(`${t.id} palet rows`);
      if (x.type === 'kalan' && JSON.stringify(x.answer) !== JSON.stringify(x.tries.filter((k: number) => n % k === 0))) bad.push(`${t.id} kalan`);
      if (x.type === 'sayim' && x.answer !== R.divisors(n).length) bad.push(`${t.id} sayim`);
      if (x.type === 'cevre') {
        const ps = R.pairs(n).map(([a, b]: number[]) => R.per(a, b));
        if (x.answer.perimeter !== (x.ask === 'min' ? Math.min(...ps) : Math.max(...ps))) bad.push(`${t.id} cevre`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('liste sınıflayıcı tipik hataları ayırır', () => {
    expect(R.classifyList(24, [1, 2, 3, 4, 6, 8, 12, 24])).toBeNull();
    expect(R.classifyList(24, [1, 2, 3, 5, 24])).toBe('E_NOT_FACTOR');
    expect(R.classifyList(24, [2, 3, 4, 6, 8, 12])).toBe('E_ONE_SELF');
    expect(R.classifyList(36, [1, 2, 3, 4, 6, 6, 9, 12, 18, 36])).toBe('E_DOUBLE_ROOT');
    expect(R.classifyList(24, [1, 2, 12, 24])).toBe('E_STOP_EARLY');
    expect(R.classifyList(24, [1, 2, 4, 6, 12, 24])).toBe('E_MISSING_PAIR');
  });
});

describe(`${ID} kuralları`, { timeout: 120000 }, () => {
  it('aynı tohum aynı görev düzeni, farklı tohum farklı seçenek sırası', () => {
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
      expect(events.filter((e) => e.type === 'served')).toHaveLength(100);
    }
  });

  it('rastgele oyunda üretilen her hata kodu o seviyenin manifest listesinde; her hatanın açıklaması var', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>(); const noWhy = new Set<string>();
    for (let seed = 1; seed <= 4; seed++) {
      const t = tools(seed * 31);
      for (let li = 0; li < R.LEVELS.length; li++) {
        const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li);
        for (let n = 0; n < 400 && R.status(S) === 'playing' && S.li === li; n++) {
          const good = R.goodActions(S);
          const legal = R.actions(S).filter((a: any) => !['listen', 'skip', 'repair', 'hint'].includes(a.id));
          R.apply(S, t.chance(0.5) ? (legal.find((a: any) => good.has(a.id)) || t.pick(legal)) : t.pick(legal));
          for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode) {
            if (!declared.get(e.payload.levelId)?.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`);
            if (!S.feedback.text && !(S.feedback.key in tr)) noWhy.add(S.feedback.key);
          }
        }
      }
    }
    expect([...stray]).toEqual([]);
    expect([...noWhy]).toEqual([]);
    for (const c of Object.keys(manifest.errorToLevel)) expect(tr[`why.${c}`], c).toBeTruthy();
  });

  it('hata→seviye eşlemesi öğretici seviyelere gider', () => {
    for (const [code, lv] of Object.entries<string>(R.ERROR_TO_LEVEL)) {
      const L = R.LEVELS.find((l: any) => l.id === lv);
      expect(['learn', 'repair'], code).toContain(L.part);
    }
  });

  it('bağımsız seviyelerde ipucu ve çözüm yok; öğrenme seviyelerinde ipucu var', () => {
    for (let li = 0; li < R.LEVELS.length; li++) {
      const S = fresh(2); S.unlocked = li; R.jumpTo(S, li);
      const L = R.LEVELS[li];
      const hasHint = R.actions(S).some((a: any) => a.id === 'hint');
      if (INDEP.has(L.phase)) expect(hasHint, L.id).toBe(false);
    }
    const S = fresh(2); expect(R.actions(S).some((a: any) => a.id === 'hint')).toBe(true);
  });

  it('yardımlı doğru çözüm bağımsız başarı sayılmaz', () => {
    const S = fresh(5);
    const li = 2; S.unlocked = li; R.jumpTo(S, li);
    expect(act(S, 'hint')).toBe(true);
    const events: any[] = [...S.events];
    while (S.li === li && R.status(S) === 'playing') { const id = R.solve(S, 1)[0]; if (!id) break; act(S, id); events.push(...S.events); }
    const done = events.find((e) => e.type === 'level_completed');
    expect(done.payload.tasksIndependentCorrect).toBe(done.payload.tasksTotal - 1);
    expect(events.some((e) => e.type === 'hint_used')).toBe(true);
  });

  it('yanlış seçenek seçilince görev yardımsız doğru sayılmaz (deneme-yanılma ustalık vermez)', () => {
    const li = R.LEVELS.findIndex((l: any) => l.phase === 'independent');
    const S = fresh(9); S.unlocked = li; R.jumpTo(S, li);
    // ilk seçimli adıma kadar doğru ilerle, sonra bir yanlış seç
    let guard = 0;
    while (R.step(S).kind !== 'choice' && R.step(S).kind !== 'verdict' && guard++ < 200) act(S, R.solve(S, 1)[0]);
    const st = R.step(S); const T0 = R.task(S).id;
    const wrong = st.kind === 'choice' ? `pick-${st.options.find((o: any) => !o.correct).id}` : `ver-${['her_zaman', 'bazen', 'hicbir_zaman'].find((v) => v !== st.expect)}`;
    act(S, wrong);
    expect(S.events.some((e: any) => e.type === 'attempt' && !e.payload.correct)).toBe(true);
    while (R.task(S).id === T0 && S.li === li) act(S, R.solve(S, 1)[0]);
    expect(S.solved[T0]).toBe('done');
  });

  it('rastgele oyun bağımsız seviyede ustalık vermez', () => {
    for (const li of R.LEVELS.map((l: any, i: number) => (INDEP.has(l.phase) ? i : -1)).filter((i: number) => i >= 0)) {
      for (let seed = 1; seed <= 3; seed++) {
        const S = fresh(seed); const t = tools(seed); S.unlocked = li; R.jumpTo(S, li);
        const events: any[] = [];
        for (let n = 0; n < 1500 && S.li === li && R.status(S) === 'playing'; n++) { R.apply(S, t.pick(R.actions(S).filter((a: any) => !['listen', 'skip', 'repair'].includes(a.id)))); events.push(...S.events); }
        const done = events.find((e) => e.type === 'level_completed');
        if (done) expect(done.payload.tasksIndependentCorrect / done.payload.tasksTotal).toBeLessThan(0.8);
      }
    }
  });

  it('ustalık sınaması: öğrenme seviyesinin başında atlama var, bağımsız seviyeye geçer', () => {
    const S = fresh(1);
    expect(act(S, 'skip')).toBe(true);
    expect(R.LEVELS[S.li].part).toBe('master');
  });

  it('yazma ürünü köprüye gitmez (yazma adımı deneme olayı üretmez; yanıtlar kısa)', () => {
    const S = fresh(1); const seen: any[] = [];
    const writeSteps = new Set<string>();
    for (const id of R.solve(S)) { if (R.step(S).kind === 'write') writeSteps.add(`${R.task(S).id}:${R.step(S).id}`); act(S, id); seen.push(...S.events.map((e: any) => ({ ...e }))); }
    expect(writeSteps.size).toBeGreaterThan(0);
    const att = seen.filter((e) => e.type === 'attempt');
    expect(att.some((e) => writeSteps.has(`${e.payload.taskId.slice(ID.length + 1)}:${e.payload.stepId}`))).toBe(false);
    expect(att.every((e) => String(e.payload.response).length <= 60)).toBe(true);
  });
});
