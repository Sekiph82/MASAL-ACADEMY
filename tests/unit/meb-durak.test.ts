import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { root } from './helpers/game-rules';
// @ts-expect-error düz tarayıcı modülü
import { pickFor } from '../../apps/academy/public/giris/meb-veri.js';

const read = (f: string) => readFileSync(join(root, f), 'utf8');
const links = JSON.parse(read('apps/academy/public/giris/meb-baglanti.json')), map = JSON.parse(read('apps/academy/public/giris/meb-eslesme.json'));
const stationSrc = read('apps/academy/public/giris/meb-oyun.js'), bridgeSrc = read('packages/game-sdk/game/masal-bridge.js');

describe('MEB durağı: soru seçimi', () => {
  const q = (id: string, lid: string) => ({ id, lid }), items = [q('a', 'G-L01'), q('b', 'G-L02'), q('c', 'G-L02'), q('d', 'G-L03'), q('e', 'G-L01')];
  const ids = (x: { id: string }[]) => x.map((y) => y.id);
  it('önce biten bölümün konusu, sonra eski bölümler; ileriki bölümün konusu sorulmaz', () => {
    expect(ids(pickFor(items, {}, 'G-L02', 3, ['G-L01', 'G-L02']))).toEqual(['b', 'c', 'e']);
    expect(ids(pickFor(items, {}, 'G-L01', 5, ['G-L01']))).toEqual(['a', 'e']);
    // salon sırası 1, 3, 2 olan oyunda 2. bölümün konusu 3 bitince sorulmaz
    expect(ids(pickFor(items, {}, 'G-L03', 5, ['G-L01', 'G-L03']))).toEqual(['d', 'e', 'a']);
  });
  it('çözülmüş soru yeniden gelmez; soru kalmadıysa boş', () => {
    expect(ids(pickFor(items, { b: { ok: false } }, 'G-L02', 1))).toEqual(['c']);
    expect(pickFor(items, { a: {}, e: {} }, 'G-L01', 3)).toEqual([]);
  });
});

it('MEB sorusu olan her oyunun durakta kendi teması var', () => {
  for (const id of new Set([...Object.keys(links), ...Object.keys(map)])) expect(stationSrc, id).toContain(`'${id}': [`);
});

describe('köprü: durak ne zaman açılır', () => {
  // import() yerine sahte modül konur; köprünün geri kalanı olduğu gibi çalışır
  const boot = (embedded = true) => {
    const sent: { type: string; seq: number }[] = [], opened: { levelId: string; max: number }[] = [], close: (() => void)[] = [], timers: (() => void)[] = [];
    const win: Record<string, unknown> = { location: { origin: 'http://x' }, addEventListener() {} };
    win.parent = embedded ? { postMessage: (m: { type: string; seq: number }) => sent.push(m) } : win;
    const load = () => ({ then: (f: (m: unknown) => unknown) => { const r = f({ hazirla: () => 0, mebDuragi: (o: { levelId: string; max: number }) => { opened.push(o); return new Promise<void>((ok) => close.push(ok)); } }); return Promise.resolve(r as never); } });
    runInNewContext(bridgeSrc.replaceAll('import(mebUrl)', 'load()'), { window: win, load, URL, Promise, Date, console, setTimeout: (f: () => void) => timers.push(f), document: { documentElement: { dataset: { masalGame: 'G' } }, currentScript: { src: 'http://x/games/G/game/masal-bridge.js' }, addEventListener() {} } });
    return { b: win.MasalBridge as { emit: (t: string, p: unknown) => boolean }, sent, opened, close, run: () => timers.splice(0).forEach((f) => f()) };
  };
  it('oyun ilk açılışta durak yok; bölüm bitip yenisi başlayınca bir kez açılır', () => {
    const x = boot(); x.b.emit('level_started', { levelId: 'L1' }); x.run(); expect(x.opened).toHaveLength(0);
    x.b.emit('level_completed', { levelId: 'L1' }); x.b.emit('level_started', { levelId: 'L2' }); x.b.emit('level_started', { levelId: 'L2' }); x.run();
    expect(x.opened.map((o) => [o.levelId, o.max])).toEqual([['L1', 3]]);
  });
  it('son bölümde sonuç sayfasına geçiş durak kapanınca gider; mesaj sırası bozulmaz', async () => {
    const x = boot(); x.b.emit('level_completed', { levelId: 'L9' }); x.b.emit('game_completed', {}); x.b.emit('save', {}); await new Promise((r) => setTimeout(r));
    expect(x.sent.map((m) => m.type)).toEqual(['level_completed', 'save']); x.close[0]!(); await new Promise((r) => setTimeout(r));
    expect(x.sent.map((m) => m.type)).toEqual(['level_completed', 'save', 'game_completed']); expect(x.sent.map((m) => m.seq)).toEqual([0, 1, 2]);
  });
  it('oyunun kendi MEB bölümüne girerken durak açılmaz', () => {
    const x = boot(); x.b.emit('level_completed', { levelId: 'L20' }); (x.b as unknown as { mebSkip: () => void }).mebSkip(); x.b.emit('level_started', { levelId: 'L21' }); x.run(); expect(x.opened).toHaveLength(0);
  });
  it('oyun tek başına açılırsa hiçbir şey yapmaz', () => { const x = boot(false); expect(x.b.emit('level_completed', { levelId: 'L1' })).toBe(false); expect(x.opened).toHaveLength(0); });
});
