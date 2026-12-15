// Kuvvet Arenası (G06-02-04) v9 — kural testleri (GAME_CONTRACT.md §8 kapı 1).
// İçerik content/v9/science/force-arena/tasks.json ile birebir; her görev çözülebilir; fizik tutarlı;
// sınavda yardım yok; hata kodları seviyeye eşlenir; rastgele oyunla ustalık yok; tekrar ölçüm farklı sayılarla.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHANNEL, PROTOCOL_VERSION, validateGameMessage } from '../../../packages/game-sdk/src/protocol';
import { gamesDir, loadRules, root } from '../helpers/game-rules';

const ID = 'G06-02-04';
const R = loadRules(ID);
const SRC = JSON.parse(readFileSync(join(root, 'content', 'v9', 'science', 'force-arena', 'tasks.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(gamesDir, ID, 'masal.json'), 'utf8'));
const tr = JSON.parse(readFileSync(join(gamesDir, ID, 'game', 'i18n', 'tr.json'), 'utf8'));
const SEEDS = [1, 2, 3, 7, 42];
const act = (S: any, id: string) => { const a = R.actions(S).find((x: any) => x.id === id); if (!a) return false; R.apply(S, a); return true; };
const next = (S: any) => act(S, R.solve(S, 1)[0]);
/** Çözücüyle oyna, her eylemin olaylarını topla. */
function playSolved(seed: number) {
  const S = R.init(seed); const events: any[] = []; let n = 0;
  while (!S.done && n++ < 50000) { if (!next(S)) break; events.push(...S.events); }
  return { S, events };
}
/** Sınavın ilk adımını bilerek yanlış cevapla. */
function answerWrong(S: any) {
  const st = R.step(S);
  if (st.k === 'num') { act(S, st.ans === '9' ? 'key-8' : 'key-9'); act(S, 'check'); return; }
  if (st.k === 'pick') { act(S, `opt-${st.ans === 0 ? 1 : 0}`); return; }
  throw new Error(`beklenmeyen ilk adım ${st.k}`);
}

describe(`${ID} içerik tasks.json ile birebir`, () => {
  it('31 seviye, 200 görev; başlık ve görev sırası aynı', () => {
    expect(R.LEVELS).toHaveLength(31);
    expect(R.LEVELS.map((l: any) => l.title)).toEqual(SRC.levels.map((l: any) => l.title));
    expect(R.LEVELS.map((l: any) => l.taskIds)).toEqual(SRC.levels.map((l: any) => l.taskIds));
    expect(Object.keys(R.CONTENT)).toHaveLength(200);
  });
  it('soru, çözüm, beceri ve tanı alanları kelimesi kelimesine aynı', () => {
    for (const t of SRC.tasks) {
      const c = R.CONTENT[t.id];
      for (const k of ['question', 'solution', 'skill', 'mode', 'source', 'misconception', 'repair']) expect(c[k], `${t.id}.${k}`).toEqual(t[k]);
      expect(c.reviewLevels).toEqual(t.reviewLevels);
      const T = R.makeTask(t.id, 1);
      expect(T.question).toBe(t.question);
      expect(T.solution).toBe(t.solution);
    }
  });
  it('bütün görevler özgün: hiçbiri MEB sorusu diye etiketlenmez', () => {
    expect(SRC.tasks.every((t: any) => t.source === 'original')).toBe(true);
  });
  it('manifest seviyeleri motordan üretilmiş', () => {
    expect(manifest.levels.map((l: any) => l.title)).toEqual(R.LEVELS.map((l: any) => l.title));
    expect(manifest.levels.slice(0, 3).every((l: any) => l.outcomeIds.length === 0)).toBe(true); // 001–020 önkoşul
    expect(manifest.levels.slice(29).every((l: any) => l.phase === 'exam')).toBe(true);
  });
});

describe(`${ID} fizik doğruluğu`, () => {
  it('hareket sonucu: dengelenmiş/dengelenmemiş, duran/hareketli', () => {
    expect(R.outcome(0, 0)).toBe('still');
    expect(R.outcome(0, 3)).toBe('startR');
    expect(R.outcome(0, -2)).toBe('startL');
    expect(R.outcome(1, 0)).toBe('steady');
    expect(R.outcome(-1, 0)).toBe('steady');
    expect(R.outcome(1, 2)).toBe('faster');
    expect(R.outcome(1, -2)).toBe('slower');
    expect(R.outcome(-1, 4)).toBe('slower');
  });
  it('sahnedeki kuvvetlerden doğrudan sorulan bileşke/dengeleyici cetveli fizikle aynı', () => {
    let checked = 0;
    for (const id of Object.keys(R.CONTENT)) {
      const T = R.makeTask(id, 1); if (!T.forces.length || T.scene === 'grid') continue;
      for (const st of T.steps) {
        if (['set', 'combo', 'dirs'].includes(st.k)) break; // ayardan sonra kuvvetler değişir
        if (st.k !== 'ruler') continue;
        const net = R.netOf(T.forces);
        expect(st.ansN, `${id} ${st.ask}`).toBe(st.bal ? -net : net);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(20);
  });
  it('hareket tahmini seçenekleri fizik modeliyle aynı', () => {
    const out: Record<string, string> = { 'Aynı süratle devam eder': 'steady', 'Sabit hızla sürer': 'steady', 'Hızlanır': 'faster', 'Başlangıçta yavaşlar': 'slower', 'Durmaya devam eder': 'still', 'Sağa doğru harekete başlar': 'startR', 'Sola doğru harekete başlar': 'startL' };
    let checked = 0;
    for (const id of Object.keys(R.CONTENT)) {
      const T = R.makeTask(id, 1); if (!T.forces.length || T.scene === 'twin') continue;
      for (const st of T.steps) {
        if (['set', 'combo', 'dirs'].includes(st.k)) break;
        if (st.k !== 'pick' || !(st.opts[st.ans] in out)) continue;
        expect(out[st.opts[st.ans]], id).toBe(R.outcome(T.v0, R.netOf(T.forces)));
        checked++;
        break; // sonraki tahminler çok aşamalı görevlerde değişen kuvvetlere aittir
      }
    }
    expect(checked).toBeGreaterThan(5);
  });
  it('son sayısal cevap tasks.json çözümündeki sayılarla çelişmez', () => {
    const bad: string[] = [];
    for (const id of Object.keys(R.CONTENT)) {
      const T = R.makeTask(id, 1); const sol = R.CONTENT[id].solution as string;
      const nums = (sol.match(/\d+/g) || []).map(Number);
      // Son cevap adımı (sayı ya da cetvel); ara adımlar (yön toplamları) çözümde yazmayabilir.
      const last = T.steps.filter((st: any) => st.k === 'num' || st.k === 'ruler').pop();
      if (!last) continue;
      const v = last.k === 'num' ? Number(last.ans) : Math.abs(last.ansN);
      if (nums.length && !nums.includes(v)) bad.push(`${id}: ${v} ∉ "${sol}"`);
    }
    expect(bad).toEqual([]);
  });
});

describe(`${ID} oynanış`, () => {
  it.each(SEEDS)('çözücü 200 görevin hepsini bitirir (tohum %i), hiç yanlış yok', (seed) => {
    const { S, events } = playSolved(seed);
    expect(R.status(S)).toBe('won');
    expect(S.served).toBe(200);
    const att = events.filter((e) => e.type === 'attempt');
    expect(att.length).toBeGreaterThan(300);
    expect(att.every((e) => e.payload.correct)).toBe(true);
    const done = events.filter((e) => e.type === 'level_completed').map((e) => e.payload.levelId);
    expect(done).toEqual(R.LEVELS.map((l: any) => l.id));
  });
  it('bütün olaylar SDK protokolüne uyar', () => {
    const { events } = playSolved(2);
    const S = R.init(3); act(S, 'hint'); events.push(...S.events);
    const S2 = R.init(1); S2.unlocked = 30; R.jumpTo(S2, 29); events.push(...S2.events); answerWrong(S2); events.push(...S2.events);
    for (const e of events.filter((x) => x.payload)) {
      const v = validateGameMessage({ channel: CHANNEL, v: PROTOCOL_VERSION, gameId: ID, seq: 0, type: e.type, payload: e.payload });
      expect(v.ok ? null : `${e.type}: ${(v as any).error}`).toBeNull();
    }
  });
  it('seçenek sırası tohuma göre karışır (cevap hep aynı yerde değil)', () => {
    const pos = new Set<number>();
    for (const seed of SEEDS) pos.add(R.makeTask('013', seed).steps[0].ans);
    expect(pos.size).toBeGreaterThan(1);
  });
  it('rastgele dokunuşlarla oyun ustalıkla bitmez', () => {
    for (const seed of SEEDS) {
      const S = R.init(seed); let r = seed * 99991;
      const rnd = () => ((r = (r * 1103515245 + 12345) >>> 0) / 4294967296);
      for (let i = 0; i < 6000 && !S.done; i++) { const acts = R.actions(S).filter((a: any) => a.id !== 'listen' && a.id !== 'hint'); R.apply(S, acts[Math.floor(rnd() * acts.length)]); }
      expect(S.done).toBe(false);
      expect(S.li).toBeLessThan(29);
    }
  });
});

describe(`${ID} öğretim ve sınav`, () => {
  it('ilk görev model (gösterim); sonrakilerde gösterim yalnız 3. ipucunda', () => {
    const S = R.init(1);
    expect(R.ghost(S)).toBe(true);
    while (S.ti === 0) next(S);
    expect(R.ghost(S)).toBe(false);
    act(S, 'hint'); act(S, 'hint'); expect(R.ghost(S)).toBe(false);
    act(S, 'hint'); expect(R.ghost(S)).toBe(true);
    expect(R.actions(S).some((a: any) => a.id === 'hint')).toBe(false);
  });
  it('yanlış cevap hata kodu ve geri bildirim verir, öğrenmede ilerletmez', () => {
    const S = R.init(1); const st = R.step(S);
    act(S, `opt-${st.ans === 0 ? 1 : 0}`);
    const a = S.events.find((e: any) => e.type === 'attempt');
    expect(a.payload.correct).toBe(false);
    expect(manifest.errorToLevel[a.payload.errorCode]).toBe('G06-02-04-L01');
    expect(S.ti).toBe(0); expect(S.si).toBe(0);
    expect(S.feedback.tone).toBe('warn');
  });
  it('bağımsız sınav: ipucu yok, gösterim yok, tek deneme; yanlışta yanılgı + onarım + tekrar seviyesi', () => {
    const S = R.init(1); S.unlocked = 30; R.jumpTo(S, 29);
    expect(R.isExam(S)).toBe(true);
    expect(R.ghost(S)).toBe(false);
    expect(R.actions(S).some((a: any) => a.id === 'hint')).toBe(false);
    const id0 = R.task(S).id;
    answerWrong(S);
    const att = S.events.find((e: any) => e.type === 'attempt');
    expect(att.payload.correct).toBe(false);
    expect(R.CODE_LEVEL[att.payload.errorCode]).toBe(R.CONTENT[id0].reviewLevels[0]);
    while (R.task(S).id === id0) next(S);
    expect(S.feedback.key).toBe('examWrong');
    expect(S.feedback.vars.misconception).toBe(R.CONTENT[id0].misconception);
    expect(S.feedback.vars.reviewLevels).toEqual(R.CONTENT[id0].reviewLevels);
    expect(S.pendingRetest).toContain(id0);
  });
  it('yanlış sınav maddesi sonda farklı sayılı varyantla yeniden ölçülür', () => {
    const S = R.init(1); S.unlocked = 30; R.jumpTo(S, 29);
    const id0 = R.task(S).id; answerWrong(S);
    let n = 0; while (!S.done && R.level(S).n !== 32 && n++ < 5000) next(S);
    expect(R.level(S).n).toBe(32);
    const T = R.task(S);
    expect(T.id).toBe(id0); expect(T.variant).toBe(true);
    expect(T.question).not.toBe(R.CONTENT[id0].question);
    while (!S.done) next(S);
    expect(S.exam[`${id0}v`]).toBe(true);
  });
  it('her sınav maddesinin farklı sorulu varyantı var', () => {
    for (const t of SRC.tasks.filter((x: any) => Number(x.id) >= 181)) {
      const v = R.makeTask(t.id, 1, true);
      expect(v.variant).toBe(true);
      expect(v.question, t.id).not.toBe(t.question);
    }
  });
});

describe(`${ID} metin`, () => {
  it('seviye kuralları, gözlem ve geri bildirim anahtarları tr.json içinde', () => {
    for (let n = 1; n <= 32; n++) expect(tr[`rule.L${n}`], `rule.L${n}`).toBeTruthy();
    const src = readFileSync(join(gamesDir, ID, 'game', 'rules.js'), 'utf8');
    const keys = [...src.matchAll(/key: '([a-zA-Z.]+)'/g), ...src.matchAll(/'(fb\.[a-zA-Z]+)'/g)].map((m) => m[1]!);
    for (const k of new Set(keys)) if (!['why', 'say', 'solved', 'examWrong'].includes(k) && !k.startsWith('hint')) expect(tr[k], k).toBeTruthy();
    for (const o of ['still', 'startR', 'startL', 'steady', 'faster', 'slower']) expect(tr[`obs.${o}`]).toBeTruthy();
    for (const k of ['pick', 'multi', 'num', 'ruler', 'set', 'combo', 'dirs', 'point', 'sort', 'order', 'build', 'run', 'next']) expect(tr[`hint.${k}`], k).toBeTruthy();
  });
});
