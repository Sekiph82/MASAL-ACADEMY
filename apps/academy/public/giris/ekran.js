// ERA Academy — ekran yardımcısı: koyu cama çevrilmiş panellerin etiketlerini görsel koordinatıyla keskin HTML yazısı olarak yerleştirir.
// Koordinatlar sahibin görselindeki piksel (x, y); yazı boyu da piksel. Sahne container-type: inline-size olmalı (cqw).
// L(metin, x, y, { s: boy, a: 'l'|'c'|'r', w: kalınlık, c: renk, id, cls })
/** Dar kutular için kısa ders adı (tam ad title/erişilebilir adda kalır). */
const SHORT_SUBJ = { 'Din Kültürü ve Ahlak Bilgisi': 'Din Kültürü', 'Bilişim Teknolojileri ve Yazılım': 'Bilişim Tek.', 'Beden Eğitimi ve Spor': 'Beden Eğitimi' };
export const shortSubj = (n) => SHORT_SUBJ[n] || n;
export function labels(stage, W, H, list) {
  for (const [text, x, y, o = {}] of list) {
    const p = document.createElement('p');
    p.className = `lbl ${o.cls || ''}`; if (o.id) p.id = o.id;
    p.textContent = text;
    const tx = o.a === 'c' ? '-50%' : o.a === 'r' ? '-100%' : '0';
    Object.assign(p.style, {
      position: 'absolute', margin: '0', whiteSpace: 'nowrap', lineHeight: '1', pointerEvents: 'none',
      left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, transform: `translate(${tx}, -50%)`,
      fontSize: `${((o.s || 18) / W) * 100}cqw`, fontWeight: String(o.w || 700), color: o.c || '#fff',
      textShadow: '0 .1cqw .2cqw #0a144699',
    });
    if (o.max) Object.assign(p.style, { maxWidth: `${(o.max / W) * 100}%`, overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: '1.3' }); // 1.3: İ/Ö noktaları kesilmesin
    stage.append(p);
    // Sığmayan yazı önce küçülür (en çok %20), ancak yine sığmazsa "…" ile kesilir.
    if (o.max) for (let k = 0.95; k >= (o.min || 0.8) && p.scrollWidth > p.clientWidth + 1; k -= 0.05) p.style.fontSize = `${((o.s || 18) * k / W) * 100}cqw`;
  }
}
// Kutu çerçevesi (silinen düğme/alan sınırları için): [x0, y0, x1, y1, kenar rengi, zemin]
export function boxes(stage, W, H, list) {
  for (const [x0, y0, x1, y1, bc = '#6f86e8', bg = '#ffffff0d'] of list) {
    const d = document.createElement('div');
    Object.assign(d.style, {
      position: 'absolute', left: `${(x0 / W) * 100}%`, top: `${(y0 / H) * 100}%`, width: `${((x1 - x0) / W) * 100}%`, height: `${((y1 - y0) / H) * 100}%`,
      border: `.12cqw solid ${bc}`, borderRadius: '.9cqw', background: bg, boxSizing: 'border-box', pointerEvents: 'none',
    });
    stage.prepend(d);
  }
}

/** Görsel pikseliyle mutlak konumlu öğe: el(stage, W, H, 'div', [x0, y0, x1, y1], {stil}) */
export function el(stage, W, H, tag, [x0, y0, x1, y1], style = {}, cls = '') {
  const e = document.createElement(tag); if (cls) e.className = cls;
  Object.assign(e.style, { position: 'absolute', left: `${(x0 / W) * 100}%`, top: `${(y0 / H) * 100}%`, width: `${((x1 - x0) / W) * 100}%`, height: `${((y1 - y0) / H) * 100}%` }, style);
  stage.append(e); return e;
}
/** Yüzdeye göre çubuk rengi sınıfı */
export const barCls = (v) => (v >= 0.8 ? '' : v >= 0.6 ? 'mid' : 'low');
/** Halka grafik (SVG): oran 0..1 */
export function ring(v, color = '#22b14c') {
  const r = 42, c = 2 * Math.PI * r, d = Math.max(0, Math.min(1, v)) * c;
  return `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="#e3e8f5" stroke-width="11"/>` +
    `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 50 50)"/></svg>`;
}
