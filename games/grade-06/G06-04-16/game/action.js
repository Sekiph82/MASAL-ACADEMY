// L11–L20: iş elle, kanatla ya da pençeyle yapılır. Düğme işi başlatır; hareket tamamlanınca cevap ormana işlenir.
// Beş hareket: çevir (musluk, düğme), basılı tut (su dök, sabit dur), vur (levha çak), çek (aşağı kaydır), kanat çırp (sağ-sol).

/** Seviye ve eyleme göre hareket; yoksa null (eylem doğrudan yapılır: eline almak, sözcük seçmek). */
export function gestureFor(n, action, who) {
  if (n < 11 || !action.startsWith('take-')) return null;
  const id = action.slice(5);
  if (who === 'jay') return n === 17 ? 'hold' : 'flap';
  if (who === 'squirrel') return n === 16 ? 'tap' : 'pull';
  if (id === 'use_tap' || id === 'use_radio') return 'turn';
  if (id === 'use_fire') return 'hold';
  if (id.startsWith('use_')) return 'pull';
  if (id.startsWith('board_') || (n === 12 && /^(flowers|water|leaves|saplings)$/.test(id))) return 'tap';
  if (n === 14 && /^(pot|paperbin|plasticbin|metalbin)$/.test(id)) return 'pull';
  return null;
}
const NEED = { turn: Math.PI * 2, hold: 1.4, tap: 3, pull: 2, flap: 6 };

export function gesture(el, kind, text, done) {
  const pad = el.querySelector('.pad'), ring = el.querySelector('.ring'), hint = el.querySelector('p');
  let value = 0, last = null, side = 0, holding = null, y0 = null, over = false;
  const paint = () => { ring.style.setProperty('--done', `${Math.min(1, value / NEED[kind]) * 360}deg`); el.dataset.step = String(Math.floor(value)); };
  const end = (ok) => { if (over) return; over = true; clearInterval(holding); el.hidden = true; pad.onpointerdown = pad.onpointermove = pad.onpointerup = pad.onpointercancel = null; if (ok) done(); };
  const add = (v) => { value += v; paint(); navigator.vibrate?.(8); if (value >= NEED[kind] - 1e-6) setTimeout(() => end(true), 120); };
  const angle = (e) => { const r = pad.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  el.hidden = false; el.dataset.kind = kind; hint.textContent = text; paint();
  pad.onpointerdown = (e) => {
    e.preventDefault(); pad.setPointerCapture?.(e.pointerId);
    if (kind === 'turn') last = angle(e);
    else if (kind === 'hold') holding = setInterval(() => add(.1), 100);
    else if (kind === 'tap') add(1);
    else if (kind === 'pull') y0 = e.clientY;
    else { const r = pad.getBoundingClientRect(), s = e.clientX < r.left + r.width / 2 ? -1 : 1; if (s !== side) { side = s; add(1); } }
  };
  pad.onpointermove = (e) => {
    if (kind === 'turn' && last !== null) { const a = angle(e); let d = a - last; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; last = a; if (Math.abs(d) < 1.6) add(Math.abs(d)); }
    else if (kind === 'pull' && y0 !== null && e.clientY - y0 > 60) { y0 = null; add(1); }
  };
  pad.onpointerup = pad.onpointercancel = () => { last = null; y0 = null; clearInterval(holding); };
  el.querySelector('button').onclick = () => end(false);
}
