import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { gamesDir, root, loadRules } from '../helpers/game-rules';

const id = 'G06-02-17', R = loadRules(id);
const path = join(gamesDir, id);
const json = (p: string) => JSON.parse(readFileSync(join(path, p), 'utf8'));
const manifest = json('masal.json'), tr = json('game/i18n/tr.json');
const tasks = JSON.parse(readFileSync(join(root, 'content/v9/science/sink-float/tasks.json'), 'utf8')).tasks;
const L = (n: number) => `${id}-L${String(n).padStart(2, '0')}`;
const NEW = ['cut', 'sort', 'layer', 'proof', 'tool', 'audit', 'crane', 'equal', 'bath', 'drop', 'site', 'box', 'sieve', 'cold'];
const byId = Object.fromEntries(tasks.map((q: any) => [q.id, q]));
function doSteps(s: any, ids: string[]) {
  for (const k of ids) {
    const a = R.actions(s).find((x: any) => x.id === k);
    expect(a, `${k} @ ${s.step}`).toBeTruthy();
    R.apply(s, a);
  }
  return s;
}
/** Doğru yoldan ilerleyip istenen görev ve adımda durur. */
function reach(taskId: string, step: string, s = R.init(1)) {
  for (const a of R.solve(s)) {
    if (!s.port && R.task(s).id === taskId && s.step === step) return s;
    doSteps(s, [a]);
  }
  throw Error(`${taskId} ${step}`);
}
const open = (i: number, seed = 1) => { const s = R.init(seed); R.jumpTo(s, i); return s; };
/** Tezgâh bölümünde istenen görevi öne alır. */
const bench = (taskId: string, seed = 1) => { const s = open(R.LEVELS.findIndex((l: any) => l.id === byId[taskId].levelId), seed); s.queue[0] = taskId; const q = R.task(s); s.way = q.way ?? null; s.step = (R.WAYS[q.way] || R.SEQ[q.kind])[0]; s.job = {}; return s; };
const good = (s: any) => [...R.goodActions(s)][0] as string;
const answer = (s: any) => { expect(s.quiz).toBeTruthy(); while (s.quiz) doSteps(s, [good(s)]); return s; };
function until(s: any, step: string) { while (s.step !== step) doSteps(s, [good(s)]); return s; }
function finishLevel(s: any) { const out: any[] = []; while (!s.port) { doSteps(s, [[...R.goodActions(s)][0] as string]); out.push(...s.events); } return out; }

