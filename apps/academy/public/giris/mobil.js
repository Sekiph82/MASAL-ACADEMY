// ERA Academy — dar ve dik ekran düzeni (telefon, dik tutulan tablet, alçak yatay telefon).
// Geniş ekranda hiçbir şey değişmez: sahibin görseli tek sahne olarak kalır. Dar ekranda aynı görsel panel panel kesilir;
// her panel kendi penceresinde okunur boyda (görsel pikselinin ≥ ~0,8 katı) alt alta / yan yana dizilir. Sayfanın
// yerleştirdiği yazı, çubuk ve düğmeler (aynı DOM düğümleri, olay dinleyicileriyle) ait oldukları panele taşınır.
// Kenar menü ve üst çubuktaki düğmeler okunur bir menü şeridine dönüşür. Sayfa kodu değişmeden çalışır:
// sahne ve tam sahne katmanlarının append/prepend/innerHTML/querySelector(All) çağrıları panellere yönlendirilir.

export const MQ = '(max-aspect-ratio: 5/4), (max-height: 540px)';
export const isMobile = () => typeof matchMedia === 'function' && matchMedia(MQ).matches;

let watching = false;
/** Ekran dönünce (geniş ↔ dar) sayfayı o düzende yeniden kurar. Yazılmış form verisi varsa beklemez. */
export function watchFlip() {
  if (watching || typeof matchMedia !== 'function') return; watching = true;
  const m = matchMedia(MQ), was = m.matches;
  m.addEventListener('change', () => {
    if (m.matches === was) return;
    const dirty = [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]),textarea')].some((i) => i.value);
    if (!dirty) location.reload();
  });
}

const CSS = `
html.m, body.m { height: auto; min-height: 100%; overflow-x: hidden; overflow-y: auto; }
body.m .mgone { visibility: hidden !important; pointer-events: none !important; position: fixed !important; left: 0 !important; top: 0 !important; transform: none !important; width: 1000px !important; z-index: -1; }
.mroot { position: relative; z-index: 1; padding: 0 0 calc(18px + env(safe-area-inset-bottom)); font-family: system-ui, "Segoe UI", Roboto, sans-serif; }
.mbar { position: sticky; top: 0; z-index: 12; background: linear-gradient(#1b3bc8f2, #10288ef2); box-shadow: 0 6px 18px #05123a66; padding: max(8px, env(safe-area-inset-top)) 10px 8px; }
.mtop { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; min-height: 48px; color: #fff; }
.mtop .mlogo { flex: none; width: 46px; height: 46px; border-radius: 12px; background-repeat: no-repeat; box-shadow: 0 0 0 2px #ffffff55; }
.mtop .mttl { flex: 1 1 150px; min-width: 150px; display: flex; flex-direction: column; justify-content: center; }
.mtop .mttl p { position: static !important; transform: none !important; max-width: none !important; width: auto !important; font-size: 16px !important; line-height: 1.2 !important; color: #fff !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin: 0 !important; }
.mtop .mttl p + p { font-size: 13px !important; opacity: .85; font-weight: 600 !important; }
.mtop .hit, .mnav .hit { position: relative !important; left: auto !important; top: auto !important; width: auto !important; height: auto !important; transform: none !important;
  min-height: 44px; padding: 0 14px; border-radius: 14px !important; color: #fff !important; font: 800 15px/1 system-ui, sans-serif !important; background: #ffffff22 !important;
  box-shadow: inset 0 0 0 1px #ffffff44; white-space: nowrap; flex: none; }
.mtop .hit { min-width: 44px; padding: 0 12px; }
.mtop .hit .np-dot { position: absolute !important; left: auto !important; right: -6px; top: -6px !important; }
.mnav { display: flex; gap: 8px; overflow-x: auto; padding: 8px 0 2px; scrollbar-width: none; overscroll-behavior-x: contain; }
.mnav::-webkit-scrollbar { display: none; }
.mnav .hit[aria-current="page"] { background: linear-gradient(#ffe066, #f5b400) !important; color: #13235f !important; box-shadow: 0 2px 0 #b8860b; }
.mlist { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 12px; padding: 12px 8px 0; }
.mwrap { max-width: 100%; overflow-x: auto; overflow-y: hidden; border-radius: 16px; overscroll-behavior-x: contain; scrollbar-width: none; }
.mwrap::-webkit-scrollbar { display: none; }
.mwin { position: relative; overflow: hidden; border-radius: 16px; flex: none; }
.stage.mstage { position: absolute !important; transform: none !important; aspect-ratio: var(--mar); max-width: none !important; }
.mbin { display: none !important; }
`;

