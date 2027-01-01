import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// Koşu testleri binlerce adım oynar; yüklü makinede 5 sn yetmez.
vi.setConfig({ testTimeout: 60_000 });
import { gamesDir } from '../helpers/game-rules';

const dir = join(gamesDir, 'G06-01-05', 'game');
function load() {
  const win: any = {};
  for (const f of ['kos.js', 'rules.js']) new Function('window', readFileSync(join(dir, f), 'utf8'))(win);
  new Function('window', 'location', 'crypto', 'document', readFileSync(join(dir, 'ga-kernel.js'), 'utf8'))(win, { pathname: '/' }, globalThis.crypto, {});
  return win as { KOS: any; GAME_RULES: any; GAKernel: any };
}
const { KOS, GAME_RULES: R, GAKernel } = load();
const manifest = JSON.parse(readFileSync(join(gamesDir, 'G06-01-05', 'masal.json'), 'utf8'));
const texts = JSON.parse(readFileSync(join(dir, 'i18n', 'tr.json'), 'utf8'));
const fresh = (seed = 1) => { const H = GAKernel(R); H.api.reset(seed); return H; };
const events = (H: any, type?: string) => H.S.events.splice(0).filter((e: any) => !type || e.type === type);
const atShare = () => { const H = fresh(); R.jumpTo(H.S); events(H); return H; };
const setBoats = (H: any, n: number) => { while (H.S.n < n) H.api.step('cok'); while (H.S.n > n) H.api.step('az'); };
const pour = (H: any) => { while (H.api.step('elma')); while (H.api.step('erik')); };
const deal = (H: any, n: number) => { setBoats(H, n); pour(H); H.api.step('bolustur'); return H.S.result; };

