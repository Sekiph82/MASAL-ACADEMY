import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-03-08');
const source = (...p: string[]) => readFileSync(join(dir, 'hivebound', ...p), 'utf8');
const R = loadRules('G06-03-08');
const tasks: any[] = R.LEVELS.flatMap((l: any) => l.tasks).map((k: string) => R.task(k));
const tr = JSON.parse(source('public', 'i18n', 'tr.json'));

/** Kernel olmadan durum: rules.init + apply. */
const start = (seed = 1) => R.init(seed, tools(seed));
const legal = (S: any) => R.actions(S);
function step(S: any, id: string) {
  const a = legal(S).find((x: any) => x.id === id);
  expect(a, `${id} yasal değil (${S.li}/${S.ti}/${S.si}/${S.stage})`).toBeTruthy();
  R.apply(S, a);
  return S.events;
}
const good = (S: any) => {
  const set = R.goodActions(S);
  return legal(S).find((a: any) => set.has(a.id));
};
/** Doğru oynayarak oyunu bitirir; `wrongAt` görev numarasında ilk seçim sorusunda bir yanlış yapar. */
function play(seed: number, wrongAt = 0) {
  const S = start(seed);
  const events: any[] = [];
  const seen: string[] = [];
  let wronged = false;
  for (let n = 0; n < 3000 && !S.done; n++) {
    let a = good(S);
    if (S.stars.length + 1 === wrongAt && !wronged && S.stage === 'step' && R.step(S).t === 'pick') {
      a = legal(S).find((x: any) => x.id.startsWith('opt-') && !R.goodActions(S).has(x.id));
      wronged = true;
    }
    if (seen.at(-1) !== R.taskId(S)) seen.push(R.taskId(S));
    R.apply(S, a);
    events.push(...S.events);
  }
  return { S, events, seen };
}

