// Oyun içi MEB durağı: bir bölüm bitince, yeni bölüm başlamadan önce o bölümün konusundaki gerçek MEB soruları oyunun dünyasında açılır.
// masal-bridge.js yükler (yalnız site içinde). Oyunun stilinden etkilenmesin diye gölge DOM. Oturum yoksa ya da soru kalmadıysa hiç görünmez.
import { mebBiten, mebImage, mebLog, mebPool, mebSave, pickFor } from './meb-veri.js';

// Her oyunun kendi dünyası: durağın adı, söz, cevapla yapılan iş, damga ve iki renk
const T = {
  'G06-01-01': ['Kalite kontrol bandı', 'Bant durdu. Kontrol fişini oku, doğru damgayı kutuya bas.', 'Damgayı bas', '📦', '#ff9d2e', '#3a2412'],
  'G06-01-07': ['Özel sipariş fişi', 'Fırın ısınırken bir sipariş fişi geldi. Doğru şıkkı fişe işaretle.', 'Fişi işaretle', '🍕', '#ff7043', '#43180f'],
  'G06-01-09': ['Kasa kontrolü', 'Kasada bir fiş takıldı. Doğru etiketi okut, sıra ilerlesin.', 'Etiketi okut', '🛒', '#43c667', '#0f3420'],
  'G06-01-13': ['Eski maden tableti', 'Duvarda yazılı bir tablet var. Doğru kristali yuvasına koy.', 'Kristali koy', '💎', '#5fd4ff', '#10244a'],
  'G06-01-17': ['Belediye proje masası', 'Yeni bölge için imzalanacak bir proje var. Doğru mührü vur.', 'Mührü vur', '🏗️', '#ffc03d', '#1c3350'],
  'G06-02-01': ['Görev merkezinden mesaj', 'Yeni rotadan önce merkez bir soru yolladı. Doğru sinyali gönder.', 'Sinyali gönder', '🛰️', '#5ff5e0', '#0b1c40'],
  'G06-02-04': ['Hakem masası', 'Sonraki maçtan önce hakem bir soru soruyor. Doğru kartı kaldır.', 'Kartı kaldır', '🏅', '#ffcf3a', '#3a1450'],
  'G06-02-09': ['Bahçıvanın defteri', 'Defterde boş bir sayfa var. Doğru tohumu sayfaya ek.', 'Tohumu ek', '🌱', '#7ddc5a', '#143a22'],
  'G06-02-13': ['Sarayın mühürlü aynası', 'Kapı bir soruyla mühürlü. Doğru aynaya dokun.', 'Aynaya dokun', '🪞', '#c9a6ff', '#251548'],
  'G06-02-14': ['Renk kapısı', 'Kapıda yazılı bir soru var. Doğru rengi kapıya sür.', 'Rengi sür', '🎨', '#ff8ad0', '#2c1748'],
  'G06-02-17': ['İskele denetimi', 'Gemi kalkmadan önce denetim fişi geldi. Doğru yükü bağla.', 'Yükü bağla', '⚓', '#4cc4ff', '#0d2f4d'],
  'G06-02-22': ['Kanıt zarfı', 'Karakoldan bir zarf geldi. Doğru kanıtı dosyaya koy.', 'Kanıtı koy', '🔎', '#ffd84d', '#1b2342'],
  'G06-03-03': ['Mürekkepli kapı', 'Yeni salonun kapısında bir soru yazıyor. Doğru anahtarı çevir.', 'Anahtarı çevir', '🗝️', '#ffcc66', '#2b1a4d'],
  'G06-03-04': ['Sınır kapısı', 'Kapı görevlisi bir soru soruyor. Doğru geçiş belgesini göster.', 'Belgeyi göster', '🗺️', '#ffb35c', '#3a2150'],
  'G06-04-12': ['Meydan okuma parşömeni', 'Sonraki canavar bir parşömen bıraktı. Doğru hamleyi seç.', 'Hamleyi yap', '⚔️', '#ff6f91', '#2a1440'],
  'G06-05-10': ['Keşif telsizi', 'Telsizden bir soru geldi. Doğru pusulayı işaretle.', 'İşaretle', '🧭', '#6fd6ff', '#12344a'],
};
const CSS = `
:host{all:initial;position:fixed;inset:0;z-index:2147483000;font-family:system-ui,'Nunito','Segoe UI',sans-serif;color:#fff}
*{box-sizing:border-box}
.kat{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;padding:12px 16px 14px;background:radial-gradient(circle at 85% 0%,color-mix(in srgb,var(--v) 38%,transparent),transparent 60%),radial-gradient(circle at 100% 100%,color-mix(in srgb,var(--v) 22%,transparent),transparent 45%),var(--z);animation:gel .3s ease-out}
@keyframes gel{from{opacity:0;transform:translateY(14px)}}
header{display:flex;align-items:center;gap:14px}
.im{font-size:38px;line-height:1}
h2{margin:0;font-size:24px;line-height:1.15;font-weight:800}
.soz{margin:2px 0 0;font-size:17px;line-height:1.3;opacity:.94}
.b{flex:1}
.yuva{display:flex;gap:8px}
.yuva i{width:44px;height:44px;border-radius:50%;border:3px dashed color-mix(in srgb,var(--v) 75%,transparent);display:grid;place-items:center;font-style:normal;font-size:22px}
.yuva i.dolu{border-style:solid;background:color-mix(in srgb,var(--v) 30%,transparent)}
.yuva i.simdi{border-color:#fff}
main{flex:1;min-height:0;display:flex;gap:14px}
.kagit{flex:1;min-width:0;background:#fff;border-radius:16px;overflow:auto;position:relative;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-shadow:0 0 0 4px color-mix(in srgb,var(--v) 70%,transparent)}
.kagit img{display:block;margin:0 auto;width:min(100%,var(--g,1100px));padding:10px 14px 18px}
.kagit p{color:#23305c;font-size:19px;padding:24px}
.asagi{position:sticky;bottom:12px;display:block;width:max-content;margin:-58px auto 0;padding:10px 20px;border-radius:24px;font-size:17px;font-weight:800;background:var(--v);color:#10182c;box-shadow:0 3px 10px #0006}
.damga{position:sticky;float:right;top:14px;right:14px;margin:0 14px -110px 0;width:96px;height:96px;border-radius:50%;border:5px solid #1b8f3a;color:#1b8f3a;display:grid;place-items:center;font-size:46px;transform:rotate(-12deg);opacity:.6;pointer-events:none;animation:vur .35s cubic-bezier(.2,1.6,.4,1)}
@keyframes vur{from{transform:rotate(-30deg) scale(2.4);opacity:0}}
aside{width:270px;flex:none;display:flex;flex-direction:column;gap:10px}
.is{margin:0;font-size:18px;font-weight:700}
.sik{display:grid;grid-template-columns:1fr 1fr;gap:10px}
button{font:inherit;color:#fff;border:0;cursor:pointer;touch-action:manipulation}
.sik button{height:78px;border-radius:18px;font-size:30px;font-weight:800;background:linear-gradient(#ffffff2e,#ffffff14);box-shadow:inset 0 0 0 3px color-mix(in srgb,var(--v) 80%,transparent),0 5px 0 #0004;display:flex;align-items:center;justify-content:center;gap:8px}
.sik button span{font-size:24px}
.sik button:active{transform:translateY(3px)}
.sik button.yanlis{background:#a3283a;box-shadow:inset 0 0 0 3px #ff9aa8}
.sik button.dogru{background:#1b8f3a;box-shadow:inset 0 0 0 3px #a6f5b8}
.sik button:disabled{cursor:default}.sik button:disabled:not(.dogru):not(.yanlis){opacity:.45}
.son{min-height:50px;margin:0;font-size:18px;line-height:1.35;font-weight:600}
.alt{margin-top:auto;display:flex;flex-direction:column;gap:8px}
.ana{min-height:58px;border-radius:18px;font-size:20px;font-weight:800;background:var(--v);color:#10182c;box-shadow:0 5px 0 #0005}
.sade{min-height:48px;border-radius:14px;font-size:17px;font-weight:700;background:#ffffff1f;padding:0 16px}
.kay{margin:0;font-size:13px;line-height:1.3;opacity:.85}
button:focus-visible{outline:4px solid #fff;outline-offset:2px}
.bitti{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center}
.bitti .im{font-size:84px}.bitti p{margin:0;font-size:22px;line-height:1.4;max-width:620px}.bitti .ana{min-width:260px;padding:0 26px}
@media (max-height:620px){.im{font-size:30px}h2{font-size:20px}.soz{font-size:15px}.yuva i{width:36px;height:36px;font-size:18px}.sik button{height:60px;font-size:26px}.son{font-size:16px;min-height:44px}.ana{min-height:50px}.kat{gap:8px;padding:8px 12px 10px}}
@media (orientation:portrait){main{flex-direction:column}aside{width:auto}.sik{grid-template-columns:repeat(4,1fr)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k === 'class' ? (e.className = v) : k.startsWith('on') ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids.filter((k) => k != null)); return e; };

let data = null, busy = null;
/** Oyun açılırken çağrılır: soru listesi önceden gelir, bölüm arasında beklenmez. */
export const hazirla = (gameId) => (data ||= mebPool(gameId).then((d) => { if (!d.login) data = null; return d; }).catch(() => { data = null; return { total: 0, login: false, items: [] }; }));

/**
 * Durağı açar; öğrenci bitirince ya da "Sonra çöz" deyince çözülür. Açılacak soru yoksa hemen döner.
 * @returns {Promise<{ shown: number, first: number }>}
 */
export function mebDuragi({ gameId, levelId, max = 3 }) { return (busy ||= ac({ gameId, levelId, max }).finally(() => { busy = null; })); }

async function ac({ gameId, levelId, max }) {
  const biten = mebBiten(levelId), d = await hazirla(gameId), qs = pickFor(d.items, mebLog(), levelId, max, biten);
  if (!qs.length) return { shown: 0, first: 0 };
  const firstSrc = await mebImage(qs[0].img); if (!firstSrc) return { shown: 0, first: 0 }; // çevrimdışı: oyunu bekletme
  const srcs = [Promise.resolve(firstSrc), ...qs.slice(1).map((q) => mebImage(q.img))];
  const [ad, soz, is, im, v, z] = T[gameId] || ['MEB soruları', 'Yeni bölümden önce bir soru var.', 'Cevabını seç', '🏛️', '#ffd23e', '#14285e'];
  const host = el('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': `${ad}: MEB soruları` }), root = host.attachShadow({ mode: 'open' });
  const kat = el('div', { class: 'kat', style: `--v:${v};--z:${z}` }); root.append(el('style', {}, CSS), kat);
  for (const t of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click', 'wheel', 'keydown', 'keyup']) host.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  const back = document.activeElement; try { speechSynthesis.cancel(); } catch { /* yok */ }
  document.body.append(host);
  let first = 0, shown = 0;
  await new Promise((done) => {
    const slots = qs.map(() => el('i', {}));
    const sonra = el('button', { class: 'sade', type: 'button', onclick: () => done() }, 'Sonra çöz');
    const main = el('main'); kat.append(el('header', {}, el('div', { class: 'im', 'aria-hidden': 'true' }, im), el('div', {}, el('h2', {}, ad), el('p', { class: 'soz' }, soz)), el('span', { class: 'b' }), el('div', { class: 'yuva', 'aria-hidden': 'true' }, ...slots), sonra), main);
    const soru = async (k) => {
      const q = qs[k]; shown = k + 1; slots.forEach((s, i) => s.classList.toggle('simdi', i === k));
      const kagit = el('div', { class: 'kagit', tabindex: '0' }), son = el('p', { class: 'son', 'aria-live': 'polite' }, ''), alt = el('div', { class: 'alt' });
      const btns = ['A', 'B', 'C', 'D'].map((L) => el('button', { type: 'button', 'aria-label': `${is}: ${L} şıkkı`, onclick: () => sec(L) }, el('span', { 'aria-hidden': 'true' }, im), L));
      const ileri = el('button', { class: 'ana', type: 'button', onclick: () => (k + 1 < qs.length ? soru(k + 1) : bitis()) }, k + 1 < qs.length ? 'Sonraki soru ▶' : 'Tamam ▶');
      let wrong = 0;
      const sec = (L) => {
        const ok = L === q.answer, b = btns['ABCD'.indexOf(L)]; mebSave(q.id, L, ok); b.classList.add(ok ? 'dogru' : 'yanlis'); b.disabled = true;
        if (ok) { if (!wrong) first += 1; son.textContent = wrong ? '✓ Bu kez doğru.' : '✓ Doğru!'; kagit.prepend(el('div', { class: 'damga', 'aria-hidden': 'true' }, im)); slots[k].classList.add('dolu'); slots[k].textContent = im; }
        else { wrong += 1; son.textContent = wrong < 2 ? '✗ Olmadı. Soruyu yeniden oku, bir hakkın daha var.' : `✗ Doğru cevap ${q.answer}. Bu soruyu oyun sonunda konusuyla birlikte görebilirsin.`; if (wrong > 1) { btns['ABCD'.indexOf(q.answer)].classList.add('dogru'); slots[k].textContent = '•'; } }
        if (ok || wrong > 1) { btns.forEach((x) => { x.disabled = true; }); alt.prepend(ileri); ileri.focus(); }
      };
      alt.append(el('p', { class: 'kay' }, `Kaynak: ${q.source}, soru ${q.name.split(' ').pop()}.${q.solved ? ' Cevabı öğretmen denetimi bekliyor.' : ''}`));
      main.replaceChildren(kagit, el('aside', {}, el('p', { class: 'is' }, `${is}:`), el('div', { class: 'sik' }, ...btns), son, alt));
      const src = await srcs[k];
      if (src) { const img = el('img', { src, alt: `${q.name}, ${q.source}` }); img.onload = () => { if (img.naturalWidth < 760) img.style.setProperty('--g', `${Math.round(img.naturalWidth * 1.15)}px`); }; kagit.prepend(img);
        // Uzun soruda şıklar aşağıda kalır: kaydırılana kadar işaret durur
        const asagi = el('button', { class: 'asagi', type: 'button', onclick: () => kagit.scrollBy({ top: kagit.clientHeight * 0.7, behavior: 'smooth' }) }, 'Devamı aşağıda ▼');
        const bak = () => { if (kagit.scrollHeight - kagit.clientHeight - kagit.scrollTop < 40) asagi.remove(); else if (!asagi.isConnected) kagit.append(asagi); };
        kagit.addEventListener('scroll', bak, { passive: true }); img.addEventListener('load', () => requestAnimationFrame(bak)); }
      else { kagit.append(el('p', {}, 'Bu soru şimdi açılamadı. Oyuna devam edebilirsin.')); btns.forEach((x) => { x.disabled = true; }); alt.prepend(ileri); }
    };
    const bitis = () => {
      const log = mebLog(), n = d.items.filter((x) => log[x.id]).length; sonra.remove();
      const git = el('button', { class: 'ana', type: 'button', onclick: () => done() }, 'Oyuna devam ▶');
      main.replaceChildren(el('div', { class: 'bitti' }, el('div', { class: 'im', 'aria-hidden': 'true' }, im), el('h2', {}, first === qs.length ? 'Hepsi ilk denemede doğru!' : 'Durak tamam!'),
        el('p', {}, `${first ? `Bu durakta ${qs.length} sorudan ${first} tanesini ilk denemede bildin.` : 'Zor sorulardı, yine de sonuna kadar uğraştın.'} Bu oyundaki ${d.items.length} MEB sorusundan ${n} tanesini çözdün.`), git)); git.focus();
    };
    void soru(0);
  });
  host.remove(); for (const s of srcs) void s.then((u) => u && URL.revokeObjectURL(u)); try { back?.focus?.(); } catch { /* gitti */ }
  return { shown, first };
}
