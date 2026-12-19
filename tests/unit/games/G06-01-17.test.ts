// Şehir Mimarı (G06-01-17) — oyuna özel kural testleri (GAME_CONTRACT.md §8 kapı 1).
// İçerik content/v9/math/city-architect/tasks.json'dan (tools/sync-content.mjs) gelir; burada içerik ile kural motoru eşitlenir:
// her cevap motorda parsel ölçüsünden/ifadeden YENİDEN HESAPLANIR ve içerik anahtarıyla karşılaştırılır.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, root, tools } from '../helpers/game-rules';

const ID = 'G06-01-17';
const R = loadRules(ID);
const C = R.CONTENT;
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(gamesDir, ID, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(gamesDir, ID, 'game', 'i18n', 'tr.json'), 'utf8'));
const src = JSON.parse(readFileSync(join(root, 'content', 'v9', 'math', 'city-architect', 'tasks.json'), 'utf8'));
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const flat = (x: any) => (x.type === 'adimli' ? x.steps : [x]);
const INDEP = new Set(['independent', 'exam', 'advanced']);
const real = src.tasks.filter((t: any) => t.phase !== 'meb_slot');

describe(`${ID} içerik eşitliği`, { timeout: 60000 }, () => {
  it('content-v9.js içerik hattının güncel çıktısı (elle kopya yok)', () => {
    const before = readFileSync(join(gamesDir, ID, 'game', 'content-v9.js'), 'utf8');
    execFileSync(process.execPath, [join(gamesDir, ID, 'tools', 'sync-content.mjs')]);
    expect(readFileSync(join(gamesDir, ID, 'game', 'content-v9.js'), 'utf8')).toBe(before);
  });
  it('117 özgün görevin hepsi oyunda; 15 MEB yuvası oyuna girmez', () => {
    const inGame = R.LEVELS.flatMap((l: any) => l.taskIds).sort();
    expect(inGame).toEqual(real.map((t: any) => t.id).sort());
    expect(real).toHaveLength(117);
    expect(src.tasks.filter((t: any) => t.phase === 'meb_slot')).toHaveLength(15);
  });
  it('117 görevin her cevabı motorda yeniden hesaplanır ve içerik anahtarıyla aynı', () => {
    const bad: string[] = []; let checked = 0;
    const S = fresh(1);
    const steps = new Map<string, any[]>();
    for (const L of R.LEVELS) for (const T of S.tasks[L.id]) steps.set(T.id, T.steps);
    for (const t of real) {
      const P = t.plots || {};
      const engine = steps.get(t.id)!;
      for (const [i, x] of flat(t.interaction).entries()) {
        const mine = engine.filter((s: any) => s.id === `s${i}` || s.id.startsWith(`s${i}`) && /^s\d+[a-z]$/.test(s.id));
        const num = mine.find((s: any) => s.kind === 'number');
        if (['alan', 'sayi', 'donusum', 'karo'].includes(x.type)) { checked++; if (!num || num.expect !== String(x.answer)) bad.push(`${t.id}/${i} ${x.type}: motor ${num?.expect} ≠ içerik ${x.answer}`); }
        if (x.type === 'doseme') { checked++; if (R.plotArea(P[x.plot]) !== x.answer || x.rows * x.perRow !== x.answer) bad.push(`${t.id} doseme`); }
        if (x.type === 'kaydir') { checked++; const p = P[x.plot]; if (p.shape !== 'para' || x.answer[0] !== p.b || x.answer[1] !== p.h || R.plotArea(p) !== p.b * p.h) bad.push(`${t.id} kaydir`); }
        if (x.type === 'ikiz') { checked++; const p = P[x.plot]; if (p.shape !== 'tri' || x.answer[0] !== p.b || x.answer[1] !== p.h || 2 * R.plotArea(p) !== p.b * p.h) bad.push(`${t.id} ikiz`); }
        if (x.type === 'tanilama') {
          checked++; const want = R.evalExpr(x.expr, { plots: P });
          const wrongs = x.solutions.filter((s: any) => s.value !== want).map((s: any) => s.by);
          if (JSON.stringify(wrongs) !== JSON.stringify([x.wrong])) bad.push(`${t.id} tanilama ${wrongs} (doğru ${want})`);
        }
        if (x.type === 'secim' || x.type === 'coklu_secim') for (const o of x.options) if (o.expr) {
          checked++; if (Boolean(R.evalExpr(o.expr, { plots: P })) !== Boolean(o.correct)) bad.push(`${t.id}/${o.id} seçenek ifadesi`);
        }
        if (x.type === 'kesim') {
          checked++; const p = P[x.plot]; const A = R.plotArea(p);
          const good = x.options.filter((o: any) => o.correct);
          if (good.length !== 1 || good[0].pieces.reduce((s: number, [a, b]: number[]) => s + a * b, 0) !== A) bad.push(`${t.id} kesim parça alanı`);
        }
        if (x.type === 'siniflama' && x.rule !== 'claim') for (const it of x.items) { checked++; if (R.evalExpr(x.rule, { vars: { x: it.value } }) !== it.bin) bad.push(`${t.id} sınıf ${it.value}`); }
        if (x.type === 'genelleme') { checked++; if (src.claims[x.claim].verdict !== x.verdict) bad.push(`${t.id} genelleme`); }
        for (const tp of x.traps || []) if (tp.expr) { checked++; if (R.evalExpr(tp.expr, { plots: P }) !== tp.value) bad.push(`${t.id} tuzak ${tp.expr}`); }
      }
    }
    expect(bad).toEqual([]);
    expect(checked).toBeGreaterThan(300);
  });
  it('ifade değerlendirici Python anlamını korur (// tam bölme, ternary, and/or)', () => {
    expect(R.evalExpr('(rect(10,9) - 70) // 4')).toBe(5);
    expect(R.evalExpr("conv(2,'km2','m2') - 1500000")).toBe(500000);
    expect(R.evalExpr("'kay' if x == 'para' else 'ikiz' if x == 'tri' else 'dik'", { vars: { x: 'tri' } })).toBe('ikiz');
    expect(R.evalExpr('per(8,5) == 40 or 8 + 5 == 13')).toBe(true);
    expect(() => R.evalExpr('process.exit()')).toThrow();
  });
});

