// Ekranın kendisi denenir: gerçek index.html, rules.js ve main.js jsdom'da açılır, gerçek düğmelere basılır.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'games/grade-06/G06-02-22');
const src = (f: string) => readFileSync(join(dir, f), 'utf8');
const tr = JSON.parse(src('game/i18n/tr.json'));
const t = (k: string, p: Record<string, unknown> = {}) => String(tr[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(p[n] ?? ''));
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

let game: Promise<{ R: any; GA: any }> | null = null;
const boot = () => (game ??= start()); // tek belge, tek oyun
async function start() {
  const w = window as any;
  // index.html'deki gibi: çekirdeğin kendi düğme akışı kapalıdır.
  document.documentElement.setAttribute('data-ga-flow', 'off');
  document.body.innerHTML = src('game/index.html').replace(/^[\s\S]*<body[^>]*>/, '').replace(/<\/body>[\s\S]*$/, '').replace(/<script[\s\S]*?<\/script>/g, '');
  Object.defineProperty(document, 'fonts', { value: { ready: Promise.resolve() }, configurable: true });
  HTMLCanvasElement.prototype.getContext = () => null;
  (HTMLDialogElement.prototype as any).showModal = function () { this.open = true; };
  (HTMLDialogElement.prototype as any).close = function () { this.open = false; };
  localStorage.clear(); w.GAI18n = t; delete w.MasalBridge; delete w.makeDunya;
  for (const f of ['game/ga-kernel.js', 'game/rules.js']) new Function(src(f))();
  new Function(src('game/main.js'))();
  for (let i = 0; i < 20 && !w.__GA__; i++) await tick();
  return { R: w.GAME_RULES, GA: w.__GA__ };
}
const press = async (id: string) => { const b = document.querySelector<HTMLButtonElement>(`[data-ga-action="${id}"]`); expect(b, id).toBeTruthy(); b!.click(); await tick(); };
const open = async (R: any, GA: any, level: string, seed: number) => {
  GA.reset(seed); const s = GA.snapshot(), li = R.LEVELS.findIndex((l: any) => l.id.endsWith(level));
  R.LEVELS.forEach((x: any, i: number) => { if (i < li) s.completed[x.id] = { right: 1, total: 1 }; else delete s.completed[x.id]; }); expect(R.jumpTo(s, li)).toBe(true); GA.restore(s); await tick();
};

// İki maddeli eşyanın adı ile "iletir / iletken / yalıtkan" aynı cümlede ya da aynı kartta yan yana gelemez.
const WHOLE = ['Kurşun kalem', 'Kablo parçası', 'Kulaklık fişi', 'Kaplı tel', 'Saplı kaşık'];
const VERDICT = /İletir|İletmez|iletir|iletmez|iletti|iletmedi|iletken|yalıtkan/;
const offences = () => {
  const out: string[] = [];
  for (const e of document.querySelectorAll('#feedback, #goal, .chipitem, .rack span, .found li, .judge span, .score, .body')) {
    for (const line of (e.textContent || '').split(/(?<=[.!?])\s+/)) if (WHOLE.some((n) => line.includes(n)) && VERDICT.test(line)) out.push(line);
  }
  return out;
};

describe('ekran: iki maddeli eşyaya bütün olarak iletken ya da yalıtkan denmez', () => {
  it('on bölüm, birkaç tohum: geri bildirim, çanta, raf ve defter yalnız ölçülen parçayı adlandırır', async () => {
    const { R, GA } = await boot(), bad = new Set<string>(), both = new Set<string>();
    for (const level of R.LEVELS.map((l: any) => l.id.slice(-3))) for (const seed of level === 'L10' ? [1, 2, 3, 4, 5, 6] : [1, 2]) {
      await open(R, GA, level, seed);
      for (let n = 0; n < 200 && GA.state().step !== 'end'; n++) {
        const S = GA.state(); let id: string = R.expected(S);
        // Her karar bir kez yanlış, sonra doğru verilir: yanlışın açıklaması da denetlenir.
        if (id.startsWith('shelf-') && n % 2 === 0) id = id === 'shelf-il' ? 'shelf-ya' : 'shelf-il';
        if (id === 'advance') (document.querySelector('#chip') as HTMLElement).dataset.gaAction = 'advance';
        await press(id); offences().forEach((x) => bad.add(`${level} ${x}`));
        if (level === 'L10') for (const e of document.querySelectorAll('.chipitem em')) both.add(`${seed} ${e.parentElement!.querySelector('span')!.textContent}`);
      }
      expect(GA.state().step, level).toBe('end'); offences().forEach((x) => bad.add(`${level} ${x}`));
    }
    expect([...bad]).toEqual([]);
    // Pazarda aynı eşyanın iki yeri iki ayrı cevap verir.
    expect([...both].some((x) => x.includes('Kaşığın metal ucu'))).toBe(true);
    expect([...both].some((x) => x.includes('Kaşığın plastik sapı'))).toBe(true);
  }, 120_000);

  it('güvenli asa: kılıf yolda değil; iletken kılıfta lamba yanar ama asa reddedilir', async () => {
    const { R, GA } = await boot(); await open(R, GA, 'L07', 3);
    await press('start'); await press('lantern-0');
    const S0 = GA.state(), conducts = (i: number) => R.closesIt(S0.items[i]);
    for (let i = 0; i < S0.items.length; i++) { await press(`item-${i}`); const [a, b] = R.gripOf(S0.items[i]); if (document.querySelector('[data-ga-action="guess-il"]')) await press('guess-il'); await press(`probe-${a}`); await press(`probe-${b}`); await press(conducts(i) ? 'shelf-il' : 'shelf-ya'); }
    const yes = S0.items.map((_: any, i: number) => i).filter(conducts), no = S0.items.map((_: any, i: number) => i).filter((i: number) => !conducts(i));
    const wires = () => [...document.querySelectorAll('.path.tool path.w')].map((p) => p.getAttribute('d'));
    const top = () => wires().filter((d) => / 48H|M\d+ 48/.test(d!));
    await press(`item-${yes[0]}`); await press('gap-0'); await press(`item-${yes[1]}`); await press('gap-1'); await press('switch');
    expect(GA.state().fb.err).toBe('E_GRIP');
    expect(document.querySelector('.path.tool .bulb')!.classList.contains('on')).toBe(true);
    expect(top()).toContain('M304 48H578V72'.replace('304', String(235 + 70))); // iç yoldan lambaya tel, kılıfın içinden kesilmeden geçer
    await press('gap-0'); await press('gap-1'); await press(`item-${no[0]}`); await press('gap-0'); await press(`item-${no[1]}`); await press('gap-1'); await press('switch');
    expect(GA.state().fb.err).toBe('E_OPEN');
    expect(document.querySelector('.path.tool .bulb')!.classList.contains('on')).toBe(false);
  });

  it('lamba yanarken seri yolda hiçbir yalıtkan yoktur (bütün yuva dizilişleri)', async () => {
    const { R } = await boot();
    for (const level of R.LEVELS) for (const def of level.paths) {
      if (!def.gaps) continue;
      const s = { items: [{ k: 'bakir' }, { k: 'tahta' }, { k: 'bakir' }] };
      const tool = def.type === 'tool', n = def.gaps.length;
      for (let mask = 0; mask < 3 ** n; mask++) {
        const put = def.gaps.map((_: string, g: number) => Math.floor(mask / 3 ** g) % 3), p = { need: def.gaps, put, type: def.type };
        if (!R.lampOn(s, p)) continue;
        put.forEach((i: number, g: number) => { if (R.inSeries(p, g)) expect(R.closesIt(s.items[i])).toBe(true); });
        if (tool) expect(def.gaps.filter((_: string, g: number) => R.inSeries(p, g))).toEqual(['il']);
      }
    }
  });

  it('"Baştan oyna" önce sorar; vazgeçince kayıt durur', async () => {
    const { R, GA } = await boot(); await open(R, GA, 'L04', 2);
    const s = GA.snapshot(); R.LEVELS.forEach((l: any) => { s.open[l.id] = true; s.completed[l.id] = { right: 1, total: 1 }; }); s.step = 'end'; s.done = true; s.result = { right: 1, total: 1, pass: true, repair: null }; GA.restore(s); await tick();
    (document.querySelector('[data-ga-restart]') as HTMLButtonElement).click(); await tick();
    expect(document.querySelector('#menu')!.textContent).toContain(tr['ui.wipeOne']);
    expect(Object.keys(GA.state().completed)).toHaveLength(10);
  });
});

// Canlıda görülmüş iki sürümün (8b28765: dört bölüm, b4eddda: on bölüm) kendi kurallarıyla üretilen kayıtlar:
// her bölümde giriş, çanta, dövüş ve son anı.
describe('yayımlanmış sürümlerin kayıtları kayıpsız ve hatasız açılır', () => {
  const saves = JSON.parse(src('qa/old-saves-live.json'));
  for (const [ver, set] of Object.entries<any>(saves)) {
    it(`${ver}: ${Object.keys(set).length} kayıt açılır, ekrana basılır ve bölüm sonuna kadar oynanır`, async () => {
      const { R, GA } = await boot(), errors: string[] = [];
      const onErr = (e: any) => errors.push(String(e.message)); window.addEventListener('error', onErr);
      for (const [name, snap] of Object.entries<any>(set)) {
        GA.restore(R.migrate(JSON.parse(JSON.stringify(snap)))); await tick(); // oyun da restore'dan önce migrate eder (usable)
        let S = GA.state();
        expect(R.level(S).id, name).toContain(name.slice(0, 3)); expect(S.step, name).toBe(snap.step);
        expect(Object.keys(S.completed), name).toEqual(Object.keys(snap.completed));
        expect(Object.keys(snap.mastered).every((k) => S.mastered[k]), name).toBe(true);
        expect(document.querySelector('#ui')!.children.length, name).toBeGreaterThan(0);
        for (let n = 0; n < 250 && GA.state().step !== 'end'; n++) {
          const id: string = R.expected(GA.state());
          if (id === 'advance') (document.querySelector('#chip') as HTMLElement).dataset.gaAction = 'advance';
          await press(id);
        }
        S = GA.state(); expect(S.step, name).toBe('end');
        const next = document.querySelector('[data-ga-action="onward"], [data-ga-action="again"]');
        if (!S.done) { expect(next, name).toBeTruthy(); await press((next as HTMLElement).dataset.gaAction!); expect(GA.state().step, name).toBe('intro'); }
      }
      window.removeEventListener('error', onErr); expect(errors).toEqual([]);
    }, 120_000);
  }
});
