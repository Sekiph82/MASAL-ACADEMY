// Takım Menajeri — kural testleri (GAME_CONTRACT.md §8 kapı 1).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-01-22';
const load = createRequire(import.meta.url);
const bot = load('../../../games/grade-06/G06-01-22/qa/l05-bot.cjs');
const recipes = load('../../../games/grade-06/G06-01-22/qa/l05-recipes.cjs');
const R = loadRules(ID);
const fresh = (seed = 1) => ({ _rng: 1, seed, turn: 0, log: [], ...R.init(seed, tools(seed)) });
const manifest = JSON.parse(readFileSync(join(gamesDir, ID, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(gamesDir, ID, 'game', 'i18n', 'tr.json'), 'utf8'));
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const good = (S: any) => { const g = R.goodActions(S); return R.actions(S).find((a: any) => g.has(a.id)); };
/** Verilen koşula kadar doğru oynar; olayları döndürür. */
function playUntil(S: any, stop: (S: any) => boolean) {
  const events: any[] = [];
  for (let n = 0; n < 2000 && !S.done && !stop(S); n++) { R.apply(S, good(S)); events.push(...S.events); }
  return events;
}
const goTo = (seed: number, li: number) => { const S = fresh(seed); S.unlocked = li; R.jumpTo(S, li); return S; };
const hits = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe(`${ID} kuralları`, () => {
  const pl = (id: string) => R.PLAYERS[id];
  const chances = (id: string, aim: number, pull: number) => {
    let made = 0, x = 11;
    const rn = () => (x = (x * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 300; i++) if (R.simulate(id, aim, pull, [(rn() + rn() - 1) * pl(id).da, (rn() + rn() - 1) * pl(id).dv]).made) made++;
    return made / 300;
  };
  const answer = (S: any, value: string) => { for (const d of value) act(S, d === ',' ? 'key-comma' : `key-${d}`); };
  const wrongOf = (S: any) => R.actions(S).find((a: any) => !a.idle && a.id !== 'hint' && !R.goodActions(S).has(a.id));

  it('atış beceri ister: el titremesi yüzünden aynı açı ve güç hep aynı sonucu vermez', () => {
    for (const id of R.IDS) {
      const p = chances(id, pl(id).best, pl(id).mid);
      expect(p, id).toBeGreaterThan(0.45);
      expect(p, id).toBeLessThan(0.92);
      expect(chances(id, pl(id).best, 2), id).toBeLessThan(0.1); // güç önemli
    }
    // açı da önemli: rahat güçle başka açıda giriş oranı değişir
    for (const id of R.IDS) expect(Math.abs(chances(id, 5, pl(id).mid) - chances(id, pl(id).best, pl(id).mid)), id).toBeGreaterThan(0.2);
  });

  it('aynı tohum aynı oyun, farklı tohum farklı', () => {
    expect(JSON.stringify(fresh(3))).toBe(JSON.stringify(fresh(3)));
    const data = (s: number) => JSON.stringify(goTo(s, 3).task.rows);
    expect(data(3)).not.toBe(data(4));
  });

  it('doğru eylemlerle bütün bölümler biter; 44 görev, hiçbir hata', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const S = fresh(seed);
      const events = playUntil(S, () => false);
      expect(R.status(S), `tohum ${seed}`).toBe('won');
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done.map((e) => e.payload.tasksTotal)).toEqual([3, 3, 3, 3, 7, 5, 5, 5, 5, 5]);
      expect(done.every((e) => e.payload.tasksIndependentCorrect === e.payload.tasksTotal)).toBe(true);
      expect(events.filter((e) => e.type === 'attempt' && !e.payload.correct)).toEqual([]);
      expect(S.mastery[`${ID}-L04`]).toBe(true);
    }
  });

  it('dürüstlük: eski kayıtlar atıştan önce sabit, çocuğun atışı neyse o yazılır', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const S = fresh(seed);
      let watched: { key: string; before: Record<string, string> } | null = null;
      for (let n = 0; n < 2000 && !S.done; n++) {
        const key = `${S.li}-${S.ti}-${S.variant}`;
        if (watched?.key !== key) watched = { key, before: Object.fromEntries(S.task.rows.map((r: any) => [r.p, JSON.stringify(r.shots ?? r.series)])) };
        const st = R.step(S), a = good(S);
        R.apply(S, a);
        if (`${S.li}-${S.ti}-${S.variant}` !== key) continue;
        for (const r of S.task.rows) {
          const now = r.shots ?? r.series, was = JSON.parse(watched.before[r.p]);
          expect(now.slice(0, was.length), `tohum ${seed} ${S.task.kind}`).toEqual(was); // eskiler değişmez, başa eklenmez
          if (st.k !== 'shoot') expect(now.length).toBeGreaterThanOrEqual(was.length);
        }
        if (a.id === 'mark-hit' || a.id === 'mark-miss') expect(S.task.rows.find((r: any) => r.p === st.p).shots.at(-1)).toBe(S.lastShot.made ? 1 : 0);
        if (a.id.startsWith('count-') && st.k === 'shoot') expect(S.task.rows.find((r: any) => r.p === st.p).series.at(-1)).toBe(Number(a.id.slice(6)));
        if (a.id.startsWith('pull-')) expect(R.simulate(S.lastShot.p, S.lastShot.aim, S.lastShot.pull, S.lastShot.dev).made).toBe(S.lastShot.made);
        watched.before = Object.fromEntries(S.task.rows.map((r: any) => [r.p, JSON.stringify(r.shots ?? r.series)]));
      }
    }
  }, 60_000);

  it('doğru cevap tek bir oyuncuda ya da hep "eşit"te toplanmaz', () => {
    const counts = new Map<string, Map<string, number>>();
    for (let seed = 1; seed <= 300; seed++) {
      const S = fresh(seed);
      for (let n = 0; n < 2000 && !S.done; n++) {
        const k = R.step(S).k;
        if ((k === 'compare' || k === 'line' || k === 'choose') && !S.waitGo) {
          const id = [...R.goodActions(S)][0] as string, key = `${S.task.kind}`;
          const who = id.slice(id.indexOf('-') + 1);
          const m = counts.get(key) ?? new Map<string, number>();
          m.set(who, (m.get(who) ?? 0) + 1); counts.set(key, m);
        }
        R.apply(S, good(S));
      }
    }
    for (const [kind, m] of counts) {
      const total = [...m.values()].reduce((a, b) => a + b, 0);
      for (const [who, v] of m) if (!['field'].includes(kind)) expect(v / total, `${kind} ${who}`).toBeLessThan(0.55);
    }
  }, 60_000);

  it('yanlış sayılan satır en büyük ya da en küçük olduğu için seçilemez', () => {
    let extreme = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const S = goTo(seed, 3);
      playUntil(S, (s) => R.step(s).k === 'audit');
      const v = S.task.rows.map((r: any) => S.task.filled[r.p]), bad = S.task.filled[S.task.bad];
      expect(bad).not.toBe((hits(R.row(S, S.task.bad).shots) * S.task.base) / R.row(S, S.task.bad).shots.length);
      if (bad >= Math.max(...v) || bad <= Math.min(...v)) extreme++;
    }
    expect(extreme / 300).toBeLessThan(0.65);
  });

  it('yanlış kayıt E_RECORD; aynı atış yeniden gösterilir ve görev temiz sayılmaz', () => {
    const S = fresh(2);
    act(S, `pull-${pl('diken').mid}`);
    act(S, S.lastShot.made ? 'mark-miss' : 'mark-hit');
    expect(S.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_RECORD' });
    expect(S.task.rows[0].shots).toHaveLength(0);
    expect(S.taskWrong).toBe(true);
    act(S, S.lastShot.made ? 'mark-hit' : 'mark-miss');
    expect(S.task.rows[0].shots).toEqual([S.lastShot.made ? 1 : 0]);
  });

  it('L02: canlı atışlar cevabı değiştirir; az atan oyuncu her zaman doğru cevap değil', () => {
    const seen = new Set<string>(), fewer = new Set<boolean>();
    for (let seed = 1; seed <= 300; seed++) {
      const S = goTo(seed, 1);
      const key = JSON.stringify(S.task.rows.map((r: any) => [r.shots, r.total]));
      playUntil(S, (s) => R.step(s).k === 'compare');
      const best = ([...R.goodActions(S)][0] as string).slice(5);
      seen.add(`${key}>${best === 'tie' ? 'tie' : S.task.rows.findIndex((r: any) => r.p === best)}`);
      if (best !== 'tie') { const other = S.task.rows.find((r: any) => r.p !== best); fewer.add(R.row(S, best).shots.length < other.shots.length); }
    }
    const byRecord = new Map<string, Set<string>>();
    for (const x of seen) { const [k, v] = x.split('>'); byRecord.set(k, (byRecord.get(k) ?? new Set()).add(v)); }
    expect([...byRecord.values()].some((v) => v.size > 1), 'aynı eski kayıt, farklı atış → farklı cevap').toBe(true);
    expect([...fewer].sort()).toEqual([false, true]);
  });

  it('karşılaştırmada yanlış: yalnız o adım yeni kayıtla yinelenir; sonucu görmeden sonraki göreve geçilmez', () => {
    let tried = false;
    for (let seed = 1; seed <= 60 && !tried; seed++) {
      const S = goTo(seed, 1);
      playUntil(S, (s) => R.step(s).k === 'compare');
      const [p, q] = R.step(S).p;
      const more = hits(R.row(S, p).shots) > hits(R.row(S, q).shots) ? p : q;
      if (R.goodActions(S).has(`pick-${more}`)) continue;
      tried = true;
      const id = R.taskId(S);
      act(S, `pick-${more}`);
      expect(R.taskId(S)).not.toBe(id);
      expect(R.step(S).k).toBe('compare');
      playUntil(S, (s) => s.waitGo);
      expect(R.actions(S).map((a: any) => a.id)).toEqual(['go', 'listen']);
      const feedback = S.feedback.key;
      act(S, 'go');
      expect(S.feedback.key).not.toBe(feedback);
      expect(S.feedback.key).toBe(`task.${S.task.kind}`);
    }
    expect(tried).toBe(true);
  });

  it('eşit olmayan kuleler E_UNEQUAL; her ortak kat kabul edilir', () => {
    const S = goTo(4, 1);
    playUntil(S, (s) => s.task.kind === 'pagesFair' && R.step(s).k === 'pages' && !s.waitGo);
    const [p, q] = R.step(S).p;
    if (R.row(S, p).shots.length !== R.row(S, q).shots.length) {
      act(S, 'check');
      expect(S.events[0].payload.errorCode).toBe('E_UNEQUAL');
    }
    playUntil(S, (s) => { const [x, y] = R.pageTotals(s); return x === y; });
    const [x] = R.pageTotals(S);
    if (x * 2 <= 60) for (const who of [p, q]) { const k = S.copies[who]; for (let i = 0; i < k; i++) act(S, `page-${who}`); }
    act(S, 'check');
    expect(S.events.find((e: any) => e.type === 'attempt').payload.correct).toBe(true);
  });

  it('seri kulesi: eşit değilken E_UNLEVEL; toplamı ortalama sanan E_MEAN_TOTAL; ortalama hep tam ya da buçuk', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const S = goTo(seed, 2);
      for (let n = 0; n < 500 && !S.done && S.li === 2; n++) {
        if (R.step(S).k === 'level') { const m = R.meanOf(R.row(S, R.step(S).p)); expect(Number.isInteger(m * 2), `tohum ${seed} ${m}`).toBe(true); }
        R.apply(S, good(S));
      }
    }
    const S = goTo(6, 2);
    playUntil(S, (s) => s.task.kind === 'meanHalf');
    act(S, 'check');
    expect(S.events[0].payload.errorCode).toBe('E_UNLEVEL');
    playUntil(S, (s) => R.step(s).k === 'mean');
    answer(S, String(hits(R.row(S, R.step(S).p).series)));
    act(S, 'check');
    expect(S.events[0].payload.errorCode).toBe('E_MEAN_TOTAL');
  });

  it('ortak sayı herkesin katı olmalı; farkı ekleyen E_CONVERT_ADD; dönüşüm kendiliğinden yazılmaz', () => {
    const S = goTo(8, 3);
    playUntil(S, (s) => s.task.kind === 'lastBuild');
    answer(S, '7'); act(S, 'check');
    expect(S.events[0].payload.errorCode).toBe('E_BASE');
    expect(S.task.filled).toBeUndefined();
    act(S, 'key-del'); answer(S, '40');
    const r = S.task.rows.find((x: any) => x.shots.length < 40);
    act(S, `focus-${r.p}`);
    answer(S, String(hits(r.shots) + 40 - r.shots.length));
    for (const o of S.task.rows) if (o !== r) { act(S, `focus-${o.p}`); answer(S, String((hits(o.shots) * 40) / o.shots.length)); }
    act(S, 'check');
    const codes = S.events.filter((e: any) => e.type === 'attempt').map((e: any) => e.payload.errorCode);
    expect(codes.at(-1)).toBe('E_CONVERT_ADD');
  });

  it('her bölüm oynanan bir maçla biter; maç sonucu benzetimden gelir', () => {
    for (let seed = 1; seed <= 30; seed++) for (let li = 0; li < 4; li++) {
      const S = goTo(seed, li);
      playUntil(S, (s) => s.ti === 2 && R.step(s).k === 'play');
      expect(S.task.steps.some((x: any) => x.k === 'play'), `L0${li + 1}`).toBe(true);
      expect(R.topOf(S.task, S.task.team)).toContain(S.chosen);
      const before = S.score;
      for (let k = 0; k < 9 && S.aim !== pl(S.chosen).best; k++) act(S, `aim-${pl(S.chosen).best}`);
      act(S, `pull-${pl(S.chosen).mid}`);
      expect(R.simulate(S.lastShot.p, S.lastShot.aim, S.lastShot.pull, S.lastShot.dev).made).toBe(S.lastShot.made);
      expect(S.score - before).toBe(S.lastShot.made ? 2 : 0);
    }
  });

  it('maçta yanlış seçim kabul edilir, yelpaze genişler, ilk atıştan önce oyuncu değiştirilir; tabela durur', () => {
    const S = goTo(5, 0);
    playUntil(S, (s) => R.step(s).k === 'choose');
    const rows = JSON.stringify(S.task.rows), sorted = [...S.task.rows].sort((a: any, b: any) => hits(a.shots) - hits(b.shots));
    const worst = sorted[0].p, best = S.task.best;
    act(S, `line-${worst}`);
    expect(S.events[0].payload).toMatchObject({ correct: false, errorCode: 'E_LESS' });
    expect(R.step(S).k).toBe('proof');
    act(S, 'proof-rate'); // doğru türde kart, ama yanlış oyuncu: rakip inanmaz
    expect(R.step(S).k).toBe('play');
    expect(S.guard).toBe(true);
    const wide = R.spreadOf(S, worst)[0];
    act(S, 'swap');
    expect(R.step(S).k).toBe('choose');
    expect(JSON.stringify(S.task.rows)).toBe(rows);
    act(S, `line-${best}`);
    act(S, 'proof-rate');
    expect(S.guard).toBe(false);
    expect(R.spreadOf(S, best)[0]).toBeLessThan(wide / 2);
    act(S, `aim-${pl(best).best}`);
    act(S, `pull-${pl(best).mid}`);
    expect(R.actions(S).some((a: any) => a.id === 'swap')).toBe(false);
    playUntil(S, (s) => s.completed[`${ID}-L01`]);
    expect(S.mastery[`${ID}-L01`]).toBe(false);
  });

  it('tabelada tek yanlış kutu: yalnız o kutu boşalır', () => {
    const S = goTo(3, 0);
    playUntil(S, (s) => s.task.kind === 'match1');
    const [a, b, c] = R.step(S).fields;
    answer(S, String(hits(R.row(S, a).shots)));
    act(S, `focus-${b}`); answer(S, String(hits(R.row(S, b).shots) + 1));
    act(S, `focus-${c}`); answer(S, String(hits(R.row(S, c).shots)));
    act(S, 'check');
    expect(S.events[0].payload.errorCode).toBe('E_COUNT');
    expect([S.values[a], S.values[b], S.values[c]]).toEqual([String(hits(R.row(S, a).shots)), '', String(hits(R.row(S, c).shots))]);
    expect(R.step(S).k).toBe('table');
  });

  it('L04 yanlış kanıt ya da not: yalnız o adım yinelenir, tablo yeniden yazılmaz', () => {
    for (const [kind, task] of [['proof', 'lastAudit'], ['proof', 'lastBuild'], ['limit', 'lastBuild']]) {
      const S = goTo(3, 3);
      playUntil(S, (s) => s.task.kind === task && R.step(s).k === kind);
      const chosen = S.chosen, id = R.taskId(S);
      act(S, R.actions(S).find((a: any) => a.id.startsWith(`${kind}-`) && !R.goodActions(S).has(a.id)).id);
      expect(R.step(S).k, `${task} ${kind}`).toBe(kind);
      expect(S.chosen).toBe(chosen);
      expect(R.taskId(S)).not.toBe(id);
      expect(S.task.best).toBe(chosen);
      for (const r of S.task.rows) expect(S.task.filled[r.p]).toBe((hits(r.shots) * S.task.base) / r.shots.length);
    }
  });

  it('kayıt nişandan ağır basar: iyi nişan kayda yakın, kötü nişan altında, hiçbir ayar üstünde değil', () => {
    const N = 400;
    for (const id of R.IDS) for (const strength of [0.375, 0.6, 0.875]) {
      const S = goTo(3, 0);
      playUntil(S, (s) => R.step(s).k === 'play');
      S.chosen = id; S.team = [id];
      S.task.rows = [{ p: id, shots: Array.from({ length: 40 }, (_, i) => (i < strength * 40 ? 1 : 0)) }];
      const rateOf = (aim: number, pull: number) => {
        let made = 0;
        for (let i = 0; i < N; i++) {
          const T = JSON.parse(JSON.stringify(S));
          T.rs = i * 7919 + 17; T.aim = aim; R.apply(T, { id: `pull-${pull}` });
          if (T.lastShot.made) made++;
        }
        return made / N;
      };
      const best = pl(id).best, mid = pl(id).mid, label = `${id} ${strength}`;
      const good = rateOf(best, mid);
      expect(Math.abs(good - strength), `${label} iyi nişan ${good}`).toBeLessThan(0.08);
      for (const [aim, pull] of [[best, mid - 1], [best, mid + 1], [best - 1, mid], [best + 1, mid]]) {
        const v = rateOf(aim, pull);
        expect(v, `${label} ${aim}/${pull} ${v}`).toBeLessThan(good - 0.005);
      }
      for (const [aim, pull] of [[best, mid - 3], [best, mid + 3], [1, 1], [5, 9]]) if (pull >= 1 && pull <= 9) expect(rateOf(aim, pull), `${label} ${aim}/${pull}`).toBeLessThan(Math.max(0.05, good * 0.75));
    }
  }, 180_000);

  it('"defter böyle sürerse" tekrarı maçtaki atışın olasılığıyla çekilir', () => {
    let sumAgain = 0, sumChance = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const S = goTo(seed, 3);
      playUntil(S, (s) => R.step(s).k === 'say');
      expect(S.match.chance).toBe(R.chanceOf(S, S.match.p, S.lastShot.aim, S.lastShot.pull));
      sumAgain += hits(S.match.again) / 20; sumChance += S.match.chance;
    }
    expect(Math.abs(sumAgain - sumChance) / 200).toBeLessThan(0.02);
  });

  it('maç durumu: iki atıcı seçilir ve sırayla atar; yorulan oyuncu seçilemez; kaçırsa da bölüm biter', () => {
    const two = goTo(4, 1);
    playUntil(two, (s) => s.task.kind === 'match2' && R.step(s).k === 'choose');
    act(two, `line-${R.topOf(two.task, 2)[0]}`);
    expect(R.step(two).k).toBe('choose');
    act(two, `line-${R.topOf(two.task, 2)[1]}`);
    act(two, 'proof-rate');
    const shooters: string[] = [];
    for (let i = 0; i < 4; i++) { shooters.push(two.chosen); act(two, 'pull-1'); }
    expect(shooters).toEqual([two.team[0], two.team[1], two.team[0], two.team[1]]);
    expect(two.feedback.key).toBe('fb.lose.good');
    act(two, 'go');
    expect(two.li).toBe(2);
    const rest = goTo(4, 2);
    playUntil(rest, (s) => s.task.kind === 'match3' && R.step(s).k === 'choose');
    const top = [...rest.task.rows].sort((a: any, b: any) => R.meanOf(b) - R.meanOf(a))[0].p;
    expect(rest.task.tired).toBe(top);
    expect(R.actions(rest).map((a: any) => a.id)).not.toContain(`line-${top}`);
    expect(R.actions(rest).filter((a: any) => a.id.startsWith('line-'))).toHaveLength(3);
    const last = goTo(4, 3);
    playUntil(last, (s) => s.task.kind === 'lastBuild' && R.step(s).k === 'play');
    expect([last.score, last.task.them]).toEqual([20, 21]);
  });

  it('yanlış kanıt kabul edilmiş gibi kalmaz: maç sonunda antrenör doğrusunu ister', () => {
    const S = goTo(3, 0);
    playUntil(S, (s) => R.step(s).k === 'proof');
    act(S, 'proof-w1');
    expect(S.guard).toBe(true);
    for (let i = 0; i < 3; i++) act(S, 'pull-1');
    expect(S.waitGo).toBe(false);
    expect(R.step(S)).toMatchObject({ k: 'proof', review: true });
    act(S, 'proof-w2');
    expect(R.step(S).k).toBe('proof');
    act(S, 'proof-rate');
    expect(S.waitGo).toBe(true);
    expect(S.feedback.key).toBe('fb.coach.count');
  });

  it('kayıt cümleleri: tek doğru, iki kalıp; yanlışı seçmek E_LENGTH / E_MISS', () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 80; seed++) {
      const S = goTo(seed, 3);
      playUntil(S, (s) => R.step(s).k === 'limit');
      const list = Object.values(S.task.claims) as any[];
      expect(list.filter((c) => c.ok)).toHaveLength(1);
      const lengths = new Map(S.task.rows.map((r: any) => [r.p, r.shots]));
      for (const c of list) {
        const truth = c.kind === 'rel' ? (c.less ? c.m < c.n : c.m > c.n) : (lengths.get(c.name) as number[]).filter((v) => !v).length === c.k;
        expect(truth, JSON.stringify(c)).toBe(c.ok);
      }
      expect(new Set(list.map((c) => c.kind)).size).toBe(1);
      kinds.add(S.task.claims.t.kind);
      const bad = S.task.limits.find((k: string) => k !== 't');
      S.events = [];
      const code = S.task.claims[bad].kind === 'rel' ? 'E_LENGTH' : 'E_MISS';
      act(S, `limit-${bad}`);
      expect(S.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe(code);
    }
    expect([...kinds].sort()).toEqual(['miss', 'rel']);
  });

  it('tekrar çocuğun kendi attığı kaydı silmez; iletiler yalnız ekrandaki oyuncuları anar', () => {
    const names = new Set([...R.IDS, 'kumlu', 'killi'].map((id: string) => R.nameOf(id)));
    let retries = 0;
    for (let seed = 1; seed <= 250; seed++) {
      const t = tools(seed * 13), S = fresh(seed);
      for (let n = 0; n < 1500 && !S.done; n++) {
        const mine = S.task.rows.filter((r: any) => r.live).map((r: any) => JSON.stringify(r));
        const task = `${S.li}-${S.ti}`, variant = S.variant;
        const a = n % 4 ? good(S) : t.pick(R.actions(S).filter((x: any) => x.id !== 'listen' && x.id !== 'hint'));
        R.apply(S, a);
        if (`${S.li}-${S.ti}` !== task) continue;
        if (S.variant !== variant) { retries++; for (const text of mine) { const was = JSON.parse(text), now = S.task.rows.find((r: any) => r.p === was.p), key = was.shots ? 'shots' : 'series'; expect(now?.live, `tohum ${seed} ${S.task.kind}`).toBe(true); expect(now[key].slice(0, was[key].length)).toEqual(was[key]); } }
        // L05'te dört oyuncu da hep sahada
        const here = new Set(S.task.hall ? R.IDS.map((p: string) => R.nameOf(p)) : S.task.rows.map((r: any) => R.nameOf(r.p)));
        for (const v of Object.values(S.feedback.vars || {})) for (const part of String(v).split(' ve ')) if (names.has(part)) expect(here, `tohum ${seed} ${S.feedback.key} ${part}`).toContain(part);
      }
    }
    expect(retries).toBeGreaterThan(100);
  }, 60_000);

  it('yeni bağlam görevi ipucusuzdur', () => {
    const S = goTo(2, 3);
    playUntil(S, (s) => s.task.kind === 'field');
    expect(R.actions(S).some((a: any) => a.id === 'hint')).toBe(false);
    expect(S.task.rows.map((r: any) => r.p).sort()).toEqual(['killi', 'kumlu']);
    const before = R.taskId(S);
    playUntil(S, (s) => R.step(s).k === 'compare');
    act(S, wrongOf(S).id);
    expect(R.taskId(S)).not.toBe(before);
  });

  it('seçmeli adımları sallayan, her bölümde en çok %5 olasılıkla ustalık alır', () => {
    const CHOICE = new Set(['compare', 'choose', 'line', 'proof', 'limit', 'say', 'audit']);
    const N = 400;
    for (let li = 0; li < 4; li++) {
      let mastered = 0;
      for (let seed = 1; seed <= N; seed++) {
        const S = goTo(seed, li), t = tools(seed * 977 + li);
        for (let n = 0; n < 400 && !S.completed[`${ID}-L0${li + 1}`]; n++) {
          const list = R.actions(S).filter((x: any) => !x.idle && x.id !== 'hint');
          R.apply(S, !S.waitGo && CHOICE.has(R.step(S).k) ? t.pick(list) : good(S));
        }
        if (S.mastery[`${ID}-L0${li + 1}`]) mastered++;
      }
      expect(mastered / N, `L0${li + 1}`).toBeLessThanOrEqual(0.06); // kuramsal en çok 1/27; 400 örnek payı
    }
  }, 120_000);

  it('yardımlı çözüm bağımsız sayılmaz; bağımsız bölümde en çok bir ipucu', () => {
    const S = goTo(5, 3);
    playUntil(S, (s) => s.task.kind === 'lastAudit');
    S.events = [];
    act(S, 'hint');
    expect(act(S, 'hint')).toBe(false);
    const events = playUntil(S, () => false);
    const done = events.find((e) => e.type === 'level_completed');
    expect(done.payload.tasksIndependentCorrect).toBe(done.payload.tasksTotal - 1);
    expect(S.mastery[`${ID}-L04`]).toBe(false);
  });

  it('rastgele oynayan ustalık alamaz; üretilen her hata kodu o bölümün listesinde', () => {
    const declared = new Map<string, Set<string>>(manifest.levels.map((l: any) => [l.levelId, new Set(l.errorCodes)]));
    const stray = new Set<string>(), seen = new Set<string>();
    let mastered = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const t = tools(seed * 31);
      for (let li = 0; li < 4; li++) {
        const S = goTo(seed, li);
        const events: any[] = [];
        for (let n = 0; n < 900 && !S.done && S.li === li; n++) {
          // yarı rastgele: derin adımlara da ulaşılsın
          const a = n % 3 ? good(S) : t.pick(R.actions(S).filter((x: any) => x.id !== 'listen'));
          R.apply(S, a);
          for (const e of S.events) if (e.type === 'attempt' && e.payload.errorCode) { seen.add(e.payload.errorCode); if (!declared.get(e.payload.levelId)?.has(e.payload.errorCode)) stray.add(`${e.payload.levelId}:${e.payload.errorCode}`); }
        }
        const R2 = goTo(seed, li);
        for (let n = 0; n < 1500 && !R2.done && R2.li === li; n++) { R.apply(R2, t.pick(R.actions(R2).filter((x: any) => x.id !== 'listen'))); events.push(...R2.events); }
        if (li === 3 && R2.mastery[`${ID}-L04`]) mastered++;
      }
    }
    expect([...stray]).toEqual([]);
    expect(mastered).toBe(0);
    expect(seen.size).toBeGreaterThan(14);
  }, 60_000);

  it('adlara gelen ekler ünlü uyumuna uyar; metinlerde elle yazılmış ek yok', () => {
    const want: Record<string, string> = { Diken: 'Diken’in Diken’i Diken’e Diken’de', Sırık: 'Sırık’ın Sırık’ı Sırık’a Sırık’ta', Kömür: 'Kömür’ün Kömür’ü Kömür’e Kömür’de', Zıpır: 'Zıpır’ın Zıpır’ı Zıpır’a Zıpır’da', Elma: 'Elma’nın Elma’yı Elma’ya Elma’da' };
    for (const [name, forms] of Object.entries(want)) expect(['gen', 'acc', 'dat', 'loc'].map((c) => R.ek(name, c)).join(' ')).toBe(forms);
    for (const [key, text] of Object.entries(tr)) expect(text as string, key).not.toMatch(/\}[’'][a-zçğıöşü]/);
  });

  it('önizleme noktaları potaya varmaz: sonucu olasılık belirler', () => {
    const S = goTo(3, 0);
    playUntil(S, (s) => R.step(s).k === 'play');
    for (const id of S.task.rows.map((r: any) => r.p)) for (let aim = 1; aim <= 5; aim++) for (let pull = 1; pull <= 9; pull++) {
      S.chosen = id;
      for (const path of R.previewPaths(S, id, aim, pull)) for (const [x] of path) expect(x).toBeLessThan(700);
    }
  });

  it('karşılaştırma tekrarı hep yeni veri getirir; son seçimde doğru oyuncu sabit kalmaz', () => {
    const answers = new Set<string>(); let changed = 0, lines = 0;
    for (let seed = 1; seed <= 150; seed++) {
      for (const li of [0, 2]) {
        const S = goTo(seed, li);
        playUntil(S, (s) => R.step(s).k === 'compare');
        const before = S.task.rows.map((r: any) => JSON.stringify(r.shots ?? r.series));
        const wrong = R.actions(S).find((a: any) => a.id.startsWith('pick-') && !R.goodActions(S).has(a.id)).id;
        act(S, wrong);
        S.task.rows.forEach((r: any, i: number) => {
          const now = r.shots ?? r.series, was = JSON.parse(before[i]);
          expect(now.length).toBeGreaterThan(was.length);
          expect(now.slice(0, was.length)).toEqual(was);
        });
        if (li === 0) answers.add([...R.goodActions(S)][0] === 'pick-tie' ? 'tie' : 'player');
      }
      const L = goTo(seed, 3);
      playUntil(L, (s) => R.step(s).k === 'line');
      const best = L.task.best;
      act(L, R.actions(L).find((a: any) => a.id.startsWith('line-') && !R.goodActions(L).has(a.id)).id);
      lines++; if (L.task.best !== best) changed++;
    }
    expect([...answers].sort()).toEqual(['player', 'tie']);
    expect(changed / lines).toBeGreaterThan(0.6);
  });

  it('kör kurallar (en uzun, en kısa, ilk, en büyük/küçük/ortanca sayı, sözcük) şansı geçmez', () => {
    const res: Record<string, [number, number]> = {};
    const fill = (key: string, v: any) => (tr[key] as string).replace(/\{(\w+)\}/g, (_, k) => {
      const m = k.match(/^(.*)_(gen|acc|dat|loc)$/);
      return String(m ? R.ek(v[m[1]], m[2]) : v[k]);
    });
    const cardsOf = (S: any) => {
      const k = R.step(S).k, t = S.task;
      if (k === 'proof') return t.proofs.map((id: string) => {
        const v = t.cards[id], ids = t.cardIds, mode = t.steps[0].mode;
        const vars = { N: t.cardN, name: R.nameOf(ids[0]), x: R.fmt(v[0]), other: R.nameOf(ids.at(-1)), y: R.fmt(v.at(-1)), name2: ids.length > 2 ? R.nameOf(ids[1]) : '', x2: ids.length > 2 ? R.fmt(v[1]) : '' };
        return { ok: id === 'rate', num: v[0], text: fill(mode === 'mean' ? 'proof.card.mean' : ids.length > 2 ? 'proof.card.two' : 'proof.card', vars) };
      });
      if (k === 'limit') return t.limits.map((id: string) => { const c = t.claims[id]; return { ok: c.ok, num: c.kind === 'rel' ? c.m : c.k, text: fill(`claim.${c.kind}${t.kind === 'field' ? '.field' : ''}`, R.claimVars(c)) }; });
      if (k === 'say') return t.says.map((id: string) => ({ ok: id === 'ok', num: t.sayCards[id], text: fill('say.card', { h: S.match.h, n: S.match.n, k: t.sayCards[id] }) }));
      return null;
    };
    const rnd = (() => { let x = 5; return () => (x = (x * 48271) % 2147483647) / 2147483647; })();
    const by = (list: any[], score: (c: any) => number) => { const top = Math.max(...list.map(score)); const best = list.filter((c) => score(c) === top); return best[Math.floor(rnd() * best.length)]; };
    const rules: Record<string, (c: any[]) => any> = {
      uzun: (c) => by(c, (x) => x.text.length), kisa: (c) => by(c, (x) => -x.text.length), ilk: (c) => c[0],
      buyuk: (c) => by(c, (x) => x.num), kucuk: (c) => by(c, (x) => -x.num),
      ortanca: (c) => [...c].sort((a, b) => a.num - b.num)[1],
      sozcuksuz: (c) => by(c, (x) => (/kesin|tam |hiçbir|güvenil|kaçır/i.test(x.text) ? 0 : 1)),
      sozcuklu: (c) => by(c, (x) => (/atışta \d|seri başına|kaçır|güvenil/i.test(x.text) ? 1 : 0)),
    };
    for (let seed = 1; seed <= 500; seed++) for (let li = 0; li < R.LEVELS.length; li++) {
      const S = goTo(seed, li);
      for (let n = 0; n < 600 && !S.completed[`${ID}-L${String(li + 1).padStart(2, '0')}`]; n++) {
        const c = S.waitGo ? null : cardsOf(S);
        if (c) {
          expect(c.filter((x: any) => x.ok)).toHaveLength(1);
          for (const [name, rule] of Object.entries(rules)) { const key = `${S.task.kind} ${R.step(S).k} ${name}`; res[key] ??= [0, 0]; res[key][0] += rule(c).ok ? 1 : 0; res[key][1]++; }
        }
        R.apply(S, good(S));
      }
    }
    const bad = Object.entries(res).filter(([, [a, b]]) => a / b > 1 / 3 + 0.12).map(([k, [a, b]]) => `${k} ${(a / b).toFixed(2)}`);
    expect(bad).toEqual([]);
  }, 180_000);

  it('erişilebilen her metin anahtarı tr.json içinde', () => {
    const missing = new Set<string>();
    const need = (k: string) => { if (!(k in tr)) missing.add(k); };
    for (let seed = 1; seed <= 25; seed++) {
      const t = tools(seed), S = fresh(seed);
      for (let n = 0; n < 1500 && !S.done; n++) {
        for (const h of [1, 2, 3]) need(R.hintKey({ ...S, taskHint: h }));
        const a = n % 3 ? good(S) : t.pick(R.actions(S).filter((x: any) => x.id !== 'listen'));
        R.apply(S, a);
        need(S.feedback.key);
      }
    }
    for (const c of Object.keys(R.ERROR_TO_LEVEL)) if (!Object.keys(tr).some((k) => k.startsWith('why.') && k.includes(c))) missing.add(`why.${c}`);
    expect([...missing]).toEqual([]);
  }, 60_000);

  // ---------------- L05–L10
  /** Doğru oynanan bir sezonda her adımın durumu için bir kez çağrılır. */
  function walk(seed: number, seen: (S: any, st: any) => void) {
    const S = goTo(seed, 4);
    let last = '';
    for (let n = 0; n < 6000 && !S.done; n++) {
      const sig = `${S.li}-${S.ti}-${S.si}`;
      if (sig !== last && !S.waitGo) { last = sig; seen(S, R.step(S)); }
      R.apply(S, good(S));
    }
    expect(S.done, `tohum ${seed}`).toBe(true);
  }
  const clone = (S: any) => JSON.parse(JSON.stringify(S));
  const must = (S: any, id: string) => expect(act(S, id), `${S.task.kind} ${R.step(S).k} ${id}`).toBe(true);
  /** Adımı dokunuşlarla yanlış bitirir. */
  function spoil(S: any) {
    const st = R.step(S), k = st.k, start = S.si;
    if (k === 'hall') {
      // atış isteyen kavgada tahmin, defterlikte yanlış sayfa, bakılacak iddiada yanlış oyuncu
      if (S.h.phase === 'race') { must(S, 'raced'); must(S, `line-${st.who.find((p: string) => p !== st.best)}`); }
      else if (st.kind === 'page') must(S, `note-${st.pages.findIndex((n: any) => n.code)}`);
      else if (st.kind === 'match') { must(S, `sel-${st.best}`); must(S, `spot-${R.season.hall.ZONES.find((z: string) => z !== st.open)}`); must(S, 'run'); }
      else { must(S, `sel-${st.kind === 'look' ? st.claimants.find((p: string) => p !== st.target) : st.who[0]}`); must(S, 'coach'); }
    } else if (k === 'court') {
      while (R.goodActions(S).values().next().value !== 'run') R.apply(S, good(S));
      must(S, `sel-${st.need.who[0]}`); must(S, 'spot-bench'); must(S, 'run');
    } else if (k === 'watch') {
      // sıra önemsizdir; yanlış defter = bölge sayıları tutmaz (hepsi tek bölgeye yazılır)
      while (R.step(S).k === 'watch') must(S, 'rec-far');
    } else if (k === 'guard') {
      const top = R.season.topZones(st.seq);
      // üçü eşitse tek bölgeyi savunmak yanlıştır; yoksa en sık olmayanlar da seçilir
      for (const z of R.season.SPOTS) if (top.length === 0 ? z === 'far' : top.length === 3 || !top.includes(z)) must(S, `zone-${z}`);
      must(S, 'run');
    } else if (k === 'wall') {
      st.walls.forEach((w: any, i: number) => w.v.forEach((v: number, n: number) => must(S, `col-${i}-${n || i ? v : (v + 1) % 6}`)));
      must(S, 'run');
    } else if (k === 'stem') {
      st.sets.forEach((w: any, i: number) => w.v.forEach((v: number, n: number) => must(S, `stem-${i}-${n || i ? Math.floor(v / 10) : (Math.floor(v / 10) + 1) % 5}`)));
      must(S, 'run');
    } else if (k === 'beam') {
      const want = st.mode === 'add' ? st.answer : st.target;
      must(S, `at-${want >= 5 ? (want - 2) * 2 : (want + 2) * 2}`); must(S, 'run');
    } else must(S, `line-${R.season.candidates(S).find((p: string) => p !== st.best)}`);
    return start;
  }

  it('L05–L10: 32 ayrı görev; her adımda yanlış yol kendi kodunu yazar, açıklar ve yeni veriyle aynı görevi getirir', () => {
    const kinds = new Set<string>(); const steps = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) walk(seed, (S, st) => {
      if (st.k === 'play') return;
      kinds.add(S.task.kind); steps.add(st.k);
      expect(tr[`task.${S.task.kind}`], S.task.kind).toBeTruthy();
      const copy = clone(S), ti = copy.ti, li = copy.li, data = JSON.stringify(copy.task.steps);
      const events: any[] = [];
      spoil(copy); events.push(...copy.events);
      for (let n = 0; n < 200 && !copy.waitGo; n++) { R.apply(copy, good(copy)); events.push(...copy.events); }
      const wrong = events.filter((e) => e.type === 'attempt' && !e.payload.correct);
      expect(wrong.length, `${S.task.kind} ${st.k}`).toBeGreaterThan(0);
      for (const e of wrong) expect(R.ERROR_TO_LEVEL[e.payload.errorCode], e.payload.errorCode).toBeTruthy();
      expect(tr[copy.feedback.key], `${S.task.kind} ${copy.feedback.key}`).toBeTruthy();
      expect(copy.feedback.tone, `${S.task.kind} ${copy.feedback.key}`).toBe('warn');
      // açıklamada doldurulmamış yer kalmaz
      for (const [, name] of (tr[copy.feedback.key] as string).matchAll(/\{(\w+)\}/g)) expect(copy.feedback.vars?.[name.replace(/_(gen|acc|dat|loc)$/, '')], `${copy.feedback.key} {${name}}`).toBeDefined();
      must(copy, 'go');
      // öğrenmeli bölümde (L05–L07) sıradaki iş başka bir durumdandır
      if (R.learns(li)) { expect([copy.li, copy.si, copy.ti !== ti]).toEqual([li, 0, true]); return; }
      expect([copy.li, copy.ti, copy.si], `${S.task.kind} ilerlememeli`).toEqual([li, ti, 0]);
      // nadiren iki kurulum aynı çıkabilir (küçük uzay); bir sonrakinde değişir
      if (JSON.stringify(copy.task.steps) === data) { spoil(copy); for (let n = 0; n < 200 && !copy.waitGo; n++) R.apply(copy, good(copy)); must(copy, 'go'); expect(JSON.stringify(copy.task.steps), S.task.kind).not.toBe(data); }
    });
    expect(kinds.size).toBe(29);
    expect([...steps].sort()).toEqual(['beam', 'court', 'guard', 'hall', 'stem', 'wall', 'watch', 'who']);
  }, 180_000);

  it('L07: bir, iki ve üç bölge eşitliğinde doğru olan her savunma, her dokunuş sırasıyla kabul edilir; ötekiler edilmez', () => {
    const SP = R.season.SPOTS as string[];
    const orders: string[][] = [[]];
    for (const a of SP) { orders.push([a]); for (const b of SP) if (b !== a) { orders.push([a, b]); for (const c of SP) if (c !== a && c !== b) orders.push([a, b, c]); } }
    const sizes = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) walk(seed, (S, st) => {
      if (st.k !== 'guard') return;
      const top: string[] = R.season.topZones(st.seq), want = [...(top.length ? top : SP)].sort().join();
      sizes.add(want.split(',').length);
      for (const order of orders.slice(1)) {
        const c = clone(S); c.rec = st.seq.slice().reverse(); c.guards = [];
        for (const z of order) must(c, `zone-${z}`);
        must(c, 'run');
        expect(!c.task.failed, `${st.seq} ${order}`).toBe([...order].sort().join() === want);
      }
      const sp = clone(S); sp.rec = st.seq.slice(); must(sp, 'spread');
      expect(!sp.task.failed, `${st.seq} yay`).toBe(want.split(',').length === 3);
    });
    expect([...sizes].sort()).toEqual([1, 2, 3]);
  }, 180_000);

  it('L05: gereksiz yeniden atış eskileri silmez, toplamla yargılanır, iş ilk denemede çözülmüş sayılmaz', () => {
    const H = R.season.hall; let turned = 0, ties = 0, n = 0;
    for (let seed = 1; seed <= 600; seed++) {
      const S = goTo(seed, 4);
      playUntil(S, (s) => R.step(s).kind === 'page');
      const st = R.step(S), old = st.who.map((p: string) => S.nb[p][st.open].slice());
      expect(old[0].length).toBe(old[1].length);
      for (const id of [`sel-${st.who[0]}`, `sel-${st.who[1]}`, `spot-${st.open}`, `m-${st.measure}`, 'run']) if (id !== `m-${S.h.measure}`) must(S, id);
      st.who.forEach((p: string, i: number) => expect(S.nb[p][st.open].slice(0, old[i].length), `${seed}`).toEqual(old[i]));
      const total = st.who.map((p: string) => H.value(S.nb[p][R.step(S).open], st.measure));
      expect(S.h.sum.rows.map((r: any) => r.total)).toEqual(total);
      const better = total[0] === total[1] ? null : st.who[(st.measure === 'time' ? total[0] < total[1] : total[0] > total[1]) ? 0 : 1];
      expect(R.step(S).best, `${seed}`).toBe(better);
      expect(S.taskWrong).toBe(true);
      n++; if (S.h.sum.turned) turned++; if (!better) ties++;
      must(S, 'raced'); must(S, better ? `line-${better}` : 'tie');
      expect(S.task.failed).toBeFalsy();
      expect(S.feedback.key.startsWith(S.h.sum.turned ? 'fb.h.dup.turn' : 'fb.h.dup'), S.feedback.key).toBe(true);
      const correct = S.run.correct; must(S, 'go'); expect(S.run.correct).toBe(correct);
    }
    expect(turned).toBeGreaterThan(0); expect(ties).toBeGreaterThan(0);
    if (process.env.BLIND) console.log({ n, turned, ties });
  }, 120_000);

  it('L05–L07: yardımsız çözülmeyen iş aynı bölümde yeni verilerle döner; bölüm hepsi öğrenilmeden bitmez', () => {
    for (const li of [4, 5, 6]) for (const how of ['yanlış', 'ipucu']) for (const seed of [1, 2, 3, 4]) {
      const S = goTo(seed, li), id = R.LEVELS[li].id, count = R.LEVELS[li].count, first = S.ti, data = JSON.stringify(S.task.steps);
      if (how === 'yanlış') { spoil(S); while (!S.waitGo) R.apply(S, good(S)); } else { must(S, 'hint'); while (!S.waitGo) R.apply(S, good(S)); }
      must(S, 'go');
      let seen = 1, again = false;
      for (let n = 0; n < 3000 && S.li === li; n++) {
        if (S.waitGo) { seen++; expect(S.mastery[id]).toBeFalsy(); if (S.ti === first && JSON.stringify(S.task.steps) !== data) again = true; }
        R.apply(S, good(S));
      }
      expect(again, `${id} ${how} ${seed}`).toBe(true);
      expect(seen).toBeGreaterThan(count);
      expect([S.li, S.completed[id], S.mastery[id]], `${id} ${how} ${seed}`).toEqual([li + 1, true, true]);
    }
  }, 180_000);

  it('L05–L07: bir turda en çok on iş; koç kuralı söyler, kalan işler sonraki turda gelir; kayıtlar yaşar', () => {
    for (const li of [4, 5, 6]) {
      const S = goTo(5, li), id = R.LEVELS[li].id;
      let built = 1, rested = 0;
      for (let n = 0; n < 40 && !rested; n++) {
        must(S, 'hint'); while (!S.waitGo) R.apply(S, good(S)); must(S, 'go');
        if (String(S.feedback.key).startsWith('fb.rest.')) rested = built; else built++;
        expect(S.li).toBe(li);
      }
      expect(rested).toBe(10);
      expect(S.owed[id].todo.length).toBeGreaterThan(0);
      // başka bölüme gidip dönmek borcu silmez
      const back = JSON.parse(JSON.stringify(S)); R.jumpTo(back, 0); R.jumpTo(back, li);
      expect(back.owed[id].todo).toEqual(S.owed[id].todo);
      for (let n = 0; n < 3000 && back.li === li; n++) R.apply(back, good(back));
      expect([back.completed[id], back.mastery[id]]).toEqual([true, true]);
      // eski kayıt: borç listesi yok, bölümün ortasında
      const old = goTo(5, li);
      while (!old.waitGo) R.apply(old, good(old)); must(old, 'go');
      spoil(old); delete old.owed; old.run.correct = 0; old.run.total = 1;
      for (let n = 0; n < 3000 && old.li === li; n++) R.apply(old, good(old));
      expect([old.li, old.completed[id]], id).toEqual([li + 1, true]);
    }
  }, 180_000);

  it('L06: yanlıştan sonra gelen plan da dörtte bir sağlamdır; bozuk planı kaçıran hep “yaptır” diyerek bölümü bitiremez', () => {
    let after = 0, sound = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const S = goTo(seed, 5);
      spoil(S); while (!S.waitGo) R.apply(S, good(S)); must(S, 'go');
      const x = R.step(S);
      if (x.k !== 'court' || S.task.kind === 'fixMatch') continue;
      after++; if (!R.season.planFault(x, x.init, x.note)) sound++;
    }
    expect(sound / after).toBeGreaterThan(0.17);
    expect(sound / after).toBeLessThan(0.34);
    let done = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const S = goTo(seed, 5);
      for (let n = 0; n < 200 && S.li === 5; n++) {
        const ids = R.actions(S).map((a: any) => a.id);
        const id = S.waitGo ? 'go' : ids.includes('run') ? 'run' : ids.find((v: string) => v.startsWith('line-'))!;
        if (!id) break;
        must(S, id);
      }
      if (S.completed[R.LEVELS[5].id]) done++;
    }
    if (process.env.BLIND) console.log({ sound: sound / after, blindRunDone: done });
    expect(done / 200).toBeLessThanOrEqual(0.02);
  }, 180_000);

  it('gösterilen hiçbir parça bütününden büyük değildir; sayaçtaki toplam kayıttan gelir (bütün bölümler, çok tohum)', () => {
    const H = R.season.hall, view = readFileSync(join(gamesDir, ID, 'game', 'hall-view.js'), 'utf8');
    expect(view).not.toMatch(/\/10\b|'10'|k < 10/); // görünümde sabit toplam kalmadı
    const bad: string[] = [];
    let long = 0, pages = 0;
    const look = (S: any, where: string) => {
      const x = S.task?.steps?.[S.si];
      if (x?.k !== 'hall') return;
      const scene = H.scene(S);
      for (const pg of x.pages || []) for (const r of pg.rows) {
        const d = H.pageDisc(r);
        pages += 1;
        if (d.n > 10) long += 1;
        if (d.n !== r.n || (pg.m !== 'time' && d.v > d.n)) bad.push(`${where} sayfa ${d.v}/${d.n}`);
      }
      for (const row of scene.table || []) row.counts.forEach((v: number, i: number) => { if (v > row.shots[i]) bad.push(`${where} tablo ${v}/${row.shots[i]}`); });
      for (const r of S.h?.sum?.rows || []) if (r.oldN > r.n || (x.measure !== 'time' && (r.old > r.oldN || r.add > r.n - r.oldN || r.total > r.n))) bad.push(`${where} toplam`);
      for (const r of S.h?.ran?.rows || []) if (H.disc(r.shots, 'basket').v > r.shots.length) bad.push(`${where} atış`);
      for (const m of String(R.ek ? JSON.stringify(S.feedback?.vars || {}) : '').matchAll(/(\d+) atışta (\d+) (?:isabet|kez)/g)) if (+m[2] > +m[1]) bad.push(`${where} cümle ${m[0]}`);
    };
    for (let seed = 1; seed <= 60; seed++) {
      let x = seed * 7919;
      const rn = (n: number) => (x = (x * 48271) % 2147483647) % n;
      for (let li = 0; li < 10; li++) {
        const S = goTo(seed, li);
        for (let n = 0; n < 260 && !S.done && S.li === li; n++) {
          look(S, `tohum ${seed} L${li + 1}`);
          const all = R.actions(S).filter((a: any) => !a.idle && a.id !== 'hint');
          if (!all.length) break;
          const notes = all.filter((a: any) => a.id.startsWith('note-'));
          R.apply(S, li === 4 && notes.length && !rn(3) ? notes[rn(notes.length)] : rn(100) < 75 ? good(S) : all[rn(all.length)]);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 5)).toEqual([]);
    expect(pages).toBeGreaterThan(1000);
    expect(long, 'yirmi atışlık sayfalar da sınandı').toBeGreaterThan(50);
  });

  /** Bölümü bir oyuncu modeliyle oynar; kaç işte ustalık aldığını döndürür (alamazsa Infinity). */
  const jobs = (li: number, seed: number, play: (S: any) => void, limit: number) => {
    const S = goTo(seed, li);
    for (let n = 1; n <= limit; n++) {
      play(S);
      if (!S.waitGo) return Infinity;
      must(S, 'go');
      if (S.li !== li) return n;
    }
    return Infinity;
  };
  const dice = (seed: number) => { let x = seed * 48271 + 7; return (n: number) => (x = (x * 48271) % 2147483647) % n; };
  const taps = (rn: (n: number) => number) => (S: any) => {
    for (let n = 0; n < 400 && !S.waitGo; n++) {
      const all = R.actions(S).filter((a: any) => !a.idle && a.id !== 'hint' && !a.id.startsWith('key-'));
      R.apply(S, all[rn(all.length)]);
    }
  };

  it('L05–L07: kör oyun 40 işte seyrek ustalık alır (kurulumu bilen “hep A” ≈%5, ötekiler 0)', () => {
    const rate = (li: number, make: (seed: number) => (S: any) => void, seeds: number) => {
      let won = 0;
      for (let seed = 1; seed <= seeds; seed++) if (jobs(li, seed, make(seed), 40) < Infinity) won++;
      return won / seeds;
    };
    const rows: Record<string, number> = {};
    for (const li of [4, 5, 6]) rows[`L${li + 1} rastgele dokunuş`] = rate(li, (seed) => taps(dice(seed)), 300);
    for (const [name, bot] of Object.entries(recipes.BOTS as Record<string, any>)) {
      rows[`L5 ${name}`] = rate(4, (seed) => { const rest = taps(dice(seed)); return (S) => { bot(S); rest(S); }; }, 300);
    }
    // planı okumadan hep “yaptır”; atışları izlemeden yazıp hep bütün bölgeleri kapat
    rows['L6 hep yaptır'] = rate(5, (seed) => { const rest = taps(dice(seed)); return (S) => { for (let n = 0; n < 20 && !S.waitGo; n++) { const ids = R.actions(S).map((a: any) => a.id); const id = ids.includes('run') ? 'run' : ids.find((v: string) => v.startsWith('line-')); if (!id) break; must(S, id); } rest(S); }; }, 300);
    rows['L7 rastgele yaz, hep yay'] = rate(6, (seed) => { const rn = dice(seed); return (S) => { for (let n = 0; n < 40 && !S.waitGo; n++) { const ids = R.actions(S).map((a: any) => a.id); must(S, ids.includes('spread') ? 'spread' : `rec-${R.season.SPOTS[rn(3)]}`); } }; }, 300);
    if (process.env.BLIND) console.log(rows);
    for (const [name, v] of Object.entries(rows)) expect(v, name).toBeLessThan(name === 'L5 hep “A haklı”' ? 0.065 : 0.01);
  }, 180_000);

  it('L05–L07: %30 yanlış yapan çocuk takılmaz; bir turda en çok on iş', () => {
    const stats: Record<string, number[]> = {};
    for (const li of [4, 5, 6]) {
      const counts = Array.from({ length: 400 }, (_, i) => {
        const rn = dice(i + 1);
        return jobs(li, i + 1, (S) => { if (rn(100) < 30) { S.task.failed = true; S.taskWrong = true; } while (!S.waitGo) R.apply(S, good(S)); }, 400);
      }).sort((a, b) => a - b);
      stats[`L${li + 1}`] = [counts[200], counts[360], counts[399]];
      expect(counts[200], `L${li + 1} ortanca`).toBeLessThanOrEqual(13);
      expect(counts[360], `L${li + 1} en zor onda bir`).toBeLessThanOrEqual(27);
      expect(counts[399], `L${li + 1} en uzun`).toBeLessThan(Infinity);
      expect(counts[200], `L${li + 1} ortanca`).toBeLessThanOrEqual(30);
    }
    if (process.env.BLIND) console.log('ortanca, %90, en çok', stats);
  }, 180_000);

  it('L05–L07: yanlıştan sonra başka durum gelir; iki yanlışta koçla iş yapılır ve sayılmaz; tekrarın nedeni söylenir', () => {
    for (const li of [4, 5, 6]) {
      const S = goTo(3, li), id = R.LEVELS[li].id;
      const wrong = () => { S.task.failed = true; S.taskWrong = true; while (!S.waitGo) R.apply(S, good(S)); const was = S.ti; must(S, 'go'); expect(S.ti).not.toBe(was); };
      wrong(); expect([S.guide, S.feedback.key]).toEqual([false, 'fb.another']);
      wrong(); expect([S.guide, S.feedback.key]).toEqual([true, `fb.guide.${id.slice(-3)}`]);
      while (!S.waitGo) R.apply(S, good(S)); must(S, 'go');
      expect([S.guide, S.feedback.key, S.owed[id].win]).toEqual([false, 'fb.why.guided', [0, 0, 0.5]]);
      while (!S.waitGo) R.apply(S, good(S)); must(S, 'go');
      expect(S.owed[id].win).toEqual([0, 0, 0.5, 1]);
      must(S, 'hint'); while (!S.waitGo) R.apply(S, good(S)); must(S, 'go');
      expect([S.feedback.key, S.owed[id].win]).toEqual(['fb.why.hint', [0, 0, 0.5, 1, 0]]);
    }
    // defterde hazır cevap varken yeniden atmak: yanlış değil, ama sayılmaz ve söylenir
    const S = goTo(3, 4);
    for (let n = 0; n < 400 && R.step(S).kind !== 'page'; n++) R.apply(S, good(S));
    const x = R.step(S), before = [...S.owed[R.LEVELS[4].id].win];
    for (const v of [...x.who.map((p: string) => `sel-${p}`), `spot-${x.open}`, ...(S.h.measure === x.measure ? [] : [`m-${x.measure}`]), 'run']) must(S, v);
    while (!S.waitGo) R.apply(S, good(S)); must(S, 'go');
    expect([S.feedback.key, S.owed[R.LEVELS[4].id].win]).toEqual(['fb.why.needless', before]);
  }, 60_000);

  it('L05: cümlelerde oran yazımı ve sayıya ek yoktur; her hücre “N atışta …” diye yazılır', () => {
    const H = R.season.hall, bad = /\d\s*\/\s*\d|\d[’'][dt][ae]/;
    const text = (S: any) => { const f = S.feedback; return String(tr[f.key] ?? f.key).replace(/\{(\w+)\}/g, (_, k) => String(f.vars?.[k])); };
    let sentences = 0, long = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const S = goTo(seed, 4);
      for (let n = 0; n < 500 && S.li === 4; n++) {
        const st = R.step(S);
        // her sayfa işinde yeniden attırılır: hücreler 20 ve 30 atışa uzar
        if (!S.waitGo && st.kind === 'page' && S.h.phase === 'set' && !S.h.who.length) {
          for (const id of [`sel-${st.who[0]}`, `sel-${st.who[1]}`, `spot-${st.open}`, `m-${st.measure}`, 'run']) if (id !== `m-${S.h.measure}`) must(S, id);
          continue;
        }
        if (!S.waitGo && st.kind === 'match' && st.who.length > 1) {
          const c = clone(S), p = st.who.find((q: string) => q !== st.best)!;
          for (const id of [`sel-${p}`, `spot-${st.open}`, 'run']) must(c, id);
          expect(text(c), `${seed}`).not.toMatch(bad); sentences++;
        }
        R.apply(S, good(S)); expect(text(S), `${seed} ${S.feedback.key}`).not.toMatch(bad); sentences++;
      }
      for (const p of Object.values(S.nb || {}) as any[]) for (const row of Object.values(p) as any[]) for (const m of H.MEASURES) { const line = H.tally(H.value(row, m), row.length, m); expect(line).not.toMatch(bad); expect(line.startsWith(`${row.length} atışta `)).toBe(true); if (row.length > 10) long++; }
    }
    expect(long).toBeGreaterThan(100);
    for (const [k, v] of Object.entries(tr) as [string, string][]) expect(v, k).not.toMatch(/\{(v|lv|bv)\}\s*(saniye|sn\b)|[’']d[ae] \{(v|lv|bv)\}|\{(v|lv|bv)\}\s*\/|\/\s*\{(v|lv|bv)\}/);
  }, 180_000);

  it('ustalık: yanlışlı ya da ipuçlu turda verilmez; bölüm yeni verilerle temiz oynanınca verilir', () => {
    const finish = (S: any, li: number) => { for (let n = 0; n < 3000 && S.li === li && !S.done; n++) R.apply(S, good(S)); };
    // L05–L07 ayrı kuralla (aşağıda): kaçan iş aynı bölümde geri gelir
    for (const li of [7, 9]) {
      const S = goTo(3, li), id = R.LEVELS[li].id, data = JSON.stringify(S.task.steps);
      spoil(S); while (!S.waitGo) R.apply(S, good(S)); must(S, 'go');
      finish(S, li);
      expect([S.completed[id], S.mastery[id]], id).toEqual([true, false]);
      R.jumpTo(S, li);
      expect(JSON.stringify(S.task.steps), id).not.toBe(data);
      finish(S, li);
      expect(S.mastery[id], id).toBe(true);
      const H = goTo(3, li); must(H, 'hint'); finish(H, li);
      expect(H.mastery[id], id).toBe(false);
    }
  });

  it('L05: yalnız ekranda görüneni okuyan çözücü her görevi ve her çeşidi ilk denemede çözer', () => {
    const lex = bot.lexicon(tr), variants = new Set<string>(), sides: Record<string, number[]> = {};
    for (let seed = 1; seed <= 500; seed++) {
      const S = goTo(seed, 4);
      for (let t = 0; t < 7; t++) {
        const st = R.step(S), kind = S.task.kind;
        variants.add(`${kind} ${st.variant ?? st.measure}`);
        if (st.kind === 'look') (sides[st.variant] ??= [0, 0, 0])[st.side]++;
        if (st.fits?.length === 2) variants.add(`iki yer ${kind} ${st.open}`);
        for (let n = 0; n < 40 && !S.waitGo; n++) { const id = bot.solve(bot.viewOf(R, tr, S), lex); expect(act(S, id), `tohum ${seed} ${kind} ${st.variant} ${id}`).toBe(true); }
        expect([S.waitGo, !!S.task.failed, S.feedback.tone], `tohum ${seed} ${kind} ${st.variant ?? st.measure} ${S.feedback.key}`).toEqual([true, false, 'ok']);
        must(S, 'go');
      }
      expect([S.li, S.mastery[`${ID}-L05`]]).toEqual([5, true]);
    }
    // bakınca biten iddiada haklı olan bazen birinci, bazen ikinci, bazen üçüncü biridir
    for (const v of ['tall', 'small', 'ball', 'bottle', 'num', 'balls', 'water']) for (const n of sides[v] ?? []) expect(n, `${v}`).toBeGreaterThan(20);
    for (const m of ['basket', 'rim', 'time']) for (const k of ['Duel', 'Page']) expect(variants, `${k} ${m}`).toContain(`hall${k} ${m}`);
    for (const z of ['far', 'line', 'near']) for (const k of ['Duel', 'Page']) expect(variants, `${k} ${z}`).toContain(`iki yer hall${k} ${z}`);
  }, 180_000);

  it('L05: açılış türü belli etmez; her görevde aynı yönerge, aynı seçenekler ve dolu bir defter vardır', () => {
    const H = R.season.hall, thirds: Record<string, [number, number]> = {};
    for (let seed = 1; seed <= 400; seed++) {
      const S = goTo(seed, 4), kinds: string[] = [];
      for (let t = 0; t < 6; t++) {
        const st = R.step(S), sc = H.scene(S);
        kinds.push(st.kind);
        expect([/^hall\.claim\.[0-3]$/.test(R.goalKey(S)), sc.pages!.length, sc.defense.length], st.kind).toEqual([true, 4, 1]);
        const talkers = sc.claims.map((c: any) => c.p);
        expect(new Set(talkers).size).toBe(talkers.length);
        (thirds[st.kind] ??= [0, 0])[0] += talkers.length === 3 ? 1 : 0; thirds[st.kind]![1]++;
        const ids = R.actions(S).map((a: any) => a.id.split('-')[0]);
        for (const verb of ['sel', 'spot', 'm', 'run', 'note', 'none']) expect(ids, `${st.kind} ${verb}`).toContain(verb);
        // defterde her özellik iki kez: biçime bakan cevaplayan sayfayı ayıramaz
        for (const f of [(p: any) => p.z, (p: any) => p.m, (p: any) => p.rows.map((r: any) => r.p).join()]) {
          const count: Record<string, number> = {};
          for (const p of sc.pages!) count[f(p)] = (count[f(p)] || 0) + 1;
          expect(Object.values(count), `tohum ${seed} ${st.kind}`).toEqual([2, 2]);
        }
        const exact = st.pages.filter((p: any) => !p.code);
        expect(exact.length, `tohum ${seed} ${st.kind}`).toBe(st.kind === 'page' ? 1 : 0);
        if (st.kind !== 'look') {
          expect(st.guard).not.toContain(st.open);
          if (st.fits.length === 2) expect(st.guard[0]).toBe(st.fits.find((z: string) => z !== st.open));
          for (const p of st.who) expect(st.rest).not.toContain(p);
          // uyan öteki yerin sayfası defterde yoktur: defterden karar savunmaya bakılmadan da yanlış olmaz
          for (const p of st.pages) expect(st.fits.length === 2 && st.fits.includes(p.z) && p.z !== st.open).toBe(false);
        }
        for (let n = 0; n < 40 && !S.waitGo; n++) R.apply(S, good(S));
        must(S, 'go');
      }
      expect(kinds.sort()).toEqual(['duel', 'duel', 'look', 'look', 'page', 'page']);
    }
    for (const [k, [a, b]] of Object.entries(thirds)) { expect(a / b, k).toBeGreaterThan(0.4); expect(a / b, k).toBeLessThan(0.6); }
  }, 180_000);

  it('L05: her yanlış iş kendi kodunu yazar; ileti adlarıyla söyler ve boş yer kalmaz', () => {
    const H = R.season.hall, got = new Set<string>(), keys = new Set<string>();
    const fill = (f: any) => (tr[f.key] as string).replace(/\{(\w+)\}/g, (_, k) => { const v = f.vars[k]; expect(v, `${f.key} {${k}}`).toBeDefined(); if (!String(v).startsWith('s.')) return String(v); expect(tr[v], v).toBeTruthy(); return tr[v]; });
    for (let seed = 1; seed <= 200; seed++) {
      const S = goTo(seed, 4);
      for (let t = 0; t < 7; t++) {
        const st = R.step(S), healthy = R.IDS.filter((p: string) => !st.rest.includes(p));
        const code = (moves: string[], want: string | null) => {
          const c = clone(S); let bad: any;
          for (const m of moves) { if (m === `m-${c.h.measure}`) continue; must(c, m); bad ??= c.events.find((e: any) => e.type === 'attempt' && !e.payload.correct); }
          expect(bad?.payload.errorCode ?? null, `tohum ${seed} ${S.task.kind} ${moves.join(' ')}`).toBe(want);
          if (want) { got.add(want); expect(c.feedback.tone).toBe('warn'); }
          keys.add(c.feedback.key);
          expect(tr[c.feedback.key], c.feedback.key).toBeTruthy();
          const text = fill(c.feedback);
          if (want && !['E_BOOK_MEASURE', 'E_BOOK_ZONE', 'E_OFF_TOPIC', 'E_MEASURE', 'E_MATCH_ZONE', 'E_NEEDLESS', 'E_GLANCE', 'E_INFO'].includes(want)) expect(R.IDS.some((p: string) => text.includes(R.nameOf(p))), `${c.feedback.key}: ${text}`).toBe(true);
          return c;
        };
        const build = (who: string[], zone: string, m?: string) => [...who.map((p) => `sel-${p}`), `spot-${zone}`, ...(m ? [`m-${m}`] : []), 'run'];
        const zone = H.ZONES.find((z: string) => z !== st.open)!;
        if (st.kind === 'match') {
          code(build([st.best], zone), 'E_MATCH_ZONE');
          code(build([st.rest[0]], st.open), 'E_MATCH_HURT');
          const top = H.value(st.data[st.best][st.open], 'basket'), worse = healthy.find((p: string) => H.value(st.data[p][st.open], 'basket') < top);
          if (worse) code(build([worse], st.open), 'E_MATCH_PLAYER');
        } else if (st.kind === 'look') {
          const glance = ['tall', 'small'].includes(st.variant), want = glance ? 'E_GLANCE' : 'E_INFO';
          code([`sel-${st.claimants.find((p: string) => p !== st.target)}`, 'coach'], want);
          const outsider = R.IDS.find((p: string) => !st.claimants.includes(p) && p !== st.target);
          code(['none', `sel-${outsider}`, 'coach'], want);
          // iddia etmeyen biri “ikisi de yanılıyor” demeden gösterilemez: görev yargılanmaz
          const free = code([`sel-${outsider}`, 'coach'], null);
          expect([free.h.phase, free.feedback.key]).toEqual(['set', 'fb.h.notClaimant']);
          expect(code(['none', `sel-${st.claimants[0]}`, 'coach'], null).feedback.key).toBe('fb.h.noneClaimant');
          const ok = code([...(st.side === 2 ? ['none'] : []), `sel-${st.target}`, 'coach'], null);
          expect([ok.h.phase, ok.h.proof.ids.includes(st.target)]).toEqual(['done', true]);
          expect(st.side === 2).toBe(!st.claimants.includes(st.target));
          code(build(['diken'], 'far', 'basket'), 'E_NEEDLESS');
          code(['note-0'], want);
        } else {
          code([`sel-${st.who[0]}`, 'coach'], 'E_GUESS');
          st.pages.forEach((p: any, i: number) => p.code && code([`note-${i}`], p.code));
          if (st.kind === 'page') {
            const i = st.pages.findIndex((p: any) => !p.code), win = H.winner(st.pages[i], st.measure);
            expect(code([`note-${i}`, win ? `line-${win}` : 'tie'], null).h.phase).toBe('done');
            code([`note-${i}`, win ? 'tie' : `line-${st.who[0]}`], 'E_ASK_PICK');
            // yeni veri toplamak yanlış değildir
            const again = code(build(st.who, st.open, st.measure), null);
            expect([again.h.phase, again.h.dup]).toEqual(['race', true]);
          } else {
            const m = H.MEASURES.find((x: string) => x !== st.measure);
            const off = code(build(st.who, st.guard[0], st.measure), 'E_OFF_TOPIC');
            expect([off.h.mark.bad.sort(), off.feedback.key]).toEqual([[...st.who].sort(), 'why.E_OFF_TOPIC']);
            const open2 = H.ZONES.find((z: string) => z !== st.open && !st.guard.includes(z));
            expect(code(build(st.who, open2, st.measure), 'E_OFF_TOPIC').feedback.key).toBe('why.E_OFF_TOPIC.open');
            expect(code(build(st.who, st.open, m), 'E_MEASURE').h.ran.measure).toBe(m);
            code(build([st.who[0]], st.open, st.measure), 'E_ONE');
            const third = healthy.find((p: string) => !st.who.includes(p));
            if (third) code(build([st.who[0], third], st.open, st.measure), 'E_GROUP');
            const c = clone(S); for (const id of [...build(st.who, st.open, st.measure), 'raced']) must(c, id);
            expect(c.h.phase).toBe('read');
            for (const id of ['tie', ...st.who.map((p: string) => `line-${p}`)]) {
              const w = clone(c); must(w, id); keys.add(w.feedback.key);
              const right = id === (st.best ? `line-${st.best}` : 'tie');
              expect([!!w.task.failed, w.feedback.tone], `${seed} ${id}`).toEqual([!right, right ? 'ok' : 'warn']);
              if (!right) got.add('E_ASK_PICK');
              const text = fill(w.feedback);
              // “az atış yanıltır” yalnız yarıda öndeki sonunda geçildiyse; on atış “hep” diye genellenmez
              expect(text.includes('Az atış yanıltır')).toBe(right && !!st.best && !!st.early && st.early !== st.best);
              expect(text).not.toMatch(/her zaman|hep daha|kesin/);
            }
          }
        }
        for (let n = 0; n < 40 && !S.waitGo; n++) R.apply(S, good(S));
        must(S, 'go');
      }
    }
    expect([...got].sort()).toEqual([...H.ERRORS].sort());
    for (const k of ['fb.h.duel.tie', 'fb.h.duel.swing', 'fb.h.duel.win.time', 'fb.h.page', 'fb.h.page.tie', 'why.E_ASK_PICK.tie']) expect([...keys], k).toContain(k);
  }, 180_000);

  it('L05: atışma kayda yazılır: yarı yol, tahmin ve skor kapatılıp açılınca yerindedir', () => {
    const S = goTo(3, 4);
    playUntil(S, (s) => R.step(s).kind === 'duel');
    const st = R.step(S);
    for (const id of [`sel-${st.who[0]}`, `sel-${st.who[1]}`, `spot-${st.open}`, `m-${st.measure}`, 'run']) if (id !== `m-${S.h.measure}`) must(S, id);
    expect([S.h.phase, S.h.half, S.h.guess]).toEqual(['race', false, null]);
    must(S, 'halftime'); must(S, `guess-${st.who[1]}`);
    expect(act(S, `guess-${st.who[0]}`), 'tahmin bir kez').toBe(false);
    const back = R.upgrade(JSON.parse(JSON.stringify(S)));
    expect([back.h.phase, back.h.half, back.h.guess]).toEqual(['race', true, st.who[1]]);
    expect(back.h.ran).toEqual(S.h.ran);
    must(back, 'raced'); expect(back.h.phase).toBe('read');
    // tahmin puan da yanlış da yazmaz
    expect(back.events.filter((e: any) => e.type === 'attempt')).toEqual([]);
  });

  it('L05: soru panoda üç parçadan kurulur; eksik parçayla düdük çalmaz; hiçbir parça kendiliğinden dolmaz', () => {
    const H = R.season.hall, actions: Record<string, number[]> = {};
    for (let seed = 1; seed <= 200; seed++) {
      const S = goTo(seed, 4);
      for (let t = 0; t < 7; t++) {
        const st = R.step(S), kind = S.task.kind;
        if (st.kind === 'duel') {
          expect([S.h.who, S.h.zone, S.h.measure, H.question(S)]).toEqual([[], null, null, null]);
          const c = clone(S);
          must(c, 'run'); expect(c.feedback.key).toBe('fb.h.empty');
          for (const p of st.who) must(c, `sel-${p}`);
          must(c, 'run'); expect(c.feedback.key).toBe('fb.h.noZone');
          must(c, `spot-${st.open}`);
          expect([c.h.measure, Object.keys(c.h.plan).sort()]).toEqual([null, [...st.who].sort()]);
          must(c, 'run'); expect(c.feedback.key).toBe('fb.h.noMeasure');
          must(c, `m-${st.measure}`);
          expect(H.question(c).key).toBe(`q.team.${st.measure}`);
          // bir oyuncuya yeniden dokunmak onu panodan siler
          must(c, `sel-${st.who[0]}`); expect([c.h.who.includes(st.who[0]), c.h.plan[st.who[0]]]).toEqual([false, undefined]);
        }
        let n = 0;
        for (; n < 40 && !S.waitGo; n++) R.apply(S, good(S));
        (actions[kind] ??= []).push(n);
        must(S, 'go');
      }
    }
    // dokunuş sayıları (sürüklemesiz, tahmin atlanarak)
    expect(Math.max(...actions.hallDuel!)).toBeLessThanOrEqual(8);
    if (process.env.BLIND) console.log(Object.fromEntries(Object.entries(actions).map(([k, v]) => [k, [Math.min(...v), +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1), Math.max(...v)]])));
  });

  it('L05: son hücumda karar veriye göre yargılanır, top 10’daki sayıya göre girer; eşitlikte iki seçim de doğrudur', () => {
    const H = R.season.hall;
    let right = 0, scored = 0, ties = 0, matches = 0, lucky = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      const S = goTo(seed, 4);
      for (let t = 0; t < 6; t++) { for (let n = 0; n < 40 && !S.waitGo; n++) R.apply(S, good(S)); must(S, 'go'); }
      const st = R.step(S), healthy = R.IDS.filter((p: string) => !st.rest.includes(p)), at = (p: string) => H.value(st.data[p][st.open], 'basket');
      const top = Math.max(...healthy.map(at)), best = healthy.filter((p: string) => at(p) === top);
      matches++; if (best.length > 1) ties++;
      for (const p of healthy) {
        const c = clone(S); for (const id of [`sel-${p}`, `spot-${st.open}`, 'run']) must(c, id);
        expect(!!c.task.failed, `${seed} ${p}`).toBe(!best.includes(p));
        expect(c.score).toBe(S.score + (c.h.made ? 2 : 0));
        if (best.includes(p)) {
          right++; if (c.h.made) scored++;
          expect(c.feedback.key).toBe(`fb.h.${best.length > 1 ? (c.h.made ? 'tieScored' : 'tieMissed') : c.h.made ? 'scored' : 'missedRight'}`);
          expect(c.feedback.tone).toBe('ok');
        } else if (c.h.made) { lucky++; expect(c.feedback.key).toBe('why.E_MATCH_PLAYER.lucky'); }
      }
    }
    expect(scored / right).toBeGreaterThan(0.5); expect(scored / right).toBeLessThan(0.85);
    expect(ties / matches).toBeGreaterThan(0.1); expect(ties / matches).toBeLessThan(0.45);
    expect(lucky).toBeGreaterThan(0);
  }, 120_000);

  it('L05: tek veri kaynağı: sayfalar ve maç tablosu bölümün defteriyle her an aynıdır; sepet çembere de değer', () => {
    const H = R.season.hall;
    for (let seed = 1; seed <= 2000; seed++) {
      const S = goTo(seed, 4);
      for (let t = 0; t < 7; t++) {
        const st = R.step(S), sc = H.scene(S);
        for (const p of st.kind === 'match' ? [] : sc.pages!) for (const r of p.rows) expect(r.v, `${seed} ${st.kind}`).toBe(H.value(S.nb[r.p][p.z], p.m));
        if (st.kind === 'match') for (const row of sc.table!) expect(row.counts, `${seed} maç`).toEqual(H.ZONES.map((z: string) => H.value(S.nb[row.p][z], 'basket')));
        for (const p of R.IDS) for (const z of H.ZONES) expect(H.value(S.nb[p][z], 'rim')).toBeGreaterThanOrEqual(H.value(S.nb[p][z], 'basket'));
        for (let n = 0; n < 40 && !S.waitGo; n++) R.apply(S, good(S));
        // yeni atışlar eskilerin üstüne eklenir, hiçbir kayıt silinmez
        if (S.h.ran) for (const r of S.h.ran.rows) { expect(S.nb[r.p][r.zone].slice(-10)).toEqual(r.shots); expect(S.nb[r.p][r.zone].length % 10).toBe(0); }
        must(S, 'go');
      }
    }
  }, 180_000);

  it('L05: yer ve ölçü başına en az 8 ayrı söz vardır; hiçbiri düğmenin sözünü yinelemez', () => {
    const H = R.season.hall, all: string[] = [];
    const lines = (pre: string, n: number) => Array.from({ length: n }, (_, i) => { const v = tr[`${pre}.${i}`]; expect(v, `${pre}.${i}`).toBeTruthy(); all.push(v); return v; });
    const zone: Record<string, number> = {};
    for (const [key, fits] of Object.entries(H.FITS) as [string, string[]][]) { lines(`h.c.z.${key}`, H.PLACE[key]); for (const z of fits) zone[z] = (zone[z] || 0) + H.PLACE[key]; }
    for (const z of H.ZONES) expect(zone[z], z).toBeGreaterThanOrEqual(8);
    for (const m of H.MEASURES) expect(lines(`h.c.m.${m}`, H.WORDS).length).toBeGreaterThanOrEqual(8);
    lines('h.c.third', H.THIRD);
    expect(new Set(all).size).toBe(all.length);
    for (const v of all) expect(v).not.toMatch(/uzak|çizgi|pota dibi|sepete giren|çembere değen|atış süresi/i);
  });

  it('L05: su şişesi her zaman sağlam bir oyuncunundur; savunma gösterimi bölümün ilk görevinde bir kez olur', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const S = goTo(seed, 4); const shown: number[] = [];
      for (let t = 0; t < 7; t++) {
        const st = R.step(S);
        expect(st.rest).not.toContain(st.bottle);
        if (S.h.demo) shown.push(t);
        for (let n = 0; n < 40 && !S.waitGo; n++) R.apply(S, good(S));
        must(S, 'go');
      }
      expect(shown, `tohum ${seed}`).toEqual([0]);
    }
  });

  it('L05: botlar — yalnız söz ≤%20, hep “A haklı” ≤%40, yalnız salon ≤%20; sözü okumayan ustalık alamaz', () => {
    expect(recipes.measure(recipes.visible, 200).mastery).toBe(1);
    const res = Object.fromEntries(Object.entries(recipes.BOTS as Record<string, any>).map(([k, f]) => [k, recipes.measure(f, k === 'rastgele dokunuş' ? 200 : 2000)]));
    if (process.env.BLIND) console.log(res);
    expect(res['yalnız söz (cevap rastgele)'].quarrels).toBeLessThanOrEqual(0.21);
    expect(res['hep “A haklı”'].quarrels).toBeLessThanOrEqual(0.4);
    expect(res['yalnız salon'].quarrels).toBeLessThanOrEqual(0.2);
    // sözün tümünü anlayıp deftere hiç bakmayan: defterlik kavgalar ve üçüncü kişili iddialar yakalar
    expect(res['yalnız söz (skoru okur)'].quarrels).toBeLessThanOrEqual(0.4);
    for (const k of ['hep bakıp söyler', 'hep defterden']) expect(res[k].quarrels, k).toBeLessThanOrEqual(0.34);
    // defterlik soruda yeniden atmak yanlış sayılmaz; bakılacak iki görev yine kaçar
    expect(res['hep atış'].quarrels).toBeLessThanOrEqual(0.34);
    for (const r of Object.values(res) as any[]) expect(r.mastery).toBeLessThanOrEqual(0.002);
    for (const r of recipes.shapes(1000)) { expect(r.byKind.Page, r.name).toBeLessThanOrEqual(0.3); expect(r.mastery, r.name).toBe(0); }
  }, 300_000);

  it('L01–L10: hiçbir geri bildirimde ya da yönergede çevrilmemiş anahtar (h.zone.far gibi) ya da boş yer kalmaz', () => {
    /** main.js’in yaptığı gibi: s.… değerleri çevrilir, sonra yer tutucular doldurulur. */
    const text = (key: string, vars: Record<string, any> = {}): string => {
      const value = (v: any) => (typeof v === 'string' && v.startsWith('s.') ? (tr[v] as string).replace(/\{(\w+)\}/g, (_, k) => String(vars[k])) : v);
      return (tr[key] as string).replace(/\{(\w+)\}/g, (all, k) => { const v = vars[k] ?? vars[k.replace(/_(gen|acc|dat|loc)$/, '')]; return v === undefined ? all : String(value(v)); });
    };
    const raw = /\b[a-z]+\.[a-z]+|\{\w+\}/i, bad = new Set<string>(), seen = new Set<string>();
    const rnd = (() => { let x = 11; return () => (x = (x * 48271) % 2147483647) / 2147483647; })();
    for (let seed = 1; seed <= 80; seed++) for (let li = 0; li < R.LEVELS.length; li++) {
      const S = goTo(seed, li);
      for (let n = 0; n < 600 && S.li === li && !S.done; n++) {
        const all = R.actions(S).filter((a: any) => a.id !== 'listen');
        R.apply(S, rnd() < 0.3 ? all[Math.floor(rnd() * all.length)] : good(S));
        const f = S.feedback;
        if (!f) continue;
        seen.add(f.key);
        const said = text(f.key, f.vars);
        if (raw.test(said)) bad.add(`${f.key}: ${said}`);
        if (li === 4) { const w = R.season.hall.worry(S), goal = text(R.goalKey(S), w.vars); if (raw.test(goal)) bad.add(`${R.goalKey(S)}: ${goal}`); }
      }
    }
    expect([...bad].slice(0, 12)).toEqual([]);
    expect([...seen]).toContain('why.E_MATCH_ZONE');
  }, 300_000);

  it('L05–L10: rastgele dokunan bölüm bitiremez', () => {
    let finished = 0;
    for (let seed = 1; seed <= 40; seed++) for (let li = 4; li < 10; li++) {
      const t = tools(seed * 97 + li), S = goTo(seed, li);
      for (let n = 0; n < 600 && S.li === li && !S.done; n++) R.apply(S, t.pick(R.actions(S).filter((x: any) => x.id !== 'listen' && x.id !== 'hint')));
      if (S.completed[R.LEVELS[li].id]) finished++;
    }
    expect(finished).toBe(0);
  }, 120_000);

  it('L05–L10: kör kurallar doğruyu vermez (liste uzunluğu, en büyük sayı, toplam, ortaya basma, ortanca)', () => {
    const res: Record<string, [number, number]> = {};
    const tally = (key: string, ok: boolean) => { res[key] ??= [0, 0]; res[key][0] += ok ? 1 : 0; res[key][1]++; };
    const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
    for (let seed = 1; seed <= 200; seed++) walk(seed, (S, st) => {
      if (st.k === 'who' && st.show.type !== 'data') {
        const data = (p: string): number[] => st.show.type === 'walls' ? R.step({ ...S, si: 0 }).walls.find((w: any) => w.p === p).v
          : st.show.type === 'stems' ? S.task.steps[0].sets.find((w: any) => w.p === p).v : S.task.steps.find((x: any) => x.k === 'beam' && x.p === p).values;
        const [a, b] = st.p, other = st.best === a ? b : a;
        for (const [name, f] of Object.entries({ uzun: (v: number[]) => v.length, enBuyuk: (v: number[]) => Math.max(...v), toplam: sum, enKucuk: (v: number[]) => Math.min(...v) }) as [string, any][]) {
          const x = f(data(st.best)), y = f(data(other));
          tally(`${st.show.type} ${name}`, x === y ? seed % 2 === 0 : x > y);
        }
        tally(`${st.show.type} ilk`, st.best === a);
      }
      if (st.k === 'beam') {
        const want = st.mode === 'add' ? st.answer : st.target, v = st.values, s = v.slice().sort((a: number, b: number) => a - b);
        tally('tahta 5', want === 5);
        tally('tahta ortanca', want === (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2));
        tally('tahta orta nokta', want === (s[0] + s.at(-1)) / 2);
      }
      if (st.k === 'wall' && st.ask === 'mode' && !S.task.steps[1]) tally('tepe en büyük', R.season.modes(st.walls[0].v)[0] === Math.max(...st.walls[0].v));
      if (st.k === 'guard') tally('savunmayı yay', R.season.topZones(st.seq).length === 0);
      if (st.k === 'court' && st.level6) tally('plana dokunma', Object.keys(S.plan).length === st.need.who.length && st.need.who.every((p: string) => S.plan[p]?.spot === st.need.spot && S.plan[p].balls >= 10 && S.plan[p].balls === S.plan[st.need.who[0]].balls) && S.note === 'every');
    });
    // iki adaylı seçimde şans yarı; yerleştirmede şans küçük
    const table = Object.fromEntries(Object.entries(res).map(([k, [a, b]]) => [k, +(a / b).toFixed(2)]));
    if (process.env.BLIND) console.log(table);
    for (const [k, v] of Object.entries(table)) expect(v, k).toBeLessThan(/^(walls|stems|pivots) /.test(k) ? 0.62 : 0.3);
  }, 300_000);

  it('eski kayıtlar yüklenir: v1 ve v2 yarım görevi yeniden kurulur, bitmiş dört bölüm 5’ten sürer', () => {
    const mid = goTo(5, 3); delete mid.v; mid.task.limits = ['t1', 'f1']; delete mid.task.claims;
    const a = R.upgrade(mid);
    expect([a.li, a.ti, a.v]).toEqual([3, mid.ti, 9]);
    playUntil(a, (s) => s.li === 4);
    const done = { ...goTo(6, 3), done: true }; delete (done as any).v;
    const b = R.upgrade(done);
    expect([b.done, b.li, b.unlocked]).toEqual([false, 4, 4]);
    expect(R.upgrade(b)).toEqual(b);
    // 6586072 kaydı: maçta yanlış seçimden sonra yönergesi olmayan adımda kalmış olan da sürer
    for (const li of [4, 7, 9]) {
      const stuck: any = goTo(8, li); stuck.v = 2; stuck.ti = 4; stuck.si = 1;
      stuck.task = { kind: 'qMatch', rows: [], team: 1, us: 0, them: 2, steps: [{ k: 'sort' }, { k: 'who', review: true, p: ['zipir', 'sirik'] }] };
      const c = R.upgrade(stuck);
      expect([c.li, c.v, c.si]).toEqual([li, 9, 0]);
      expect(tr[R.goalKey(c)]).toBeTruthy();
      playUntil(c, (s) => s.li > li || s.done);
      expect(c.li > li || c.done).toBe(true);
    }
    // eski L05 kayıtları (v3 saha görevi, v4 salon görevi): bölüm ilk görevden başlar, atlanan görev ustalık vermez
    for (const [v, ti, kind] of [[3, 2, 'askNear'], [4, 5, 'hallMatch'], [4, 3, 'hallOne']] as [number, number, string][]) {
      const old: any = goTo(9, 4); old.v = v; old.ti = ti; old.served = 12 + ti; old.run = { total: ti, correct: ti, independent: ti }; old.task = { kind, rows: [], hall: v === 4, steps: [{ k: v === 4 ? 'hall' : 'court' }] };
      const d = R.upgrade(old);
      expect([d.li, d.ti, d.v, d.served, !!d.task.hall, d.run.total], kind).toEqual([4, 0, 9, 12, true, 0]);
      expect(tr[R.goalKey(d)], kind).toBeTruthy();
      let tasks = 0;
      for (let n = 0; n < 400 && d.li === 4; n++) { const go = d.waitGo; R.apply(d, good(d)); if (go) tasks++; }
      expect([d.li, tasks], kind).toEqual([5, 7]);
    }
    const six: any = goTo(9, 5); six.v = 4;
    const task = JSON.stringify(six.task);
    expect(JSON.stringify(R.upgrade(six).task)).toBe(task);
    // eski kurallarla gerçekten üretilmiş kayıtlar (L05 4. görev ortası ve L06)
    for (const rev of ['5175e9f', 'fd7469a', '154a4d1', '9957702']) {
    const saved = JSON.parse(readFileSync(join(gamesDir, ID, 'qa', `save-${rev}.json`), 'utf8'));
    const e = R.upgrade(saved.mid);
    expect([e.li, e.ti, e.v, e.served, e.run.total, Array.isArray(e.h.who)], rev).toEqual([4, 0, 9, saved.mid.served - saved.mid.ti, 0, true]);
    let tasks = 0;
    for (let n = 0; n < 400 && e.li === 4; n++) { const go = e.waitGo; R.apply(e, good(e)); if (go) tasks++; }
    expect([e.li, tasks]).toEqual([5, 7]);
    const f = R.upgrade(saved.l06);
    expect([f.li, f.ti, f.v, JSON.stringify(f.task)], rev).toEqual([5, saved.l06.ti, 9, JSON.stringify(saved.l06.task)]);
    playUntil(f, (s: any) => s.li > 5);
    }
  });

  it('her bölümde erişilebilen her durumun yönergesi, ipucu ve ilerleten bir denetimi vardır (yanlış yollar dâhil)', () => {
    const bad = new Set<string>(); const seen = new Set<string>();
    const rnd = (() => { let x = 3; return () => (x = (x * 48271) % 2147483647) / 2147483647; })();
    const check = (S: any) => {
      const st = R.step(S), where = `L${S.li + 1} ${S.task.kind} ${st.k}${S.waitGo ? ' go' : ''}`;
      seen.add(where);
      if (!(R.goalKey(S) in tr)) bad.add(`${where}: ${R.goalKey(S)}`);
      if (S.feedback && !(S.feedback.key in tr)) bad.add(`${where}: ${S.feedback.key}`);
      if (!S.done && !S.waitGo && R.maxHint(S) && !(R.hintKey(S) in tr)) bad.add(`${where}: ${R.hintKey(S)}`);
      if (!S.done) {
        const moves = R.actions(S).filter((a: any) => a.id !== 'listen' && a.id !== 'hint');
        if (!moves.length || ![...R.goodActions(S)].some((g: any) => moves.some((a: any) => a.id === g))) bad.add(`${where}: ilerleten denetim yok`);
      }
    };
    for (let seed = 1; seed <= 60; seed++) for (let li = 0; li < R.LEVELS.length; li++) {
      const S = goTo(seed, li);
      for (let n = 0; n < 900 && S.li === li && !S.done; n++) {
        check(S);
        const all = R.actions(S).filter((a: any) => a.id !== 'listen');
        R.apply(S, rnd() < 0.2 ? all[Math.floor(rnd() * all.length)] : good(S));
      }
    }
    expect([...bad]).toEqual([]);
    for (const n of [6, 8, 9, 10]) expect([...seen].some((w) => w.startsWith(`L${n} `) && w.includes(' who')), `L${n} maç seçimi`).toBe(true);
  }, 180_000);

  it('karar verilen her adım verisini gösterir: her seçim görselinin çizicisi vardır', () => {
    const types = new Set<string>();
    for (let seed = 1; seed <= 10; seed++) walk(seed, (S, st) => {
      if (st.k === 'who') { expect(st.show, `${S.task.kind} verisiz soru`).toBeTruthy(); types.add(st.show.type); }
      if (st.k === 'beam') expect(st.values.length).toBeGreaterThan(2);
    });
    expect([...types].sort()).toEqual(['data', 'pivots', 'stems', 'walls']);
    // toplanan veri (L06) salonda, başların üstünde çizilir; antrenman ve gözlem de oradadır
    const day = readFileSync(join(gamesDir, ID, 'game', 'hall-day.js'), 'utf8');
    const stats = readFileSync(join(gamesDir, ID, 'game', 'hall-stats.js'), 'utf8');
    for (const type of types) expect(type === 'data' ? day : stats, type).toContain(type === 'data' ? "show?.type === 'data'" : `'${type}'`);
    for (const k of ['wall', 'stem', 'beam', 'who']) expect(stats).toContain(`x.k === '${k}'`);
    for (const k of ['court', 'watch', 'guard']) expect(day).toContain(`x.k === '${k}'`);
  });
  it('L09: yönergedeki her doğru işaretleme kabul edilir, eksik ya da fazlası edilmez (çok tohum)', () => {
    const seen: Record<string, number> = { mode: 0, range: 0, median: 0, repeat: 0 };
    const check = (S: any, st: any) => {
      const data: number[] = st.sets[0].v, base = clone(S);
      data.forEach((v) => must(base, `stem-0-${Math.floor(v / 10)}`));
      const count = (v: number) => data.filter((x) => x === v).length, top = Math.max(...data.map(count));
      const uniq = [...new Set(data)].sort((a, b) => a - b), lo = uniq[0], hi = uniq.at(-1)!;
      const sorted = data.slice().sort((a, b) => a - b), m = sorted.length >> 1;
      const mids = sorted.length % 2 ? [sorted[m]] : [sorted[m - 1], sorted[m]];
      // her yaprak alt kümesi denenir: kural bağımsız olarak burada yeniden yazılır
      const right = (marked: number[]) => {
        const has = (v: number) => marked.filter((x) => x === v).length;
        if (st.ask === 'mode') return data.every((v) => has(v) === (count(v) === top ? count(v) : 0));
        if (st.ask === 'range') return has(lo) > 0 && has(hi) > 0 && marked.every((v) => v === lo || v === hi);
        return marked.slice().sort((a, b) => a - b).join() === mids.join();
      };
      seen[st.ask]++; if (st.ask === 'mode' && top > 1) seen.repeat++;
      for (let mask = 0; mask < 1 << data.length; mask++) {
        const T = clone(base), picked = data.map((_, k) => k).filter((k) => mask & (1 << k));
        for (const k of picked) must(T, `mark-0-${k}`);
        must(T, 'run');
        const ok = T.waitGo && !T.task.failed;
        expect(ok, `${S.task.kind} ${st.ask} [${data}] işaret [${picked.map((k) => data[k])}]`).toBe(right(picked.map((k) => data[k])));
      }
      // koçun gösterdiği yol da doğruda biter
      const G = clone(base);
      for (let n = 0; n < 30 && !G.waitGo; n++) R.apply(G, good(G));
      expect([G.waitGo, !!G.task.failed], `${st.ask} [${data}]`).toEqual([true, false]);
    };
    // yalnız L09 oynanır (bölüm sırası 8)
    for (let seed = 1; seed <= 60; seed++) {
      const S = goTo(seed, 8);
      let last = -1;
      for (let n = 0; n < 600 && S.li === 8 && !S.done; n++) {
        const st = R.step(S);
        if (S.ti !== last && st.k === 'stem' && S.task.steps.length === 1 && !S.waitGo) { last = S.ti; check(S, st); }
        R.apply(S, good(S));
      }
    }
    for (const k of Object.keys(seen)) expect(seen[k], k).toBeGreaterThan(10);
  }, 120000);
});
