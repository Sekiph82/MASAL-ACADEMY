import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateManifest } from '../../packages/game-sdk/src/manifest';

const root = join(__dirname, '..', '..');
const gamesDir = join(root, 'games', 'grade-06');
const games = existsSync(gamesDir) ? readdirSync(gamesDir).filter((d) => existsSync(join(gamesDir, d, 'masal.json'))) : [];

/** rules.js'i izole bir window nesnesiyle yükler ve GA kernel benzeri araçlarla durum üretir. */
function loadRules(id: string) {
  const src = readFileSync(join(gamesDir, id, 'game', 'rules.js'), 'utf8');
  const win: Record<string, any> = {};
  new Function('window', src)(win);
  return win.GAME_RULES;
}
function tools(seed: number) {
  let s = Math.imul(seed, 2654435761) >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { rand, int: (a: number, b: number) => a + Math.floor(rand() * (b - a + 1)), pick: <T,>(a: T[]) => a[Math.floor(rand() * a.length)], chance: (p: number) => rand() < p, log: () => {} };
}

describe.each(games)('oyun %s', (id) => {
  const manifest = JSON.parse(readFileSync(join(gamesDir, id, 'masal.json'), 'utf8'));
  it('masal.json geçerli ve dizinle eşleşir', () => {
    expect(validateManifest(manifest)).toEqual([]);
    expect(manifest.id).toBe(id);
  });
  it('ga.json Türkçe, tablet, yatay', () => {
    const ga = JSON.parse(readFileSync(join(gamesDir, id, 'ga.json'), 'utf8'));
    expect(ga.i18n).toMatchObject({ locales: ['tr'], default: 'tr' });
    expect(ga.platforms).toEqual(['tablet']);
    expect(ga.orientation).toBe('landscape');
  });
  it('kural motorundaki hata→seviye eşlemesi manifestle aynı', () => {
    const R = loadRules(id);
    if (R.ERROR_TO_LEVEL) expect(R.ERROR_TO_LEVEL).toEqual(manifest.errorToLevel);
    if (R.LEVELS) expect(R.LEVELS.map((l: { id: string }) => l.id)).toEqual(manifest.levels.map((l: { levelId: string }) => l.levelId));
  });
  it('kullanılan bütün dil anahtarları tr.json içinde var', () => {
    const tr = JSON.parse(readFileSync(join(gamesDir, id, 'game', 'i18n', 'tr.json'), 'utf8'));
    const srcs = ['rules.js', 'main.js'].map((f) => readFileSync(join(gamesDir, id, 'game', f), 'utf8')).join('\n');
    const literal = [...srcs.matchAll(/['`]((?:fb|ui|phase|hud|goal|ending|prompt|field|intro|explain|why|predict|canadd|blame)\.[A-Za-z0-9.-]+)['`]/g)].map((m) => m[1]!);
    const missing = literal.filter((k) => !(k in tr) && !k.endsWith('.'));
    expect(missing).toEqual([]);
  });
});

describe('Pizza İmparatorluğu kuralları', () => {
  if (!games.includes('G06-01-07')) return;
  const R = loadRules('G06-01-07');
  const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });

  it('aynı tohum aynı görevleri üretir (determinizm), farklı tohum farklı', () => {
    expect(JSON.stringify(fresh(3).tasks)).toBe(JSON.stringify(fresh(3).tasks));
    expect(JSON.stringify(fresh(3).tasks)).not.toBe(JSON.stringify(fresh(4).tasks));
  });

  it('bağımsız seviyede tekrar eden görev yok ve rehberli görevlerle çakışmaz', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const S = fresh(seed);
      for (const unit of [1, 2, 3, 4]) {
        const lvls = R.LEVELS.filter((l: any) => l.unit === unit);
        const keys = lvls.flatMap((l: any) => S.tasks[l.id].map((t: any) => JSON.stringify(t.data.order)));
        expect(new Set(keys).size).toBe(keys.length);
      }
    }
  });

  it('birim 4 görevleri matematiksel olarak doğru (EKOK, genişletme, toplam ≤ 1)', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const S = fresh(seed);
      for (const l of R.LEVELS.filter((x: any) => x.unit === 4)) {
        for (const t of S.tasks[l.id]) {
          const [p, q] = t.data.order;
          expect(t.data.L).toBe(R.lcm(p.b, q.b));
          expect(t.data.n1 / t.data.L).toBeCloseTo(p.a / p.b, 12);
          expect(t.data.n2 / t.data.L).toBeCloseTo(q.a / q.b, 12);
          expect(t.data.sum.a).toBeLessThanOrEqual(t.data.sum.b);
          expect(R.gcd(t.data.simple.a, t.data.simple.b)).toBe(1);
        }
      }
    }
  });

  it('ulaşılabilen her ipucu anahtarı (1-3) tr.json içinde var', () => {
    const tr = JSON.parse(readFileSync(join(gamesDir, 'G06-01-07', 'game', 'i18n', 'tr.json'), 'utf8'));
    const missing = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) {
      const S = fresh(seed);
      for (const l of R.LEVELS) for (const t of S.tasks[l.id]) for (const st of t.steps) for (const n of [1, 2, 3]) {
        const k = st.kind === 'field' ? `hint.${st.id}.${n}` : `hint.${st.kind}${t.unit}.${n}`;
        if (!(k in tr)) missing.add(k);
      }
    }
    expect([...missing]).toEqual([]);
  });

  /** Doğru çözüm yolu: bir görevin her adımını doğru eylemlerle tamamlar. */
  function solveStep(S: any): string[] {
    const st = R.step(S);
    const T = R.task(S);
    if (st.kind === 'cut') return [`cut-${st.expect}`];
    if (st.kind === 'select') {
      const want = st.expect;
      const cur = new Set<number>(S.sel[st.pizza]);
      const acts: string[] = [];
      for (const i of [...cur]) if (cur.size > want) { acts.push(`slice-${st.pizza}-${i}`); cur.delete(i); }
      for (let i = 0; i < S.cut[st.pizza] && cur.size < want; i++) if (!cur.has(i)) { acts.push(`slice-${st.pizza}-${i}`); cur.add(i); }
      return [...acts, 'serve'];
    }
    if (st.kind === 'choice') return [`pick-${st.options.find((o: any) => o.correct).id}`];
    if (st.kind === 'judge') return [`judge-${st.expect}`];
    if (st.kind === 'blame') return [`blame-${st.lines.find((l: any) => l.wrong).id}`];
    const fields = R.independent(S) && T.steps.every((x: any) => x.kind === 'field') ? R.fieldSteps(S) : [st];
    const acts: string[] = [];
    for (const f of fields) {
      acts.push(`focus-${f.id}`);
      for (const ch of String(f.expect)) acts.push(`key-${ch}`);
    }
    acts.push('check');
    return acts;
  }
  function play(S: any, id: string) {
    const legal = R.actions(S).map((a: any) => a.id);
    if (!legal.includes(id)) return false;
    R.apply(S, R.actions(S).find((a: any) => a.id === id));
    return true;
  }

  it('doğru çözümlerle 16 seviyenin tamamı bitirilebilir ve olaylar tutarlı', () => {
    const S = fresh(7);
    const events: any[] = [];
    let guard = 0;
    while (R.status(S) === 'playing' && guard++ < 5000) {
      for (const a of solveStep(S)) { if (play(S, a)) events.push(...S.events); if (R.status(S) !== 'playing') break; }
    }
    expect(R.status(S)).toBe('won');
    const done = events.filter((e) => e.type === 'level_completed');
    expect(done).toHaveLength(16);
    expect(done.every((e) => e.payload.tasksCorrect === e.payload.tasksTotal && e.payload.tasksIndependentCorrect === e.payload.tasksTotal)).toBe(true);
    expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
  });

  it('doğrulama tanığı (solve) oyunu kazanır; izlediği her karar eylemi kurala uyar', () => {
    for (const seed of [1, 3, 7, 42]) {
      const S = fresh(seed);
      const route = R.solve(S);
      expect(route[0]).toBe('pick-big');
      expect(route.length).toBeLessThan(1199);
      for (const id of route) {
        const a = R.actions(S).find((x: any) => x.id === id);
        expect(a, id).toBeTruthy();
        const tags = R.tags(S, a);
        expect(tags.every((t: string) => t.endsWith(':follow')), `${id} ${tags}`).toBe(true);
        R.apply(S, a);
      }
      expect(R.status(S)).toBe('won');
    }
  });

  it('yanlış rakam, yanlış bıçak ve yanlış seçenek kural ihlali olarak etiketlenir', () => {
    const S = fresh(2);
    const wrongPick = R.actions(S).find((a: any) => a.type === 'pick' && !R.goodActions(S).has(a.id));
    expect(R.tags(S, wrongPick)[0]).toMatch(/:violate$/);
    let guard = 0;
    while (R.step(S).kind !== 'cut' && guard++ < 50) R.apply(S, R.actions(S).find((a: any) => R.goodActions(S).has(a.id)));
    const wrongCut = R.actions(S).find((a: any) => a.type === 'cut' && !R.goodActions(S).has(a.id));
    expect(R.tags(S, wrongCut)).toEqual(['K1:violate']);
  });

  it('rastgele oyunda üretilen her hata kodu o seviyenin manifest listesinde', () => {
    const manifest = JSON.parse(readFileSync(join(gamesDir, 'G06-01-07', 'masal.json'), 'utf8'));
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>();
    for (let seed = 1; seed <= 6; seed++) {
      const t = tools(seed * 31);
      for (let li = 0; li < R.LEVELS.length; li++) {
        const S = fresh(seed);
        S.unlocked = li; R.jumpTo(S, li);
        for (let n = 0; n < 400 && R.status(S) === 'playing' && S.li === li; n++) {
          const acts = R.actions(S).filter((a: any) => a.id !== 'listen');
          R.apply(S, t.pick(acts));
          for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode && !declared.get(e.payload.levelId)?.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`);
        }
      }
    }
    expect([...stray]).toEqual([]);
  });

  it('L14: paydaları toplamak E_DEN_SUM, ortak ama en küçük olmayan kat E_LCM verir', () => {
    const S = fresh(5);
    expect(R.jumpTo(S, 0)).toBe(true);
    S.unlocked = 13; R.jumpTo(S, 13);
    const T = R.task(S);
    const [p, q] = T.data.order;
    play(S, 'focus-lcm');
    for (const ch of String(p.b + q.b)) play(S, `key-${ch}`);
    play(S, 'check');
    expect(S.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe(p.b + q.b === T.data.L ? null : 'E_DEN_SUM');
    S.values.lcm = String(T.data.L * 2);
    play(S, 'check');
    expect(S.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe('E_LCM');
  });

  it('L16 bağımsız: payı genişletmeden yazmak E_SCALE_NUM; doğru sonuç ama yardım alınırsa bağımsız sayılmaz', () => {
    const S = fresh(9);
    S.unlocked = 15; R.jumpTo(S, 15);
    const T = R.task(S);
    const [p] = T.data.order;
    S.values = { lcm: String(T.data.L), n1: String(p.a), n2: String(T.data.n2), rnum: String(p.a + T.data.n2), rden: String(T.data.L) };
    play(S, 'check');
    const codes = S.events.filter((e: any) => e.type === 'attempt' && !e.payload.correct).map((e: any) => e.payload.errorCode);
    expect(codes).toContain('E_SCALE_NUM');
    // yardım alıp doğru çöz
    const S2 = fresh(9); S2.unlocked = 15; R.jumpTo(S2, 15);
    play(S2, 'hint');
    expect(S2.events[0].payload.hintLevel).toBe(1);
    for (const a of solveStep(S2)) play(S2, a);
    expect(S2.levelRun.correct).toBe(1);
    expect(S2.levelRun.independent).toBe(0);
  });

  it('rastgele tıklama ustalık vermez: 300 rastgele eylemde bağımsız seviye doğru bitmez', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const S = fresh(seed); S.unlocked = 15; R.jumpTo(S, 15);
      const tl = tools(seed * 97);
      for (let i = 0; i < 300; i++) {
        const acts = R.actions(S);
        R.apply(S, acts[tl.int(0, acts.length - 1)]);
      }
      expect(S.levelRun.independent).toBe(0);
    }
  });
});
