import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-03-08');
const source = (...p: string[]) => readFileSync(join(dir, 'hivebound', ...p), 'utf8');
const R = loadRules('G06-03-08');
const tasks: any[] = R.LEVELS.flatMap((l: any) => l.tasks).map((k: string) => R.task(k));
const tr = JSON.parse(source('public', 'i18n', 'tr.json'));
const MODES = ['count', 'method', 'move', 'route', 'seq', 'stop', 'set', 'who', 'front', 'moments', 'swap', 'duel', 'cut', 'fill', 'predict', 'look', 'flag', 'edit', 'try', 'tell', 'later'];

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
/** Doğru oynayarak oyunu bitirir; `wrongAt` görev numarasında ilk yargılanan hamlede yanlış yapar. */
function play(seed: number, wrongAt = 0) {
  const S = start(seed);
  const events: any[] = [];
  const seen: string[] = [];
  let wronged = false;
  for (let n = 0; n < 3000 && !S.done; n++) {
    let a = good(S);
    if (S.stars.length + 1 === wrongAt && !wronged && S.stage === 'step' && ['moments', 'look'].includes(R.step(S).mode)) {
      a = legal(S).find((x: any) => x.id.startsWith('site-') && !R.goodActions(S).has(x.id));
      wronged = true;
    }
    if (seen.at(-1) !== R.taskId(S)) seen.push(R.taskId(S));
    R.apply(S, a);
    events.push(...S.events);
  }
  return { S, events, seen };
}

