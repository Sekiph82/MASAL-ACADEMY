// ERA Academy — zil (bildirimler) ve zarf (duyurular) açılır panelleri; öğretmen ve veli ekranları ortak.
// Bildirimler cihazdaki kayıttan hesaplanır; hiçbir şey gönderilmez. Çocuk güvenliği: açık sohbet yok, yalnız öğretmenden tek yönlü duyuru.
const CSS = `.np-bg{position:fixed;inset:0;z-index:25;background:#06123a55}
.np{position:fixed;right:max(2vw,10px);top:max(9dvh,56px);z-index:26;width:min(92vw,540px);max-height:min(78dvh,640px);display:flex;flex-direction:column;
border-radius:22px;background:#fff;color:#13235f;box-shadow:0 0 0 3px #8cc0ff,0 18px 44px #05123a99;font:600 17px/1.4 system-ui,"Segoe UI",Roboto,sans-serif;overflow:hidden}
.np header{display:flex;align-items:center;gap:10px;padding:14px 16px 12px;background:linear-gradient(#2f4fe0,#1a2fb5);color:#fff}
.np header h2{flex:1;margin:0;font-size:22px;font-weight:900}.np header button{min-width:48px;min-height:48px;border:0;border-radius:14px;background:#ffffff26;color:#fff;font:900 22px system-ui;cursor:pointer}
.np .l{overflow:auto;padding:10px 12px 14px;display:flex;flex-direction:column;gap:8px}
.np .it{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:14px;background:#f4f6fd;border:0;text-align:left;font:inherit;color:inherit;width:100%}
.np button.it{cursor:pointer}.np button.it:hover{background:#e7edff}
.np .it i{font-style:normal;font-size:26px;line-height:1}.np .it b{display:block;font-size:17px}.np .it small{display:block;color:#5b6b9a;font-weight:600;font-size:15px}
.np .it.warn{background:#fff6dc}.np .it.bad{background:#ffe9e6}.np .it.ok{background:#e5f8e8}
.np .em{text-align:center;padding:22px 10px;color:#5b6b9a}.np .em i{display:block;font-size:40px;font-style:normal}
.np textarea{box-sizing:border-box;width:100%;min-height:96px;padding:12px;border-radius:14px;border:2px solid #c9d3ef;font:600 17px/1.4 system-ui,sans-serif;color:#13235f;resize:vertical}
.np .row{display:flex;gap:8px;align-items:center}.np .row span{flex:1;color:#5b6b9a;font-size:14px}
.np .b{min-height:48px;padding:0 18px;border:0;border-radius:14px;font:800 17px system-ui,sans-serif;cursor:pointer;background:linear-gradient(#3ccf4e,#1e9e2e);color:#fff}
.np .x{min-height:44px;min-width:44px;border:0;border-radius:12px;background:#ffe1de;color:#a32a1f;font:800 15px system-ui;cursor:pointer}
.np :focus-visible{outline:3px solid #ffd43b;outline-offset:2px}
.np-dot{position:absolute;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:11px;background:#e0423a;color:#fff;font:900 14px/22px system-ui;text-align:center;pointer-events:none;box-shadow:0 0 0 2px #fff;z-index:3}`;
function css() { if (document.getElementById('np-css')) return; const s = document.createElement('style'); s.id = 'np-css'; s.textContent = CSS; document.head.append(s); }
const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/** Açılır panel. build(list, close) içeriği doldurur. */
export function openPanel(title, build) {
  css(); document.querySelector('.np-bg')?.click();
  const bg = mk('div', 'np-bg'), p = mk('section', 'np'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', title);
  const hd = mk('header'), h2 = mk('h2', '', title), x = mk('button', '', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Kapat');
  const list = mk('div', 'l'); hd.append(h2, x); p.append(hd, list);
  const prev = document.activeElement;
  const close = () => { bg.remove(); p.remove(); removeEventListener('keydown', esc); prev?.focus?.(); };
  const esc = (e) => { if (e.key === 'Escape') close(); };
  bg.onclick = close; x.onclick = close; addEventListener('keydown', esc);
  document.body.append(bg, p); build(list, close); x.focus();
  return close;
}
/** Bildirim öğeleri: [{ icon, title, text, tone: ''|'warn'|'bad'|'ok', href }] */
export function fillItems(list, items, emptyText = 'Yeni bildirim yok.') {
  list.replaceChildren();
  if (!items.length) { const e = mk('div', 'em'); e.append(mk('i', '', '🔔'), mk('p', '', emptyText)); list.append(e); return; }
  for (const it of items) {
    const b = mk(it.href ? 'button' : 'div', `it ${it.tone || ''}`); if (it.href) { b.type = 'button'; b.onclick = () => (location.href = it.href); }
    const t = mk('div'); t.append(mk('b', '', it.title)); if (it.text) t.append(mk('small', '', it.text));
    b.append(mk('i', '', it.icon || '🔔'), t); list.append(b);
  }
}
/** Zil üstünde sayı rozeti. box: [x0,y0,x1,y1] görsel pikseli. */
export function dot(stage, W, H, box, n) {
  css(); stage.querySelector('.np-dot')?.remove(); if (!n) return;
  const d = mk('span', 'np-dot', n > 9 ? '9+' : String(n)); d.setAttribute('aria-hidden', 'true');
  Object.assign(d.style, { left: `${(box[2] / W) * 100 - 1.4}%`, top: `${(box[1] / H) * 100}%` }); stage.append(d);
}

// ---- öğretmen duyuruları (tek yönlü; öğrenci Görevler, veli Bildirimler ekranında görür)
export const announcements = () => { try { return JSON.parse(localStorage.getItem('era.duyuru') || '[]'); } catch { return []; } };
const saveAnn = (l) => localStorage.setItem('era.duyuru', JSON.stringify(l.slice(0, 20)));
/** Öğretmen: duyuru yaz / sil paneli. */
export function teacherMail(say) {
  openPanel('Duyurular', (list) => {
    const draw = () => {
      list.replaceChildren();
      const info = mk('div', 'it'); const t = mk('div'); t.append(mk('b', '', 'Mesajlaşma yok, duyuru var'), mk('small', '', 'Çocuk güvenliği nedeniyle uygulamada sohbet yoktur. Yazdığın duyuru öğrencilerin Bugünkü Görevler ekranında ve velinin bildirimlerinde görünür. Öğrenci adı ya da kişisel bilgi yazma.'));
      info.append(mk('i', '', '📢'), t);
      const ta = mk('textarea'); ta.maxLength = 280; ta.placeholder = 'Ör. Bu hafta Kuvvet Arenası 18–23. seviyeleri tamamlayalım.'; ta.setAttribute('aria-label', 'Duyuru metni');
      const row = mk('div', 'row'), left = mk('span', '', '280 karakter'), b = mk('button', 'b', 'Duyur'); b.type = 'button';
      ta.oninput = () => (left.textContent = `${280 - ta.value.length} karakter`);
      b.onclick = () => {
        const v = ta.value.replace(/\s+/g, ' ').trim(); if (!v) { ta.focus(); return; }
        if (/\b\d{11}\b/.test(v) || /@/.test(v) || /\b0?5\d{9}\b/.test(v.replace(/\s/g, ''))) { say('Duyuruda TC, e-posta ya da telefon olamaz.'); return; }
        saveAnn([{ id: crypto.getRandomValues(new Uint32Array(1))[0].toString(36), text: v, at: Date.now() }, ...announcements()]); say('Duyuru yayımlandı.'); draw();
      };
      row.append(left, b); list.append(info, ta, row);
      for (const a of announcements()) {
        const it = mk('div', 'it'), tt = mk('div'); tt.append(mk('b', '', a.text), mk('small', '', new Date(a.at).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })));
        const x = mk('button', 'x', 'Sil'); x.type = 'button'; x.setAttribute('aria-label', 'Duyuruyu sil'); x.onclick = () => { saveAnn(announcements().filter((y) => y.id !== a.id)); draw(); };
        it.append(mk('i', '', '📌'), tt, x); list.append(it);
      }
    };
    draw();
  });
}
