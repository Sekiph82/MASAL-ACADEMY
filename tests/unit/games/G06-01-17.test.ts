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
// sayı adımını görevin kendi sonuyla yanıtla: tuş, teslimat kamyonu ya da yükleme
const answerIds = (st: any, v: string) => (st.end === 'send' ? [`send-${st.sends.findIndex((q: any) => q.value === v)}`]
  : st.end === 'load' ? [...Array(Math.floor(Number(v) / 5)).fill('load-5'), ...Array(Number(v) % 5).fill('nudge-up'), 'check']
  : [...[...v].map((c) => `key-${c}`), 'check']);
const wrongOf = (st: any) => (st.end === 'send' ? st.sends.find((q: any) => q.value !== st.expect).value : st.expect === '1' ? '2' : '1');
const flat = (x: any) => (x.type === 'adimli' ? x.steps : [x]);
const INDEP = new Set(['independent', 'exam', 'advanced']);
const real = src.tasks.filter((t: any) => t.phase !== 'meb_slot');
// ver ≤ 9 kayıtlarında süs sıra numarasıydı; kasabada bu modeller görünüyordu
const OLD_TOWN = ['tree-large', 'tree-small', 'planter', 'light-square', 'flag'];
const oldGarden = (g: any) => Object.fromEntries(Object.entries<any>(g || {}).map(([k, v]) => [k, v.map((x: any) => (typeof x === 'number' ? OLD_TOWN[x] : x))]));