function css() { if (document.getElementById('m-css')) return; const s = document.createElement('style'); s.id = 'm-css'; s.textContent = CSS; document.head.append(s); }
const div = (cls) => { const d = document.createElement('div'); if (cls) d.className = cls; return d; };
const inside = ([x, y], [x0, y0, x1, y1], pad = 0) => x >= x0 - pad && x <= x1 + pad && y >= y0 - pad && y <= y1 + pad;
const pctOf = (v) => (typeof v === 'string' && v.endsWith('%') ? parseFloat(v) / 100 : null);

/**
 * Dar ekranda sahneyi panellere böler.
 * o.regions: [[x0, y0, x1, y1], …] görsel pikseli, gösterim sırasıyla.
 * o.top: üst çubuk alanı [x0, y0, x1, y1]: düğmeleri (zil, zarf, profil) ve yazıları başlık satırına gider.
 * o.side: kenar menü alanı: düğmeleri yatay kaydırılan menü şeridine gider (data-href = bu sayfa ise vurgulanır).
 * o.logo: üst sol logo kırpığı [x0, y0, x1, y1] (isteğe bağlı).
 * o.fit: panel genişliği hedefi (görsel pikseli, varsayılan 460): ekran genişliği / fit = ölçek (0,78…1,15).
 */