describe('G06-03-08 yirmi planlama görevi', () => {
  it('yirmi ayrı görev vardır; her biri iki biçimli ve farklı metinlidir', () => {
    expect(tasks).toHaveLength(20);
    expect(new Set(tasks.map((t) => t.key)).size).toBe(20);
    const texts = tasks.flatMap((t) => t.variants.map((v: any) => v.text));
    expect(new Set(texts).size).toBe(40);
    for (const t of tasks) expect(t.variants).toHaveLength(2);
    expect(tasks.filter((t) => t.listen)).toHaveLength(3);
  });

  it('yardım azalır: rehberli, yarı yardımlı, bağımsız, aktarım', () => {
    expect([...new Set(R.LEVELS.map((l: any) => l.phase))]).toEqual(['guided', 'partial', 'independent', 'transfer']);
    for (const l of R.LEVELS) if (l.phase === 'independent' || l.phase === 'transfer') expect(l.tasks.length).toBeGreaterThanOrEqual(2);
  });

  it.each([1, 2])('tohum %i: baştan sona dokunuşla biter, her seviye bağımsız sayılır', (seed) => {
    const { S, events } = play(seed);
    expect(S.done).toBe(true);
    expect(S.stars).toHaveLength(20);
    const completed = events.filter((e) => e.type === 'level_completed');
    expect(completed).toHaveLength(R.LEVELS.length);
    for (const c of completed) expect(c.payload.tasksIndependentCorrect).toBe(c.payload.tasksTotal);
    expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
  });

  it('yanlıştan sonra hemen aynı görevin öteki biçimi gelir ve seviye sayıları bunu gösterir', () => {
    for (const at of [1, 7, 12, 19]) {
      const { S, events, seen } = play(1, at);
      expect(S.done).toBe(true);
      const wrong = events.find((e) => e.type === 'attempt' && !e.payload.correct);
      expect(wrong.payload.errorCode).toMatch(/^E_/);
      const i = seen.indexOf(wrong.payload.taskId);
      const [a, b] = [seen[i]!, seen[i + 1]!];
      expect(b).not.toBe(a);
      expect(b.replace(/-v\d$/, '')).toBe(a.replace(/-v\d$/, ''));
      const done = events.find((e) => e.type === 'level_completed' && e.payload.levelId === wrong.payload.levelId);
      expect(done.payload.tasksTotal).toBeGreaterThan(done.payload.tasksIndependentCorrect);
    }
  });

  it('atlama yoktur: yanlış plan görevi bitirmez, yalnız nedenini söyler', () => {
    const S = start(2);
    while (!(S.stage === 'step' && R.step(S).mode === 'seq')) R.apply(S, good(S));
    const where = [S.li, S.ti, S.si];
    const v = R.variant(S);
    const all = v.sites.map((s: any) => s.id);
    const solutions = R.solutions(v, R.step(S)).map((p: string[]) => p.join());
    const bad = [...all].reverse();
    for (const id of solutions.includes(bad.join()) ? all.slice(0, 1) : bad) step(S, `site-${id}`);
    const events = step(S, 'check');
    expect([S.li, S.ti, S.si]).toEqual(where);
    expect(S.stage).toBe('step');
    expect(S.feedback.text.length).toBeGreaterThan(10);
    expect(events[0].payload).toMatchObject({ correct: false, errorCode: R.step(S).code });
  });

  it('uçuş görevinde denenen plan yetmez; her uçuş hatası kendi kodunu verir', () => {
    for (const v of R.task('nektar').variants) {
      expect(R.simulate(v, v.tried).error).toBe('E_DROPS_SHORT');
      const build = v.steps.find((s: any) => s.mode === 'route');
      expect(R.simulate(v, build.solution).error).toBeNull();
    }
    const v = R.task('nektar').variants[0];
    expect(R.simulate(v, ['papatya', 'gelincik', 'hive', 'yonca', 'hive']).error).toBe('E_SUN_LATE');
    expect(R.simulate(v, ['papatya', 'yonca']).error).toBe('E_NOT_HOME');
    expect(R.simulate(v, ['papatya', 'hive']).error).toBe('E_DROPS_SHORT');
    expect(R.simulate({ ...v, cap: 2 }, ['papatya', 'yonca', 'hive']).error).toBe('E_POUCH_WASTE');
  });

  it('kurulan her planın en az bir çözümü vardır ve yazılan örnek çözüm koşulları sağlar', () => {
    for (const t of tasks) for (const v of t.variants) for (const s of v.steps) {
      if (!s.mode || s.mode === 'route') continue;
      expect(R.solutions(v, s).length, t.key).toBeGreaterThan(0);
      expect(R.violation(v, s, s.mode === 'who' ? [] : s.solution, s.mode === 'who' ? s.solution : {}), t.key).toBeNull();
    }
    // Birden çok planın doğru olduğu görevler vardır.
    expect(R.solutions(R.task('adalet').variants[0], R.task('adalet').variants[0].steps[1]).length).toBeGreaterThan(1);
  });

  it('seçeneklerde doğrunun yeri değişir, uzunluk onu ele vermez, her yanlışın nedeni vardır', () => {
    const picks = tasks.flatMap((t) => t.variants.flatMap((v: any) => v.steps.filter((s: any) => s.t === 'pick')));
    let longest = 0;
    let shortest = 0;
    for (const p of picks) {
      // Her seçenek tam bir söz ya da cümledir (tek harfe düşen seçenek hatası).
      for (const o of p.options) {
        expect(Array.isArray(o)).toBe(true);
        expect(o[0].length).toBeGreaterThanOrEqual(3);
      }
      for (const o of p.options.slice(1)) expect(o[1].length).toBeGreaterThan(10);
      const len = p.options.map((o: any) => o[0].length);
      if (len[0] === Math.max(...len) && len.filter((x: number) => x === len[0]).length === 1) longest++;
      if (len[0] === Math.min(...len) && len.filter((x: number) => x === len[0]).length === 1) shortest++;
    }
    expect(longest / picks.length).toBeLessThan(0.45);
    expect(shortest / picks.length).toBeLessThan(0.45);
    const places = [0, 0, 0];
    for (let seed = 1; seed <= 6; seed++) {
      const S = start(seed);
      while (!(S.stage === 'step' && R.step(S).t === 'pick')) R.apply(S, good(S));
      places[R.order(S).indexOf(0)]!++;
    }
    expect(places.filter(Boolean).length).toBeGreaterThan(1);
  });

  it('her hata kodu bir seviyeye yönlendirir; bağlantı ifadesi yalnız çalışıldığı yerde kazanım sayılır', () => {
    for (const l of R.LEVELS) {
      for (const c of l.codes) expect(R.ERROR_TO_LEVEL[c]).toBeTruthy();
      expect(l.outcomeIds.includes('G6-TR-89')).toBe(l.codes.includes('E_LINK_WORD'));
    }
  });

  it('paket kaynakla aynıdır, göreli açılır ve eski parçalar paketten çıkmıştır', () => {
    for (const f of ['rules.js', 'tasks.js', 'main.js', 'ga-kernel.js']) expect(readFileSync(join(dir, 'game', f), 'utf8')).toBe(source('public', f));
    const html = readFileSync(join(dir, 'game', 'index.html'), 'utf8');
    expect(html).toContain('"./main.js"');
    expect(html).not.toMatch(/__BASE__|\/games\/G06-03-08|og:|manifest\.webmanifest|serviceWorker/);
    for (const gone of ['sw.js', 'manifest.webmanifest']) expect(() => readFileSync(join(dir, 'game', gone))).toThrow();
    expect(Object.values(tr).join(' ')).not.toMatch(/T\.[ODKY]\.|ölçülmedi|Hivebound|resmî|kredi|aday/);
  });

  it('game/index.html adresi klasör adresine çevrilir', () => {
    const calls: string[] = [];
    const win = { location: { pathname: '/games/G06-03-08/game/index.html', search: '?a=1', hash: '' }, history: { state: null, replaceState: (_s: unknown, _t: string, url: string) => calls.push(url) } };
    new Function('window', readFileSync(join(dir, 'game', 'main.js'), 'utf8'))(win);
    expect(calls).toEqual(['/games/G06-03-08/game/?a=1']);
  });
});
