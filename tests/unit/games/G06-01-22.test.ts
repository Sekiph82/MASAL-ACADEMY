// Takım Menajeri — kural testleri (GAME_CONTRACT.md §8 kapı 1).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-01-22';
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

  it('doğru eylemlerle bütün bölümler biter; 12 görev, hiçbir hata', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const S = fresh(seed);
      const events = playUntil(S, () => false);
      expect(R.status(S), `tohum ${seed}`).toBe('won');
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done.map((e) => e.payload.tasksTotal)).toEqual([3, 3, 3, 3]);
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
        if (a.id.startsWith('mark-')) expect(S.task.rows.find((r: any) => r.p === st.p).shots.at(-1)).toBe(S.lastShot.made ? 1 : 0);
        if (a.id.startsWith('count-') && st.k === 'shoot') expect(S.task.rows.find((r: any) => r.p === st.p).series.at(-1)).toBe(Number(a.id.slice(6)));
        if (a.id.startsWith('pull-')) expect(R.simulate(S.lastShot.p, S.lastShot.aim, S.lastShot.pull, S.lastShot.dev).made).toBe(S.lastShot.made);
        watched.before = Object.fromEntries(S.task.rows.map((r: any) => [r.p, JSON.stringify(r.shots ?? r.series)]));
      }
    }
  });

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
  });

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
        expect(v, `${label} ${aim}/${pull} ${v}`).toBeLessThan(good - 0.02);
      }
      for (const [aim, pull] of [[best, mid - 3], [best, mid + 3], [1, 1], [5, 9]]) if (pull >= 1 && pull <= 9) expect(rateOf(aim, pull), `${label} ${aim}/${pull}`).toBeLessThan(Math.max(0.05, good * 0.4));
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
    act(S, 'proof-last');
    expect(S.guard).toBe(true);
    for (let i = 0; i < 3; i++) act(S, 'pull-1');
    expect(S.waitGo).toBe(false);
    expect(R.step(S)).toMatchObject({ k: 'proof', review: true });
    act(S, 'proof-first');
    expect(R.step(S).k).toBe('proof');
    act(S, 'proof-rate');
    expect(S.waitGo).toBe(true);
    expect(S.feedback.key).toBe('fb.coach');
  });

  it('kayıt cümleleri: doğru olan her seferinde başka; yanlışı seçmek E_SMALL_*', () => {
    const truths = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const S = goTo(seed, 3);
      playUntil(S, (s) => R.step(s).k === 'limit');
      expect(S.task.limits.filter((k: string) => k[0] === 't')).toHaveLength(1);
      truths.add([...R.goodActions(S)][0] as string);
      const bad = S.task.limits.find((k: string) => k[0] === 'f');
      S.events = [];
      act(S, `limit-${bad}`);
      expect(S.events.find((e: any) => e.type === 'attempt').payload.errorCode).toBe(['f1', 'f3'].includes(bad) ? 'E_SMALL_SURE' : 'E_SMALL_NONE');
    }
    expect(truths.size).toBe(4);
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
        if (S.variant !== variant) { retries++; const now = S.task.rows.map((r: any) => JSON.stringify(r)); for (const row of mine) expect(now, `tohum ${seed} ${S.task.kind}`).toContain(row); }
        const here = new Set(S.task.rows.map((r: any) => R.nameOf(r.p)));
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
  });
});
