// ERA Academy — ekran yardımcısı: koyu cama çevrilmiş panellerin etiketlerini görsel koordinatıyla keskin HTML yazısı olarak yerleştirir.
// Koordinatlar sahibin görselindeki piksel (x, y); yazı boyu da piksel. Sahne container-type: inline-size olmalı (cqw).
// L(metin, x, y, { s: boy, a: 'l'|'c'|'r', w: kalınlık, c: renk, id, cls })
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
    if (o.max) Object.assign(p.style, { maxWidth: `${(o.max / W) * 100}%`, overflow: 'hidden', textOverflow: 'ellipsis' });
    stage.append(p);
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
