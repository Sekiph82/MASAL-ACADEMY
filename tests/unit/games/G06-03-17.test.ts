// Baş Editör (G06-03-17) — kural, içerik, tekrar, tahminle geçilemezlik ve kayıt testleri.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gamesDir, loadRules, tools } from '../helpers/game-rules';

const ID = 'G06-03-17', dir = join(gamesDir, ID), R = loadRules(ID);
const w: any = {};
new Function('window', readFileSync(join(dir, 'game', 'content.js'), 'utf8'))(w);
const C = w.BE_CONTENT;
const items = Object.values<any>(C.ITEMS);
const fresh = (seed = 1): any => R.init(seed, tools(seed));
const ids = (S: any): string[] => R.actions(S).map((a: any) => a.id);
const act = (S: any, id: string) => { expect(ids(S), `${S.queue[S.i].key}: ${id}`).toContain(id); R.apply(S, { id }); return S.events as any[]; };
const good = (S: any, sink: any[] = []) => { sink.push(...act(S, [...R.goodActions(S)][0] as string)); };
const finish = (S: any, sink: any[] = []) => { let n = 0; while (S.stage !== 'done' && n++ < 200) good(S, sink); return S; };
const set = (S: any) => { let n = 0; while (R.diff(S).length && n++ < 30) act(S, `gap-${R.diff(S)[0]}`); };
const codes = (ev: any[]) => ev.filter((e) => e.type === 'attempt').map((e) => e.payload.errorCode);

describe('içerik', () => {
  it('her çift aynı harflerden oluşur, tek fark yer eki ile bağlaç arasındaki boşluktur', () => {
    for (const p of C.PAIRS) {
      const a = C.split(p.ek), b = C.split(p.bag), it = C.ITEMS[`${p.id}-ek`];
      expect(a.letters).toEqual(b.letters);
      expect(b.spaces.filter((k: number) => !a.spaces.includes(k))).toEqual([it.daAt]);
      expect(a.letters.slice(it.daAt, it.daAt + 2).join('')).toBe(p.da);
      expect(['da', 'de']).toContain(p.da);
      expect(C.join(a.letters, a.spaces)).toBe(p.ek);
    }
  });
  it('her cümlenin fotoğrafı, ipucu ve açıklaması var; cümle kaynak dosyasında geçiyor', () => {
    const source = readFileSync(join(dir, 'design', 'KAYNAK.md'), 'utf8');
    for (const it of items) {
      for (const k of ['clue', 'ok', 'means', 'otherMeans']) expect(it[k], `${it.key}.${k}`).toBeTruthy();
      expect(existsSync(join(dir, 'game', 'assets', `${it.photo}.webp`)), it.photo).toBe(true);
      expect(source).toContain(it.good);
    }
  });
});