describe('Batıyor mu? • kıyı laboratuvarı v2', () => {
  it('her görevde yoğunluk = kütle ÷ hacim ve konum suyla kıyastan gelir', () => {
    for (const q of tasks.filter((x: any) => !NEW.includes(x.kind))) {
      expect(R.density(q.m, q.v), q.id).toBeCloseTo(q.d, 10);
      expect(R.position(q.m, q.v), q.id).toBe(q.result);
      expect(q.rights).toBe('original');
    }
    expect(R.position(999, 1000)).toBe('float');
    expect(R.position(1, 1)).toBe('stay');
    expect(R.position(1001, 1000)).toBe('sink');
    expect(() => R.density(10, 0)).toThrow();
    expect(() => R.density(NaN, 8)).toThrow();
  });
  it('aynı madde aynı yoğunluktadır; buzun kütlesi donunca değişmez', () => {
    const by = Object.fromEntries(tasks.map((q: any) => [q.id, q]));
    expect(by['SF-01B'].d).toBe(by['SF-01'].d);
    expect(by['SF-01B'].m * 2).toBe(by['SF-01'].m);
    expect(by['IN-B'].d).toBe(by['SF-04'].d); // iki silgi, aynı madde
    expect(by['SF-05'].m).toBe(92); expect(by['SF-05'].v).toBe(100);
  });
  it('tohumla belirlenimci, tek boşta eylemli ve baştan sona çözülebilir', () => {
    for (const seed of [1, 2, 7, 42]) {
      const s = R.init(seed), route = R.solve(s);
      expect(route).toEqual(R.solve(R.init(seed)));
      let last = 0;
      for (const k of route) {
        expect(R.actions(s).filter((a: any) => a.idle)).toHaveLength(1);
        doSteps(s, [k]);
        expect(R.progress(s)).toBeGreaterThanOrEqual(last - 1e-9); last = R.progress(s);
      }
      expect(R.status(s)).toBe('won');
      expect(R.progress(s)).toBe(1);
      expect(Object.keys(s.mastery).sort()).toEqual([L(4), L(5), L(6)]);
      expect(s.parts).toHaveLength(22);
      expect(Object.keys(s.passed).sort()).toEqual(R.ORDER.slice().sort()); // hatasız oyun her bölümden yıldız alır
      expect(new Set(s.records.map((r: any) => r.id)).size).toBe(s.records.length);
    }
  });
  it('ölçüm yokken iddia ister, iddia yanlışsa cezalandırmaz ve ustalığı etkilemez', () => {
    const s = doSteps(R.init(1), ['pick']);
    expect(s.step).toBe('claim');
    doSteps(s, ['flag-sink']); expect(s.step).toBe('claim');
    doSteps(s, ['why-mass']);
    expect(s.claim).toEqual({ flag: 'sink', why: 'mass' });
    expect(s.err).toBeNull(); expect(s.dirty).toBe(false);
    expect(s.events.filter((e: any) => e.type === 'attempt')).toHaveLength(0);
    doSteps(s, R.solve(s).slice(0, 14));
    expect(s.dirty).toBe(false);
  });
  it('terazi yalnız iki kefe eşitken kütleyi verir', () => {
    const s = reach('SF-01', 'balance');
    doSteps(s, ['add-50', 'add-20']); expect(s.step).toBe('balance');
    doSteps(s, ['back', 'add-10']); expect(s.step).toBe('immerse');
  });

  const probes: Record<string, [string, string, string[]]> = {
    E_READ: ['SF-01', 'read', ['key-9', 'check']],
    E_FINAL_READ: ['SF-02', 'read', ['key-7', 'key-0', 'check']],
    E_DIVIDE_ORDER: ['SF-01', 'density', ['top-v', 'key-2', 'check']],
    E_UNIT: ['SF-02', 'density', ['top-m', 'key-2', 'key-,', 'key-5', 'unit-cmg', 'check']],
    E_CALC: ['SF-01', 'density', ['top-m', 'key-2', 'check']],
    E_MASS_ONLY: ['SF-01', 'verdict', ['card-mass']],
    E_SIZE_ONLY: ['SF-01', 'verdict', ['card-size']],
    E_COMPARE: ['SF-01', 'verdict', ['card-more']],
    E_PREDICT: ['SF-01', 'verdict', ['flag-sink', 'card-less']],
    E_TUNE: ['SF-03', 'tune', ['add-20', 'dunk']],
    E_SHAPE: ['SF-06', 'shape', ['launch']],
    E_CUT_GRAM: ['CUT-01', 'saw', ['mark-2', 'cut']],
    E_CUT_PART: ['CUT-05', 'saw', ['mark-3', 'cut']],
    E_CUT: ['CUT-02', 'saw', ['mark-9', 'cut']],
    E_PIECE: ['CUT-01', 'float', ['flag-sink']],
    E_SORT_READ: ['AY-01', 'sort', ['parcel-0', 'bin-1']],
    E_SORT_MASS: ['AY-02', 'sort', ['parcel-0', 'bin-3']],
    E_SORT: ['AY-01', 'sort', ['parcel-1', 'bin-3']],
    E_LAYER_MASS: ['SV-01', 'layer', ['liq-0', 'slot-0', 'liq-2', 'slot-1', 'liq-1', 'slot-2', 'pour']],
    E_LAYER_FLIP: ['SV-01', 'layer', ['liq-2', 'slot-0', 'liq-0', 'slot-1', 'liq-1', 'slot-2', 'pour']],
    E_LAYER: ['SV-01', 'layer', ['liq-0', 'slot-0', 'liq-1', 'slot-1', 'liq-2', 'slot-2', 'pour']],
    E_BEAD_WATER: ['SV-02', 'bead', ['rest-0']],
    E_BEAD: ['SV-02', 'bead', ['rest-2']],
    E_PROOF_AGREES: ['IA-01', 'proof', []],
    E_PROOF_OUT: ['IA-01', 'proof', []],
    E_PROOF_PLACE: ['IA-01', 'predict', []],
    E_TOOL_FIT: ['AR-01', 'tvessel', ['vessel-0']], E_TOOL_SMALL: ['AR-01', 'tvessel', ['vessel-1']],
    E_TOOL_COVER: ['AR-01', 'twater', ['water-0']], E_TOOL_OVER: ['AR-01', 'twater', ['water-2']],
    E_TOOL_DIP: ['AR-02', 'tpush', []], E_TOOL_ROD: ['AR-01', 'tpush', []], E_TOOL_READ: ['AR-01', 'tread', ['key-7', 'check']],
    E_AUDIT_ROW: ['DH-01', 'arow', ['row-1']], E_AUDIT_CELL: ['DH-01', 'acell', ['cell-d']], E_AUDIT_FIX: ['DH-01', 'afix', ['key-7', 'check', 'test']],
    E_INVERSE: ['VE-01', 'build', ['add-10', 'add-4', 'add-2', 'lift']], E_TABLE_ROW: ['VE-01', 'build', ['add-50', 'add-10', 'lift']], E_LOAD: ['VE-02', 'build', ['add-10', 'lift']],
    E_EQUAL_VOL: ['EH-01', 'fill', ['fill-0', 'fill-1', 'fill-2', 'fill-2', 'weigh']], E_LINE: ['EH-01', 'fill', ['fill-0', 'fill-1', 'fill-2', 'weigh']],
    E_EQ_FLIP: ['EH-01', 'erank', ['rank-0', 'rank-1', 'rank-2']], E_EQ_ORDER: ['EH-01', 'erank', ['rank-1', 'rank-0', 'rank-2']],
    E_AMOUNT: ['EH-01', 'eplace', ['gap-0']],
    E_SITE_WATER: ['YI-03', 's0', []], E_SITE_LAST: ['YI-02', 's1', []], E_SITE: ['YI-01', 's2', []],
    E_BATH_FIRST: ['BS-01', 'bath', ['bath-0', 'pour']], E_BATH_SECOND: ['BS-01', 'bath', ['bath-2', 'pour']], E_BATH_THIRD: ['BS-01', 'third', []],
    E_BOX_NOTLEAST: ['KT-02', 'bbuild', []], E_BOX_PREDICT: ['KT-08', 'bpredict', []], E_SIEVE_KEEP: ['KV-05', 'sieve', []], E_SIEVE_CAN: ['KV-02', 'sieve', []], E_SIEVE_MARK: ['KV-02', 'sieve', []], E_SIEVE_PREDICT: ['KV-07', 'spick', []], E_SIEVE_PLAN: ['KV-08', 'splan', []],
    E_BOX_HEAVY: ['KT', 'bbuild', []], E_BOX_LIGHT: ['KT', 'bbuild', []], E_BOX_BETWEEN: ['KT', 'bbuild', []], E_BOX_LABEL: ['KT-01', 'blabel', []],
    E_SIEVE_MIX: ['KV', 'sieve', []], E_SIEVE_NONE: ['KV', 'sieve', []],
    E_DROP_UP: ['KS-01', 'drop', []], E_DROP_DOWN: ['KS-01', 'drop', []],
    E_ICE_BURST: ['BZ-01', 'cold', ['fill-2', 'chill']], E_ICE_LESS: ['BZ-01', 'cold', ['fill-0', 'chill']], E_ICE_SAME: ['BZ-01', 'cold', ['fill-3', 'chill']],
    E_ICE_SHRINK: ['BZ-02', 'cold', ['fill-0', 'chill']], E_ICE_LINE: ['BZ-02', 'cold', ['fill-2', 'chill']], E_ICE_MELT: ['BZ-03', 'cold', ['fill-4', 'chill']],
    E_ICE_MASS: ['BZ-04', 'cold', ['add-20', 'chill']], E_ICE_BIG: ['BZ-05', 'cold', ['fill-3', 'chill']], E_ICE_JARS: ['BZ-06', 'cold', ['slot-0', 'chill']],
    E_ICE_NETS: ['BZ-07', 'cold', ['slot-1', 'slot-2', 'slot-4', 'chill']], E_ICE_SINK: ['BZ-08', 'cold', ['slot-1', 'slot-5', 'chill']], E_ICE_FISH: ['BZ-08', 'cold', ['slot-0', 'slot-3', 'chill']],
    E_MEB: ['MEB', 'meb', []]
  };
  it('her hata kodu sınanıyor ve manifestte', () => {
    expect(Object.keys(probes).sort()).toEqual(Object.keys(manifest.errorToLevel).sort());
    for (const l of manifest.levels) for (const c of l.errorCodes) expect(manifest.errorToLevel[c]).toBeTruthy();
  });
  for (const [code, [taskId, step, wrong]] of Object.entries(probes).filter(([c]) => c !== 'E_MEB' && !/^E_(SITE|BOX|SIEVE)/.test(c))) {
    it(`${code} ulaşılabilir, açıklanır ve düzeltilebilir`, () => {
      const s = NEW.includes(byId[taskId].kind) ? until(bench(taskId), step) : reach(taskId, step);
      const q = byId[taskId], meets = (x: any) => q.claim.cmp === '>' ? x[q.claim.attr] > q.claim.x : x[q.claim.attr] < q.claim.x;
      // Yüzen cismi okuyup geçmek ya da batan cisme çubuk sokmak.
      if (code === 'E_TOOL_DIP' || code === 'E_TOOL_ROD') {
        const float = code === 'E_TOOL_DIP', task = tasks.find((x: any) => x.kind === 'tool' && (x.result === 'float') === float);
        const t = until(bench(task.id), 'tpush'); Object.assign(s, t); wrong.push(float ? 'push-read' : 'push-rod');
      }
      if (code === 'E_DROP_UP' || code === 'E_DROP_DOWN') wrong.push('bead-' + q.beads.findIndex((x: any) => code === 'E_DROP_UP' ? x.rest < q.targets[0] : x.rest > q.targets[0]));
      if (code === 'E_BATH_THIRD') wrong.push('flag-' + ['float', 'stay', 'sink'].find((f) => f !== q.c.result));
      if (code === 'E_PROOF_AGREES') wrong.push('sample-' + q.samples.findIndex((x: any, i: number) => i !== q.answer && meets(x)));
      if (code === 'E_PROOF_OUT') wrong.push('sample-' + q.samples.findIndex((x: any) => !meets(x)));
      if (code === 'E_PROOF_PLACE') wrong.push('flag-' + ['float', 'stay', 'sink'].find((f) => f !== q.result));
      doSteps(s, wrong);
      expect(s.err).toBe(code);
      // Yanlış denemenin sonrası: denetim deneme adımında kalır, eşit hacim yeni bir kapla dökmeye döner.
      expect(s.step).toBe(code === 'E_AUDIT_FIX' ? 'atest' : code === 'E_AMOUNT' ? 'edouble' : step);
      expect(s.events.find((e: any) => e.type === 'attempt').payload).toMatchObject({ correct: false, errorCode: code });
      expect(manifest.levels.find((l: any) => l.levelId === R.level(s).id).errorCodes).toContain(code);
      const texts = Object.entries(tr).filter(([k]) => k === code || k.startsWith(code + '.'));
      expect(texts.length).toBeGreaterThan(0);
      for (const [, v] of texts) expect((v as string).length).toBeGreaterThan(40);
      expect(tr['s.' + code]).toBeTruthy();
      doSteps(s, R.solve(s));
      expect(s.done).toBe(true);
      expect(s.records.some((r: any) => r.clean === false)).toBe(true);
    });
  }
  /** Kutuyu modül dizisiyle kurup kapatır, etiketi doğru yazar (kutu suya iner). */
  const drop = (s: any, parts: number[]) => {
    for (const p of parts) doSteps(s, ['part-' + p]);
    doSteps(s, ['seal']); while (s.step === 'blabel') doSteps(s, [good(s)]);
    return s;
  };
  const builds = (q: any) => { const out: number[][] = [[]]; for (let n = 1; n <= q.slots; n++) for (const b of out.filter((x) => x.length === n - 1)) q.parts.forEach((p: any, i: number) => { if ((!b.length || i >= b[b.length - 1]) && b.filter((x) => x === i).length < p.n) out.push([...b, i]); }); return out.slice(1); };
  /** Yanlış denemenin sözü, hata kaydı ve aynı görevin yine de bitirilebilmesi. */
  const missed = (s: any, code: string, step: string) => {
    expect(s.err, code).toBe(code);
    expect(s.step).toBe(step);
    expect(s.events.find((e: any) => e.type === 'attempt').payload).toMatchObject({ correct: false, errorCode: code });
    expect((tr[code] as string).length).toBeGreaterThan(40);
    expect(tr['s.' + code]).toBeTruthy();
    doSteps(s, R.solve(s)); expect(s.done).toBe(true);
    expect(s.records.some((r: any) => r.clean === false)).toBe(true);
  };
  it('L18: kuruluş hataları kendi nedeniyle döner (ağır, hafif, iki sıvı arası, en azı değil)', () => {
    for (const code of ['E_BOX_HEAVY', 'E_BOX_LIGHT', 'E_BOX_BETWEEN', 'E_BOX_NOTLEAST']) {
      let found = false;
      for (const q of tasks.filter((x: any) => x.kind === 'box' && !x.start)) {
        for (const b of builds(q)) {
          const s = drop(until(bench(q.id), 'bbuild'), b);
          if (s.err !== code) continue;
          missed(s, code, 'bbuild'); found = true; break;
        }
        if (found) break;
      }
      expect(found, code).toBe(true);
    }
  });
  it('L18 indirmeden bil: her yanlışta başka kutu gelir ve yerleri farklıdır', () => {
    const seen = new Set<string>(), s = until(bench('KT-08'), 'bpredict'), places = new Set<string>();
    for (let n = 0; n < 3; n++) {
      const right = good(s).replace('flag-', '');
      places.add(right);
      doSteps(s, ['flag-' + ['float', 'stay', 'sink'].find((f) => f !== right), 'let']);
      expect(s.err).toBe('E_BOX_PREDICT'); seen.add(JSON.stringify(s.job.seen.box)); answer(s);
    }
    expect([seen.size, places.size]).toEqual([3, 3]);
    doSteps(s, R.solve(s)); expect(s.done).toBe(true);
  });
  it('L18 tek değişiklik: bir hamleden sonra yalnız kapat ya da baştan', () => {
    const s = until(bench('KT-09'), 'bbuild');
    doSteps(s, ['part-2']);
    const ids = R.actions(s).map((a: any) => a.id).filter((k: string) => /^(part|take)-/.test(k));
    expect(ids).toEqual([]);
    doSteps(s, R.solve(s)); expect(s.done).toBe(true);
  });
  it('L18 etiket: yanlış sayı cezasızdır, her ıskada yardım açılır', () => {
    const s = until(bench('KT-01'), 'bbuild');
    doSteps(s, [good(s)]); doSteps(s, ['seal']);
    for (let n = 1; n <= 3; n++) {
      doSteps(s, ['key-9', 'check']);
      expect([s.step, s.err, s.job.miss, s.dirty]).toEqual(['blabel', 'E_BOX_LABEL', n, false]);
      expect(s.events.filter((e: any) => e.type === 'attempt')).toHaveLength(0);
    }
    expect((tr.E_BOX_LABEL as string).length).toBeGreaterThan(40);
    doSteps(s, R.solve(s)); expect(s.done).toBe(true);
  });
  // '*' = seçilen sıvıda yüzecek türleri doğru işaretle ve dök.
  const run = (s: any, ids: string[]) => {
    for (const k of ids) {
      if (k !== '*') { doSteps(s, [k]); continue; }
      while (good(s).startsWith('kind-')) doSteps(s, [good(s)]);
      doSteps(s, ['pour']);
    }
    return s;
  };
  it('L19: dökmeden işaret yoksa kepçe yoktur; yanlış işaret görevi temiz saymaz; tuz iki kaşıkta doyar', () => {
    const s = until(bench('KV-02'), 'sieve');
    doSteps(s, ['jug-0']);
    const ids = () => R.actions(s).map((a: any) => a.id);
    expect(ids()).toContain('pour'); expect(ids()).not.toContain('skim');
    doSteps(s, ['pour']); expect([s.err, s.dirty]).toEqual(['E_SIEVE_MARK', true]);
    const t = until(bench('KV-04'), 'sieve');
    run(t, ['jug-0', '*', 'salt', '*', 'salt', '*']);
    expect([t.job.salt, t.dirty]).toEqual([2, false]);
    doSteps(t, ['salt']); expect([t.job.salt, t.job.full]).toEqual([2, true]);
    expect(R.actions(t).map((a: any) => a.id)).not.toContain('salt');
  });
  it('L19: karışım, boş kepçe, dipte bırakma, erken “ayrılamaz”, tahmin ve plan hataları ayrı açıklanır', () => {
    const cases: [string, string, string, string[]][] = [
      ['E_SIEVE_MIX', 'KV-02', 'sieve', ['jug-2', '*', 'skim']], ['E_SIEVE_NONE', 'KV-02', 'sieve', ['jug-0', '*', 'skim', 'jug-0', '*', 'skim']],
      ['E_SIEVE_KEEP', 'KV-05', 'sieve', ['jug-1', '*', 'skim']], ['E_SIEVE_CAN', 'KV-02', 'sieve', ['cannot']],
      ['E_SIEVE_MARK', 'KV-02', 'sieve', ['jug-0', 'pour']],
      ['E_SIEVE_PREDICT', 'KV-07', 'spick', ['pour']], ['E_SIEVE_PLAN', 'KV-08', 'splan', ['step-ok']]
    ];
    for (const [code, id, step, ids] of cases) missed(run(until(bench(id), step), ids), code, step);
    const stuck = until(bench('KV-06'), 'sieve');
    run(stuck, ['jug-0', '*', 'skim']);
    expect(good(stuck)).toBe('cannot');
    doSteps(stuck, ['cannot']); expect([stuck.step, stuck.err]).toEqual(['observe', null]);
  });
  it('L18 ve L19: görülmemiş görev varken görülen geri gelmez; kısa turda da yıldız kazanılır', () => {
    for (const li of [19, 20]) {
      const s = open(li, 5), seen: string[] = [], size = R.LEVELS[li].pool.length;
      let visit = 0;
      while (seen.length < size) {
        if (visit++) R.jumpTo(s, li);
        expect(s.queue.filter((k: string) => seen.includes(k))).toEqual([]);
        seen.push(...s.queue); delete s.passed[R.LEVELS[li].id];
        while (!s.port) doSteps(s, [good(s)]);
        expect(!!s.passed[R.LEVELS[li].id]).toBe(true);
      }
      expect(visit).toBe(Math.ceil(size / 4));
    }
  });
  it('yeni durum: yardım yoktur, cisim kavanoza konup bırakılır, her ıskanın nedeni söylenir, suyla ya da son okumayla kıyas ayrı tanınır', () => {
    for (const code of ['E_SITE_WATER', 'E_SITE_LAST', 'E_SITE']) {
      const [taskId, step] = probes[code], q = byId[taskId], n = Number(step[1]), o = q.objects[n];
      const s = until(bench(taskId), step);
      const at = (d: number) => d < 1 ? 'float' : d === 1 ? 'stay' : 'sink';
      const water = at(o.m / o.v), last = at(o.m / o.after / (q.liquid.m / q.liquid.v));
      const pick = code === 'E_SITE_WATER' ? water : code === 'E_SITE_LAST' ? last : ['float', 'stay', 'sink'].find((f) => ![water, last, o.result].includes(f));
      expect(R.actions(s).map((a: any) => a.id)).not.toContain('hint');
      if (!pick || pick === o.result) continue; // bu cisimde o yanılgı ayırt edilemez
      doSteps(s, ['flag-' + pick]);
      expect(s.events).toEqual([]); // yalnız yere koymak cevap sayılmaz
      doSteps(s, ['let']);
      expect(s.err).toBe(code);
      expect(s.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe(code);
      expect(manifest.levels.find((l: any) => l.levelId === L(24)).errorCodes).toContain(code);
      expect((tr[code] as string).length).toBeGreaterThan(40);
      expect(tr['s.' + code]).toBeTruthy();
    }
    // her üç yanılgı en az bir cisimde ayırt edilebilir
    const seen = new Set<string>();
    for (const q of tasks.filter((x: any) => x.kind === 'site')) q.objects.forEach((o: any, n: number) => {
      for (const f of ['float', 'stay', 'sink']) {
        const s = until(bench(q.id), 's' + n); doSteps(s, ['flag-' + f, 'let']);
        const c = s.events.find((e: any) => e.type === 'attempt').payload.errorCode; if (c) seen.add(c);
      }
    });
    expect([...seen].sort()).toEqual(['E_SITE', 'E_SITE_LAST', 'E_SITE_WATER']);
  });
  it('yanlış denemeden sonra veri yenilenir: L12 başka cisim, L15 başka kap, L17 başka boncuk takımı; ceza yoktur', () => {
    const tool = until(bench('AR-01'), 'tpush'); doSteps(tool, ['push-rod']);
    expect(tool.job.alt).toBe(1); expect(tool.step).toBe('tpush'); doSteps(tool, R.solve(tool)); expect(tool.done).toBe(true);
    const eq = until(bench('EH-01'), 'eplace'); doSteps(eq, ['gap-0']);
    expect([eq.step, eq.job.tries]).toEqual(['edouble', 1]); doSteps(eq, ['more']);
    expect(() => doSteps(eq, [good(eq)])).not.toThrow(); expect(eq.err).toBeNull();
    const drop = until(bench('KS-01'), 'drop'), q = byId['KS-01'];
    doSteps(drop, ['bead-' + q.beads.findIndex((b: any) => b.rest !== q.targets[0])]);
    expect(drop.job.set).toBe(1); expect(drop.job.placed).toEqual([]);
    answer(drop); // düşen boncuğun 1 cm³’ü yazılır, sonra yeni takımla denenir
    expect(good(drop)).toBe('bead-' + q.beads2.findIndex((b: any) => b.rest === q.targets[0]));
    expect(R.actions(drop).map((a: any) => a.id)).toContain('bead-0');
  });
  it('L01–L06 tek kalıp değildir: kesir yalnız sonucun istediği görevlerde kurulur', () => {
    const ways = new Set<string>(), seqs = new Set<string>();
    for (const q of tasks.filter((x: any) => Number(x.levelId.slice(-2)) <= 6)) {
      const s = bench(q.id); R.jumpTo(s, Number(q.levelId.slice(-2)) - 1); s.queue[0] = q.id; const t = R.migrate(s); 
      ways.add(q.way ?? 'tam'); seqs.add(R.seqOf({ ...t, way: q.way }).join(' '));
    }
    expect([...ways].sort()).toEqual(['load', 'quick', 'short', 'tam', 'versus', 'vsheet']);
    for (const way of ['short', 'versus', 'vsheet', 'load', 'quick']) expect(R.WAYS[way]).not.toContain('density');
    expect(seqs.size).toBeGreaterThanOrEqual(7);
  });
  it('bağımsız ve transfer hatası aynı örnekle değil, havuzdaki başka görevle yeniden ölçülür', () => {
    for (const li of [3, 4]) {
      const s = open(li), first = [...s.queue];
      while (s.step !== 'verdict') doSteps(s, [[...R.goodActions(s)][0] as string]);
      doSteps(s, [`flag-${R.task(s).result}`, 'card-mass']);
      const events = finishLevel(s), done = events.find((e) => e.type === 'level_completed').payload;
      expect(done).toMatchObject({ tasksTotal: 3, tasksCorrect: 2, tasksIndependentCorrect: 2 });
      expect(first).not.toContain(s.queue[2]);
    }
  });
  it('ipucu bağımsız sayılmaz, iki temiz çözüm olmadan ustalık yazılmaz', () => {
    const s = open(3);
    for (let n = 0; n < 4; n++) {
      while (s.step !== 'verdict') doSteps(s, [[...R.goodActions(s)][0] as string]);
      doSteps(s, ['hint']); expect(s.hint).toBe(1);
      while (s.step === 'verdict') doSteps(s, [[...R.goodActions(s)][0] as string]);
      while (!s.port && s.step !== 'pick') doSteps(s, [[...R.goodActions(s)][0] as string]);
    }
    expect(s.port).toBe(true);
    expect(s.mastery[L(4)]).toBeUndefined();
    expect(R.actions(s).map((a: any) => a.id)).toContain('again');
  });
  it('sınav yardım ve ara sonuç vermez, hatayı kaydeder, kendi okumasıyla sürdürür', () => {
    const s = open(5), q = R.task(s);
    expect(R.actions(s).map((a: any) => a.id)).not.toContain('hint');
    doSteps(s, ['key-1', 'key-0', 'check']);
    expect(s.err).toBeNull(); expect(s.step).toBe('density');
    expect(s.events[0].payload).toMatchObject({ correct: false, hintLevel: 0 });
    expect(s.vIn).toBe(10);
    doSteps(s, ['top-m', 'unit-gcm', ...String(q.m / 10).replace('.', ',').split('').map((c) => 'key-' + c), 'check']);
    expect(s.events[0].payload.correct).toBe(true); // işlem kendi okumasına göre doğru
    finishLevel(s);
    expect(s.mastery[L(6)]).toBeUndefined();
  });
  it('rastgele dokunma hiçbir tohumda ustalık kazandırmaz', () => {
    let clean = 0;
    for (let run = 0; run < 40; run++) {
      const s = open(3, run + 1); let seed = run * 77 + 19;
      for (let i = 0; i < 3000 && !s.port; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const a = R.actions(s); R.apply(s, a[(seed >>> 8) % a.length]);
      }
      if (s.mastery[L(4)]) clean++;
    }
    expect(clean).toBe(0);
  });
  it('sayılar doğru olsa da kavram kartlarını rastgele seçmek ustalık vermez', () => {
    let won = 0, seed = 5;
    const rnd = (n: number) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed >>> 9) % n; };
    for (let run = 0; run < 200; run++) {
      const s = open(3, run + 1);
      for (let i = 0; i < 900 && !s.port; i++) {
        const all = R.actions(s).map((a: any) => a.id).filter((k: string) => !['listen', 'hint'].includes(k));
        const k = ['claim', 'verdict'].includes(s.step) ? all[rnd(all.length)] : [...R.goodActions(s)][0];
        R.apply(s, { id: k });
      }
      if (s.mastery[L(4)]) won++;
    }
    expect(won / 200).toBeLessThan(0.1);
  }, 60_000); // 200 oyunluk benzetim, yüklü makinede 5 saniyeyi aşar
  it('takılınan adım onarım turuna, onarım aynı bölümün yeni ölçümüne götürür', () => {
    const s = open(5);
    while (!s.port) doSteps(s, s.step === 'read' ? ['key-1', 'key-0', 'check'] : [[...R.goodActions(s)][0] as string]);
    expect(R.mendStep(s)).toBe('read');
    expect(s.answers.filter((a: any) => a.code).length).toBe(2);
    const before = s.records.length;
    doSteps(s, ['mend']); expect(R.task(s).id).toBe('SF-02'); expect(s.step).toBe('read');
    while (s.mend != null) doSteps(s, [[...R.goodActions(s)][0] as string]);
    expect(s.li).toBe(5); expect(s.step).toBe('read'); expect(s.records.length).toBe(before);
    expect(s.mastery[L(6)]).toBeUndefined();
    finishLevel(s); expect(s.mastery[L(6)]).toBeTruthy(); expect(R.mendStep(s)).toBeUndefined();
  });
  it('yöntem cümlesinde yanlış parça nedenini söyler, doğru parçalar kalır', () => {
    const s = open(4);
    while (s.step !== 'method') doSteps(s, [[...R.goodActions(s)][0] as string]);
    doSteps(s, ['say-0', 'say-1', 'say-0', 'check']);
    expect(s.err).toBe('E_MASS_ONLY'); expect(s.gap).toBe(1); expect(s.say).toEqual([0]);
    doSteps(s, ['say-0', 'say-0', 'check']); expect(s.step).toBe('observe');
    for (let g = 0; g < 3; g++) { expect(tr['m.e' + g]).toBeTruthy(); expect(tr['m.ask' + g]).toBeTruthy(); }
  });
  it('taka: yük artınca gövde de büyümeli, eşitlikte su alır', () => {
    const s = reach('SF-06', 'shape');
    doSteps(s, ['press', 'launch']); expect(s.trial).toBe('stay'); expect(s.err).toBe('E_SHAPE');
    answer(s);
    doSteps(s, ['press', 'launch']); expect(s.lamp).toBe(true); expect(s.trial).toBe('float');
    expect(s.quiz.goal).toBe('80'); doSteps(s, ['key-6', 'key-0', 'check']); expect(s.err).toBe('E_QUIZ'); answer(s); // lambayla toplam kütle: 60 + 20
    doSteps(s, ['launch']); expect(s.trial).toBe('stay'); // 80 g / 80 cm³
    answer(s);
    doSteps(s, ['press', 'launch']); expect(s.step).toBe('observe');
  });
  it('doğru kart uzunluğundan tanınmaz', () => {
    const cards = ['less', 'same', 'more', 'mass', 'size'].map((c) => tr['card-' + c].replace('{m}', '60').replace('{v}', '120').length);
    expect(Math.max(...cards) - Math.min(...cards)).toBeLessThanOrEqual(4);
  });
  it('bütün metin anahtarları var, kullanılmayan durum metni yok', () => {
    for (const k of ['pick', 'claim', 'weigh', 'balance', 'tune', 'shape', 'freeze', 'winter', 'exam', 'done']) expect(tr['a.' + k], k).toBeTruthy();
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 23]) { expect(tr['a.port' + n]).toBeTruthy(); expect(tr['L' + n]).toBeTruthy(); }
    for (let n = 1; n <= 7; n++) expect(tr['part' + n]).toBeTruthy();
    for (const n of [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 23]) expect(tr[`a.port${n}b`]).toBeTruthy();
    for (const k of ['saw', 'float', 'sort', 'layer', 'bead', 'proof', 'predict', 'tvessel', 'twater', 'tdip', 'tpush', 'tread', 'arow', 'acell', 'afix', 'build', 'fill', 'erank', 'edouble', 'bath', 'third', 'drop', 'drop2']) { expect(tr['h.' + k], k).toBeTruthy(); expect(tr['h2.' + k], k).toBeTruthy(); }
    for (const n of [4, 5, 6]) expect(tr[`a.port${n}b`]).toBeTruthy();
    for (const k of ['balance', 'read', 'density', 'verdict', 'tune', 'shape']) expect(tr['h.' + k]).toBeTruthy();
    for (const v of Object.values(tr)) expect(v).not.toMatch(/undefined|TODO|kaldırma kuvveti/i);
  });
  it('yeni görevlerin cevabı veriden bağımsız yeniden hesaplanınca aynı çıkar', () => {
    const where = (d: number) => d < 1 ? 'float' : d > 1 ? 'sink' : 'stay';
    let n = 0;
    for (const q of tasks) {
      if (q.kind === 'cut') {
        const d = q.sample ? q.sample.m / q.sample.v : q.barM / q.barV, cm3 = q.want / d / q.sliceV;
        expect(Number.isInteger(Math.round(cm3 * 1e6) / 1e6), q.id).toBe(true);
        expect(q.answer, q.id).toBe(Math.round(q.mode === 'rest' ? 10 - cm3 : cm3));
        expect(q.result).toBe(where(d));
      } else if (q.kind === 'sort') {
        for (const p of q.parcels) {
          const volume = p.initial + p.v - p.initial, match = q.bins.map((b: any, i: number) => Math.abs(b.d - p.m / volume) < 1e-9 ? i : -1).filter((i: number) => i >= 0);
          expect(match, q.id).toEqual([p.answer]);
        }
      } else if (q.kind === 'layer') {
        const d = q.liquids.map((x: any) => x.m / x.v), top = [0, 1, 2].sort((a, b) => d[a] - d[b]), bead = q.bead.m / q.bead.v;
        expect(q.order, q.id).toEqual(top);
        const stop = top.findIndex((i) => d[i] > bead);
        expect(q.rest, q.id).toBe(stop < 0 ? 3 : stop);
      } else if (q.kind === 'proof') {
        const hit = q.samples.map((x: any, i: number) => {
          const value = x[q.claim.attr], meets = q.claim.cmp === '>' ? value > q.claim.x : value < q.claim.x;
          return meets && where(x.m / x.v) !== q.claim.says ? i : -1;
        }).filter((i: number) => i >= 0);
        expect(hit, q.id).toEqual([q.answer]);
        expect(q.result).toBe(where(q.samples[q.answer].m / q.samples[q.answer].v));
        expect(q.claim.text).toContain(String(q.claim.x));
      } else continue;
      n++;
    }
    expect(n).toBe(32);
    let extra = 0;
    for (const q of tasks) {
      if (q.kind === 'tool') {
        const fit = q.vessels.map((v: any, i: number) => v.width >= q.width && v.cap >= v.cover + q.max ? i : -1).filter((i: number) => i >= 0);
        expect(fit, q.id).toEqual([q.vessel]);
        const water = q.waters.map((w: number, i: number) => w >= q.cover && q.vessels[q.vessel].cover === q.cover && w + q.max <= q.vessels[q.vessel].cap ? i : -1).filter((i: number) => i >= 0);
        expect(water, q.id).toEqual([q.water]);
        expect(q.result, q.id).toBe(where(q.m / q.v));
      } else if (q.kind === 'audit') {
        const bad = q.rows.map((r: any, i: number) => {
          const v = r.after - r.before;
          if (r.v !== v) return [i, 'v', v];
          if (Math.abs(r.d - r.m / v) > .006) return [i, 'd', Math.round(r.m / v * 100) / 100];
          return r.place !== where(r.m / v) ? [i, 'place', where(r.m / v)] : null;
        }).filter(Boolean);
        expect(bad, q.id).toEqual([[q.row, q.cell, q.fix]]);
      } else if (q.kind === 'crane') {
        const d = q.table.find((r: any) => r.name === q.material).d;
        expect(q.answer, q.id).toBe(Math.round(q.ask === 'v' ? q.m / d : q.v * d));
      } else if (q.kind === 'equal') {
        const heavy = [0, 1, 2].sort((a, b) => q.liquids[b].d - q.liquids[a].d);
        expect(q.order, q.id).toEqual(heavy);
        expect(heavy[q.pos]).toBe(q.double);
      } else if (q.kind === 'bath') {
        const at = (o: any, l: any) => where((o.m * l.v) / (o.v * l.m));
        const ok = q.liquids.map((l: any, i: number) => at(q.a, l) === q.a.goal && at(q.b, l) === q.b.goal ? i : -1).filter((i: number) => i >= 0);
        expect(ok, q.id).toEqual([q.answer]);
        expect(q.c.result, q.id).toBe(at(q.c, q.liquids[q.answer]));
      } else if (q.kind === 'drop') {
        for (const b of q.beads) expect(b.rest, q.id).toBe(q.liquids.filter((l: any) => l.m / l.v < b.m / b.v).length);
        expect([...q.beads.map((b: any) => b.rest)].sort(), q.id).toEqual([0, 1, 2, 3]);
        expect(q.targets[0]).not.toBe(q.targets[1]);
      } else continue;
      extra++;
    }
    expect(extra).toBe(48);
    for (const [kind, field] of [['tool', 'vessel'], ['audit', 'row'], ['bath', 'answer']]) expect(new Set(tasks.filter((q: any) => q.kind === kind).map((q: any) => q[field])).size, kind).toBeGreaterThanOrEqual(3);
    // doğru cevaplar tek bir yerde yığılmaz
    expect(new Set(tasks.filter((q: any) => q.kind === 'cut').map((q: any) => q.answer)).size).toBeGreaterThanOrEqual(5);
    expect(new Set(tasks.filter((q: any) => q.kind === 'layer').map((q: any) => q.rest)).size).toBe(4);
    expect(new Set(tasks.filter((q: any) => q.kind === 'proof').map((q: any) => q.answer)).size).toBeGreaterThanOrEqual(4);
  });
  it('hiçbir havuzda doğru cevabın yeri sabit değil', () => {
    const fields: Record<string, (q: any) => Record<string, unknown>> = {
      cut: (q) => ({ answer: q.answer }), sort: (q) => Object.fromEntries(q.parcels.map((p: any, i: number) => ['bin' + i, p.answer])),
      layer: (q) => ({ order: q.order.join(), rest: q.rest }), proof: (q) => ({ answer: q.answer }),
      tool: (q) => ({ vessel: q.vessel, water: q.water, result: q.result }), audit: (q) => ({ row: q.row, cell: q.cell }),
      crane: (q) => ({ ask: q.ask }), equal: (q) => ({ order: q.order.join(), doubled: q.double, pos: q.pos }),
      bath: (q) => ({ answer: q.answer, third: q.c.result }), drop: (q) => ({ first: q.targets[0], second: q.targets[1] }),
    };
    for (const [kind, read] of Object.entries(fields)) {
      const pool = tasks.filter((q: any) => q.kind === kind).map(read);
      for (const field of Object.keys(pool[0])) {
        const counts: Record<string, number> = {};
        for (const row of pool) counts[String(row[field])] = (counts[String(row[field])] || 0) + 1;
        expect(Math.max(...Object.values(counts)) / pool.length, `${kind}.${field} ${JSON.stringify(counts)}`).toBeLessThanOrEqual(0.625);
      }
    }
  });
  it('ipucu yanlıştan sonra görünür bir şey değiştirir; yeni tezgâhlarda yardım azalır', () => {
    const s = until(bench('AR-01'), 'tvessel');
    doSteps(s, ['vessel-0']); expect(s.err).toBe('E_TOOL_FIT');
    doSteps(s, ['hint']); expect(s.err).toBeNull(); expect(s.hint).toBe(1);
    doSteps(s, ['vessel-0', 'hint']); expect(s.hint).toBe(2); expect(s.err).toBeNull();
    doSteps(s, ['vessel-0']); // son kademede yanlıştan sonra ipucu yine açılabilir
    expect(R.actions(s).map((a: any) => a.id)).toContain('hint');
    doSteps(s, ['hint']); expect(s.err).toBeNull(); expect(s.hint).toBe(2);
    for (const li of [11, 12, 13, 14, 15, 16]) {
      const t = open(li), levels: number[] = [];
      while (!t.port) {
        const has = R.actions(t).some((a: any) => a.id === 'hint');
        if (t.step !== 'observe') levels[t.ti] = Math.max(levels[t.ti] ?? 0, has ? 1 : 0);
        doSteps(t, [good(t)]);
      }
      expect(levels, L(li + 1)).toEqual([1, 1, 1, 0]);
    }
  });
  it('ilk üç bölüm ve taka ikinci gelişte başka görev verir', () => {
    for (const n of [1, 2, 3, 7]) {
      const li = R.LEVELS.findIndex((l: any) => l.id === L(n)), s = open(li), first = [...s.queue];
      while (!s.port) doSteps(s, [good(s)]);
      R.jumpTo(s, li);
      expect(s.queue.length, L(n)).toBe(first.length);
      expect(s.queue.filter((x: string) => first.includes(x)), L(n)).toEqual([]);
      while (!s.port) doSteps(s, [good(s)]);
      expect(s.port).toBe(true);
    }
  });
  it('rastgele oynayan tezgâh bölümlerinden yıldız alamaz ve ilerleyemez', () => {
    const rates: Record<string, number> = {};
    for (const li of [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20]) {
      let won = 0, seed = li * 1009 + 3;
      const rnd = (n: number) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed >>> 9) % n; };
      for (let run = 0; run < 150; run++) {
        const s = open(li, run + 1);
        for (let i = 0; i < 30000 && !s.port; i++) {
          const all = R.actions(s).map((a: any) => a.id).filter((k: string) => k !== 'listen');
          R.apply(s, { id: all[rnd(all.length)] });
        }
        if (s.passed[R.LEVELS[li].id]) won++; else if (s.port && li !== 17) expect(R.actions(s).map((a: any) => a.id)).not.toContain('sail');
      }
      rates[R.LEVELS[li].id] = won / 150;
    }
    console.log('rastgele yıldız oranı', JSON.stringify(rates));
    for (const rate of Object.values(rates)) expect(rate).toBeLessThan(0.05);
  }, 900_000);
  it('görülmeyen görev önce gelir; havuz bitmeden aynı görev dönmez', () => {
    for (const li of [3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]) {
      const s = open(li), seen: string[] = [], size = R.LEVELS[li].pool.length, per = s.queue.length;
      for (let round = 0; round < size / per; round++) {
        if (round) R.jumpTo(s, li);
        for (const k of s.queue) expect(seen, `${R.LEVELS[li].id} ${k}`).not.toContain(k);
        seen.push(...s.queue);
        while (!s.port) doSteps(s, [good(s)]);
      }
      expect(new Set(seen).size).toBe(size);
      expect(R.unseen(s, li)).toBe(0);
    }
  });
  it('yıldız ilk seferde ve ipucusuz doğruyla gelir', () => {
    for (const [wrongOn, star] of [[1, true], [2, false]] as const) {
      const s = open(7);
      for (let n = 0; n < wrongOn; n++) {
        until(s, 'saw'); doSteps(s, ['hint']); expect(s.usedHint).toBe(true);
        until(s, 'observe'); doSteps(s, ['next']);
      }
      while (!s.port) doSteps(s, [good(s)]);
      expect(!!s.passed[L(8)]).toBe(star);
      expect(R.actions(s).map((a: any) => a.id).includes('sail')).toBe(star);
    }
  });
  it('oyun sırası kimlikten ayrıdır ve oyun kil takayla biter', () => {
    expect(R.ORDER).toEqual([1, 2, 8, 9, 12, 3, 10, 11, 4, 5, 6, 13, 14, 15, 16, 17, 24, 18, 19, 21, 23, 7].map(L));
    expect(R.LEVELS.slice(0, 7).map((l: any) => l.id)).toEqual([1, 2, 3, 4, 5, 6, 7].map(L)); // eski sıra numaraları aynı
    const s = open(1); while (!s.port) doSteps(s, [good(s)]);
    doSteps(s, ['sail']); expect(R.level(s).id).toBe(L(8));
    const end = open(6); while (!end.done) doSteps(end, [good(end)]);
    expect(R.LEVELS.filter((l: any) => !end.passed[l.id]).length).toBe(21); // yalnız oynadığı bölümün yıldızı var
  });
  it('2. sürüm kaydı kimlikle taşınır: aynı görev ve adım sürer, görülenler korunur', () => {
    // Eski kayıtta SF-04 oku-yaz yolundaydı: yeni yol yalnız yeni başlayan görevlere uygulanır.
    const now = reach('SF-04', 'match');
    const old = JSON.parse(JSON.stringify(now)); old.v = 2; old.step = 'read'; old.input = '';
    for (const k of ['way', 'level', 'seen', 'passed', 'mark', 'sel', 'placed', 'slots', 'rest', 'sample', 'usedHint', 'gone']) delete old[k];
    const s = R.migrate(old);
    expect(s).toMatchObject({ v: 3, li: 1, level: L(2), step: 'read' });
    expect(R.task(s).id).toBe('SF-04');
    expect(Object.keys(s.seen).sort()).toEqual(['SF-01', 'SF-01B', 'SF-02', 'SF-03', 'SF-04']);
    expect(s.passed[L(1)]).toBe(true);
    doSteps(s, R.solve(s));
    expect(s.done).toBe(true);
    // 3. sürümde sıra numarası değil kimlik belirleyicidir
    expect(R.migrate({ ...now, li: 0 }).li).toBe(1);
    expect(R.migrate({ v: 2, queue: ['yok'], step: 'pick', li: 0 })).toBeNull();
    expect(R.migrate(null)).toBeNull();
  });
  it('varlıkların baytı, kaynağı ve lisansı kayıtla aynı; sesler üçüncü taraf içermez', () => {
    let models = 0, sound = 0;
    for (const a of json('game/assets/manifest.json').assets) {
      const bytes = readFileSync(join(path, 'game/assets', a.path));
      expect(createHash('sha256').update(bytes).digest('hex'), a.path).toBe(a.source.sha256);
      expect(a.source.license, a.path).toBeTruthy();
      if (a.kind === 'model') { models += bytes.length; expect(a.source.licenseText).toContain('CC0'); expect(a.source.file).toMatch(/^https:\/\/opengameart.org\//); }
      if (a.kind === 'audio') { sound += bytes.length; expect(a.source).toMatchObject({ kind: 'generated', tool: 'masal-sfx 0.1' }); expect(a.source.recipeSha).toBeTruthy(); }
    }
    expect(models).toBeGreaterThan(0); expect(models).toBeLessThanOrEqual(3000000);
    expect(sound).toBeGreaterThan(0); expect(sound).toBeLessThanOrEqual(1500000);
  });
  it('L21 donma tezgâhı: sekiz ayrı karar; her yanlış seçim donar, görülür ve yeniden seçilir', () => {
    const li = R.LEVELS.findIndex((l: any) => l.id === L(21)), pool = R.LEVELS[li].pool;
    expect(pool).toHaveLength(8);
    expect(new Set(pool.map((id: string) => byId[id].ask)).size).toBe(8);
    for (const id of pool) {
      const q = byId[id], s = open(li); s.queue[0] = id;
      expect(R.actions(s).map((a: any) => a.id)).not.toContain('chill'); // seçim yapılmadan kış gelmez
      while (s.step === 'cold') doSteps(s, [good(s)]);
      expect(s.dirty).toBe(false); expect(s.job.seen.code).toBeNull();
      if (q.opts) q.opts.forEach((x: number, i: number) => {
        const w = open(li); w.queue[0] = id; doSteps(w, ['fill-' + i, 'chill']);
        expect(w.step === 'observe', id + ' ' + x).toBe(x === q.answer);
        if (x !== q.answer) { expect(w.job.seen.code).toMatch(/^E_ICE_/); expect(w.job.pick).toBeUndefined(); while (w.step === 'cold') doSteps(w, [good(w)]); expect(w.dirty).toBe(true); }
      });
    }
  });
  it('MEB masası: yalnız MEB kaynaklı sorular, görsel açılmazsa sayılmadan geçilir', () => {
    const li = R.LEVELS.findIndex((l: any) => l.id === L(23));
    expect(R.LEVELS[li].pool).toHaveLength(20);
    const s = open(li), q = R.task(s);
    expect(q.source).toMatch(/^MEB /);
    expect(q).not.toHaveProperty('text');
    expect(R.actions(s).map((a: any) => a.id)).not.toContain('skip'); // atlama yok
    doSteps(s, ['meb-' + ['A', 'B', 'C', 'D'].find((x) => x !== q.answer)]);
    expect(s.step).toBe('observe'); expect(s.events.find((e: any) => e.type === 'attempt').payload).toMatchObject({ correct: false, errorCode: 'E_MEB' });
    doSteps(s, ['next']); while (!s.port) doSteps(s, [good(s)]);
    expect(R.actions(s).map((a: any) => a.id)).toContain('sail'); // yıldız olmasa da yol kapanmaz
    expect(tr['s.E_MEB']).toBeTruthy(); expect(manifest.errorToLevel.E_MEB).toBe(L(23));
  });
  it('yayındaki sürümün (b9e2968) kayıtları hiçbir şey kaybetmeden açılır', () => {
    const fixtures = JSON.parse(readFileSync(join(root, 'tests/unit/games/G06-02-17.saves.json'), 'utf8'));
    for (const [name, old] of Object.entries<any>(fixtures)) {
      const s = R.migrate(old);
      expect(s, name).toBeTruthy();
      for (const k of ['queue', 'ti', 'step', 'records', 'parts', 'mastery', 'done', 'port']) expect(s[k], `${name} ${k}`).toEqual(old[k]);
      expect(s.level).toBe(L(old.li + 1));
      doSteps(s, R.solve(s));
      expect(s.done, name).toBe(true);
    }
    const done = R.migrate(fixtures.finished);
    expect(R.ORDER.filter((x: string) => !done.parts.includes(x))[0]).toBe(L(8));
    expect(Object.keys(done.passed)).toContain(L(1));
  });
  it('MEB görseli görünmüyorsa cevap düğmesi yasal değildir', () => {
    const win: Record<string, any> = {};
    for (const f of [...manifest.rulesDeps, 'rules.js']) new Function('window', readFileSync(join(root, 'games/grade-06', id, 'game', f), 'utf8'))(win);
    const Q = win.GAME_RULES, s = Q.init(1);
    Q.jumpTo(s, Q.LEVELS.findIndex((l: any) => l.id === L(23)));
    const ids = () => Q.actions(s).map((a: any) => a.id), first = Q.task(s);
    win.SINK_IMAGE = () => 'wait'; // yükleniyor: ne cevap ne geç
    expect(ids()).toEqual(['listen']);
    Q.apply(s, { id: 'skip' }); expect(Q.task(s).id).toBe(first.id);
    win.SINK_IMAGE = () => 'ready';
    expect(ids()).toEqual(['meb-A', 'meb-B', 'meb-C', 'meb-D', 'listen']);
    Q.apply(s, { id: 'skip' }); expect(Q.task(s).id).toBe(first.id); // görsel açıkken geçilmez
    win.SINK_IMAGE = () => 'none'; // açılamadı
    expect(ids()).toEqual(['skip', 'listen']);
    expect([...Q.goodActions(s)]).toEqual(['skip']);
    Q.apply(s, { id: 'skip' }); expect(s.seen[first.id]).toBe(0); expect(s.records).toHaveLength(0); expect(Q.task(s).id).not.toBe(first.id);
  });
  it('seçmeli işte yanılınca yeniden seçmeden önce sayı yazılır; yanlış sayı cezasızdır', () => {
    const s = until(bench('KS-01'), 'drop'), q = byId['KS-01'];
    const wrong = q.beads.findIndex((b: any) => b.rest !== q.targets[0]);
    doSteps(s, ['bead-' + wrong]);
    expect(s.quiz.m).toBe(q.beads[wrong].m);
    expect(R.actions(s).map((a: any) => a.id).filter((x: string) => !x.startsWith('key-'))).toEqual(['listen']);
    const slips = s.errors.length;
    doSteps(s, ['key-9', 'key-9', 'check']);
    expect(s.err).toBe('E_QUIZ'); expect(s.quiz).toBeTruthy(); expect(s.errors.length).toBe(slips);
    answer(s); expect(s.step).toBe('drop'); expect(s.err).toBeNull();
    for (const k of ['E_QUIZ', 'E_QUIZ.given', 'E_QUIZ.mass', 'a.quiz', 'a.quizMass', 'quizHead', 'quizHeadMass']) expect(tr[k], k).toBeTruthy();
  });
  it('sayı tutmazsa merdiven: ilk adım, başka bir örnek birlikte, sonunda sonuç gösterilir; duvar yok', () => {
    const s = until(bench('KS-01'), 'drop'), q = byId['KS-01'];
    doSteps(s, ['bead-' + q.beads.findIndex((b: any) => b.rest !== q.targets[0])]);
    const goal = s.quiz.goal, miss = () => { doSteps(s, ['key-9', 'key-9', 'key-9', 'check']); };
    miss(); expect(s.quiz.tries).toBe(1); expect(s.quiz.ex).toBeFalsy();
    miss(); expect(s.quiz.ex).toBeTruthy(); expect(s.quiz.ex.goal).not.toBe(goal);
    miss(); expect(s.quiz.ex.shown).toBe(true);
    for (const c of s.quiz.ex.goal) doSteps(s, ['key-' + c]); doSteps(s, ['check']);
    expect(s.quiz.ex).toBeFalsy(); expect(s.quiz.goal).toBe(goal);
    miss(); expect(s.quiz.shown).toBe(true); answer(s); expect(s.step).toBe('drop');
    for (const k of ['quizEx', 'quizExShown', 'quizShown', 'quizBack', 'exHead', 'exHeadMass', 'exStep', 'exStepMass', 'step1', 'stepMass', 'stepShown', 'stepShownMass']) expect(tr[k], k).toBeTruthy();
  });
  it('MEB yıldızı yalnız ilk kez görülen sorularla: görülen soruyu doğru yapmak yıldız getirmez', () => {
    const li = R.LEVELS.findIndex((l: any) => l.id === L(23));
    const fresh = open(li); while (!fresh.port) doSteps(fresh, [good(fresh)]);
    expect(fresh.passed[L(23)]).toBe(true);
    const s = open(li); for (const id of R.LEVELS[li].pool) s.seen[id] = 1;
    R.jumpTo(s, li); while (!s.port) doSteps(s, [good(s)]);
    expect(s.passed[L(23)]).toBeFalsy(); expect(R.actions(s).map((a: any) => a.id)).toContain('sail'); expect(tr.mebRepeat).toBeTruthy();
  });
  it('yalnız dokunarak (sayı yazmadan) hiçbir bölüm yıldızla bitmez; L06, L09, L17 sona da ulaşmaz', () => {
    let seed = 9;
    const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
    for (const n of [6, 9, 17]) {
      let ports = 0;
      for (let r = 0; r < 120; r++) {
        const s = open(R.LEVELS.findIndex((l: any) => l.id === L(n)), r + 1);
        for (let t = 0; t < 250 && !(s.port && R.actions(s).some((a: any) => a.id === 'sail')); t++) {
          const all = R.actions(s).filter((a: any) => !/^(listen|hint|key-|check)/.test(a.id));
          if (!all.length) break;
          R.apply(s, all[rnd(all.length)]);
        }
        if (s.port && R.actions(s).some((a: any) => a.id === 'sail')) ports++;
        expect(s.passed[L(n)]).toBeFalsy();
      }
      expect(ports, L(n)).toBeLessThanOrEqual(n === 6 ? 0 : 1);
    }
  });
  it('sınavda ustalık çıkmazsa devamdan önce takılınan adım bir kez birlikte yapılır, sonra yol açılır', () => {
    const li = R.LEVELS.findIndex((l: any) => l.id === L(6)), s = open(li);
    const miss = () => { while (!s.port) doSteps(s, [s.step === 'read' ? (s.input ? 'check' : 'key-1') : good(s)]); };
    miss();
    let ids = R.actions(s).map((a: any) => a.id);
    expect(ids).toContain('mend'); expect(ids).not.toContain('sail');
    doSteps(s, ['mend']); while (s.mend != null) doSteps(s, [good(s)]);
    expect(s.li).toBe(li); miss();
    ids = R.actions(s).map((a: any) => a.id);
    expect(ids).toContain('sail');
    expect(tr.mendFirst).toBeTruthy();
  });
  it('L24: her cisim kavanoza konur, bırakılır, sonuç ve neden görülür; sekiz durum vardır', () => {
    const sites = tasks.filter((x: any) => x.kind === 'site');
    expect(sites).toHaveLength(8);
    for (const q of sites) expect(q.name).not.toMatch(/Defne/);
    const s = until(bench('YI-01'), 's0'), o = byId['YI-01'].objects[0];
    expect(R.actions(s).map((a: any) => a.id)).not.toContain('let');
    doSteps(s, ['flag-' + o.result, 'let']);
    expect(s.step).toBe('s0'); expect(s.job.shown).toBe(true);
    expect(R.actions(s).map((a: any) => a.id)).toEqual(['next', 'listen']);
    doSteps(s, ['next']); expect(s.step).toBe('s1'); expect(s.flag).toBeNull();
    const nail = byId['YI-04'].objects[0];
    expect(nail.m / nail.v).toBeGreaterThan(7.5); // demir çivi
  });
  it('L12 dört cisim, L17 dört boncuk takımı arasında döner', () => {
    const tool = until(bench('AR-01'), 'tpush'), seen = new Set<string>();
    for (let i = 0; i < 4; i++) {
      seen.add(JSON.stringify(R.task(tool).id + tool.job.alt % 4));
      doSteps(tool, [good(tool) === 'push-rod' ? 'push-read' : 'push-rod']);
    }
    expect(seen.size).toBe(4);
    for (const q of tasks.filter((x: any) => x.kind === 'tool')) {
      const all = [q, q.alt, ...q.more].map((x: any) => x.result);
      expect(new Set(all).size, q.id).toBeGreaterThan(1);
    }
    for (const q of tasks.filter((x: any) => x.kind === 'drop')) expect(q.more, q.id).toHaveLength(2);
  });
  it('L13 yer kutusu: tutmayan denemede gerçek yer söylenmez, sayı istenir', () => {
    for (const id of ['DH-03', 'DH-06']) {
      const q = byId[id], s = until(bench(id), 'afix');
      doSteps(s, ['flag-' + ['float', 'stay', 'sink'].find((f) => f !== q.fix), 'test']);
      expect(s.err).toBe('E_AUDIT_FIX'); expect(s.quiz.m).toBe(q.m);
    }
    expect(tr['E_AUDIT_FIX.place']).not.toMatch(/yüzey|dib|asılı/);
    expect(tr['seen-not']).not.toMatch(/yüzey|dib|asılı/);
    expect(tr.E_EQ_FLIP).not.toMatch(/1\. sıra/);
  });
  it('yayın adayının (69cb54b) kayıtları aynı görev ve adımda açılır ve bitirilir', () => {
    const saves = JSON.parse(readFileSync(join(root, 'tests/unit/games/G06-02-17.saves69.json'), 'utf8'));
    expect(Object.keys(saves).length).toBeGreaterThan(80);
    for (const [key, old] of Object.entries<any>(saves)) {
      const s = R.migrate(JSON.parse(JSON.stringify(old)));
      expect(s, key).toBeTruthy();
      expect([s.step, s.queue[s.ti]], key).toEqual([old.step, old.queue[old.ti]]);
      let n = 0;
      while (!s.port && !s.done && n++ < 400) doSteps(s, [good(s)]);
      expect(s.port || s.done, key).toBe(true);
    }
  });
});