export function mobile(stage, W, H, o = {}) {
  watchFlip();
  if (!isMobile() || !stage || stage.dataset.m) return false;
  stage.dataset.m = '1'; css();
  document.documentElement.classList.add('m'); document.body.classList.add('m');
  const regions = o.regions || [[0, 0, W, H]], bars = [o.top, o.side].filter(Boolean);
  const img = getComputedStyle(stage).backgroundImage;

  // --- iskelet
  const root = div('mroot'), bar = div('mbar'), top = div('mtop'), ttl = div('mttl'), nav = div('mnav'), list = div('mlist'), bin = div('mbin');
  nav.setAttribute('role', 'navigation'); nav.setAttribute('aria-label', 'Menü');
  if (o.logo) {
    const [a, b, c, d] = o.logo, lg = div('mlogo'), k = 46 / (c - a);
    Object.assign(lg.style, { backgroundImage: img, backgroundSize: `${W * k}px ${H * k}px`, backgroundPosition: `${-a * k}px ${-b * k}px`, height: `${(d - b) * k}px` });
    top.append(lg);
  }
  top.append(ttl); bar.append(top, nav);
  if (bars.length) root.append(bar);
  root.append(list, bin);
  stage.after(root);

  const avail = () => Math.min(innerWidth, document.documentElement.clientWidth || innerWidth) - 16;
  const lo = o.min || 0.7, f = Math.max(Math.min(0.78, lo), Math.min(1.15, avail() / (o.fit || 460)));
  const wins = regions.map(([x0, y0, x1, y1]) => {
    const rw = x1 - x0, rh = y1 - y0, wrap = div('mwrap'), win = div('mwin'), st = div(`${stage.className} mstage`);
    let k = Math.min(f, Math.max(lo, avail() / rw)); // geniş panel ekrana sığdırılır (en az 0,7); daha genişi yatay kayar
    const half = (avail() - 12) / 2 / rw; // küçük kutular (istatistik) yan yana ikişer dizilir
    if (rw <= 420 && half >= 0.55 && rw * k > avail() / 2) k = Math.min(f, half);
    win.style.width = `${rw * k}px`; win.style.height = `${rh * k}px`;
    Object.assign(st.style, { width: `${W * k}px`, left: `${-x0 * k}px`, top: `${-y0 * k}px`, backgroundImage: img, backgroundSize: '100% 100%' });
    st.style.setProperty('--mar', `${W} / ${H}`);
    for (const p of ['--img', '--ar']) { const v = stage.style.getPropertyValue(p); if (v) st.style.setProperty(p, v); }
    win.append(st); wrap.append(win); list.append(wrap);
    return { box: [x0, y0, x1, y1], st };
  });

  // --- konum: önce satır içi yüzde (yerleşimden bağımsız), yoksa ölçüm
  const posOf = (n) => {
    if (!(n instanceof Element)) return null;
    const s = n.style, l = pctOf(s.left), t = pctOf(s.top);
    if (l != null && t != null) {
      const w = pctOf(s.width) || 0, h = pctOf(s.height) || 0;
      return { p: [(l + w / 2) * W, (t + h / 2) * H], full: w > 0.97 && h > 0.97 };
    }
    const r = n.getBoundingClientRect(), b = stage.getBoundingClientRect();
    if (!r.width && !r.height) return null;
    return { p: [((r.left + r.width / 2 - b.left) / b.width) * W, ((r.top + r.height / 2 - b.top) / b.height) * H], full: r.width > b.width * 0.97 && r.height > b.height * 0.97 };
  };
  const regionOf = (p) => { let i = wins.findIndex((w) => inside(p, w.box)); if (i < 0) i = wins.findIndex((w) => inside(p, w.box, 24)); return i; };

  const toBar = (n, where) => {
    if (n.classList?.contains('np-dot')) { const bell = [...top.querySelectorAll('.hit')].find((b) => /Bildirim/.test(b.textContent)); if (bell) { bell.append(n); return; } }
    if (n.tagName === 'BUTTON' || n.tagName === 'A') { (where === 'top' ? top : nav).append(n); return; }
    if (where === 'top' && n.tagName === 'P' && n.textContent.trim()) { ttl.append(n); return; }
    bin.append(n);
  };
  // tam sahne katmanları: her panelde bir kopya kap; çocuklar konumlarına göre dağıtılır
  const layers = new Map();
  const layerIn = (L, i) => {
    let m = layers.get(L); if (!m) { m = []; layers.set(L, m); }
    if (!m[i]) { const c = div(L.className); c.style.cssText = L.style.cssText; Object.assign(c.style, { left: '0', top: '0', width: '100%', height: '100%' }); wins[i].st.append(c); m[i] = c; }
    return m[i];
  };
  const place = (n, L, front) => {
    if (!(n instanceof Element)) { (L || stage).__nat.append(n); return; }
    const q = posOf(n);
    if (!q) { // henüz yerleşmemiş: gizli sahnede ölç, sonra taşı
      (L || stage).__nat.append(n);
      requestAnimationFrame(() => { if (n.parentNode === (L || stage)) place(n, L, front); });
      return;
    }
    if (!L && q.full && n.tagName === 'DIV') { adoptLayer(n); return; }
    if (o.top && inside(q.p, o.top)) { toBar(n, 'top'); return; }
    if (o.side && inside(q.p, o.side)) { toBar(n, 'side'); return; }
    const i = regionOf(q.p);
    if (i < 0) { bin.append(n); return; }
    const target = L ? layerIn(L, i) : wins[i].st;
    if (front) target.prepend(n); else target.append(n);
  };
  const all = (L) => (L ? (layers.get(L) || []).filter(Boolean) : [...wins.map((w) => w.st), root]);
  function proxify(box, L) {
    box.__nat = { append: box.append.bind(box), prepend: box.prepend.bind(box) };
    box.append = (...ns) => ns.forEach((n) => place(n, L, false));
    box.prepend = (...ns) => ns.forEach((n) => place(n, L, true));
    box.appendChild = (n) => (place(n, L, false), n);
    box.insertBefore = (n) => (place(n, L, false), n);
    const q = (sel) => [...Element.prototype.querySelectorAll.call(box, sel), ...all(L).flatMap((c) => [...c.querySelectorAll(sel)])];
    box.querySelectorAll = q;
    box.querySelector = (sel) => q(sel)[0] || null;
    box.replaceChildren = (...ns) => { all(L).forEach((c) => (L ? c.replaceChildren() : null)); Element.prototype.replaceChildren.call(box); ns.forEach((n) => place(n, L, false)); };
    const desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    Object.defineProperty(box, 'innerHTML', {
      configurable: true,
      get() { return desc.get.call(box); },
      set(v) { if (L) all(L).forEach((c) => c.replaceChildren()); desc.set.call(box, v); [...box.children].forEach((c) => place(c, L, false)); },
    });
  }
  function adoptLayer(L) {
    if (L.__nat) return; stage.__nat.append(L); proxify(L, L);
    [...L.children].forEach((c) => place(c, L, false));
  }

  // mevcut düğümleri ölç (sahne henüz görünürken), sonra sahneyi gizle
  const kids = [...stage.children].map((n) => [n, posOf(n)]);
  stage.classList.add('mgone'); stage.setAttribute('aria-hidden', 'true');
  proxify(stage, null);
  for (const [n, q] of kids) {
    if (n.classList.contains('sr')) { list.before(n); continue; }
    if (q && q.full && n.tagName === 'DIV') { adoptLayer(n); continue; }
    if (!q) { bin.append(n); continue; }
    place(n, null, false);
  }
  if (!ttl.children.length) { const p = document.createElement('p'); p.textContent = (document.title.split('—')[1] || document.title).trim(); p.style.fontWeight = '800'; ttl.append(p); }
  // etkin menü öğesi
  const here = location.pathname.split('/').pop();
  nav.querySelectorAll('.hit').forEach((b) => { if (b.dataset.href && b.dataset.href === here) b.setAttribute('aria-current', 'page'); });
  nav.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  return true;
}
