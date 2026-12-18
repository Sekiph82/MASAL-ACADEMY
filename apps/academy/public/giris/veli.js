// ERA Academy — veli paneli ortak kodu. Oturum yalnız bu sekmede ('era.parent' = çocuğun geri çevrilemez kimliği).
// Veri çocuğun bu cihazdaki kaydından salt okunur; hiçbir şey gönderilmez.
import { rosterOf } from './kimlik.js';
import { loadStudent, progressOf, GAME_LEVELS, RANKS, RANK_NAMES, toaster } from './ogrenci-veri.js';
import { dialog } from './ogretmen.js';
import { el, labels } from './ekran.js';
import { summarize, badges } from './cocuk.js';
import { openPanel, fillItems, announcements, dot } from './panel.js';
export { badges };

export const PNAV = { genel: 'veli-genel.html', akademik: 'veli-akademik.html', etkinlik: 'veli-etkinlik.html', kazanim: 'veli-kazanim.html',
  rapor: 'veli-rapor.html', rozet: 'veli-rozet.html', ayar: 'veli-ayar.html' };
export const PID = (() => { try { const v = sessionStorage.getItem('era.parent'); return /^[0-9a-f]{16}$/.test(v || '') && (rosterOf() || []).includes(v) ? v : null; } catch { return null; } })();
if (!PID) location.replace('veli-giris.html');
export { dialog, toaster, progressOf, GAME_LEVELS, RANKS, RANK_NAMES };

/** Kenar menü ve üst düğmeler. o: { W, H, nav: [[anahtar, yMerkez]], menuX: [x0,x1], bell: kutu, veli: kutu } */
const PNAMES = { genel: 'Genel Bakış', akademik: 'Akademik Gelişim', etkinlik: 'Oyun Etkinlikleri', kazanim: 'Kazanımlar', rapor: 'Çalışma Raporları', rozet: 'Rozet ve Ödüller', ayar: 'Ayarlar' };
export function mountParent(stage, o, say) {
  const [x0, x1] = o.menuX || [10, 250];
  for (const [k, y] of o.nav) {
    const b = el(stage, o.W, o.H, 'button', [x0, y - 34, x1, y + 34], {}, 'hit'); b.type = 'button'; b.textContent = PNAMES[k] || k; b.dataset.href = PNAV[k];
    b.onclick = () => (location.href = PNAV[k]);
  }
  if (o.bell) {
    const b = el(stage, o.W, o.H, 'button', o.bell, {}, 'hit'); b.type = 'button'; b.textContent = 'Bildirimler';
    b.onclick = () => openPanel('Bildirimler', (l) => { fillItems(l, [{ icon: '⏳', title: 'Yükleniyor…' }]); parentNotes().then((i) => fillItems(l, i, 'Yeni bildirim yok. Bildirim türlerini Ayarlar ekranından seçebilirsiniz.')); });
    parentNotes().then((i) => dot(stage, o.W, o.H, o.bell, i.filter((x) => x.tone === 'warn' || x.tone === 'bad' || x.fresh).length)).catch(() => {});
  }
  if (o.veli) {
    const b = el(stage, o.W, o.H, 'button', o.veli, {}, 'hit'); b.type = 'button'; b.textContent = 'Veli menüsü';
    b.onclick = async () => { const v = await dialog({ title: 'Veli', text: 'Veli panelinden çıkılsın mı?', ok: 'Çıkış yap' }); if (v) { (await import('./bulut.js')).cloudLogout('parent'); sessionStorage.removeItem('era.parent'); location.href = 'index.html'; } };
  }
}

/** Çocuğun verisi + katalog + kazanım dizini. */
export const loadChild = () => summarize(PID);

/** Bu haftanın tarih aralığı (Pzt–Paz). */
export function weekRange(d = new Date()) {
  const day = (d.getDay() + 6) % 7, a = new Date(+d - day * 864e5), b = new Date(+a + 6 * 864e5);
  const m = (x) => x.toLocaleDateString('tr-TR', { month: 'long' });
  return m(a) === m(b) ? `${a.getDate()} – ${b.getDate()} ${m(b)}` : `${a.getDate()} ${m(a)} – ${b.getDate()} ${m(b)}`;
}
export const weekStart = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return +x - ((x.getDay() + 6) % 7) * 864e5; };
export const when = (t) => {
  if (!t) return '—';
  const d = new Date(t), today = new Date().toDateString(), y = new Date(Date.now() - 864e5).toDateString();
  const hm = d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === today ? `Bugün ${hm}` : d.toDateString() === y ? `Dün ${hm}` : `${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} ${hm}`;
};
export { labels, el };

/** Veli bildirimleri (Ayarlar → Bildirim Tercihleri'ne göre süzülür): çocuğun cihazdaki kaydından. */
export async function parentNotes() {
  const c = await loadChild(); let S = {}; try { S = JSON.parse(localStorage.getItem(`era.vset.${c.id}`) || '{}'); } catch { /* boş */ }
  const on = (k, d = true) => (S[k] === undefined ? d : !!S[k]), items = [], ws = weekStart(), today = new Date().toISOString().slice(0, 10);
  if (on('r4')) for (const a of announcements().slice(0, 3)) items.push({ icon: '📢', title: 'Öğretmenden duyuru', text: a.text, fresh: a.at > Date.now() - 3 * 864e5 });
  if (on('r4')) { let T = []; try { T = JSON.parse(localStorage.getItem('era.tasks') || '[]'); } catch { /* boş */ }
    for (const t of T.filter((x) => x.due && x.due >= today).slice(0, 3)) { const g = c.games.find((x) => x.id === t.gameId); if (g && !c.st.saves[g.id]?.done) items.push({ icon: '📅', title: `Görev: ${t.title || g.name}`, text: `Son gün ${new Date(t.due).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} • ${g.name}`, tone: t.due === today ? 'warn' : '', href: PNAV.etkinlik }); } }
  if (on('r1')) items.push({ icon: '📊', title: `Haftalık rapor: ${weekRange()}`, text: c.days(ws) ? `Bu hafta ${c.days(ws)} gün çalıştı.` : 'Bu hafta henüz çalışma yok.', tone: c.days(ws) ? '' : 'warn', href: PNAV.rapor });
  if (on('r2') && c.mastered.size) items.push({ icon: '🎯', title: `${c.mastered.size} kazanım öğrenildi`, text: 'Bağımsız görevlerde en az iki kez ipucusuz doğru.', tone: 'ok', href: PNAV.kazanim });
  if (on('r2')) { const b = badges(c).filter((x) => x.has); if (b.length) items.push({ icon: '🏅', title: `${b.length} rozet kazandı`, text: b.slice(-3).map((x) => x.name).join(', '), href: PNAV.rozet }); }
  if (on('r3')) items.push({ icon: '🎮', title: `${c.games.length} oyun açık`, text: c.games.map((g) => g.name).join(', '), href: PNAV.akademik });
  return items;
}