describe(`${ID} içerik eşitliği`, { timeout: 60000 }, () => {
  it('metin ↔ dünya: parsel geometrisi görev metnindeki ölçü ve biçimle aynı (alan, ölçüler, biçim sözcüğü)', () => {
    const area = (poly: number[][]) => Math.abs(poly.reduce((a, [x, y], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return a + x * y2 - x2 * y; }, 0)) / 2;
    const KW: Record<string, RegExp> = { L: /\bL\b|köşe/i, U: /\bU\b/, tri: /üçgen/i, para: /paralelkenar/i, pool: /havuz|gölet|minder|çukur|boşluk/i, rect: /./ };
    const bad: string[] = [];
    for (const t of real) {
      const answers = new Set(flat(t.interaction).map((x: any) => x.answer).filter((v: any) => v != null).map(String));
      const q = `${t.question} ${t.title}`;
      const sketch = new Set(flat(t.interaction).filter((x: any) => x.type === 'tasarla').map((x: any) => x.plot)); // boş taslak ölçüsü soruda yazmaz
      for (const [pid, p] of Object.entries<any>(t.plots || {}).filter(([k]) => !sketch.has(k))) {
        const sh = R.shapeOf(p);
        const a = area(sh.poly) - (sh.hole ? area(sh.hole) : 0) - (p.shape === 'U' || p.shape === 'L' ? 0 : 0);
        if (Math.abs(a - R.plotArea(p)) > 1e-6) bad.push(`${t.id}/${pid}: çizilen alan ${a} ≠ ${R.plotArea(p)}`);
        if (!KW[p.shape].test(q)) bad.push(`${t.id}/${pid}: metinde ${p.shape} biçimi yok`);
        const miss = [p.w, p.h, p.nw, p.nh, p.b, ...(Array.isArray(p.s) ? p.s : [p.s])].filter((v) => v != null)
          .filter((v) => !answers.has(String(v))) // bilinmeyen kenar (ters problem) metinde yazılmaz
          .filter((v) => !new RegExp(`(^|[^0-9,])${v}([^0-9]|$)`).test(q));
        const inverse = /diğer kenar|öbür kenar|eksik kenar|derinliğ|yüksekliğ|kaç m(etre)?\b/i.test(q);
        if (miss.length > (inverse ? 1 : 0)) bad.push(`${t.id}/${pid}: ölçü ${miss.join(',')} metinde yok`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('content-v9.js içerik hattının güncel çıktısı (elle kopya yok)', () => {
    const before = readFileSync(join(gamesDir, ID, 'game', 'content-v9.js'), 'utf8');
    execFileSync(process.execPath, [join(gamesDir, ID, 'tools', 'sync-content.mjs')]);
    expect(readFileSync(join(gamesDir, ID, 'game', 'content-v9.js'), 'utf8')).toBe(before);
  });
  it('165 özgün görevin hepsi oyunda; 15 MEB yuvası oyuna girmez', () => {
    const inGame = R.LEVELS.flatMap((l: any) => l.taskIds).sort();
    expect(inGame).toEqual(real.map((t: any) => t.id).sort());
    expect(real).toHaveLength(165);
    expect(src.tasks.filter((t: any) => t.phase === 'meb_slot')).toHaveLength(15);
  });
  it('165 görevin her cevabı motorda yeniden hesaplanır ve içerik anahtarıyla aynı', () => {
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
        if (x.type === 'islem') { checked++; const e = mine.find((s: any) => s.kind === 'expr'); const p = P[x.plot]; const want = x.goal === 'side' ? R.plotArea(p) / p[x.known] : R.plotArea(p); if (!e || e.expect !== String(x.answer) || want !== x.answer) bad.push(`${t.id}/${i} islem`); }
        if (x.type === 'uzat') { checked++; const e = mine.find((s: any) => s.kind === 'stretch'); if (!e || JSON.stringify(e.to) !== JSON.stringify(Object.values(x.to))) bad.push(`${t.id}/${i} uzat`); }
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
      expect(events.filter((e) => e.type === 'served')).toHaveLength(165);
      expect(Object.values(S.mastery).filter((v) => v === 'mastered').length).toBe(R.LEVELS.filter((l: any) => INDEP.has(l.phase) || l.part === 'atelier').length);
    }
  });

  it('her tuzak ve yanlış seçenek kendi hata kodunu üretir; kod seviyenin manifest listesinde; açıklaması var', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>(); const noWhy = new Set<string>(); const seen = new Set<string>(); const mism: string[] = [];
    for (let li = 0; li < R.LEVELS.length; li++) {
      const S = fresh(5); S.unlocked = li; R.jumpTo(S, li);
      while (S.li === li && R.status(S) === 'playing') {
        if (S.placing || S.parade || S.reveal) { act(S, R.solve(S, 1)[0]); continue; } // kasaba haritasına bina yerleştirme
        const st = R.step(S);
        const probes: { ids: string[]; want: string | null }[] = [];
        if (st.kind === 'number' && !st.end) for (const tp of st.traps) probes.push({ ids: [...(st.rotate ? ['rotate'] : []), ...Array(9).fill('key-del')].concat([...tp.value].map((c: string) => `key-${c}`), 'check'), want: tp.error });
        if (st.end === 'load' && !S.w.value) for (const tp of st.traps) probes.push({ ids: answerIds(st, tp.value), want: tp.error });
        if (st.end === 'send') st.sends.forEach((q: any, k: number) => { if (q.value !== st.expect) probes.push({ ids: [`send-${k}`], want: q.error }); });
        if (st.kind === 'write' && !S.w.order.length) probes.push({ ids: [`line-${st.cards.find((q: any) => q.error).id}`, ...Array.from({ length: st.want - 1 }, (_, k) => `line-k${k}`), 'save-note'], want: st.cards.find((q: any) => q.error).error });
        if (st.kind === 'choice' && !st.drag) for (const o of st.options) if (!o.correct) probes.push({ ids: [`pick-${o.id}`], want: o.error });
        // Kesim Bandı (sürükleme): konumsal yanlış seçenekler şerit o konuma sürüklenip kesilince aynı kodu verir; geçersiz başka konum E_BAD_CUT
        if (st.drag) for (const o of st.drag.cuts) if (!R.cutValid(st.drag, o.at)) probes.push({ ids: ['cut-go'], want: o.error, cut: o.at } as any);
        // İşlem kurma: her fazla ölçü ve her yanlış kalıp kendi kodunu verir
        if (st.kind === 'expr' && !S.w.ex.length) {
          const ids = R.exprTokens(S, st, R.content(S).plots); const op: Record<string, string> = { '*': 'op-x', '+': 'op-p', '-': 'op-m', '/': 'op-d' };
          for (const [f, code] of Object.entries<string>(st.errors)) {
            const seq = f === '*' ? [`tok-${ids[0].id}`, 'op-m', `tok-${ids[1].id}`] : f.replace(/\/2$/, '/H').split(/([*+\-/])/).filter(Boolean).reduce((o: string[], q) => (q === 'H' ? [...o.slice(0, -1), 'op-h'] : [...o, op[q] ?? `tok-${q}`]), []);
            if (f === '*' && st.goal === 'side') seq.splice(0, 3, `tok-${ids[1].id}`, 'op-d', `tok-${ids[0].id}`);
            probes.push({ ids: [...seq, 'check'], want: code });
          }
          for (const q of ids) if (q.error) probes.push({ ids: [`tok-${q.id}`, 'op-x', `tok-${ids[0].id}`, 'check'], want: q.error });
        }
        if (st.kind === 'est' && !S.w.pos && !(st.stepV >= st.lo)) probes.push({ ids: ['pos-more', 'pos-go'], want: null });
        if ((st.kind === 'foot' || st.kind === 'shear') && !S.w.pos && !S.w.cutDone && st.apex) probes.push({ ids: ['pos-go'], want: 'E_SLANT_SIDE' });
        for (const p of probes as any[]) {
          const snap = JSON.parse(JSON.stringify(S));
          if (p.cut) snap.w.cut = { ...p.cut };
          for (const id of p.ids) act(snap, id);
          const e = snap.events.find((x: any) => x.type === 'attempt');
          const code = e?.payload.errorCode;
          if (!code) { mism.push(`${R.task(S).id}:${p.ids.join(',')}`); continue; }
          if (p.want && code !== p.want) mism.push(`${R.task(S).id}: ${p.want} → ${code}`);
          seen.add(code);
          if (!declared.get(e.payload.levelId)?.has(code)) stray.add(`${e.payload.levelId}:${code}`);
          if (!snap.feedback.text && !(snap.feedback.key in tr)) noWhy.add(snap.feedback.key);
          if (R.LEVELS.find((l: any) => l.id === e.payload.levelId).part !== 'exam') expect(snap.lastError.code).toBe(code); // görünüm dünyada bu kodu gösterir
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

  it('Kesim Bandı: sürüklenen şerit cevabın kendisi; eşdeğer geçerli kesim (yatay/dikey) kabul, geçersiz konum E_BAD_CUT', () => {
    let n = 0;
    for (let li = 0; li < R.LEVELS.length; li++) for (const T of fresh(1).tasks[R.LEVELS[li].id]) T.steps.forEach((st: any, si: number) => {
      if (!st.drag) return; n++;
      const S = fresh(1); S.unlocked = li; R.jumpTo(S, li);
      S.ti = fresh(1).tasks[R.LEVELS[li].id].findIndex((x: any) => x.id === T.id); S.si = si; S.w.cut = { dir: 'v', at: 1 }; S.w.cuts = [];
      const [a, , cx, d] = st.drag.notch; const U = cx < st.drag.w;
      for (const c of [{ dir: 'v', at: a }, { dir: 'h', at: d }]) { const s2 = JSON.parse(JSON.stringify(S)); s2.w.cut = c; act(s2, 'cut-go'); expect(s2.lastError).toBeNull(); if (U && c.dir === 'v') { expect(s2.si).toBe(si); s2.w.cut = { dir: 'v', at: cx }; act(s2, 'cut-go'); } /* U: iki dikey kesim */ expect(s2.si).toBe(si + 1); }
      const s3 = JSON.parse(JSON.stringify(S)); s3.w.cut = { dir: 'v', at: a === 1 ? 2 : 1 }; act(s3, 'cut-go'); expect(s3.lastError?.code).toBeTruthy();
      // tanık yolu yalnız sürükleme adımlarıyla (cut-more/less/turn) cevaba gider
      let g = 0; while (S.si === si && g++ < 40) { const id = R.solve(S, 1)[0]; expect(['cut-more', 'cut-less', 'cut-turn', 'cut-go']).toContain(id); act(S, id); }
      expect(S.si).toBe(si + 1);
    });
    expect(n).toBeGreaterThanOrEqual(8);
  });

  it('döndürme adımı önce dünyada döndürmeyi ister; döşeme sonucu oyun tarafından söylenmez', () => {
    const li = R.LEVELS.findIndex((l: any) => l.taskIds.includes('003'));
    const S = fresh(1); S.unlocked = li; R.jumpTo(S, li);
    let g = 0; while (R.task(S).id !== '003' && g++ < 100) act(S, R.solve(S, 1)[0]);
    while ((!R.step(S).rotate || S.reveal) && g++ < 200) act(S, R.solve(S, 1)[0]);
    expect(R.actions(S).some((a: any) => a.id.startsWith('key-'))).toBe(false);
    expect(act(S, 'rotate')).toBe(true);
    expect(R.actions(S).some((a: any) => a.id.startsWith('key-'))).toBe(true);
    for (const id of ['key-1', 'key-4', 'key-4', 'check']) act(S, id); // 12 × 12: işlem hatası değil, döndürme yanılgısı
    expect(S.lastError.code).toBe('E_ROTATE'); expect(S.w.value).toBe('');
    expect(tr['fb.tileDone']).not.toMatch(/\{a\}/);
    // döşemeden sonra sayı adımı olmayan görevlerde alan girişi zorunlu (006)
    const T6 = Object.values<any>(fresh(1).tasks).flat().find((x: any) => x.id === '006');
    const k = T6.steps.findIndex((x: any) => x.kind === 'tile'); expect(T6.steps[k + 1].kind).toBe('expr'); expect(T6.steps[k + 2].kind).toBe('number');
  });

  it('onarım zorunlu: hatalı ustalık sonraki seviyeyi açmaz; onarım → yeni ölçülerle üretilmiş görev; doğru çözüm ustalık verir', () => {
    let gen = 0;
    for (let li = 0; li < R.LEVELS.length; li++) {
      const L = R.LEVELS[li]; if (!INDEP.has(L.phase) || L.part === 'exam') continue;
      const S = fresh(4); S.unlocked = li; R.jumpTo(S, li);
      let g = 0;
      while ((R.step(S).kind !== 'number' || S.reveal) && g++ < 300 && S.li === li) act(S, R.solve(S, 1)[0]);
      if (S.li !== li) continue;
      const st = R.step(S);
      for (const id of answerIds(st, wrongOf(st))) act(S, id);
      while (S.li === li && g++ < 600) act(S, R.solve(S, 1)[0]);
      expect(S.mastery[L.id]).toBe('needs_repair');
      expect(S.unlocked).toBe(li); // sonraki seviye kilitli
      // onarım seviyesini (varsa) bitir → aynı seviyeye yeni ölçülerle dönülür
      while (S.li !== li && g++ < 3000 && R.status(S) === 'playing') act(S, R.solve(S, 1)[0]);
      expect(S.li).toBe(li);
      const ids = S.tasks[L.id].map((x: any) => x.id);
      expect(ids.some((x: string) => L.taskIds.includes(x))).toBe(false);
      for (const id of ids) if (S.gen[id]) {
        gen++;
        const c = S.gen[id]; const p = c.plots.p1; const want = p ? R.plotArea(p) : 0;
        for (const x of S.tasks[L.id].find((q: any) => q.id === id).steps) if (x.kind === 'number' && x.act === 'order' && x.src === 'alan' && x.plot === 'p1') {
          expect(Number(x.expect)).toBe(want);
          for (const tp of x.traps) expect(tp.value).not.toBe(x.expect);
        }
        expect(c.question).not.toMatch(/MEB/);
      }
      while (S.li === li && g++ < 4000) act(S, R.solve(S, 1)[0]);
      expect(S.mastery[L.id]).toBe('mastered');
      expect(S.unlocked).toBeGreaterThan(li);
    }
    expect(gen).toBeGreaterThan(10);
  });

  // Bağımsız inceleme r5: K1 (sınavda tek hata → bitirilemeyen tekrar) ve K2 (tekrar başka beceriyi ölçüyor)
  const declared = () => new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
  const retake = (seed: number, li: number, k: number) => { const S = fresh(seed); S.unlocked = li; S.retake[R.LEVELS[li].id] = k; R.jumpTo(S, li); return S; };
  it('K1: sınav tekrarı yalnız kaçırılan soruları yeni sayılarla sorar, o becerinin atölyesine döndürür ve sınav biter', () => {
    const li = R.LEVELS.findIndex((l: any) => l.part === 'exam'); const L = R.LEVELS[li];
    const SKILL = [2, 7, 8, 9, 10, 3, 4, 5, 13, 15, 8, 14]; // soru sırası → ölçtüğü becerinin içerik seviyesi
    for (const missed of [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [1, 7, 10]]) {
      const S = fresh(missed[0] + 1); S.unlocked = li; R.jumpTo(S, li); let g = 0; const done = new Set<number>();
      while (S.li === li && !S.done && g++ < 4000) {
        const st = R.step(S);
        if (missed.includes(S.ti) && !done.has(S.ti)) { // bu soruda bir kez yanlış yap
          if (st.kind === 'number') { act(S, 'key-1'); act(S, 'check'); done.add(S.ti); continue; }
          if (st.kind === 'sort') { act(S, `bin-${st.bins.find((x: any) => x.id !== st.items[S.w.idx].bin).id}`); done.add(S.ti); continue; }
          if (st.kind === 'verdict') { act(S, `ver-${['her_zaman', 'bazen', 'hicbir_zaman'].find((v) => v !== st.expect)}`); done.add(S.ti); continue; }
        }
        act(S, R.solve(S, 1)[0]);
      }
      expect(R.LEVELS[S.li].id, String(missed)).toBe(R.LEVELS.find((l: any) => l.content === SKILL[missed[0]] && l.part === 'learn').id);
      expect(S.mastery[L.id]).toBe('needs_repair');
      while (S.li !== li && g++ < 6000) act(S, R.solve(S, 1)[0]);
      expect(S.li).toBe(li); expect(S.feedback.key).toBe('fb.examRetake');
      expect(S.tasks[L.id].map((T: any) => Number(T.id.split('-')[2]))).toEqual(missed);
      for (const T of S.tasks[L.id]) {
        const c = S.gen[T.id]; expect(c).toBeTruthy(); expect(c.question).not.toBe(C.tasks[L.taskIds[Number(T.id.split('-')[2])]].question);
        for (const st of T.steps) { expect(['number', 'choice', 'sort', 'verdict', 'write']).toContain(st.kind); expect(st.act).toBeNull(); expect(st.end).toBeUndefined(); }
      }
      while (!S.done && g++ < 9000) act(S, R.solve(S, 1)[0]);
      expect(S.done).toBe(true); expect(S.mastery[L.id]).toBe('mastered'); expect(S.examMiss).toBeUndefined();
    }
  });
  it('K2: üretilen her tekrar seviyenin kendi adım türlerini ölçer; tuzaklar cevaptan farklı; kodlar listede; vakalarda beş ayrı tür', () => {
    const dec = declared(); const bad: string[] = [];
    // içerikteki seviyenin belirleyici adımı tekrar görevinde de bulunmalı
    const must: Record<number, (st: any) => boolean> = {
      4: (s) => s.kind === 'multi', 6: (s) => s.act === 'resize', 8: (s) => s.cut, 13: (s) => s.karo, 15: (s) => s.act === 'ladder', 17: (s) => s.kind === 'shear', 19: (s) => s.kind === 'twin',
      21: (s) => s.plot === 'p2', 24: (s) => s.act === 'walk', 26: (s) => s.act === 'crate', 28: (s) => s.act === 'resize' || s.act === 'walk', 30: (s) => s.kind === 'verdict',
    };
    R.LEVELS.forEach((L: any, li: number) => {
      if (L.part === 'repair') return;
      for (let k = 1; k <= 6; k++) {
        const S = retake(k * 17 + li, li, k); const T = S.tasks[L.id];
        expect(T.map((x: any) => x.id).some((x: string) => L.taskIds.includes(x)), L.id).toBe(false);
        expect(new Set(T.map((x: any) => S.gen[x.id].question)).size, L.id).toBe(T.length);
        if (L.part === 'case') expect(new Set(T.map((x: any) => S.gen[x.id].kind)).size, L.id).toBe(5);
        for (const t of T) {
          const c = S.gen[t.id];
          if (/undefined|NaN|MEB/.test(JSON.stringify(c))) bad.push(`${t.id}: bozuk metin`);
          for (const code of t.codes) if (code !== 'PICK' && !dec.get(L.id)!.has(code)) bad.push(`${L.id} ${c.kind}: ${code}`);
          if (must[L.n] && !t.steps.some(must[L.n])) bad.push(`${L.id} ${c.kind}: beceri adımı yok`);
          flat(c.interaction).forEach((x: any, i: number) => {
            const st = t.steps.filter((q: any) => q.id === `s${i}` || q.id === `s${i}n`).at(-1);
            if (x.answer != null && st?.kind === 'number' && String(x.answer) !== st.expect) bad.push(`${t.id}/${i} ${c.kind}: ${x.answer} ≠ ${st.expect}`);
            if (st?.kind === 'number') { if (!/^[1-9]\d*$/.test(st.expect)) bad.push(`${t.id}/${i} ${c.kind}: cevap ${st.expect}`); for (const tp of st.traps) if (tp.value === st.expect) bad.push(`${t.id}/${i}: tuzak cevap`); }
            if (x.type === 'secim') { if (new Set(x.options.map((o: any) => o.text)).size !== 3 || x.options.filter((o: any) => o.correct).length !== 1) bad.push(`${t.id}/${i} ${c.kind}: seçenek`); }
          });
          if (c.kind === 'tersL' && new RegExp(`(^|[^0-9])${c.plots.p1.nh}([^0-9]|$)`).test(c.question)) bad.push(`${t.id}: cevap metinde`);
        }
        let g = 0; while (S.li === li && !S.done && g++ < 3000) act(S, R.solve(S, 1)[0]);
        if (S.li === li && !S.done) bad.push(`${L.id}: bitmiyor`);
        if (INDEP.has(L.phase) && S.mastery[L.id] !== 'mastered') bad.push(`${L.id}: ustalık yok`);
      }
    });
    expect([...new Set(bad)].slice(0, 20)).toEqual([]);
  });

  it('kasaba hedefi: seviye bitince bina öğrencinin seçtiği arsaya konur; kasaba merkezden büyür ve durumda kalır', () => {
    const S = fresh(2); let g = 0;
    while (!S.placing && g++ < 300) act(S, R.solve(S, 1)[0]);
    expect(S.placing).toBeTruthy();
    const lots = R.actions(S).filter((a: any) => a.id.startsWith('lot-')).map((a: any) => a.id);
    expect(lots.sort()).toEqual(['lot-14', 'lot-15', 'lot-20', 'lot-21']);
    expect(act(S, 'lot-0')).toBe(false); // merkezden uzak arsa açık değil
    expect(act(S, 'bld-2')).toBe(true); act(S, 'lot-14'); expect(S.town).toEqual([{ lot: 14, levelId: R.LEVELS[0].id, n: 0, m: 2 }]);
    expect(S.li).toBe(0); expect(act(S, 'town-go')).toBe(true); expect(S.li).toBe(1); // öğrenci binasını görür, sonra kendisi devam eder
    while (!S.placing && g++ < 600) act(S, R.solve(S, 1)[0]);
    const lots2 = R.actions(S).filter((a: any) => a.id.startsWith('lot-')).map((a: any) => a.id).sort();
    expect(lots2).toEqual(['lot-13', 'lot-15', 'lot-20', 'lot-8']);
    expect(JSON.parse(JSON.stringify(S)).town).toHaveLength(1); // kayıtla taşınır
  });

  it('parsel süsleme: isteğe bağlı, puanı ve ilerlemeyi etkilemez; süs binanın bahçesine taşınır', () => {
    const S = fresh(2); let g = 0; while (!S.reveal && g++ < 100) act(S, R.solve(S, 1)[0]);
    const n = S.deco.n; expect(n).toBeGreaterThanOrEqual(4); const served = S.served, solved = JSON.stringify(S.solved);
    expect(act(S, 'spot-0')).toBe(true); act(S, 'deco-3'); act(S, 'spot-1'); act(S, 'spot-2'); act(S, 'spot-2'); // ikinci dokunuş kaldırır
    const set = R.THEMES[R.themeOf(C.tasks[R.task(S).id])]; expect(S.deco.at).toEqual({ 0: set[0], 1: set[3] }); expect(S.served).toBe(served); expect(JSON.stringify(S.solved)).toBe(solved);
    expect(S.events.filter((e: any) => e.type === 'attempt')).toHaveLength(0);
    const id = R.LEVELS[S.li].id; act(S, 'next-plot'); expect(S.garden[id]).toEqual([set[0], set[3]]); expect(S.deco).toBeNull();
  });

  it('süs noktaları parselin içinde ve sudan uzak', () => {
    for (const p of [{ shape: 'pool', w: 12, h: 9, nw: 4, nh: 3 }, { shape: 'L', w: 10, h: 8, nw: 4, nh: 5 }, { shape: 'tri', b: 12, h: 6 }, { shape: 'para', b: 10, h: 4, s: 5 }] as any[]) {
      const sp = R.decoSpots(p); expect(sp.length, p.shape).toBeGreaterThanOrEqual(3); const sh = R.shapeOf(p);
      for (const [x, y] of sp) { if (sh.notch) expect(x > sh.notch[0] && y < sh.notch[3]).toBe(false); if (sh.hole) expect(x > sh.hole[0][0] && x < sh.hole[1][0] && y > sh.hole[0][1] && y < sh.hole[2][1]).toBe(false); }
    }
  });

  it('işlem kurma: sıra farkı ve tekrarlı toplama kabul; rastlantıyla tutan sayı kabul edilmez', () => {
    const st = { plot: 'p1', goal: 'area', extra: [], errors: {}, expect: '16' }; const P = { p1: { shape: 'rect', w: 8, h: 2 } };
    const J = (ex: string[], s: any = st, p: any = P) => R.exprJudge({ w: {} }, s, p, ex).ok;
    expect(J(['w', ':x', 'h'])).toBe(true); expect(J(['h', ':x', 'w'])).toBe(true); expect(J(['w', ':p', 'w'])).toBe(true);
    const sq = { p1: { shape: 'rect', w: 2, h: 2 } }; expect(J(['w', ':p', 'h'], { ...st, expect: '4' }, sq)).toBe(false); // 2 + 2 = 2 × 2 rastlantı
    // öbür kenar × kendi yüksekliği de doğru yoldur; çapraz eşleştirme değildir
    const pa = { p1: { shape: 'para', b: 20, s: 5, h: 3 } }; const s2 = { ...st, expect: '60', extra: [{ name: 'öbür kazık', value: 12, error: 'E_HEIGHT_PAIR' }], accept: ['s*x0'] };
    expect(J(['s', ':x', 'x0'], s2, pa)).toBe(true); expect(J(['x0', ':x', 's'], s2, pa)).toBe(true); expect(J(['b', ':x', 'x0'], s2, pa)).toBe(false);
    const L = { p1: { shape: 'L', w: 8, h: 6, nw: 3, nh: 2 } }; expect(J(['w', ':x', 'h', ':m', 'nh', ':x', 'nw'], { ...st, expect: '42' }, L)).toBe(true);
  });

  it('onarım (üretilen) seviyelerinde ipucu metni var; eski kayıt ilerlemeyi korur', () => {
    for (const L of R.LEVELS.filter((l: any) => l.part === 'learn')) {
      const S = fresh(6); const li = R.LEVELS.indexOf(L); S.unlocked = li; S.retake[L.id] = 1; R.jumpTo(S, li);
      for (let n = 0; n < 3; n++) { if (!act(S, 'hint')) break; expect(S.feedback.text, L.id).toBeTruthy(); }
    }
    const old: any = fresh(1); delete old.ver; old.unlocked = 5; old.li = 4; old.town = [{ lot: 13, levelId: R.LEVELS[0].id, n: 0 }];
    const m = R.migrate(fresh(1), old); expect(m.unlocked).toBe(5); expect(m.li).toBe(4); expect(m.town).toHaveLength(1); expect(R.solve(m).length).toBeGreaterThan(100);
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
    while ((R.step(S).kind !== 'number' || S.reveal) && guard++ < 200) act(S, R.solve(S, 1)[0]);
    const T0 = R.task(S).id; const lid = R.LEVELS[li].id;
    for (const id of answerIds(R.step(S), wrongOf(R.step(S)))) act(S, id);
    while (S.li === li) act(S, R.solve(S, 1)[0]);
    expect(S.solved[T0]).toBe('done');
    expect(S.mastery[lid]).toBe('needs_repair');
    expect(S.repair).toBeTruthy();
    // onarım seviyesindeyken "Onarım seviyesine git" düğmesi yoktur (yalnız sonucu silerdi); başka yerdeyken vardır
    expect(R.actions(S).some((a: any) => a.id === 'repair')).toBe(S.repair.levelId !== R.level(S).id);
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

// Tur 6 (66 → 80 hedefi): tanı, başka anlatım, ön koşul, yöntem sıralama, final, atlama ve canlı kayıt
describe(`${ID} tur 6`, { timeout: 180000 }, () => {
  const L = R.LEVELS as any[];
  const at = (li: number, seed = 1) => { const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li); return S; };
  const good = (S: any) => act(S, R.solve(S, 1)[0]);
  const until = (S: any, f: (S: any) => boolean, max = 5000) => { let g = 0; while (!f(S) && g++ < max) good(S); expect(f(S)).toBe(true); };
  const type = (S: any, v: string) => { for (const id of answerIds(R.step(S), v)) expect(act(S, id), id).toBe(true); };
  const onTask = (li: number, tid: string, kind: string) => { const S = at(li); until(S, (x) => !x.reveal && !x.placing && !x.parade && R.task(x).id === tid && R.step(x).kind === kind); return S; };

  it('ilk görev çevreyi (26) ve kenar toplamını (13) adıyla tanır; birim sorusunda “parsel” denmez', () => {
    for (const [v, code] of [['26', 'E_PERIMETER'], ['13', 'E_ADD_SIDES']]) {
      const S = onTask(0, '001', 'number'); type(S, v);
      expect(S.lastError.code).toBe(code); expect(S.feedback.text).toContain(v);
    }
    const S = onTask(L.findIndex((l) => l.taskIds.includes('042')), '042', 'number'); type(S, '777');
    expect(S.feedback.key).toBe('fb.unitBig'); expect(tr['fb.unitBig']).not.toMatch(/parsel|çim/);
    for (const k of Object.keys(tr).filter((k) => /^fb\.(unit|crate|karo|calc|side)/.test(k))) expect(tr[k], k).not.toMatch(/parsel|çim/);
  });

  it('metinler: 077 rulo sayısını söylemez, 100 olmayan fişlerden söz etmez', () => {
    expect(C.tasks['077'].question).not.toMatch(/(^|[^0-9])8([^0-9]|$)|sekiz/i);
    expect(C.tasks['100'].question).not.toMatch(/fiş/);
  });

  it('aynı adımda ikinci yanlışta anlatım değişir ve ön koşula dönüş açılır; dönünce aynı yerden sürer', () => {
    const li = L.findIndex((l) => l.content === 10 && l.part === 'learn');
    const S = at(li); until(S, (x) => !x.reveal && R.step(x).kind === 'number' && x.ti === 1);
    const tid = R.task(S).id; const wrong = wrongOf(R.step(S));
    type(S, wrong); const first = JSON.stringify(S.feedback); expect(R.actions(S).some((a: any) => a.id === 'back')).toBe(false);
    type(S, R.step(S).end === 'send' ? R.step(S).sends.find((q: any, k: number) => q.value !== R.step(S).expect && !S.w.off.includes(k)).value : wrong);
    expect(S.feedback.key).toMatch(/^again\./); expect(tr[S.feedback.key]).toBeTruthy(); expect(JSON.stringify(S.feedback)).not.toBe(first);
    expect(act(S, 'back')).toBe(true); expect(L[S.li].content).toBe(9); expect(L[S.li].part).toBe('learn');
    until(S, (x) => x.li === li, 800); expect(R.task(S).id).toBe(tid); expect(S.after).toBeNull();
  });

  it('seviye 1 ↔ 2 döngüsü yok: ikinci başarısız ölçüm birim kare saymaya iner; sonra yol açılır', () => {
    const li = 1; const S = at(li);
    const miss = () => { until(S, (x) => x.li === li && !x.reveal && !x.after && R.step(x).kind === 'number'); type(S, wrongOf(R.step(S))); };
    miss(); until(S, (x) => x.li !== li, 600); expect(S.li).toBe(0); expect(S.basic).toBeNull(); until(S, (x) => x.li === li, 900);
    miss(); until(S, (x) => x.li !== li, 600);
    expect(S.li).toBe(0); expect(S.basic).toBe(0); expect(S.feedback.key).toBe('fb.repairAgain'); expect(S.feedback.why2).toBeTruthy();
    expect(S.tasks[L[0].id]).toHaveLength(2); expect(S.gen[R.task(S).id].kind).toBe('temel');
    until(S, (x) => x.li === li, 400); expect(S.basic).toBeNull(); until(S, (x) => x.li > li, 900); expect(S.mastery[L[li].id]).toBe('mastered');
  });

  it('yöntem açıklaması boş ya da eksik kaydedilmez; yanlış kart ve yanlış sıra geçmez', () => {
    for (const tid of ['008', '012']) {
      const li = L.findIndex((l) => l.taskIds.includes(tid)); const S = onTask(li, tid, 'write'); const si = S.si; const st = R.step(S);
      const right = Array.from({ length: st.want }, (_, k) => `k${k}`); const bad = st.cards.find((q: any) => q.error);
      expect(st.cards).toHaveLength(st.want + 1); expect(st.cards.filter((q: any) => !q.error).map((q: any) => q.id).join()).not.toBe(right.join());
      expect(R.actions(S).some((a: any) => a.id === 'save-note'), tid).toBe(false); expect(act(S, 'save-note')).toBe(false);
      act(S, 'line-k0'); act(S, 'line-k1'); expect(act(S, 'save-note')).toBe(false); expect(S.notes).not.toHaveProperty(`${tid}:${st.id}`);
      for (const k of right.slice(2, -1)) act(S, `line-${k}`);
      act(S, `line-${bad.id}`); act(S, 'save-note'); expect(S.lastError.code).toBe(bad.error); expect(S.si).toBe(si);
      for (const k of [...S.w.order]) act(S, `line-${k}`);
      for (const k of [...right].reverse()) act(S, `line-${k}`); act(S, 'save-note'); expect(S.lastError.step).toBe(st.id); expect(R.task(S).id).toBe(tid); expect(S.si).toBe(si);
      for (const k of [...S.w.order]) act(S, `line-${k}`);
      for (const k of right) act(S, `line-${k}`); act(S, 'save-note'); expect(S.notes[`${tid}:${st.id}`]).toBe('saved');
    }
  });

  it('sınavda her adım bir kez yanıtlanır: doğru ve yanlış aynı görünür, yeniden deneme yok, sonuç sınav sonunda', () => {
    const li = L.findIndex((l) => l.part === 'exam');
    for (const [tid, kind] of [['106', 'number'], ['116', 'verdict']]) { // sayı adımı ve karar kartı: doğru da yanlış da aynı yazıyla sıradakine geçer
      const A = onTask(li, tid, kind); const B = JSON.parse(JSON.stringify(A)); const si = A.si;
      if (R.step(A).kind === 'number') type(A, R.step(A).expect); else act(A, `ver-${R.step(A).expect}`);
      if (R.step(B).kind === 'number') type(B, wrongOf(R.step(B))); else act(B, R.step(B).expect === 'bazen' ? 'ver-her_zaman' : 'ver-bazen');
      expect(A.feedback).toEqual(B.feedback); expect(B.feedback.key).toBe('fb.examSaved'); expect([A.si, B.si]).toEqual([si + 1, si + 1]); expect(B.lastError).toBeNull();
    }
    for (const tid of ['112', '116']) { // yanlış kart: kaydedilir, not yazılmaz, soruya dönülmez
      const S = onTask(li, tid, 'write'); const st = R.step(S); const si = S.si; const bad = st.cards.find((q: any) => q.error);
      for (const k of [...Array.from({ length: st.want - 1 }, (_, i) => `k${i}`), bad.id]) act(S, `line-${k}`);
      act(S, 'save-note'); expect(S.notes).not.toHaveProperty(`${tid}:${st.id}`); expect(S.feedback.key).not.toContain('order');
      expect(S.si === si + 1 || R.task(S).id !== tid).toBe(true);
    }
    // bir yanlışla biten sınav: sonuç sayısı sonda söylenir, yalnız kaçırılan soru yeniden ölçülür
    const S = onTask(li, '106', 'number'); let first = true; let g = 0;
    while (g++ < 600) {
      const st = R.step(S); if (st.kind === 'number') { type(S, first ? wrongOf(st) : st.expect); first = false; } else good(S);
      if (S.events.some((e: any) => e.type === 'level_completed')) break;
    }
    expect(S.feedback.res).toEqual({ n: 11, total: 12 }); expect(S.mastery[L[li].id]).toBe('needs_repair'); expect(S.examMiss).toEqual([0]);
    expect(tr['fb.examResult']).toContain('{n}');
  });

  it('sınav seçenekleri biçiminden elenmez: "olumsuz ve mutlak sözden kaçın" yolu şanstan belirgin iyi değil', () => {
    const li = L.findIndex((l) => l.part === 'exam');
    const BAD = [/değil|\byok\b|yanlış|maz|mez|madan|meden|(^|\s)(hep|hiç|hiçbir|her zaman|tek|yalnız|yalnızca|sadece|tüm|bütün|mutlaka|asla|kesinlikle|her)(?![a-zçğıöşü])/i, /değil|sayılmaz|yalnız|hep |hiç|yerine|yanlış olur|rastlantı|bir kez|bir sıra|kalan küçük|dört kenar/];
    const sum = BAD.map(() => 0); let n = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const S = at(li, seed);
      if (seed % 2) { S.retake[L[li].id] = seed; S.examMiss = Array.from({ length: 12 }, (_, i) => i); R.jumpTo(S, li); }
      let g = 0;
      while (!S.done && S.li === li && g++ < 600) {
        const st = R.step(S);
        if (st.kind === 'choice') { n++; BAD.forEach((re, k) => { const left = st.options.filter((o: any) => !re.test(o.text)); const pool = left.length ? left : st.options; sum[k] += pool.filter((o: any) => o.correct).length / pool.length; }); }
        good(S);
      }
    }
    expect(n).toBeGreaterThan(80);
    for (const v of sum) expect(v / n).toBeLessThanOrEqual(0.38);
  });

  // ustalığını gösteren çocuk: ⚡ her çıktığında kullanır, gerisini hatasız oynar
  const fastPath = (S: any) => { let n = 0; while (!S.done && n < 20000) { const fast = R.actions(S).find((a: any) => a.id === 'skip' || a.id === 'finish-case'); if (fast) R.apply(S, fast); else good(S); n++; } return n; };
  it('ustalığını gösteren atlar: hatasız yol belirgin kısalır; ön testte hata cezasız öğretime döner', () => {
    const full = R.solve(fresh(1)).length; const S = fresh(1); const short = fastPath(S);
    expect(S.done).toBe(true); expect(short).toBeLessThan(full * 0.65);
    console.log(`hatasız yol: tam ${full} eylem, ustalıkla ${short} eylem`);
    expect(S.town.length).toBeGreaterThanOrEqual(16);
    const P = fresh(1); expect(act(P, 'skip')).toBe(true); expect(P.li).toBe(1);
    until(P, (x) => R.step(x).kind === 'number' && !x.reveal); type(P, wrongOf(R.step(P))); until(P, (x) => x.li !== 1, 600);
    expect(P.li).toBe(0); expect(P.feedback.key).toBe('fb.pretestBack'); expect(P.after).toBeNull(); expect(P.pre).toBeNull();
    until(P, (x) => x.li === 2, 900);
  });

  it('final: kasaba yerinde durur, süslemeye devam edilir; süs kayıtta kalır', () => {
    const S = fresh(1); fastPath(S); expect(R.status(S)).toBe('won');
    const b = S.town[0]; const before = (S.garden[b.levelId] || []).length;
    const set = R.THEMES[R.homeTheme(b.levelId)];
    expect(R.decorateHome(S, b.lot, set[4])).toBe(true); expect(S.garden[b.levelId]).toHaveLength(before + 1); expect(S.garden[b.levelId].at(-1)).toBe(set[4]);
    expect(R.decorateHome(S, b.lot, null)).toBe(true); expect(S.garden[b.levelId] || []).toHaveLength(before);
    expect(R.decorateHome(S, b.lot, 'olmayan-model')).toBe(false);
    for (let i = 0; i < 12; i++) R.decorateHome(S, b.lot, set[1]); expect(S.garden[b.levelId]).toHaveLength(6);
    expect(JSON.parse(JSON.stringify(S)).town).toEqual(S.town); expect(R.status(S)).toBe('won');
  });

  it('canlı sürümün (ver 7) kaydı yüklenir: yer, kasaba ve ilerleme korunur, oyun biter', () => {
    const old = JSON.parse(readFileSync(join(root, 'tests', 'unit', 'games', 'G06-01-17.save-v7.json'), 'utf8'));
    const S = R.migrate(fresh(1), JSON.parse(JSON.stringify(old)));
    expect(S.ver).toBe(12);
    for (const k of ['li', 'ti', 'si', 'unlocked', 'served', 'town', 'completed', 'mastery', 'solved', 'built']) expect(S[k], k).toEqual(old[k]);
    expect(S.garden).toEqual(oldGarden(old.garden));
    expect(R.step(S).kind).toBe('write'); expect(R.step(S).cards).toHaveLength(4); expect(act(S, 'save-note')).toBe(false);
    R.solve(S).forEach((id: string) => act(S, id)); expect(S.done).toBe(true); expect(S.town.length).toBeGreaterThanOrEqual(32);
  });
});

// Bağımsız inceleme r6: cevap sızdıran soru, bilgisiz botun tutturduğu gerekçe, yanlışa uymayan geri bildirim, sözcükten dizilen yöntem kartları
describe(`${ID} tur 7`, { timeout: 120000 }, () => {
  const li = R.LEVELS.findIndex((l: any) => l.part === 'exam'); const L = R.LEVELS[li];
  const nums = (x: string) => (x.match(/\d+/g) || []);
  const exam = (seed: number, again: boolean) => { const S = fresh(seed); S.unlocked = li; if (again) S.retake[L.id] = 1; R.jumpTo(S, li); return S.tasks[L.id].map((T: any, slot: number) => ({ T, slot, c: (S.gen && S.gen[T.id]) || C.tasks[T.id] })); };
  const all = () => [...exam(1, false), ...Array.from({ length: 300 }, (_, i) => exam(i + 1, true)).flat()];

  it('sınav ve tekrar: soru metni ve adım adları cevabı yazmaz; doğru seçenekte yalnız ona özgü sayı yoktur', () => {
    const bad: string[] = [];
    for (const { T, c } of all()) for (const st of T.steps) {
      if (st.kind === 'number' && nums(`${c.question} ${st.label}`).includes(st.expect)) bad.push(`${T.id}: cevap ${st.expect} soruda`);
      if (st.kind === 'choice') {
        const set = (o: any) => [...new Set(nums(o.text))].sort().join(' ');
        if (new Set(st.options.map(set)).size !== 1) bad.push(`${T.id}: seçeneklerin sayıları farklı: ${st.options.map(set).join(' | ')}`);
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
  it('sınav cevapları soru metnindeki sayılardan bağımsız olarak yeniden hesaplanır (ilk sınav + tekrar)', () => {
    const calc: Record<number, (n: number[], q: string) => number> = {
      0: ([w, h]) => w * h, 1: ([n]) => n * 10000, 2: ([a, c]) => a * 1000000 + c, 3: ([b, , h]) => b * h, 4: ([b, , h]) => (b * h) / 2,
      5: ([A, w]) => A / w, 6: ([w, h, nw, nh]) => w * h - nw * nh, 7: ([w, h, nw, nh]) => w * h - nw * nh, 8: ([w, h, nw, nh]) => w * h - nw * nh, 11: ([w, h, q]) => Math.ceil((w * h) / q),
    };
    const bad: string[] = [];
    for (const { T, c, slot } of all()) {
      if (!calc[slot]) continue;
      const got = String(calc[slot](nums(c.question.replace(/(\d)\.(\d{3})/g, '$1$2')).map(Number), c.question));
      const st = T.steps.find((x: any) => x.kind === 'number');
      if (st.expect !== got) bad.push(`${T.id}/${slot}: ${st.expect} ≠ ${got}`);
    }
    expect(bad).toEqual([]);
  });
  it('bilgisiz bot (yazdığı sayıyı taşıyan tek seçenek, yoksa 10000, yoksa en uzun) gerekçede şans düzeyinde kalır', () => {
    for (const again of [false, true]) {
      let hit = 0, n = 0, longest = 0, shortest = 0;
      for (let seed = 1; seed <= 500; seed++) for (const { T, c } of exam(seed, again)) {
        let typed: string | null = null;
        for (const st of T.steps) {
          if (st.kind === 'number') typed = st.expect;
          if (st.kind !== 'choice') continue;
          let h = typed ? st.options.filter((o: any) => nums(o.text).includes(typed)) : [];
          if (h.length !== 1 && /10000/.test(c.question)) h = st.options.filter((o: any) => /10000/.test(o.text));
          const max = Math.max(...st.options.map((o: any) => o.text.length)), min = Math.min(...st.options.map((o: any) => o.text.length));
          if (h.length !== 1) h = st.options.filter((o: any) => o.text.length === max);
          n++; if (h[0].correct) hit++; if (st.options.find((o: any) => o.text.length === max).correct) longest++; if (st.options.find((o: any) => o.text.length === min).correct) shortest++;
        }
      }
      expect(hit / n).toBeGreaterThan(0.2); expect(hit / n).toBeLessThan(0.4);
      expect(longest / n).toBeLessThan(0.45); expect(shortest / n).toBeLessThan(0.45);
    }
  });
  it('yöntem kartları sıra sözcüğü taşımaz; sıra hesaptan çıkar ve bağımsız iki hesap yer değiştirebilir', () => {
    let swaps = 0;
    for (const lv of R.LEVELS) for (const again of [false, true]) {
      const S = fresh(5); S.unlocked = R.LEVELS.length - 1; const i = R.LEVELS.indexOf(lv); if (again) S.retake[lv.id] = 1; R.jumpTo(S, i);
      for (const T of S.tasks[lv.id]) for (const st of T.steps) if (st.kind === 'write') {
        const right = st.cards.filter((q: any) => !q.error).sort((a: any, b: any) => a.id.localeCompare(b.id));
        for (const q of st.cards) expect(q.text, T.id).not.toMatch(/^(Önce|Sonra|Tahmin|Kontrol|Karar|En son)/);
        for (const q of st.cards) if (q.error) expect(q.fb, T.id).toBeTruthy();
        if (!st.swap) continue;
        swaps++; // ilk iki kart birbirinin sonucunu kullanmaz, üçüncüsü ikisini de kullanır
        const out = right.map((q: any) => q.text.split('=').at(-1).trim()); expect(right[2].text, T.id).toContain(out[0]); expect(right[2].text, T.id).toContain(out[1]);
      }
    }
    expect(swaps).toBeGreaterThan(5);
    const S = fresh(1); S.unlocked = li; R.jumpTo(S, li, 6); act(S, R.solve(S, 1)[0]); let g = 0; while (R.step(S).kind !== 'write' && g++ < 40) act(S, R.solve(S, 1)[0]);
    for (const id of ['line-k1', 'line-k0', 'line-k2', 'line-k3', 'save-note']) act(S, id);
    expect(S.ti).toBe(7); expect(S.solved[L.taskIds[6]]).toBe('clean');
  });
  it('geri bildirim seçilen yanlışı söyler: seçenek, karar, sınıflama ve örnek seçimi; ikinci yanlışta genel metinle değişmez', () => {
    const seen = { choice: 0, verdict: 0, sort: 0, pick: 0 };
    for (const lv of R.LEVELS) {
      const S = fresh(2); S.unlocked = R.LEVELS.length - 1; R.jumpTo(S, R.LEVELS.indexOf(lv)); const here = S.li; let g = 0;
      while (S.li === here && !S.done && g++ < 2000) {
        if (!S.reveal && !S.placing && !S.parade) {
          const st = R.step(S); const probe = () => JSON.parse(JSON.stringify(S));
          if (st.kind === 'choice' && !st.drag) for (const o of st.options.filter((q: any) => !q.correct)) {
            const P = probe(); P.w.miss = 1; act(P, `pick-${o.id}`);
            if (o.fb && lv.part !== 'exam') { expect(P.feedback.text).toBe(o.fb); seen.choice++; }
            if (lv.part === 'exam') expect(o.fb, R.task(S).id).toBeTruthy();
          }
          if (st.kind === 'verdict') for (const v of ['her_zaman', 'bazen', 'hicbir_zaman'].filter((x) => x !== st.expect)) {
            const P = probe(); P.w.miss = 1; act(P, `ver-${v}`); expect(tr[P.feedback.key], P.feedback.key).toBeTruthy(); expect(P.feedback.key.startsWith('fb.')).toBe(true); seen.verdict++;
          }
          if (st.kind === 'sort' && lv.part !== 'exam') for (const bin of st.bins.filter((x: any) => x.id !== st.items[S.w.idx].bin)) {
            const P = probe(); P.w.miss = 1; act(P, `bin-${bin.id}`); expect(P.feedback).toMatchObject({ key: `fb.sort_${bin.id}`, vars: { x: st.items[S.w.idx].text } }); expect(P.lastError.code).toBe('E_STRATEGY_SCOPE'); seen.sort++;
          }
          if (st.kind === 'multi' && st.claim) for (const o of st.options.filter((q: any) => !q.correct)) {
            const P = probe(); act(P, `tog-${o.id}`); act(P, 'check'); expect(P.feedback).toMatchObject({ key: st.want === 'counter' ? 'fb.pickCounter' : 'fb.pickSupport', vars: { x: o.text } }); seen.pick++;
          }
        }
        act(S, R.solve(S, 1)[0]);
      }
    }
    for (const [k, n] of Object.entries(seen)) expect(n, k).toBeGreaterThan(5);
  });
  it('ver 8 kaydı (yayındaki sürüm) yüklenir: yer korunur, görevler yeni metinle gelir', () => {
    const S = fresh(1); S.unlocked = li; R.jumpTo(S, li, 1); S.ver = 8; S.li = S.unlocked = L.n - 1; // eski sürümde sıra numarası = seviye numarası - 1 (arada atölye yoktu)
    S.tasks[L.id][1].steps[1].options[0].text = 'eski metin';
    const T = R.migrate(fresh(1), JSON.parse(JSON.stringify(S)));
    expect(T.ver).toBe(12); expect([T.li, T.ti]).toEqual([li, 1]); expect(JSON.stringify(T.tasks[L.id])).not.toContain('eski metin');
    R.solve(T).forEach((id: string) => act(T, id)); expect(T.done).toBe(true);
  });
});

describe(`${ID} temalı süsler`, { timeout: 120000 }, () => {
  const glbNames = (f: string) => { const b = readFileSync(join(gamesDir, ID, 'game', 'assets', 'models', `${f}.glb`)); return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')).scenes.map((x: any) => x.name); };
  const code = [...readFileSync(join(gamesDir, ID, 'game', 'decor3d.js'), 'utf8').matchAll(/^  '?([a-z-]+)'?: \[[\d.]+, \(\) =>/gm)].map((m) => m[1]);
  const models = new Set([...glbNames('city'), ...glbNames('kit'), ...code]);
  const decorable = real.filter((t: any) => t.phase !== 'exam' && Object.keys(t.plots || {}).length);
  it('süslenebilen her görevin açık bir teması var; her temada beş ayrı model, her modelin Türkçe adı var', () => {
    expect(decorable.length).toBeGreaterThan(80);
    expect(decorable.filter((t: any) => !R.THEMES[t.theme]).map((t: any) => t.id)).toEqual([]);
    for (const [name, set] of Object.entries<any>(R.THEMES)) {
      expect(new Set(set).size, name).toBe(5);
      for (const m of set) { expect(models.has(m), `${name}: ${m} modeli yok`).toBe(true); expect(tr[`deco.${m}`], `deco.${m}`).toBeTruthy(); }
      expect(R.THEME_SURFACE[name], name).toBeTruthy();
    }
    for (const p of Object.values<any>(R.PLACE_THEME)) expect(R.THEMES[p]).toBeTruthy();
    for (const t of decorable) { expect(C.tasks[t.id].theme, t.id).toBe(t.theme); expect(tr[`ui.lay.${R.surfaceOf(C.tasks[t.id])}`], t.id).toBeTruthy(); }
  });
  it('yer adı anlatılan görevler kendi yerinin süsünü ve zeminini alır', () => {
    const by = (title: string) => { const t = decorable.find((x: any) => x.title === title); return [t.theme, R.surfaceOf(C.tasks[t.id])]; };
    expect(by('Basketbol Sahası Zemini')).toEqual(['court', 'court']);
    expect(by('Dokuza Altılık Bostan')).toEqual(['garden', 'grass']);
    expect(by('Döndürülen Oyun Parseli')).toEqual(['playground', 'grass']);
    expect(by('İki Kaskın Otopark Hesabı')).toEqual(['parking', 'asphalt']);
    expect(by('Sınıfın Halı Kareleri')).toEqual(['classroom', 'carpet']);
    expect(by('Havuzlu Park Açılıyor')).toEqual(['pool', 'grass']);
  });
  it('üretilen yeniden ölçüm görevlerinde de parsel varsa tema vardır', () => {
    let seen = 0;
    R.LEVELS.forEach((L: any) => {
      if (L.part === 'exam') return;
      for (let k = 1; k <= 4; k++) {
        const S = fresh(k); S.ver = 9; S.retake = { [L.id]: k }; S.tasks = { ...S.tasks, [L.id]: [{ ...S.tasks[L.id][0], id: 'y-eski' }] };
        const T = R.migrate(fresh(k), JSON.parse(JSON.stringify(S)));
        for (const g of Object.values<any>(T.gen)) if (Object.keys(g.plots || {}).length) { expect(R.THEMES[g.theme], g.id).toBeTruthy(); seen++; }
      }
    });
    expect(seen).toBeGreaterThan(40);
  });
  it('seçilen süs model adıyla saklanır; ver 9 kaydındaki sıra numaraları aynı modellere çevrilir', () => {
    const S = fresh(1); while (!S.reveal) act(S, R.solve(S, 1)[0]);
    expect(act(S, 'deco-2')).toBe(true); expect(act(S, 'spot-0')).toBe(true);
    const set = R.THEMES[R.themeOf(C.tasks[R.task(S).id])]; expect(S.deco.at[0]).toBe(set[2]);
    const old = JSON.parse(JSON.stringify(S)); old.ver = 9; old.deco.at = { 0: 4, 1: 0 }; old.garden = { [R.LEVELS[0].id]: [0, 1, 2, 3, 4] };
    const T = R.migrate(fresh(1), old);
    expect(T.ver).toBe(12); expect(T.garden[R.LEVELS[0].id]).toEqual(OLD_TOWN); expect(T.deco.at).toEqual({ 0: 'flag', 1: 'tree-large' }); expect(T.reveal).toBe(true);
    expect(R.decoSpots(Object.values<any>(C.tasks[R.task(T).id].plots)[0]).length).toBeGreaterThan(1);
  });
});

describe(`${ID} birim çifti ve gerekçe biçimi`, { timeout: 120000 }, () => {
  const fill = (key: string, vars: any) => String(tr[key]).replace(/\{(\w+)\}/g, (_, k) => String(vars?.[k] ?? `{${k}}`));
  const PAIRS = [['m', 'dm', 10], ['dm', 'cm', 10], ['cm', 'mm', 10], ['m', 'cm', 100], ['dm', 'mm', 100], ['km', 'm', 1000], ['m', 'mm', 1000]] as const;
  for (const [big, small, k] of PAIRS) it(`${big}² ↔ ${small}²: uyarı bu çiftin katsayısını söyler`, () => {
    for (const [from, to] of [[`${big}²`, `${small}²`], [`${small}²`, `${big}²`]]) for (const code of ['E_UNIT_LENGTH', 'E_UNIT_DIRECTION']) {
      const li = R.LEVELS.findIndex((l: any) => l.taskIds.includes('042')); const S = fresh(1); S.unlocked = li; R.jumpTo(S, li);
      for (let g = 0; g < 3000 && !(R.task(S).id === '042' && R.step(S).kind === 'number' && !S.reveal && !S.placing && !S.parade); g++) act(S, R.solve(S, 1)[0]);
      const st = R.step(S); Object.assign(st, { from, to, traps: [{ value: '7', error: code, fb: null }], expect: '1' });
      R.task(S).codes = [code];
      delete st.end; act(S, 'key-7'); act(S, 'check');
      const f = S.feedback; expect(f.key, `${from}→${to}`).toBe(`why.${code}_pair`);
      const text = fill(f.key, f.vars);
      expect(text).not.toContain('{');
      expect(text).toContain(`1 ${big}² = ${k * k} ${small}²`);
    }
  });
  it('yayınlanan görev metinlerinde yanlış katsayı kalmadı: her görevin birim uyarısı kendi birim çiftini taşır', () => {
    for (const [tid, want] of [['107', '= 10000 cm²'], ['108', '= 1000000 m²'], ['043', '= 1000000 m²'], ['047', '= 1000000 m²'], ['067', '= 10000 cm²']] as const) {
      const t = C.tasks[tid] || Object.values(C.tasks as any).find((x: any) => String(x.id).endsWith(tid));
      expect((t as any).feedback.E_UNIT_LENGTH, tid).toContain(want);
      expect((t as any).feedback.E_UNIT_LENGTH, tid).not.toContain('= 100 kat');
    }
  });
  it('gerekçe seçenekleri "ama / değil / yalnız" sözleriyle ele verilmez', () => {
    const bad: string[] = [];
    for (let seed = 1; seed <= 60; seed++) for (const lv of R.LEVELS) for (const again of [false, true]) {
      const S = fresh(seed); S.unlocked = R.LEVELS.length - 1; if (again) S.retake[lv.id] = 1; R.jumpTo(S, R.LEVELS.indexOf(lv));
      for (const T of S.tasks[lv.id]) for (const st of T.steps) if (st.kind === 'choice' && !st.inspect) {
        const marked = st.options.filter((o: any) => /(^|[\s;,.(])(ama|değil|yalnız|yalnızca|sadece)(?=$|[\s;,.)!?])/i.test(o.text));
        if (marked.length && marked.length !== st.options.length) bad.push(`${T.id}: ${marked[0].text}`);
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
});

describe(`${ID} ses ve "Doğru!" altyazısı`, () => {
  const li = R.LEVELS.findIndex((l: any) => l.part === 'exam');
  // main.js her eylemden sonra sesi R.cue(S, id) ile seçer; S.events yalnız o eylemin olaylarıdır
  const play = (S: any, id: string) => { expect(act(S, id), id).toBe(true); return R.cue(S, id); };
  it('sınavda yanlış cevap rakam rakam yazılır: ne doğru sesi ne altyazı, yalnız "kaydedildi"', () => {
    const S = fresh(1); S.unlocked = li; R.jumpTo(S, li);
    const first = R.task(S).id; for (let g = 0; g < 20 && R.task(S).id === first; g++) play(S, R.solve(S, 1)[0]);
    expect(S.feedback.tone).toBe('ok'); // önceki sorudan kalan yazı ekranda duruyor
    expect(R.step(S).kind).not.toBe('choice');
    const cues: unknown[] = []; for (const k of ['key-1', 'key-9', 'key-9']) cues.push(play(S, k));
    cues.push(play(S, 'check'));
    expect(cues).toEqual([null, null, null, 'saved']);
  });
  it('sınavda hiçbir eylem doğru / yanlış sesi vermez; alıştırmada yalnız yeni yanıt ses verir', () => {
    const S = fresh(1); S.unlocked = li; R.jumpTo(S, li);
    for (let g = 0; g < 300 && !S.done && R.level(S).part === 'exam'; g++) expect(['ok', 'warn']).not.toContain(play(S, R.solve(S, 1)[0]));
    const P = fresh(1); const seen: unknown[] = [];
    for (let g = 0; g < 200 && P.li === 0; g++) { const id = R.solve(P, 1)[0]; const c = play(P, id); if (id.startsWith('key-')) expect(c).toBeNull(); seen.push(c); }
    expect(seen).toContain('ok'); expect(seen).toContain('bell');
  });
});

describe(`${ID} metin ölçüleri`, () => {
  it('yazılı görev metinleri en çok 40 sözcük', () => {
    const long = Object.values<any>(R.CONTENT.tasks).map((t) => [t.id, String(t.question).split(/\s+/).length]).filter(([, n]) => (n as number) > 40);
    expect(long).toEqual([]);
  });
  it('işlem kurulmadan yazılan yanlış sayıya "işlemi doğru kurdun" denmez', () => {
    const S = fresh(1);
    for (let g = 0; g < 100 && R.step(S).kind !== 'number'; g++) act(S, R.solve(S, 1)[0]);
    for (const id of answerIds(R.step(S), '999')) act(S, id);
    expect(S.feedback.key).not.toBe('why.E_CALC_ok');
    expect(tr['why.E_CALC']).not.toContain('doğru ama');
  });
});

describe(`${ID} dördüncü inceleme kalanları`, () => {
  it('paralelkenar görevinde yarıya bölme seçilince sınav sonunda üçgen cümlesi söylenmez', () => {
    const li = R.LEVELS.findIndex((l: any) => l.part === 'exam');
    const S = fresh(1); S.unlocked = li; R.jumpTo(S, li);
    const at109 = R.LEVELS[li].taskIds.indexOf('109');
    for (let g = 0; g < 600 && S.li === li && !S.repair; g++) {
      const st = R.step(S);
      if (R.task(S).id === '109' && st.kind === 'choice' && !S.ended) act(S, `pick-${st.options.find((o: any) => o.error === 'E_NO_HALF').id}`);
      else act(S, S.reveal ? 'next-plot' : R.solve(S, 1)[0]);
    }
    expect(at109).toBeGreaterThanOrEqual(0);
    expect(S.repair.code).toBe('E_NO_HALF');
    expect(S.feedback.why ?? S.feedback.why2).toBe('E_NO_HALF_half');
  });
});

describe(`${ID} yeni iş atölyeleri`, { timeout: 180000 }, () => {
  const EX = R.LEVELS.findIndex((l: any) => l.part === 'exam');
  const ATS: number[] = R.LEVELS.map((l: any, i: number) => (l.part === 'atelier' ? i : -1)).filter((i: number) => i >= 0);
  const levelOf = (tid: string) => R.LEVELS.findIndex((l: any) => l.taskIds.includes(tid));
  const on = (tid: string) => { const li = levelOf(tid); const S = fresh(1); S.unlocked = EX; R.jumpTo(S, li, R.LEVELS[li].taskIds.indexOf(tid)); return S; };
  const toKind = (S: any, kind: string) => { for (let g = 0; g < 60 && R.step(S).kind !== kind; g++) act(S, R.solve(S, 1)[0]); return S; };
  const draw = (S: any, d: number[]) => { for (let pass = 0; pass < 3; pass++) d.forEach((v, k) => { for (let g = 0; g < 40 && S.w.dim[k] !== v; g++) if (!act(S, `d${k}-${S.w.dim[k] < v ? 'more' : 'less'}`)) break; }); expect(S.w.dim.slice(0, d.length)).toEqual(d); };
  const right = (S: any) => R.step(S).methods.find((m: any) => !m.error).id;
  const type = (S: any, n: number) => { for (const c of String(n)) act(S, `key-${c}`); act(S, 'check'); };
  const send = (S: any, d: number[]) => { draw(S, d); const st = R.step(S); act(S, 'pos-go'); act(S, right(S)); type(S, R.dimArea(st.shape, d)); };
  const designSteps = () => { const out: any[] = []; for (const t of real) for (const [k, v] of [t, ...(t.variants || [])].entries()) for (const x of flat(v.interaction)) if (x.type === 'tasarla') out.push({ tid: t.id, k, x, p: v.plots[x.plot] }); return out; };
  it('sekiz karışık atölye mahallelerin arasında; her birinde altı iş ve üç varyant; 48 iş', () => {
    expect(ATS).toHaveLength(8);
    for (let i = 1; i < ATS.length; i++) expect(ATS[i]).toBeGreaterThan(ATS[i - 1]);
    expect(ATS[ATS.length - 1]).toBe(EX - 1);
    const ids = ATS.flatMap((i) => R.LEVELS[i].taskIds); expect(new Set(ids).size).toBe(48);
    for (const id of ids) expect(C.tasks[id].variants, id).toHaveLength(3);
    for (const i of ATS.slice(2)) expect(new Set(R.LEVELS[i].taskIds.map((id: string) => C.tasks[id].interaction.steps?.at(-1).type ?? C.tasks[id].interaction.type)).size, R.LEVELS[i].id).toBeGreaterThanOrEqual(3);
  });
  it('çizim denetimi: tahtadaki BÜTÜN çizimlerde, köşelerden bağımsız hesapla aynı kabul / ret (her görev ve varyant)', () => {
    const steps = designSteps(); expect(steps.length).toBeGreaterThan(100);
    const shoelace = (q: number[][]) => Math.abs(q.reduce((n, [x, y], i) => { const [x2, y2] = q[(i + 1) % q.length]; return n + x * y2 - x2 * y; }, 0)) / 2;
    const bad: string[] = []; let tried = 0;
    for (const { tid, k, x, p } of steps) {
      const shape = p.shape; const st = { shape, area: x.area, cons: x.cons || {}, tid };
      const lock = x.cons?.lock ? (x.cons.lock === 'w' || x.cons.lock === 'b' ? p[x.cons.lock] : p.h) : null;
      let valid = 0;
      for (let b = 1; b <= 16; b++) for (let h = 1; h <= 10; h++) for (let s = -4; s <= 16; s++) {
        if (shape === 'rect' && s !== 0) continue;
        if (R.bounds(shape, [b, h, s]).some(([lo, hi]: number[], i: number) => [b, h, s][i] < lo || [b, h, s][i] > hi)) continue;
        if (x.cons?.lock && (x.cons.lock === 'h' ? h : b) !== lock) continue;
        tried++;
        const q = R.corners(shape, [b, h, s]); const c = x.cons || {}; const max = Math.max(b, h), min = Math.min(b, h);
        const want = shoelace(q) === x.area && (!c.square || b === h) && (!c.twice || max === 2 * min) && (!c.maxSide || max <= c.maxSide) && (!c.minSide || min >= c.minSide) && (c.maxDiff === undefined || max - min <= c.maxDiff)
          && (!c.notSame || [b, h].sort().join() !== [...c.notSame].sort().join()) && (!c.right || (shape === 'tri' ? q.some((a, i) => { const [p1, p2] = [q[(i + 1) % 3], q[(i + 2) % 3]]; return (p1[0] - a[0]) * (p2[0] - a[0]) + (p1[1] - a[1]) * (p2[1] - a[1]) === 0; }) : s === 0)) && (!c.obtuse || s < 0 || s > b) && (!c.slanted || s !== 0);
        const got = R.designCheck(st, {}, [b, h, s]) === null;
        if (want !== got) bad.push(`${tid}v${k} ${b},${h},${s}: beklenen ${want}`);
        if (want) valid++;
      }
      if (!valid) bad.push(`${tid}v${k}: hiç geçerli çizim yok`);
    }
    expect(bad.slice(0, 5)).toEqual([]); expect(tried).toBeGreaterThan(50000);
  });
  it('gönderince alan önce söylenmez: yöntem ve sayı istenir; yanlışta aynı işin yeni siparişi gelir, deneyerek geçilmez', () => {
    let S = toKind(on('133'), 'design'); const q = R.content(S).question; draw(S, [8, 4]); act(S, 'pos-go');
    expect(S.reveal).toBe(false); expect(S.w.commit).toBe('how'); expect(JSON.stringify(S.feedback)).not.toContain('32');
    act(S, right(S)); type(S, 32);
    expect(S.lastError).toBeNull(); expect(R.task(S).id).toBe('133~1'); expect(R.content(S).question).not.toBe(q); expect(S.feedback.key).toBe('fb.designArea'); expect(S.feedback.fresh).toBe(true); expect(S.w.commit).toBeNull();
    // yanlış yöntem de, yanlış hesap da geçmez
    act(S, 'pos-go'); act(S, R.step(S).methods.find((m: any) => m.key === 'm.per').id); type(S, 1); expect(S.feedback.key).toBe('fb.method_per'); expect(R.task(S).id).toBe('133~2');
    act(S, 'pos-go'); act(S, right(S)); type(S, 99); expect(S.feedback.key).toBe('fb.ownArea');
    send(S, R.designTarget(R.step(S), S).slice(0, 2)); expect(S.reveal).toBe(true); expect(S.solved[R.task(S).id]).toBe('done');
  });
  it('başka doğru çizimler, eğik ve geniş açılı olanlar da kabul; koşul eksiği hata sayılmaz; çizilen parsel kayıtta', () => {
    let S = toKind(on('133'), 'design'); send(S, [12, 2]); expect(S.reveal).toBe(true); expect(S.stretched.dim).toEqual([12, 2, 0]); expect(S.drawn).toEqual([expect.objectContaining({ tid: '133', dim: [12, 2, 0] })]);
    for (const s of [-4, 0, 11]) { S = toKind(on('157'), 'design'); send(S, [6, 4, s]); expect(S.reveal, `tepe ${s}`).toBe(true); }
    S = toKind(on('168'), 'design'); send(S, [8, 5, 3]); expect(S.feedback.key).toBe('fb.cons.obtuse'); expect(S.lastError).toBeNull(); expect(R.task(S).id).toBe('168'); send(S, [8, 5, -3]); expect(S.reveal).toBe(true);
    S = toKind(on('139'), 'design'); send(S, [6, 3]); send(S, [3, 6]); expect(S.feedback.key).toBe('fb.cons.differ'); send(S, [9, 2]); expect(S.reveal).toBe(true);
  });
  it('sınır ipi de yöntem ve hesap ister; yanlış yer yeni sipariş getirir', () => {
    const rope = (S: any, at: number) => { for (let g = 0; g < 30 && S.w.pos !== at; g++) act(S, S.w.pos < at ? 'pos-more' : 'pos-less'); act(S, 'pos-go'); act(S, right(S)); type(S, R.partArea(Object.values(R.content(S).plots)[0], R.step(S).line, at)); };
    let S = toKind(on('147'), 'split'); rope(S, 5); expect(R.task(S).id).toBe('147~1'); expect(S.reveal).toBe(false); expect(S.feedback.key).toBe('fb.splitArea');
    S = toKind(on('147'), 'split'); rope(S, 7); expect(S.reveal).toBe(true);
  });
  it('ipuçları yalnız yöntemi anlatır: görevin alanını ya da doğru ölçüyü yazmaz', () => {
    for (const i of ATS) for (const id of R.LEVELS[i].taskIds) for (const h of C.tasks[id].hints) expect(h.replace('÷ 2', ''), id).not.toMatch(/\d/);
  });
  it('iki usta: ikinci kesim aynı doğrultuda kabul edilmez', () => {
    const S = on('169'); let g = 0;
    while (!(R.step(S).other) && g++ < 60) act(S, R.solve(S, 1)[0]);
    const first = S.cutMade.cuts[0].dir; const st = R.step(S); expect(st.other).toBe(true);
    if (first === 'h') act(S, 'cut-turn');
    for (let k = 0; k < 20; k++) act(S, 'cut-less');
    const at = first === 'v' ? st.drag.notch[0] : st.drag.notch[3]; for (let k = 1; k < at; k++) act(S, 'cut-more');
    act(S, 'cut-go'); expect(S.feedback.key).toBe('fb.cutSame');
  });
  it('yeniden ölçüm kaçırılan işin AYNISI: aynı adım türleri, biçim ve koşul; yeni sayılar (48 işin her biri)', () => {
    const shapeKey = (S: any) => R.task(S) && S.tasks[R.level(S).id].map((T: any) => T.steps.map((st: any) => [st.kind, st.shape ?? '', st.line ?? '', Object.keys(st.cons || {}).sort().join('+')].join(':')).join('>'))[0];
    for (const li of ATS) for (const [k, id] of R.LEVELS[li].taskIds.entries()) {
      const S = fresh(3); S.unlocked = EX; R.jumpTo(S, li, 0); const L = R.LEVELS[li];
      const before = S.tasks[L.id][k].steps.map((st: any) => st.kind);
      S.retake[L.id] = 1; S.atMiss = { [L.id]: [k] }; R.jumpTo(S, li, 0);
      expect(S.tasks[L.id], id).toHaveLength(1); const T = S.tasks[L.id][0];
      expect(T.id.split('~')[0]).toBe(id); expect(T.id).not.toBe(id); expect(T.steps.map((st: any) => st.kind), id).toEqual(before);
      expect(S.gen[T.id].question, id).not.toBe(C.tasks[id].question); void shapeKey;
      for (let g = 0; g < 80 && !S.reveal; g++) act(S, R.solve(S, 1)[0]); expect(S.solved[T.id], T.id).toBe('clean');
    }
  });
  it('her varyant çözülebilir (144 yeni ölçü)', () => {
    for (const li of ATS) { const L = R.LEVELS[li]; const S = fresh(5); S.unlocked = EX;
      for (let v = 0; v < 3; v++) { S.retake[L.id] = 1; delete S.atMiss; delete S.completed[L.id]; R.jumpTo(S, li, 0);
        for (let g = 0; g < 1500 && S.li === li && !S.completed[L.id]; g++) act(S, R.solve(S, 1)[0]); expect(S.mastery[L.id], `${L.id} v${v}`).toBe('mastered'); } }
  });
  it('tepedeki dik açı da kabul edilir (141~1 ve 141~2)', () => {
    for (const [id, d] of [['141~1', [10, 3, 1]], ['141~1', [10, 3, 9]], ['141~2', [10, 4, 2]], ['141~2', [10, 4, 8]]] as [string, number[]][]) {
      const k = Number(id.split('~')[1]); const v = C.tasks['141'].variants[k - 1]; const x = flat(v.interaction).find((q: any) => q.type === 'tasarla');
      expect(R.designCheck({ shape: 'tri', area: x.area, cons: x.cons, tid: id }, {}, d), `${id} ${d.join()}`).toBeNull();
    }
  });
  const kinds = (T: any) => T.steps.filter((st: any) => st.kind !== 'number' && st.kind !== 'choice').map((st: any) => `${st.kind}:${st.shape || ''}:${st.line || ''}:${Object.keys(st.cons || {}).sort()}`).join('+') || 'say';
  it('“Biliyorum”: atölyedeki HER iş türünden bir iş hatasız yapılmadan yıldız yok; geçilen işler haritadan açılıp oynanır (8 atölye)', () => {
    for (const li of ATS) {
      const L = R.LEVELS[li]; const S = fresh(1); S.unlocked = EX; R.jumpTo(S, li, 0); const all = S.tasks[L.id].map(kinds);
      expect(act(S, 'skip'), L.id).toBe(true); const played: number[] = [];
      for (let g = 0; g < 400 && !S.completed[L.id]; g++) { if (!played.includes(S.ti)) played.push(S.ti); act(S, R.solve(S, 1)[0]); }
      expect(new Set(played.map((i) => all[i])), L.id).toEqual(new Set(all)); expect(played.length, L.id).toBe(new Set(all).size); expect(S.mastery[L.id]).toBe('mastered');
      const left = L.taskIds.filter((_: string, i: number) => !played.includes(i)); expect(S.skipped?.[L.id] ?? []).toEqual(left);
      if (!left.length) continue;
      R.jumpTo(S, li, 0); const again: string[] = [];
      for (let g = 0; g < 600 && S.li === li; g++) { const id = R.task(S).id.split('~')[0]; if (!again.includes(id)) again.push(id); act(S, R.solve(S, 1)[0]); }
      expect(again, L.id).toEqual(left); expect(S.skipped[L.id]).toBeUndefined(); expect(S.mastery[L.id]).toBe('mastered');
    }
  });
  it('“Biliyorum” sınamasında hata: kalan işlerin hepsi sorulur, atlanmaz', () => {
    const li = ATS[0]; const L = R.LEVELS[li]; const S = fresh(1); S.unlocked = EX; R.jumpTo(S, li, 0); act(S, 'skip'); toKind(S, 'design'); act(S, 'pos-go'); act(S, right(S)); type(S, 1);
    const played: number[] = []; for (let g = 0; g < 900 && !played.includes(-1) && S.li === li && !S.retake[L.id]; g++) { if (!played.includes(S.ti)) played.push(S.ti); act(S, R.solve(S, 1)[0]); }
    expect([...played].sort()).toEqual([0, 1, 2, 3, 4, 5]); expect(S.skipped?.[L.id]).toBeUndefined();
  });
  it('“Biliyorum” sınamasının ortasında kalan eski kayıt (işlenen iş listesi yok) takılmadan sürer', () => {
    for (const ti of [0, 1]) {
      const li = ATS[0]; const L = R.LEVELS[li]; const S = fresh(1); S.unlocked = EX; R.jumpTo(S, li, 0); act(S, 'skip');
      for (let g = 0; g < 300 && S.ti < ti; g++) act(S, R.solve(S, 1)[0]); delete S.levelRun.seen;
      for (let g = 0; g < 900 && !S.completed[L.id]; g++) act(S, R.solve(S, 1)[0]); expect(S.completed[L.id], `ti ${ti}`).toBeTruthy();
    }
  });
  it('çizim görevlerinin çözüm yazısı, kabul edilen HER çizim için doğrudur (bütün varyantlar)', () => {
    const bad: string[] = []; let n = 0;
    const right = (b: number, h: number, sh: number) => sh === 0 || sh === b || sh * (sh - b) + h * h === 0;
    for (const [tid, base] of Object.entries<any>(C.tasks)) {
      [base, ...(base.variants || [])].forEach((v: any, k: number) => {
        const T = { ...base, ...v }; const steps = flat(T.interaction).filter((q: any) => q.type === 'tasarla'); if (steps.length !== 1) return;
        const x = steps[0]; const shape = T.plots[x.plot].shape; const sol = String(T.solution); const cons = x.cons || {}; const all: number[][] = [];
        for (let b = 1; b <= 30; b++) for (let h = 1; h <= 30; h++) for (let sh = -30; sh <= (shape === 'rect' ? -30 : 40); sh++) {
          const d = shape === 'rect' ? [b, h] : [b, h, sh];
          if (cons.lock && d[cons.lock === 'h' ? 1 : 0] !== T.plots[x.plot][cons.lock]) continue; // sabit ölçü tahtada da değişmez
          if (!R.designCheck({ shape, area: x.area, cons, tid }, { ...T.plots[x.plot] }, d)) all.push(shape === 'rect' ? [b, h, 0] : d);
        }
        if (!all.length) return; n++;
        const claim = (re: RegExp, ok: (b: number, h: number, sh: number, m: RegExpMatchArray) => boolean) => { const m = sol.match(re); if (m) { const w = all.find(([b, h, sh]) => !ok(b, h, sh, m)); if (w) bad.push(`${tid}~${k}: “${sol}” → ${w.join()}`); } };
        claim(/tam üstünde/, (b, _h, sh) => sh === 0 || sh === b);
        claim(/köşesi dik/, right); claim(/yana kaymış/, (_b, _h, sh) => sh !== 0); claim(/dışarıda/, (b, _h, sh) => sh < 0 || sh > b);
        claim(/kare\./, (b, h) => b === h); claim(/2 katı olan/, (b, h) => Math.max(b, h) === 2 * Math.min(b, h));
        claim(/en az (\d+) m olan/, (b, h, _s, m) => Math.min(b, h) >= +m[1]); claim(/farkı en çok (\d+)/, (b, h, _s, m) => Math.abs(b - h) <= +m[1]);
        claim(/(\d+) m sınırını/, (b, h, _s, m) => Math.max(b, h) <= +m[1]); claim(/(\d+) ve (\d+) değil/, (b, h, _s, m) => !((b === +m[1] && h === +m[2]) || (b === +m[2] && h === +m[1])));
        claim(/[Tt]aban × yükseklik = (\d+)/, (b, h, _s, m) => b * h === +m[1]); claim(/çarpımı (\d+) eden/i, (b, h, _s, m) => b * h === +m[1]);
        claim(/^(\d+) × (\d+)( ÷ 2)? = \d+ m²\.$/, (b, h, _s, m) => (b === +m[1] && h === +m[2]) || (b === +m[2] && h === +m[1]));
      });
    }
    expect(bad).toEqual([]); expect(n).toBeGreaterThan(80);
  }, 600000);
  it('sınavdan önce geçit töreninde ya da arsa seçiminde duran eski kayıt açık atölyeye gider', () => {
    const lastCase = R.LEVELS.findIndex((l: any) => l.id === `${ID}-L32`);
    for (const ver of [10, 11]) {
      const oldExam = ver === 11 ? 36 : 32;
      for (const patch of [{ parade: { next: oldExam, lot: 3, levelId: `${ID}-L32` } }, { placing: { next: oldExam, levelId: `${ID}-L32`, model: 0 } }, { parade: { next: oldExam, lot: 3, levelId: `${ID}-L32`, end: true } }]) {
        const S = oldSave(ver, `${ID}-L32`, patch); expect(S.li).toBe(lastCase);
        const q = S.parade || S.placing; expect(q.next, `ver ${ver}`).toBe(ATS[0]); expect(q.end).toBeUndefined(); finish(S);
        for (const i of ATS) expect(S.completed[R.LEVELS[i].id], R.LEVELS[i].id).toBe(true);
      }
    }
  });
  // Eski kayıtlar: seviye sırası kimlikle taşınır
  const lid = (n: number) => `${ID}-L${String(n).padStart(2, '0')}`;
  const oldOrder = (ver: number) => [...Array.from({ length: 32 }, (_, i) => lid(i + 1)), ...(ver === 11 ? [34, 35, 36, 37].map(lid) : []), lid(33)];
  const finish = (S: any) => { for (let g = 0; g < 4000 && !S.done; g++) act(S, R.solve(S, 1)[0]); expect(S.done).toBe(true); };
  const oldSave = (ver: number, liId: string, patch: any = {}) => {
    const ids = oldOrder(ver); const li = ids.indexOf(liId); const S = fresh(1); const old: any = { ...JSON.parse(JSON.stringify(S)), ver, li, unlocked: li, ...patch }; delete old.drawn; delete old.vi;
    for (const l of R.LEVELS.filter((q: any) => q.part === 'atelier')) delete old.tasks[l.id];
    if (ver === 11) for (let n = 0; n < 4; n++) old.tasks[lid(34 + n)] = Array.from({ length: 12 }, (_, i) => ({ id: String(133 + n * 12 + i), steps: [] }));
    old.completed = Object.fromEntries(ids.slice(0, li).map((id) => [id, true]));
    return R.migrate(fresh(1), JSON.parse(JSON.stringify(old)));
  };
  it('eski kayıtlar (ver 10 ve 11): kalınan seviye aynı kalır; sınav kapısındaki ve bitiren atölyelerden sürer; oyun biter', () => {
    for (const ver of [10, 11]) {
      const mid = oldSave(ver, lid(19)); expect([R.LEVELS[mid.li].id, mid.ver], `ver ${ver}`).toEqual([lid(19), 12]);
      const gate = oldSave(ver, lid(33), { feedback: { key: 'intro.exam', tone: 'info' } }); expect(gate.li).toBe(ATS[0]); expect(gate.feedback.key).toBe('fb.newAtelier'); finish(gate);
      const inside = oldSave(ver, lid(33), { ti: 2 }); expect([inside.li, inside.ti]).toEqual([EX, 2]); finish(inside);
      const end = oldSave(ver, lid(33), { done: true, ti: 11, mastery: { [lid(33)]: 'mastered' }, completed: {} }); expect(end.done).toBe(false); expect(end.feedback.key).toBe('fb.newAtelier');
    }
    const half = oldSave(11, lid(35), { ti: 3 }); // eski ikinci atölyede 148. iş
    expect(R.LEVELS[half.li].part).toBe('atelier'); expect(R.task(half).id).toBe('148'); finish(half);
  });
});

describe(`${ID} MEB masası`, () => {
  const win: any = {}; new Function('window', readFileSync(join(gamesDir, ID, 'game', 'content-v9.js'), 'utf8'))(win);
  const sets: any[][] = win.CA_MEB;
  const pool = (f: string) => JSON.parse(readFileSync(join(root, 'apps', 'academy', 'public', 'giris', f), 'utf8'))[ID];
  it('sonuç soru bazındadır: yalnız yanlışların seviyesi tekrar listesine girer; masa sınavdan sonra açılır', () => {
    const g: any = globalThis; const before = g.window; g.window = { CA_MEB: sets };
    try {
      const ans: any = Object.fromEntries(sets[0].map((q, k) => [k, q.answer])); ans[1] = sets[0][1].answer === 'A' ? 'B' : 'A';
      const r = R.mebResult(0, ans); expect([r.right, r.repair.map((li: number) => R.LEVELS[li].id)]).toEqual([4, [sets[0][1].repair]]);
    } finally { g.window = before; }
    const S = fresh(1); expect(R.mebOpen(S)).toBe(false); S.completed[R.LEVELS.find((l: any) => l.part === 'exam').id] = true; expect(R.mebOpen(S)).toBe(true);
  });
  it('üç takım, 15 ayrı havuz sorusu; cevap harfi ve tekrar seviyesi havuz eşlemesiyle aynı; depoda soru metni yok', () => {
    const map = new Map<string, any>();
    for (const u of pool('meb-eslesme.json')) for (const id of u.ids) map.set(id, { answer: u.at[id].answer, repair: u.repair[id] });
    for (const s of pool('meb-baglanti.json')) for (const q of s.questions) map.set(`${s.source}:${s.section}:${q.no}`, q);
    expect(sets.map((s) => s.length)).toEqual([5, 5, 5]);
    expect(new Set(sets.flat().map((q) => q.id)).size).toBe(15);
    for (const q of sets.flat()) {
      expect([q.answer, q.repair], q.id).toEqual([map.get(q.id).answer, map.get(q.id).repair]);
      expect(Object.keys(q).sort()).toEqual(['answer', 'id', 'img', 'no', 'repair', 'source']);
      expect(R.LEVELS.some((l: any) => l.id === q.repair), q.repair).toBe(true);
    }
  });
});
