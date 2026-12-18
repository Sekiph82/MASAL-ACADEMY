// ERA Academy — bağlantı, kayıt ve senkron durumu (tüm ekranlar). Uygulama çevrimdışı çalışır: veri önce bu cihaza yazılır;
// bulut sunucusu varsa (bulut.js) bağlantı gelince eşitlenir.
// Çevrimdışı olunca, bağlantı geri gelince ve cihaz kaydı açılamazsa üstte kısa bir bant gösterir.
const CSS = `.durum{position:fixed;left:50%;top:max(1.2dvh,8px);transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:10px;
max-width:min(92vw,720px);padding:10px 18px;border-radius:16px;font:700 18px/1.3 system-ui,"Segoe UI",Roboto,sans-serif;box-shadow:0 8px 22px #05123a88}
.durum.off{background:#fff6d6;color:#5a3d00;border:2px solid #f0b400}.durum.on{background:#dcf7df;color:#145c22;border:2px solid #2fb31b}
.durum.err{background:#ffe1de;color:#7a1a12;border:2px solid #e0423a}.durum button{margin-left:6px;min-height:40px;padding:0 14px;border:0;border-radius:12px;
background:#0003;color:inherit;font:800 16px system-ui,sans-serif;cursor:pointer}.durum[hidden]{display:none}`;
let box, tm;
function show(kind, text, ms = 0) {
  if (!box) {
    const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    box = document.createElement('div'); box.setAttribute('role', 'status'); box.hidden = true;
    const t = document.createElement('span'), b = document.createElement('button'); b.type = 'button'; b.textContent = 'Tamam'; b.onclick = () => (box.hidden = true);
    box.append(t, b); document.body.append(box);
  }
  box.className = `durum ${kind}`; box.firstChild.textContent = text; box.hidden = false;
  clearTimeout(tm); if (ms) tm = setTimeout(() => (box.hidden = true), ms);
}
const ready = (fn) => (document.body ? fn() : addEventListener('DOMContentLoaded', fn));
addEventListener('offline', () => show('off', '📴 Çevrimdışısın. Sorun yok: ilerlemen bu cihaza kaydediliyor.'));
addEventListener('online', () => { show('on', '📶 Bağlantı geri geldi. İlerlemen eşitleniyor.', 4000); sync(); });
// Bulut senkronu: sayfa açılışında ve bağlantı gelince
const sync = () => import('./bulut.js').then((m) => m.autoSync()).catch(() => {});
addEventListener('era-sync', (e) => { if (!e.detail.ok && navigator.onLine !== false) show('err', e.detail.why === 'no-session' ? '🔐 Oturum süren doldu; eşitleme için yeniden giriş yap. İlerlemen bu cihazda duruyor.' : '☁️ Sunucuyla eşitlenemedi. İlerlemen bu cihazda duruyor; sonra yeniden denenecek.', 8000); });
ready(sync);
ready(() => { if (navigator.onLine === false) show('off', '📴 Çevrimdışısın. Sorun yok: ilerlemen bu cihaza kaydediliyor.'); });
// Cihaz kaydı (IndexedDB) açılamıyorsa: gizli sekme ya da dolu depolama. Oyun kayıtsız açılır; kullanıcıya söylenir.
ready(() => {
  try {
    const r = indexedDB.open('era-durum-deneme');
    r.onerror = () => show('err', '⚠️ Bu cihazda kayıt açılamadı (gizli sekme ya da dolu depolama olabilir). İlerleme kaydedilmeyebilir; öğretmenine söyle.');
    r.onsuccess = () => { r.result.close(); indexedDB.deleteDatabase('era-durum-deneme'); };
  } catch { show('err', '⚠️ Bu tarayıcıda kayıt desteklenmiyor. İlerleme kaydedilmez.'); }
});
export { show as durum };