describe('G06-03-08 yirmi planlama görevi', () => {
  it('yirmi ayrı görev vardır; her biri üç biçimli ve farklı metinlidir', () => {
    expect(tasks).toHaveLength(20);
    expect(new Set(tasks.map((t) => t.key)).size).toBe(20);
    const texts = tasks.flatMap((t) => t.variants.map((v: any) => v.text));
    expect(new Set(texts).size).toBe(60);
    for (const t of tasks) expect(t.variants).toHaveLength(3);
    expect(tasks.filter((t) => t.listen)).toHaveLength(3);
  });

  it('ekrandaki görev metni en çok 45 sözcüktür', () => {
    for (const t of tasks) for (const v of t.variants) expect(v.text.split(/\s+/).length, `${t.key}: ${v.text}`).toBeLessThanOrEqual(45);
  });

  it('yirmi görevde çocuk yirmi ayrı iş yapar; hiçbiri üç şıklı soru değildir', () => {
    const shape = (t: any) => t.variants[0].steps.map((s: any) => s.mode + (s.sites ? '*' : '') + (s.code === 'E_CAUSE' || s.code === 'E_CRITERION' || s.code === 'E_GOAL_CONFLICT' ? `:${s.code}` : '')).join('+');
    expect(new Set(tasks.map(shape)).size).toBe(20);
    for (const t of tasks) for (const v of t.variants) for (const s of v.steps) expect(MODES, t.key).toContain(s.mode);
  });

  it('her görevin, biçimin, adımın ve hatanın metin anahtarı karşılığını bulur', () => {
    const need = new Set<string>();
    // Kaynakta t() ile istenen bütün sabit anahtarlar.
    for (const f of [['app', 'components', 'ui', 'PlannerPanel.vue'], ['app', 'components', 'ui', 'PlannerLabels.vue'], ['public', 'rules.js']]) {
      for (const m of source(...f).matchAll(/'((?:ui|fb|help|goal)\.[A-Za-z0-9_.]+)'/g)) need.add(m[1]!);
    }
    for (const k of ['title', 'goal.task', 'ui.watching', 'ui.running', 'ui.hello', 'ui.hello.name', 'ui.won', 'ui.won.name']) need.add(k);
    for (const k of Object.values(R.FLIGHT_FEEDBACK) as string[]) need.add(k);
    // Yardım metni kartta adımın hata koduyla istenir.
    for (const t of tasks) for (const v of t.variants) for (const s of v.steps) need.add(`help.${s.code}`);
    for (const code of Object.keys(R.ERROR_TO_LEVEL)) need.add(`help.${code}`);
    for (const k of need) {
      expect(typeof tr[k], k).toBe('string');
      expect(tr[k].length, k).toBeGreaterThan(0);
      expect(tr[k], k).not.toMatch(/^(ui|fb|help)\./);
    }
    // Görevlerin kendi sözleri de eksiksizdir.
    for (const t of tasks) {
      expect(t.title.length).toBeGreaterThan(3);
      for (const v of t.variants) for (const s of v.steps) {
        expect(s.ask.length, t.key).toBeGreaterThan(8);
        for (const r of s.rules ?? []) expect(String(r.at(-1)).length, t.key).toBeGreaterThan(10);
        for (const m of s.moments ?? []) for (const x of R.sitesOf(v, s)) if (!m.ok.includes(x.id)) expect(m.why[x.id], `${t.key} ${x.id}`).toBeTruthy();
        if (s.mode === 'look') for (const x of s.sites) if (x.id !== s.right) expect(x.why, t.key).toBeTruthy();
        if (s.mode === 'duel') s.plans.forEach((p: any, i: number) => expect(!!p.why, t.key).toBe(i !== s.right));
      }
    }
  });

  it('yardım azalır: rehberli, yarı yardımlı, bağımsız, aktarım', () => {
    expect([...new Set(R.LEVELS.map((l: any) => l.phase))]).toEqual(['guided', 'partial', 'independent', 'transfer']);
    for (const l of R.LEVELS) if (l.phase === 'independent' || l.phase === 'transfer') expect(l.tasks.length).toBeGreaterThanOrEqual(2);
  });

  it.each([0, 1, 2])('tohum %i: baştan sona dokunuşla biter, her seviye bağımsız sayılır', (seed) => {
    const { S, events } = play(seed);
    expect(S.done).toBe(true);
    expect(S.stars).toHaveLength(20);
    const completed = events.filter((e) => e.type === 'level_completed');
    expect(completed).toHaveLength(R.LEVELS.length);
    for (const c of completed) expect(c.payload.tasksIndependentCorrect).toBe(c.payload.tasksTotal);
    expect(events.filter((e) => e.type === 'attempt').every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
  });

  it('yanlıştan sonra hemen aynı görevin bir sonraki biçimi gelir ve seviye sayıları bunu gösterir', () => {
    for (const at of [7, 11, 12, 19]) {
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
    // Denenmiş yanlış sıra aynen kurulur.
    for (const id of R.variant(S).tried) step(S, `site-${id}`);
    step(S, 'check');
    // Plan önce yürür; yargı, sonucu görülünce verilir.
    expect(S.stage).toBe('running');
    let events: any[] = [];
    while (S.stage === 'running') events = [...step(S, good(S).id)];
    expect(S.stage).toBe('failed');
    expect([S.li, S.ti, S.si]).toEqual(where);
    expect(S.feedback.text.length).toBeGreaterThan(10);
    expect(events[0].payload).toMatchObject({ correct: false, errorCode: R.step(S).code });
    step(S, 'fix');
    expect(S.stage).toBe('step');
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
      if (!s.rules || s.mode === 'route' || s.mode === 'stop' || s.mode === 'predict') continue;
      const assigns = s.mode === 'who' || s.mode === 'swap' || s.mode === 'move';
      expect(R.solutions(v, s).length, t.key).toBeGreaterThan(0);
      expect(R.violation(v, s, assigns ? [] : R.listOf(v, s, s.solution), assigns ? s.solution : {}), t.key).toBeNull();
    }
    // Birden çok planın doğru olduğu görevler vardır.
    expect(R.solutions(R.task('adalet').variants[0], R.task('adalet').variants[0].steps[0]).length).toBeGreaterThan(1);
  });

  it('iki plan yarışında seçmeden önce ikisi de çalıştırılır; yeri tohuma göre değişir', () => {
    const places = new Set<number>();
    for (let seed = 0; seed < 6; seed++) {
      const S = start(seed);
      while (!(S.stage === 'step' && R.step(S).mode === 'duel')) R.apply(S, good(S));
      places.add(R.order(S).indexOf(R.step(S).right));
      expect(legal(S).some((a: any) => a.id.startsWith('take-'))).toBe(false);
    }
    expect(places.size).toBe(2);
  });

  it('doğrunun yeri sabit değildir: haritadaki yerler biçimden biçime karışır', () => {
    for (const key of ['catisma', 'bilgi', 'secim', 'neden']) {
      const spots = new Set(R.task(key).variants.map((v: any) => {
        const s = v.steps[0];
        const right = s.mode === 'look' ? s.right : s.moments[0].ok[0];
        const x = R.sitesOf(v, s).find((p: any) => p.id === right);
        return `${x.q},${x.r}`;
      }));
      expect(spots.size, key).toBeGreaterThan(1);
    }
  });

  it('alışkanlıkla bilinmez: sefer sayısı, acil işin sırası ve durma anı biçimden biçime değişir', () => {
    expect(new Set(R.task('pay').variants.map((v: any) => v.steps[0].solution.length)).size).toBe(3);
    expect(new Set(R.task('sure').variants.map((v: any) => v.steps[0].solution.length)).size).toBe(3);
    expect(new Set(R.task('oncelik').variants.map((v: any) => v.tried.indexOf(v.steps[0].solution[0]))).size).toBeGreaterThan(1);
    expect(new Set(R.task('kosul').variants.map((v: any) => v.tried.findIndex((id: string) => v.steps[0].rules.some((r: any[]) => r[0] === 'ban' && r[1] === id)))).size).toBeGreaterThan(1);
  });

  it('rastgele seçimle geçmek zordur: paylaşım, plan seçimi ve bekleme görevleri en çok dörtte bir', () => {
    for (const v of R.task('adalet').variants) {
      const s = v.steps[0];
      const all = s.helpers.length ** v.sites.length;
      expect(R.solutions(v, s).length / all).toBeLessThanOrEqual(0.25);
    }
    for (const key of ['bedel', 'bekleme']) for (const v of R.task(key).variants) {
      const chance = v.steps.reduce((n: number, s: any) => n / (s.mode === 'duel' ? 2 : (s.sites ?? v.sites).length - (s.base?.filter(Boolean).length ?? 0)), 1);
      expect(chance, key).toBeLessThanOrEqual(0.25);
    }
  });

  it('her hata kodu bir seviyeye yönlendirir; her seviye yalnız ölçtüğü çıktıyı sayar', () => {
    for (const l of R.LEVELS) {
      for (const c of l.codes) expect(R.ERROR_TO_LEVEL[c]).toBeTruthy();
      expect(l.outcomeIds.every((id: string) => ['G6-TR-53', 'G6-TR-55', 'G6-TR-57', 'G6-TR-71'].includes(id))).toBe(true);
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

  it('metnin izin verdiği sıra kabul edilir, gerekmeyen iş zorlanmaz', () => {
    const ok = (key: string, n: number, plan: string[]) => {
      const v = R.task(key).variants[n];
      return R.violation(v, v.steps.at(-1), R.listOf(v, v.steps.at(-1), plan), {}) === null;
    };
    expect(ok('petek', 1, ['onarim', 'temizlik', 'yumurta'])).toBe(true);
    // Sıra serbesttir: şart olan, süre içinde ve gereksiz iş eklenmeden de yapılabilir.
    expect(ok('pay', 0, ['sefer', 'sefer', 'sefer'])).toBe(true);
    expect(ok('pay', 0, ['sefer', 'sefer'])).toBe(false);
    expect(ok('pay', 0, ['sefer', 'sefer', 'sefer', 'sefer'])).toBe(false);
    expect(ok('sepet', 0, ['su', 'bal'])).toBe(true);
    expect(ok('sepet', 0, ['su', 'bal', 'polen'])).toBe(true);
    expect(ok('sepet', 1, ['yag', 'yaprak'])).toBe(true);
    expect(ok('sure', 0, ['catlak', 'su'])).toBe(true);
    expect(ok('sure', 0, ['catlak'])).toBe(false);
    expect(ok('sure', 0, ['catlak', 'su', 'boya'])).toBe(false);
    expect(ok('bekleme', 0, ['bekle'])).toBe(false);
  });

  it('her yanlış plan yürür ve sonucunu gösterir; yargı ile yürüyüş aynı şeyi söyler', () => {
    for (const t of tasks) for (const v of t.variants) for (const s of v.steps) {
      if (!['seq', 'set', 'front', 'cut', 'fill', 'flag', 'later', 'edit', 'try'].includes(s.mode)) continue;
      const ids = R.sitesOf(v, s).map((x: any) => x.id);
      const all = (p: string[]): string[][] => (p.length ? [p] : []).concat(ids.filter((i: string) => !p.includes(i)).flatMap((i: string) => all([...p, i])));
      for (const plan of all([])) {
        const run = R.run(v, s, plan, {});
        expect(run.some((e: any) => !e.ok), `${t.key} ${plan}`).toBe(R.violation(v, s, R.listOf(v, s, plan), {}) !== null);
        for (const e of run) expect(e.text.length).toBeGreaterThan(5);
      }
    }
  });

  it('taşıma görevinde yanlış yer sonucunu gösterir; her eşya taşınmadan plan yürümez', () => {
    for (const v of R.task('duyuru').variants) {
      const s = v.steps[0];
      for (const a of s.spots) for (const b of s.spots) {
        const assign = { [s.things[0]]: a, [s.things[1]]: b };
        expect(R.run(v, s, [], assign).every((e: any) => e.ok)).toBe(R.violation(v, s, [], assign) === null);
      }
    }
  });

  it('ilk seviyenin başlangıç olayı ilk dokunuşta gider', () => {
    const S = start(1);
    expect(step(S, 'watch').filter((e: any) => e.type === 'level_started')).toHaveLength(1);
  });

  it('yeni arı sözü aynen yapar: yanlış bağlama sırayı bozar, doğrusu bozmaz', () => {
    for (const v of R.task('konusma').variants) {
      const s = v.steps[0];
      expect(R.runTell(v, s, s.lines.map((l: any) => l.want)).every((e: any) => e.ok)).toBe(true);
      s.lines.forEach((l: any, i: number) => {
        for (const w of s.words) {
          if (w === l.want) continue;
          const said = s.lines.map((x: any) => x.want);
          said[i] = w;
          const bad = R.runTell(v, s, said).find((e: any) => !e.ok);
          expect(bad.why).toContain(l.want === 'ya da' ? 'Ya da' : l.want === 'sonra' ? 'Sonra' : 'Ama önce');
        }
      });
    }
  });

  it('yürüyen planı bozulacağı yerde durdurmak gerekir', () => {
    const S = start(3);
    while (!(S.stage === 'step' && R.step(S).mode === 'stop')) R.apply(S, good(S));
    const v = R.variant(S);
    step(S, 'stop');
    expect(S.stage).toBe('step');
    expect(S.feedback.tone).toBe('warn');
    step(S, 'next');
    step(S, 'next');
    expect(S.stage).toBe('failed');
    expect(S.feedback.text.length).toBeGreaterThan(10);
    step(S, 'fix');
    step(S, 'next');
    step(S, 'stop');
    expect(R.step(S).from).toBe('tried');
    expect(S.plan).toEqual(v.tried);
  });

  it('öğrenme olayları köprüye düz veri olarak gider (vekil nesne postMessage ile taşınamaz)', () => {
    expect(source('app', 'utils', 'masal-bridge.ts')).toContain('JSON.parse(JSON.stringify(payload))');
  });

  it('rastgele yanlışlardan sonra her görev yine onarılabilir', () => {
    for (const seed of [1, 5, 9]) {
      const S = start(seed);
      const tries: Record<string, number> = {};
      let x = seed;
      for (let n = 0; n < 6000 && !S.done; n++) {
        const id = `${S.li}.${S.ti}.${S.si}`;
        expect(good(S), `${id} ${S.stage} ${R.step(S)?.mode}`).toBeTruthy();
        tries[id] = (tries[id] ?? 0) + 1;
        if (tries[id]! < 9) {
          const open = legal(S).filter((a: any) => !a.idle);
          x = (x * 75 + 74) % 65537;
          step(S, open[x % open.length].id);
        }
        else step(S, good(S).id);
      }
      expect(S.done, `tohum ${seed} ${S.li}.${S.ti}`).toBe(true);
    }
  });
});