/** Kurallardan bağımsız çözüm: iki sayıyı da kalansız bölen sayılar, tek tek deneyerek. */
const commonDivisors = (a: number, b: number) => { const out: number[] = []; for (let d = 1; d <= Math.min(a, b); d++) if (a % d === 0 && b % d === 0) out.push(d); return out; };
const right = (f: any) => commonDivisors(f.a, f.p).filter((d) => d >= f.min && d <= 12);
const wrong = (f: any) => [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find((n) => f.a % n || f.p % n)!;

describe('G06-01-05 paylaşım kuralı', () => {
  it('her filoda en az bir doğru kayık sayısı var ve kurallar bağımsız çözümle aynı', () => {
    expect(R.FLEETS.length).toBeGreaterThanOrEqual(8);
    for (const f of R.FLEETS) {
      expect(right(f).length).toBeGreaterThan(0);
      expect(R.answers(f)).toEqual(right(f));
    }
  });
  it('ilk filo koşuda toplanan meyvedir', () => { expect({ a: R.FLEETS[0].a, p: R.FLEETS[0].p }).toEqual(KOS.NEED); });
  it('gerçek sonuç: her kayığa bölüm, dışarıda kalan', () => {
    for (const f of R.FLEETS) for (let n = 2; n <= 12; n++) {
      const r = R.share(f, n);
      expect(r.eachA * n + r.leftA).toBe(f.a); expect(r.eachP * n + r.leftP).toBe(f.p);
      expect(r.leftA).toBeLessThan(n); expect(r.leftP).toBeLessThan(n);
      expect(r.ok).toBe(right(f).includes(n));
      expect(r.code).toBe(r.leftA || r.leftP ? 'E_ARTAN_KALDI' : n < f.min ? 'E_AZ_KAYIK' : null);
    }
  });
  it('art arda iki yardımsız doğru olmadan görev bitmez', () => {
    const H = atShare();
    deal(H, right(R.fleet(H.S))[0]);
    expect(H.S.done).toBe(false);
    expect(events(H, 'attempt')).toHaveLength(1);
    H.api.step('devam'); expect(H.S.screen).toBe('share'); expect(H.S.q).toBe(1);
    deal(H, right(R.fleet(H.S))[0]);
    expect(H.S.done).toBe(true);
    expect(events(H, 'level_completed')[0].payload).toMatchObject({ tasksTotal: 2, tasksCorrect: 2, tasksIndependentCorrect: 2 });
    H.api.step('devam'); expect(H.S.screen).toBe('done'); H.api.step('bitir'); expect(H.api.status()).toBe('won');
  });
  it('yanlış ya da ipuçlu paylaşım seriyi sıfırlar ve yeni sayılar getirir', () => {
    const H = atShare();
    deal(H, right(R.fleet(H.S))[0]); H.api.step('devam');
    const r = deal(H, wrong(R.fleet(H.S)));
    expect(r.code).toBe('E_ARTAN_KALDI'); expect(H.S.streak).toBe(0); H.api.step('devam'); expect(H.S.q).toBe(2);
    H.api.step('ipucu'); deal(H, right(R.fleet(H.S))[0]);
    expect(H.S.streak).toBe(0); expect(H.S.done).toBe(false);
    expect(events(H, 'hint_used')).toHaveLength(1);
  });
  it('rastgele kayık sayısı seçerek nadiren geçilir', () => {
    let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    let pass = 0;
    const trials = 2000;
    for (let i = 0; i < trials; i++) {
      const H = atShare();
      for (let q = 0; q < 2; q++) { const r = deal(H, 2 + Math.floor(rnd() * 11)); if (!r.ok) break; H.api.step('devam'); }
      if (H.S.done) pass += 1;
    }
    expect(pass / trials).toBeLessThan(0.07);
  });
  it('koşu becerisi ustalığa sayılmaz: koşuda deneme olayı yok', () => {
    const H = fresh();
    H.api.step('basla');
    for (let i = 0; i < 1500 && H.S.screen === 'run'; i++) H.api.step(R.bot(H.S));
    expect(events(H).filter((e: any) => e.type === 'attempt')).toHaveLength(0);
    expect(H.S.tries).toBe(0);
  });
});

describe('G06-01-05 elle dağıtma', () => {
  it('her dokunuş her kayığa birer meyve verir; tur yetmeyince artan iskelede kalır', () => {
    const H = atShare(); setBoats(H, 7);
    expect(H.api.step('bolustur')).toBe(false);
    H.api.step('elma');
    expect(R.onPier(H.S)).toEqual({ a: 17, p: 36 });
    pour(H);
    expect(R.onPier(H.S)).toEqual({ a: 3, p: 1 });
    expect(H.api.step('elma')).toBe(false); expect(H.api.step('erik')).toBe(false);
    expect(events(H, 'attempt')).toMatchObject([{ payload: { correct: false, errorCode: 'E_ARTAN_KALDI', response: '7' } }]);
  });
  it('dağıttıktan sonra sayıyı değiştirip bulmak ustalığa sayılmaz', () => {
    const H = atShare();
    setBoats(H, 7); pour(H); setBoats(H, 6);
    expect(R.onPier(H.S)).toEqual({ a: 24, p: 36 });
    pour(H); H.api.step('bolustur');
    expect(H.S.result).toMatchObject({ ok: true, tried: true }); expect(H.S.streak).toBe(0); expect(H.S.alone).toBe(0);
  });
  it('dağıtmadan önce sayıyı ayarlamak serbesttir; bir turdan sonra değiştirmek denemedir', () => {
    const H = atShare(); setBoats(H, 8); setBoats(H, 6); expect(H.S.spoiled).toBe(false);
    H.api.step('elma'); setBoats(H, 5); setBoats(H, 6); expect(H.S.spoiled).toBe(true);
  });
  it('yarım dağıtım kaydedilip geri yüklenir', () => {
    const H = atShare(); setBoats(H, 4); H.api.step('elma'); H.api.step('elma'); H.api.step('erik');
    const H2 = fresh(); H2.api.restore(JSON.parse(JSON.stringify(H.api.snapshot())));
    expect(R.migrate(H.api.snapshot())).toMatchObject({ n: 4, ea: 2, ep: 1 });
    expect(R.onPier(H2.S)).toEqual({ a: 16, p: 32 });
  });
});

describe('G06-01-05 liman koşusu', () => {
  const ride = (input: (w: any) => any, max = 60 * 60) => { const w = KOS.make(); for (let i = 0; i < max && !w.dead && !w.banked; i++) KOS.tick(w, input(w)); return w; };
  it('doğru oyuncu yaklaşık 30 saniyede kayığa atar; meyve 24 ve 36 olur', () => {
    const w = ride(KOS.pilot);
    expect(w.dead).toBeNull(); expect(w.banked).toBe(true); expect(w.stumbles).toBe(0);
    expect(w.t).toBeGreaterThan(24); expect(w.t).toBeLessThan(36);
    expect(w.got).toEqual({ a: 24, p: 36 });
    expect(w.pile.split('a').length - 1).toBe(w.got.a); expect(w.pile.split('p').length - 1).toBe(w.got.p);
  });
  it('hiç dokunmayan oyuncu düşer: gerilim gerçek', () => { const w = ride(() => ({})); expect(w.dead).not.toBeNull(); });
  it('ilk takılma meyve döker, ikinci takılmada kaz yakalar', () => {
    const w = KOS.make();
    w.items = [{ id: 0, s: 20, type: 'f', lane: 0, len: 0, done: false }, { id: 1, s: 60, type: 'f', lane: 0, len: 0, done: false }];
    w.pile = 'aaaaaapp'; w.got = { a: 6, p: 2 };
    for (let i = 0; i < 200 && w.stumbles < 1; i++) KOS.tick(w);
    expect(w.dead).toBeNull(); expect(w.got.a + w.got.p).toBe(2);
    for (let i = 0; i < 900 && !w.dead; i++) KOS.tick(w);
    expect(w.dead).toBe('kaz');
  });
  it('çarpışmadan sonra koşu anında yeniden başlar', () => {
    const H = fresh(); H.api.step('basla');
    for (let i = 0; i < 600 && H.S.screen === 'run'; i++) H.api.step('bekle');
    expect(H.S.screen).toBe('crash');
    H.api.step('yeniden');
    expect(H.S.screen).toBe('run'); expect(H.S.w.s).toBe(0); expect(H.S.crashes).toBe(1);
  });
});

describe('G06-01-05 kayıt', () => {
  const round = (H: any) => { const H2 = fresh(); H2.api.restore(JSON.parse(JSON.stringify(H.api.snapshot()))); return H2; };
  it('paylaşım ekranında kaydet–yükle aynı durumu verir', () => {
    const H = atShare(); deal(H, right(R.fleet(H.S))[0]); H.api.step('devam'); setBoats(H, 5);
    const H2 = round(H);
    for (const k of ['screen', 'q', 'n', 'ea', 'ep', 'streak', 'tries', 'right', 'alone', 'done', 'reached']) expect(H2.S[k]).toEqual(H.S[k]);
  });
  it('yarım koşu baştan başlar; sonuç ekranı sıradaki filoyla açılır', () => {
    const H = fresh(); H.api.step('basla'); H.api.step('bekle');
    const moved = R.migrate(H.api.snapshot());
    expect(moved.screen).toBe('title'); expect(moved.w).toBeNull();
    const S = atShare(); deal(S, wrong(R.fleet(S.S)));
    const after = R.migrate(S.api.snapshot());
    expect(after.q).toBe(1); expect(after.screen).toBe('title'); expect(after.reached).toBe(true);
  });
  it('bozuk kayıt reddedilir ya da sınırlanır', () => {
    expect(R.migrate(null)).toBeNull(); expect(R.migrate({ v: 99 })).toBeNull(); expect(R.migrate({ v: 1 })).toBeNull();
    const m = R.migrate({ v: 2, ea: 99, n: 999, streak: -4, q: 'x', right: 5, tries: 1 });
    expect(m.n).toBe(2); expect(m.ea).toBe(0); expect(m.streak).toBe(0); expect(m.q).toBe(0); expect(m.right).toBe(0);
  });
});

describe('G06-01-05 sözleşme', () => {
  it('yapı tanığı oyunu bitirir', () => {
    const w = R.structureWitness();
    const H = GAKernel(R); H.api.reset(w.routes[0].seed);
    for (const a of w.routes[0].actions) H.api.step(a);
    expect(H.api.status()).toBe('won');
  });
  it('manifestteki hata kodları ve metin anahtarları var', () => {
    expect(R.ERROR_TO_LEVEL).toEqual(manifest.errorToLevel);
    for (const f of ['main.js', 'index.html']) {
      const src = readFileSync(join(dir, f), 'utf8');
      for (const [, key] of src.matchAll(/['"]((?:ui|cue|crash|share|try|crate|res|done)\.[A-Za-z.]+)['"]/g)) expect(texts, key).toHaveProperty([key]);
    }
    for (const k of ['kaz', 's', 'v', 'b']) { expect(texts).toHaveProperty([`crash.title.${k}`]); expect(texts).toHaveProperty([`crash.${k}`]); }
  });
});
