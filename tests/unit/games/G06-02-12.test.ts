// Işık Dedektifi (G06-02-12) — oyuna özel kurallar: optik doğruluk, ölçme akışı, hata kodu, kayıt.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, tools } from '../helpers/game-rules';

const ID = 'G06-02-12';
const dir = join(gamesDir, ID);
const win: any = {};
for (const f of ['optics.js', 'cases.js', 'layouts.js', 'rules.js']) new Function('window', readFileSync(join(dir, 'game', f), 'utf8'))(win);
const R = win.GAME_RULES;
const O = win.ISIK_OPTICS;
const C = win.ISIK_CASES;
const manifest = JSON.parse(readFileSync(join(dir, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(dir, 'game', 'i18n', 'tr.json'), 'utf8'));
const fresh = (seed = 1) => R.init(seed, tools(seed));
const act = (S: any, id: string) => {
  const a = R.actions(S).find((x: any) => x.id === id);
  if (!a) return false;
  R.apply(S, a, tools(1));
  return true;
};
/** Doğru eylemlerle verilen koşula kadar ilerler, olayları toplar. */
function play(S: any, until: (S: any) => boolean, events: any[] = []) {
  for (let n = 0; n < 2000 && !S.done && !until(S); n++) { expect(act(S, R.goodAction(S))).toBe(true); events.push(...S.events); }
  return events;
}
const toRound = (S: any, r: number) => play(S, (x) => x.level === 0 && x.round === r && (x.stage === 'aim' || x.stage === 'build'));
/** Işını (ya da normali) verilen açıya getirir. */
function draw(S: any, kind: 'ray' | 'normal', goal: number) {
  if (S[kind] === null) act(S, `${kind}-l`);
  for (let n = 0; n < 90 && S[kind] !== O.norm(goal); n++) act(S, `${kind}-l`);
  expect(S[kind]).toBe(O.norm(goal));
}

describe(`${ID} optik`, () => {
  it('her açıda gelme açısı yansıma açısına eşit ve iki ışın normalin iki yanında', () => {
    for (let theta = 0; theta < 180; theta += 5) {
      for (let dirIn = 0; dirIn < 360; dirIn += 5) {
        const n = O.facingNormal(dirIn, theta);
        const out = O.reflect(dirIn, theta);
        const inc = O.incidence(dirIn, theta);
        if (inc > 89.9) continue; // ayna boyunca giden ışın
        expect(O.diff(out, n)).toBeCloseTo(inc, 6);
        const side = (a: number) => Math.sin(((a - n) * Math.PI) / 180);
        if (inc > 0.1) expect(Math.sign(side(out))).toBe(-Math.sign(side(dirIn + 180)));
      }
    }
  });

  it('duvar ışığı durdurur; karşılıklı aynalar sonsuz döngü yapmaz', () => {
    const wall = O.trace({ cols: 8, rows: 6, lamp: { x: 0, y: 2, dir: 0 }, tiles: [{ type: 'wall', id: 'w', x: 3, y: 2 }, { type: 'target', id: 't', x: 6, y: 2 }] });
    expect(wall.lit).toEqual([]);
    expect(wall.end.type).toBe('wall');
    const loop = O.trace({ cols: 8, rows: 6, lamp: { x: 3, y: 2, dir: 0 }, tiles: [{ type: 'mirror', id: 'a', x: 5, y: 2, angle: 90 }, { type: 'mirror', id: 'b', x: 1, y: 2, angle: 90 }] });
    expect(loop.beams.length).toBeLessThanOrEqual(5);
  });

  it('tek aynalı düzenler: ışık cevaptaki yöne gider, lamba ve açığa çıkan yer tahtadadır, 45° yok', () => {
    for (const key of ['tahmin', 'normal']) {
      R.VARIANTS[key].forEach((v: any, n: number) => {
        const S = { level: 0, round: key === 'tahmin' ? 1 : 2, vi: 0, order: { [key]: [n] } };
        const sc = R.scene(S);
        const t = O.trace(sc);
        expect(t.bounces[0].outDir).toBeCloseTo(v.out, 6);
        expect(t.bounces[0].incidence).toBeCloseTo(v.i, 6);
        expect(v.i).not.toBe(45);
        for (const p of [sc.lamp, sc.reveal]) {
          expect(p.x).toBeGreaterThanOrEqual(-0.11); expect(p.x).toBeLessThanOrEqual(7.1);
          expect(p.y).toBeGreaterThanOrEqual(-0.11); expect(p.y).toBeLessThanOrEqual(5.1);
        }
      });
    }
  });

  it('iki aynalı her düzenin tek çözümü var, başlangıçta çözülmüş değil', () => {
    R.VARIANTS.kur.forEach((v: any, n: number) => {
      const S: any = { level: 0, round: 3, vi: 0, order: { kur: [n] }, mirrors: v.start };
      expect(O.trace(R.scene(S)).lit).toEqual([]);
      const solutions: number[][] = [];
      for (let a = 0; a < 180; a += 15) for (let b = 0; b < 180; b += 15) {
        S.mirrors = [a, b];
        if (O.trace(R.scene(S)).lit.includes('goal')) solutions.push([a, b]);
      }
      expect(solutions).toEqual([v.sol]);
    });
  });
});

describe(`${ID} öğrenme akışı`, () => {
  it('yirmi iz doğru eylemlerle biter; her turun görevi başka kimliktedir', () => {
    for (const seed of [1, 2, 7, 42]) {
      const S = fresh(seed);
      const events = [...S.events];
      for (const id of R.solve(S)) {
        const a = R.actions(S).find((x: any) => x.id === id);
        expect(a, id).toBeTruthy();
        expect(R.tags(S, a).every((t: string) => t.endsWith(':follow'))).toBe(true);
        R.apply(S, a, tools(1)); events.push(...S.events);
      }
      expect(R.status(S)).toBe('won');
      expect(R.LEVELS).toHaveLength(20);
      const done = events.filter((e) => e.type === 'level_completed');
      expect(done.map((e) => e.payload.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
      expect(done[0].payload).toMatchObject({ tasksTotal: 3, tasksCorrect: 3, tasksIndependentCorrect: 3 });
      for (const d of done.slice(1)) expect(d.payload).toMatchObject({ tasksTotal: 2, tasksCorrect: 2, tasksIndependentCorrect: 1 });
      const attempts = events.filter((e) => e.type === 'attempt');
      expect(attempts.every((e) => e.payload.correct && e.payload.errorCode === null)).toBe(true);
      // 1. izde üç, sonraki on dokuz izde yardımlı durum ile değişen durum.
      expect(new Set(attempts.map((e) => e.payload.taskId)).size).toBe(3 + 19 * 2 + 3 + 4); // + dosya sonunda üç çizim + dört söz sınaması
    }
  });

  it('her izin işi başkadır', () => {
    expect(new Set(R.ORDER).size).toBe(19);
    expect(R.PLAN.slice(1).map((p: any) => p[0].k)).toEqual(R.ORDER);
  });

  it('her vakanın her durumu kurulabilir, parçaları tahtadadır ve çözülmüş başlamaz', () => {
    for (const k of C.LIST) {
      expect(k.variants.length, k.name).toBeGreaterThanOrEqual(12);
      for (const sit of ['g', 'a', 'b']) expect(k.variants.filter((v: any) => v.sit === sit).length, `${k.name} ${sit}`).toBeGreaterThanOrEqual(4);
      expect(new Set(k.variants.map((v: any) => JSON.stringify(v))).size, k.name).toBe(k.variants.length);
      for (const v of k.variants) {
        const c = JSON.parse(JSON.stringify(k.init(v)));
        expect(C.ready(k, v, c) && k.judge(v, c).parts.every((p: any) => p.ok), `${k.name} ${v.sit} baştan çözülmüş`).toBe(false);
        for (let n = 0; n < 200; n++) {
          const id = C.next(k, v, c);
          if (id === 'light') break;
          expect(C.actions(k, v, c), `${k.name} ${v.sit}`).toContain(id);
          C.act(k, v, c, id);
        }
        expect(C.ready(k, v, c), `${k.name} ${v.sit}`).toBe(true);
        expect(k.judge(v, c).parts.filter((p: any) => !p.ok), `${k.name} ${v.sit}`).toEqual([]);
        const sc = k.scene(v, c);
        for (const p of [...sc.lamps, ...sc.tiles]) {
          expect(p.x).toBeGreaterThanOrEqual(-0.45); expect(p.x).toBeLessThanOrEqual(7.45);
          expect(p.y).toBeGreaterThanOrEqual(-0.45); expect(p.y).toBeLessThanOrEqual(5.45);
        }
      }
    }
  });

  it('yanlıştan sonra aynı soru başka bir düzende gelir; aynı düzen art arda dönmez', () => {
    for (let level = 1; level < 20; level++) {
      const S = fresh(level);
      R.jumpTo(S, level);
      const task = R.taskOf(S);
      let last = JSON.stringify(R.variant(S));
      for (let miss = 0; miss < 4; miss++) {
        // Anlamadan basan oyuncu: rastgele yasal eylemlerle yakıp yanlış yapar.
        const t = tools(level * 31 + miss);
        for (let n = 0; n < 900 && S.stage === 'case'; n++) R.apply(S, { id: (t.pick(R.actions(S).filter((a: any) => a.id !== 'listen' && a.id !== 'hint')) as any).id }, t);
        if (S.stage !== 'evidence') break;
        play(S, (x) => x.stage === 'case');
        expect(R.taskOf(S).replace(/-T\d+$/, ''), R.ORDER[level - 1]).toBe(task);
        expect(R.taskOf(S), R.ORDER[level - 1]).toMatch(/-T\d+$/);
        expect(JSON.stringify(R.variant(S)), R.ORDER[level - 1]).not.toBe(last);
        last = JSON.stringify(R.variant(S));
        expect(S.hint).toBeGreaterThan(0);
      }
    }
  });

  it('bütün tohumlar ve düzenler doğru eylemlerle biter', () => {
    for (let seed = 1; seed <= 40; seed++) { const S = fresh(seed); R.solve(S).forEach((id: string) => act(S, id)); expect(S.done, `tohum ${seed}`).toBe(true); }
  });

  it('yanlış yakışta öğrenci doğru normali çizmeden geçemez; kanıt adımı E_NORMAL yazar', () => {
    const S = fresh(5);
    play(S, (x) => x.round === 1 && x.stage === 'aim');
    draw(S, 'ray', R.variant(S).in + 180);
    act(S, 'light');
    expect(S.events.find((e: any) => e.type === 'attempt').payload).toMatchObject({ correct: false, errorCode: 'E_SAME_SIDE', stepId: 'yansiyan' });
    expect(S.stage).toBe('evidence');
    expect(R.actions(S).some((a: any) => a.id === 'next' || a.id === 'check')).toBe(false);
    draw(S, 'normal', R.proof(S).normal + 45);
    act(S, 'check');
    expect(S.events[0].payload).toMatchObject({ stepId: 'kanit', correct: false, errorCode: 'E_NORMAL' });
    draw(S, 'normal', R.proof(S).normal);
    act(S, 'check');
    // Küçük adımlar: normalden sonra gelme açısı, sonra yansıyan ışın.
    expect([S.stage, S.ev]).toEqual(['evidence', 'angle']);
    const i = Math.round(R.proof(S).i);
    act(S, `deg-${R.degChoices(i).find((d: number) => d !== i)}`);
    expect(S.ev).toBe('angle');
    act(S, `deg-${i}`);
    expect(S.ev).toBe('ray');
    play(S, (x) => x.stage === 'explained');
    act(S, 'next');
    expect([S.level, S.round, S.hint]).toEqual([0, 1, 1]);
  });

  it('açılışta olay üç resimle anlatılır', () => {
    const S = fresh(2);
    expect([S.stage, S.intro, R.goodAction(S)]).toEqual(['intro', 0, 'intro-next']);
    act(S, 'intro-next'); act(S, 'intro-next');
    expect([S.stage, S.intro]).toEqual(['intro', 2]);
    act(S, 'intro-next');
    expect(S.stage).toBe('ex-dark');
  });

  it('dosya sonu: çırağın sözü ışıkla sınanır, yanlış iğne açıklanır ve çocuk değiştirir; pürüzlü çizim üç ışındır', () => {
    const S = fresh(9);
    play(S, (x) => x.stage === 'verdict');
    expect([S.vstep, S.sus.who, S.sus.open]).toEqual(['check', 'cirak', true]);
    play(S, (x) => x.vstep === 'pins');
    expect(S.cleared).toEqual(['saatci', 'balikci', 'camci']);
    act(S, 'pin-3'); act(S, 'pin-0'); act(S, 'pin-1');
    act(S, 'accuse');
    expect([S.stage, S.vstep, S.feedback.key, S.pins]).toEqual(['verdict', 'pins', 'fb.pin.3', [3, 0, 1]]);
    act(S, 'pin-3'); act(S, 'pin-2'); act(S, 'accuse');
    expect(S.vstep).toBe('words');
    act(S, 'mend');
    expect([S.stage, S.ev]).toEqual(['exam', 'normal']);
    expect(R.actions(S).some((a: any) => a.id === 'hint')).toBe(false);
    const first = JSON.stringify(R.proof(S));
    draw(S, 'normal', R.proof(S).normal + 45);
    act(S, 'check');
    expect(S.events[0].payload).toMatchObject({ stepId: 'sinav-normal', correct: false, errorCode: 'E_NORMAL', hintLevel: 0 });
    expect(JSON.stringify(R.proof(S))).not.toBe(first);
    play(S, (x) => x.stage === 'exam' && x.ev === 'reason');
    const held = [S.exam.n, S.exam.v];
    act(S, 'reason-1');
    // Yalnız neden sorusu yinelenir; çizim durur.
    expect([S.ev, S.exam.n, S.exam.v]).toEqual(['reason', ...held]);
    play(S, (x) => x.stage === 'exam' && x.exam.n === 2);
    expect(S.ev).toBe('ray');
    expect(R.proof(S).rough).toHaveLength(3);
    expect(new Set(R.proof(S).rough.map((q: any) => q.normal)).size).toBe(3);
    play(S, (x) => x.stage === 'exam' && x.ev === 'reason');
    expect(S.exam.k).toBe(2);
    play(S, (x) => x.done);
    expect(S.stage).toBe('done');
  });

  it('kâğıt çizimlerinde 45° gelme açısı yoktur', () => {
    for (const list of R.EXAM) for (const v of list) {
      const back = (v.in + 180) % 360;
      for (const normal of v.normals ?? [O.facingNormal(v.in, v.theta)]) expect(Math.round(O.diff(back, normal))).not.toBe(45);
    }
  });

  it('son izde kaydedilen bulmaca yeniden açılır; aynalar sıfırlanır, çözülünce pano geri gelir', () => {
    const S = fresh(9);
    play(S, (x) => x.level === 19 && x.stage === 'level-done');
    expect(S.made).toHaveLength(2); // yardımlı ve yardımsız tur
    act(S, 'open-0');
    expect([S.stage, S.replay, S.c.m1, S.c.built]).toEqual(['case', true, 90, 1]);
    play(S, (x) => x.stage === 'level-done');
    expect(S.replay).toBe(false);
  });

  it('dört söz ışıkla sınanır: yön ve uyum bağımsız hesapla aynıdır', () => {
    const rad = Math.PI / 180;
    for (const who of R.SUSPECTS) for (let v = 0; v < 4; v++) {
      const q = R.susOf({ sus: { who, v }, order: { lay: 0 } });
      // Fenerden aynaya gelen ışını aynanın kendi çizgisinde yansıt.
      const dx = q.m[0] - q.lamp[0], dy = q.lamp[1] - q.m[1], len = Math.hypot(dx, dy);
      const t = [Math.cos(q.theta * rad), Math.sin(q.theta * rad)], d = [dx / len, dy / len];
      const dot = d[0] * t[0] + d[1] * t[1], r = [2 * dot * t[0] - d[0], 2 * dot * t[1] - d[1]];
      const w = [q.spot[0] - q.m[0], q.m[1] - q.spot[1]], along = w[0] * r[0] + w[1] * r[1], off = Math.abs(w[0] * r[1] - w[1] * r[0]);
      const reaches = along > 0 && off < 45;
      expect(reaches, `${who} ${v}`).toBe(q.reaches);
      expect(q.fits).toBe(who !== 'cirak');
      expect(Math.cos((q.out * rad)) * r[0] + Math.sin(q.out * rad) * r[1]).toBeCloseTo(1, 5);
      expect(q.i).not.toBe(45);
      for (const [x, y] of [q.lamp, q.spot]) { expect(x).toBeGreaterThan(40); expect(x).toBeLessThan(1500); expect(y).toBeGreaterThan(40); expect(y).toBeLessThan(990); }
    }
  });

  it('sözü çocuk sınar: yanlış çizginin nedeni söylenir ve fener yer değiştirir', () => {
    for (const seed of [1, 4, 9]) {
      const S = fresh(seed);
      play(S, (x) => x.level === 5 && x.stage === 'level-done');
      expect([S.sus.who, S.sus.open, S.sus.step]).toEqual(['saatci', true, 'ray']);
      const ids = R.actions(S).map((a: any) => a.id);
      expect(ids).not.toContain('next-level');
      expect(ids).not.toContain('send');
      const q = R.susOf(S);
      // Gelen ışının üstüne çizmek yanlıştır.
      act(S, 'sray-l');
      for (let n = 0; n < 80 && S.sus.ray !== q.back; n++) act(S, 'sray-l');
      act(S, 'send');
      expect([S.feedback.key, S.sus.v, S.sus.ray, S.cleared]).toEqual(['fb.see.back', 1, null, []]);
      expect(S.events[0].payload).toMatchObject({ stepId: 'soz-isin', correct: false });
      // Beş derece yanlış çizgi de geçmez.
      const near = R.susOf(S).out + 5;
      act(S, 'sray-l');
      for (let n = 0; n < 80 && S.sus.ray !== near; n++) act(S, 'sray-l');
      act(S, 'send');
      expect([S.sus.step, S.cleared]).toEqual(['ray', []]);
      play(S, (x) => x.sus?.step === 'say');
      act(S, 'stmt-no');
      expect([S.sus.step, S.sus.v, S.cleared]).toEqual(['ray', 3, []]);
      play(S, (x) => x.sus?.open === false);
      expect(S.cleared).toEqual(['saatci']);
      expect(R.actions(S).map((a: any) => a.id)).toContain('next-level');
    }
  });

  it('haritadan seçilen yer yeniden oynanır ve haritaya dönülür', () => {
    const S = fresh(9);
    play(S, (x) => x.done);
    Object.assign(S, { done: false, stage: 'free' });
    act(S, 'go-5');
    expect(S.level).toBe(5);
    play(S, (x) => x.stage === 'free');
    expect(S.stage).toBe('free');
  });

  it('lamba, çizim yapılmadan yakılamaz', () => {
    const S = fresh(3);
    toRound(S, 1);
    expect(act(S, 'light')).toBe(false);
    toRound(S, 2);
    draw(S, 'normal', R.variant(S).normal);
    expect(act(S, 'light')).toBe(false);
    toRound(S, 3);
    expect(act(S, 'light')).toBe(false);
    for (let level = 1; level < 20; level++) { R.jumpTo(S, level); expect(act(S, 'light'), `iz ${level + 1}`).toBe(false); }
  });

  it('5° parmak kayması hata sayılmaz, 10° sayılır', () => {
    for (const [off, ok] of [[5, true], [-5, true], [10, false]] as const) {
      const S = fresh(4);
      toRound(S, 1);
      draw(S, 'ray', R.variant(S).out + off);
      act(S, 'light');
      expect(S.last.ok).toBe(ok);
    }
  });

  it('rastgele oynayış izleri bitiremez', () => {
    for (let level = 1; level < 20; level++) {
      const S = fresh(level);
      const t = tools(level * 97);
      R.jumpTo(S, level);
      for (let n = 0; n < 150 && S.level === level; n++) {
        const a = t.pick(R.actions(S).filter((x: any) => x.id !== 'listen')) as any;
        R.apply(S, a, t);
      }
      expect(S.level, `iz ${level + 1}`).toBe(level);
    }
  });

  it('kayıt: her aşamada kopyalanıp geri yüklenen durum aynı yoldan biter', () => {
    const S = fresh(9);
    for (let n = 0; n < 1500 && !S.done; n++) {
      if (n % 7 === 0) {
        const copy = JSON.parse(JSON.stringify(S));
        expect(R.solve(copy)).toEqual(R.solve(S));
        expect(R.actions(copy)).toEqual(R.actions(S));
      }
      act(S, R.goodAction(S));
    }
    expect(S.done).toBe(true);
    expect(S.made.length).toBeGreaterThan(0);
    expect(JSON.stringify(S)).not.toMatch(/nickname|Deniz/);
  });

  it('aynı tohum aynı sıra; tohumlar düzen sırasını değiştirir', () => {
    expect(JSON.stringify(fresh(3))).toBe(JSON.stringify(fresh(3)));
    expect(new Set([1, 2, 3, 4, 5, 6].map((s) => JSON.stringify(fresh(s).order))).size).toBeGreaterThan(1);
  });

  it('kayıttaki her hata kodu manifestte bildirilmiş; iki kazanım da izlere bağlı', () => {
    const codes = new Set(manifest.levels.flatMap((l: any) => l.errorCodes));
    for (const c of Object.keys(R.ERROR_TO_LEVEL)) expect(manifest.errorToLevel[c], c).toBe(R.ERROR_TO_LEVEL[c]);
    for (const c of codes) expect(Object.keys(manifest.errorToLevel)).toContain(c);
    expect(manifest.levels.map((l: any) => l.levelId)).toEqual(R.LEVELS.map((l: any) => l.id));
    expect(manifest.levels.filter((l: any) => l.outcomeIds.includes('G6-FEN-17')).length).toBeGreaterThanOrEqual(5);
    for (const k of C.LIST) for (const v of k.variants) {
      const n = R.ORDER.indexOf(k.name) + 1;
      for (const p of k.judge(v, k.init(v)).parts) if (p.code) expect(manifest.levels[n].errorCodes, `${k.name}`).toContain(p.code);
    }
  });

  it('ekrana çıkabilecek her metin anahtarı tr.json içinde', () => {
    const keys = ['fb.short', 'fb.okHelp', 'fb.again.help', 'fb.again.alone', 'fb.proofWrong', 'fb.miss.kur', 'say.ev.normal', 'say.ev.angle', 'say.ev.ray', 'fb.ev.angle', 'fb.ev.ray', 'fb.ev.angleSurface', 'fb.ev.angleWrong', 'fb.ev.rayWrong', 'fb.miss.glare.siyirma', 'name.oldpath', 'lens.title', 'lens.in', 'lens.smooth', 'lens.rough', 'step.angle', 'say.why', 'say.explained', 'say.levelDone', 'say.done', 'goal.ev.normal', 'goal.ev.angle', 'goal.ev.ray', 'goal.ev.done', 'ui.checkMine'];
    for (const r of ['surface', 'side', 'behind', 'unequal', 'normal']) keys.push(`fb.miss.${r}`);
    for (const k of ['ornek', 'tahmin', 'normal', 'kur', 'done', 'level', ...R.ORDER]) keys.push(`goal.${k}`);
    for (const k of ['tahmin', 'normal', 'kur']) keys.push(`hint.${k}`, `fb.ok.${k}`, `say.${k}`, `say.ok.${k}`, `explain.${k}`);
    for (const k of C.LIST) {
      keys.push(`hint.${k.name}`, `fb.ok.${k.name}`, `say.ok.${k.name}`, `explain.${k.name}`);
      for (const v of k.variants) {
        keys.push(`say.${k.name}.${v.sit}`);
        const c = JSON.parse(JSON.stringify(k.init(v)));
        for (let n = 0; n < 200; n++) {
          for (const p of k.judge(v, c).parts) keys.push(`fb.miss.${k.name}.${p.step.replace(/\d+$/, '')}`);
          for (const s of C.steps(k, v, c)) keys.push(`step.${s.key}`);
          for (const q of k.controls(v, c)) keys.push(/^surface\d/.test(q.label) ? 'ctl.surface' : `ctl.${q.label}`);
          const id = C.next(k, v, c);
          if (id === 'light') break;
          C.act(k, v, c, id);
        }
      }
    }
    for (const l of R.LEVELS) keys.push(`level.${l.n}`);
    expect([...new Set(keys)].filter((k) => !(k in tr))).toEqual([]);
  });
});