describe(`${ID} kuralları`, { timeout: 180000 }, () => {
  it('aynı tohum aynı görev düzeni, farklı tohum farklı seçenek sırası', () => {
    expect(JSON.stringify(fresh(3).tasks)).toBe(JSON.stringify(fresh(3).tasks));
    expect(JSON.stringify(fresh(3).tasks)).not.toBe(JSON.stringify(fresh(4).tasks));
  });

  it('doğrulama tanığı oyunu bitirir; her karar eylemi kurala uyar; olaylar tutarlı; her seviye ustalıkla biter', () => {
    for (const seed of [1, 42]) {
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
      expect(events.filter((e) => e.type === 'served')).toHaveLength(117);
      expect(Object.values(S.mastery).filter((v) => v === 'mastered').length).toBe(R.LEVELS.filter((l: any) => INDEP.has(l.phase)).length);
    }
  });

  it('her tuzak ve yanlış seçenek kendi hata kodunu üretir; kod seviyenin manifest listesinde; açıklaması var', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>(); const noWhy = new Set<string>(); const seen = new Set<string>(); const mism: string[] = [];
    for (let li = 0; li < R.LEVELS.length; li++) {
      const S = fresh(5); S.unlocked = li; R.jumpTo(S, li);
      while (S.li === li && R.status(S) === 'playing') {
        const st = R.step(S);
        const probes: { ids: string[]; want: string | null }[] = [];
        if (st.kind === 'number') for (const tp of st.traps) probes.push({ ids: Array(9).fill('key-del').concat([...tp.value].map((c: string) => `key-${c}`), 'check'), want: tp.error });
        if (st.kind === 'choice') for (const o of st.options) if (!o.correct) probes.push({ ids: [`pick-${o.id}`], want: o.error });
        for (const p of probes) {
          const snap = JSON.parse(JSON.stringify(S));
          for (const id of p.ids) act(snap, id);
          const e = snap.events.find((x: any) => x.type === 'attempt');
          const code = e?.payload.errorCode;
          if (!code) { mism.push(`${R.task(S).id}:${p.ids.join(',')}`); continue; }
          if (p.want && code !== p.want) mism.push(`${R.task(S).id}: ${p.want} → ${code}`);
          seen.add(code);
          if (!declared.get(e.payload.levelId)?.has(code)) stray.add(`${e.payload.levelId}:${code}`);
          if (!snap.feedback.text && !(snap.feedback.key in tr)) noWhy.add(snap.feedback.key);
          expect(snap.lastError.code).toBe(code); // görünüm dünyada bu kodu gösterir
        }
        act(S, R.solve(S, 1)[0]);
      }
    }
    expect(mism).toEqual([]);
    expect([...stray]).toEqual([]);
    expect([...noWhy]).toEqual([]);
    for (const c of Object.keys(manifest.errorToLevel)) { expect(tr[`why.${c}`], c).toBeTruthy(); expect(seen.has(c), `üretilmeyen kod ${c}`).toBe(true); }
  });

  it('rastgele oyunda üretilen her hata kodu o seviyenin listesinde', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>();
    for (let seed = 1; seed <= 2; seed++) {
      const t = tools(seed * 31);
      for (let li = 0; li < R.LEVELS.length; li++) {
        const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li);
        for (let n = 0; n < 300 && R.status(S) === 'playing' && S.li === li; n++) {
          const good = R.goodActions(S);
          const legal = R.actions(S).filter((a: any) => !['listen', 'skip', 'repair', 'hint'].includes(a.id));
          R.apply(S, t.chance(0.5) ? (legal.find((a: any) => good.has(a.id)) || t.pick(legal)) : t.pick(legal));
          for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode && !declared.get(e.payload.levelId)?.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`);
        }
      }
    }
    expect([...stray]).toEqual([]);
  });

  it('hata→seviye eşlemesi SPEC §5 onarım seviyesinin öğretici kısmına gider', () => {
    for (const [code, lv] of Object.entries<string>(R.ERROR_TO_LEVEL)) {
      const L = R.LEVELS.find((l: any) => l.id === lv);
      expect(['learn', 'repair'], code).toContain(L.part);
      expect(L.content, code).toBe(src.errorToLevel[code]);
    }
  });

  it('bağımsız/vaka/sınav seviyelerinde ipucu yok; öğrenme seviyelerinde ipucu var', () => {
    for (let li = 0; li < R.LEVELS.length; li++) {
      const S = fresh(2); S.unlocked = li; R.jumpTo(S, li);
      if (INDEP.has(R.LEVELS[li].phase)) expect(R.actions(S).some((a: any) => a.id === 'hint'), R.LEVELS[li].id).toBe(false);
    }
    expect(R.actions(fresh(2)).some((a: any) => a.id === 'hint')).toBe(true);
  });

  it('yardımlı doğru çözüm bağımsız başarı sayılmaz', () => {
    const S = fresh(5); const li = 2; S.unlocked = li; R.jumpTo(S, li);
    expect(act(S, 'hint')).toBe(true);
    const events: any[] = [...S.events];
    while (S.li === li && R.status(S) === 'playing') { const id = R.solve(S, 1)[0]; if (!id) break; act(S, id); events.push(...S.events); }
    const done = events.find((e) => e.type === 'level_completed');
    expect(done.payload.tasksIndependentCorrect).toBe(done.payload.tasksTotal - 1);
  });

  it('ustalıkta bir hata → onarım önerisi; ustalık yalnız hatasız iki farklı bağımsız görevle', () => {
    const li = R.LEVELS.findIndex((l: any) => l.part === 'master');
    const S = fresh(9); S.unlocked = li; R.jumpTo(S, li);
    let guard = 0;
    while (R.step(S).kind !== 'number' && guard++ < 200) act(S, R.solve(S, 1)[0]);
    const T0 = R.task(S).id; const lid = R.LEVELS[li].id;
    for (const c of '1') act(S, `key-${c}`); act(S, 'check');
    while (S.li === li) act(S, R.solve(S, 1)[0]);
    expect(S.solved[T0]).toBe('done');
    expect(S.mastery[lid]).toBe('needs_repair');
    expect(S.repair).toBeTruthy();
    expect(R.actions(S).some((a: any) => a.id === 'repair')).toBe(true);
    expect(new Set(R.LEVELS[li].taskIds).size).toBe(2);
    // yeniden ölçüm: seviyeye dönüşte farklı görev kimlikleri; hatasız tekrar ustalık verir
    const before = new Set(R.LEVELS[li].taskIds);
    R.jumpTo(S, li);
    const again = S.tasks[lid].map((x: any) => x.id);
    expect(again.length).toBe(2);
    expect(again.some((x: string) => before.has(x))).toBe(false);
    while (S.li === li) act(S, R.solve(S, 1)[0]);
    expect(S.mastery[lid]).toBe('mastered');
  });

  it('rastgele oyun bağımsız seviyede ustalık vermez', () => {
    for (const li of R.LEVELS.map((l: any, i: number) => (INDEP.has(l.phase) ? i : -1)).filter((i: number) => i >= 0)) {
      const S = fresh(3); const t = tools(3); S.unlocked = li; R.jumpTo(S, li);
      for (let n = 0; n < 1500 && S.li === li && R.status(S) === 'playing'; n++) R.apply(S, t.pick(R.actions(S).filter((a: any) => !['listen', 'skip', 'repair'].includes(a.id))));
      expect(S.mastery[R.LEVELS[li].id] ?? 'none').not.toBe('mastered');
    }
  });

  it('sınav (L19) sade: dünya eylemi/nesnesi yok, ipucu yok, yazma 2', () => {
    const L = R.LEVELS.find((l: any) => l.part === 'exam');
    expect(L.taskIds).toHaveLength(12);
    const S = fresh(1); const steps = L.taskIds.flatMap((id: string) => S.tasks[L.id].find((T: any) => T.id === id).steps);
    expect(steps.every((s: any) => !s.act && !s.obj)).toBe(true);
    expect(steps.filter((s: any) => s.kind === 'write')).toHaveLength(2);
  });

  it('yazma ürünü köprüye gitmez; yanıtlar kısa; kısayol ve ölçek', () => {
    const S = fresh(1); const seen: any[] = []; let writes = 0;
    for (const id of R.solve(S)) { if (R.step(S).kind === 'write' && id === 'save-note') writes++; act(S, id); seen.push(...S.events); }
    expect(writes).toBe(8);
    const att = seen.filter((e) => e.type === 'attempt');
    expect(att.every((e) => String(e.payload.response).length <= 60)).toBe(true);
    expect(JSON.stringify(seen)).not.toMatch(/save-note/);
    expect(act(fresh(1), 'skip')).toBe(true);
  });
});