describe('akış', () => {
  it('doğru yol sayfayı bitirir: rehberli + üç yeni fotoğraf, iki yazım da sorulur, iki kalıp yanlış gelir', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const events: any[] = []; const S = finish(fresh(seed), events);
      expect(S.stage).toBe('done');
      expect(S.queue).toHaveLength(4);
      expect(new Set(S.queue.map((e: any) => C.ITEMS[e.key].pair)).size).toBe(4);
      expect(new Set(S.queue.slice(1).map((e: any) => C.ITEMS[e.key].kind))).toEqual(new Set(['ek', 'bag']));
      expect(S.queue.slice(1).filter((e: any) => e.wrongStart)).toHaveLength(2);
      const done = events.filter((e) => e.type === 'level_completed').map((e) => e.payload);
      expect(done).toHaveLength(1);
      expect(done[0]).toMatchObject({ tasksTotal: 4, tasksCorrect: 4, tasksIndependentCorrect: 3 });
    }
  });
  it('kalıbın gelişi doğru yazımı ele vermez: iki yazım da hem bitişik hem ayrı gelir', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 80; seed++) for (const e of fresh(seed).queue.slice(1)) seen.add(`${C.ITEMS[e.key].kind}:${e.wrongStart}`);
    expect(seen.size).toBe(4);
  });
  it('atlama yok: yanlış basılınca sıradaki habere geçilmez', () => {
    const S = fresh(); act(S, 'press'); expect(S.stage).toBe('misprint');
    expect(ids(S)).not.toContain('next'); act(S, 'fix'); expect(S.stage).toBe('work');
  });
  it('ipuçlu ya da yanlışlı çözümden sonra yeni örnek gelir; sayfa iki yardımsız doğru olmadan kapanmaz', () => {
    const S = fresh(3); const events: any[] = [];
    while (S.i < 3) good(S, events);
    act(S, 'hint'); set(S); events.push(...act(S, 'press'));
    expect(events.filter((e) => e.type === 'level_completed')).toHaveLength(0);
    expect(S.queue).toHaveLength(5);
    expect(C.ITEMS[S.queue[4].key].pair).not.toBe(C.ITEMS[S.queue[3].key].pair);
    finish(S, events);
    expect(S.queue.length).toBeGreaterThanOrEqual(6);
    expect(events.filter((e) => e.type === 'level_completed')).toHaveLength(1);
  });
  it('hep “Baskıya ver” ya da hep aynı boşluk sayfayı bitiremez', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const S = fresh(seed);
      for (let n = 0; n < 300 && S.stage !== 'done'; n++) act(S, S.stage === 'work' ? 'press' : S.stage === 'misprint' ? 'fix' : 'next');
      expect(S.stage).not.toBe('done');
    }
  });
  it('“da’dan önceki araya hep dokun” taktiği sayfayı ezberden bitirtmez', () => {
    let finished = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const S = fresh(seed); let touched = false;
      for (let n = 0; n < 200 && S.stage !== 'done'; n++) {
        if (S.stage === 'work') { if (!touched) { act(S, `gap-${R.item(S).daAt}`); touched = true; } else { act(S, 'press'); touched = false; } } else if (S.stage === 'misprint') { act(S, 'fix'); touched = true; } else act(S, 'next');
      }
      if (S.stage === 'done') finished++;
    }
    expect(finished).toBe(0);
  });
});

describe('hata kodları', () => {
  const at = (kind: string) => { for (let seed = 1; seed < 200; seed++) { const S = fresh(seed); let n = 0; good(S); while (S.stage !== 'done' && n++ < 60) { if (S.stage === 'work' && R.item(S).kind === kind) return S; good(S); } } throw new Error(kind); };
  it('yer eki ayrı yazılırsa E_DA_AYRI', () => { const S = at('ek'); set(S); act(S, `gap-${R.item(S).daAt}`); expect(codes(act(S, 'press'))).toEqual(['E_DA_AYRI']); expect(S.fb.key).toBe('fb.E_DA_AYRI'); });
  it('bağlaç bitişik yazılırsa E_DA_BITISIK', () => { const S = at('bag'); set(S); act(S, `gap-${R.item(S).daAt}`); expect(codes(act(S, 'press'))).toEqual(['E_DA_BITISIK']); });
  it('başka yerden bölünürse E_SINIR', () => { const S = fresh(); set(S); act(S, 'gap-2'); expect(codes(act(S, 'press'))).toEqual(['E_SINIR']); });
  it('her hata kodu bir seviyeye döner', () => { for (const c of R.CODES) expect(R.ERROR_TO_LEVEL[c]).toBe(`${ID}-L01`); });
});

describe('kayıt', () => {
  it('yarıda alınan kayıt aynı yerden, aynı kuyrukla sürer', () => {
    const S = fresh(9); for (let n = 0; n < 7; n++) good(S);
    act(S, 'gap-2');
    const T = R.migrate(JSON.parse(JSON.stringify(S)));
    expect(ids(T)).toEqual(ids(S)); expect(R.text(T)).toBe(R.text(S));
    finish(S); finish(T); expect(T.queue).toEqual(S.queue);
  });
  it('tanınmayan ya da bozuk kayıt reddedilir', () => {
    expect(R.migrate(null)).toBeNull();
    expect(R.migrate({ v: 99 })).toBeNull();
    const S = fresh(); S.queue[0].key = 'yok'; expect(R.migrate(S)).toBeNull();
  });
});
