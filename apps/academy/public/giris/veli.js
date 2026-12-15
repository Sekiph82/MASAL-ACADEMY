// ERA Academy — veli paneli ortak kodu. Oturum yalnız bu sekmede ('era.parent' = çocuğun geri çevrilemez kimliği).
// Veri çocuğun bu cihazdaki kaydından salt okunur; hiçbir şey gönderilmez.
import { rosterOf } from './kimlik.js';
import { loadStudent, progressOf, GAME_LEVELS, RANKS, RANK_NAMES, toaster } from './ogrenci-veri.js';
import { dialog } from './ogretmen.js';
import { el, labels } from './ekran.js';

export const PNAV = { genel: 'veli-genel.html', akademik: 'veli-akademik.html', etkinlik: 'veli-etkinlik.html', kazanim: 'veli-kazanim.html',
  rapor: 'veli-rapor.html', rozet: 'veli-rozet.html', ayar: 'veli-ayar.html' };
export const PID = (() => { try { const v = sessionStorage.getItem('era.parent'); return /^[0-9a-f]{16}$/.test(v || '') && (rosterOf() || []).includes(v) ? v : null; } catch { return null; } })();
if (!PID) location.replace('veli-giris.html');
export { dialog, toaster, progressOf, GAME_LEVELS, RANKS, RANK_NAMES };

/** Kenar menü ve üst düğmeler. o: { W, H, nav: [[anahtar, yMerkez]], menuX: [x0,x1], bell: kutu, veli: kutu } */
export function mountParent(stage, o, say) {
  const [x0, x1] = o.menuX || [10, 250];
  for (const [k, y] of o.nav) {
    const b = el(stage, o.W, o.H, 'button', [x0, y - 34, x1, y + 34], {}, 'hit'); b.type = 'button'; b.textContent = k;
    b.onclick = () => (location.href = PNAV[k]);
  }
  if (o.bell) { const b = el(stage, o.W, o.H, 'button', o.bell, {}, 'hit'); b.type = 'button'; b.textContent = 'Bildirimler'; b.onclick = () => say('Yeni bildirim yok. Haftalık özet Çalışma Raporları ekranında.'); }
  if (o.veli) {
    const b = el(stage, o.W, o.H, 'button', o.veli, {}, 'hit'); b.type = 'button'; b.textContent = 'Veli menüsü';
    b.onclick = async () => { const v = await dialog({ title: 'Veli', text: 'Veli panelinden çıkılsın mı?', ok: 'Çıkış yap' }); if (v) { sessionStorage.removeItem('era.parent'); location.href = 'index.html'; } };
  }
}

/** Çocuğun verisi + katalog + kazanım dizini. */
export async function loadChild() {
  const [st, cat, kz] = await Promise.all([loadStudent(PID),
    fetch('../catalog.json').then((r) => r.json()).catch(() => ({ subjects: [] })),
    fetch('../kazanimlar.json').then((r) => r.json()).catch(() => ({ outcomes: [] }))]);
  const games = cat.subjects.flatMap((s) => s.games.map((g) => ({ id: g.id, name: g.title, topic: g.topic, subject: s.id, subjectName: s.name, outcomes: g.outcomeIds || [] })));
  const subjects = cat.subjects.map((s) => ({ id: s.id, name: s.name, games: s.games.map((g) => g.id), candidates: (s.candidates || []).length }));
  const att = st.attempts.map((a) => ({ t: Date.parse(a.at), ok: !!a.correct, oc: a.outcomeIds || [], help: a.helpLevel || 0, novel: !!a.novel }));
  const stars = Object.values(st.saves).reduce((a, s) => a + (s?.stars || 0), 0);
  const rank = RANKS.reduce((r, v, i) => (stars >= v ? i : r), 0);
  const outcome = (id) => kz.outcomes.find((x) => x.id === id) || { id, code: id, subject: '', theme: '', topic: '' };
  const mastered = new Set(att.filter((a) => a.ok && !a.help && a.novel).flatMap((a) => a.oc));
  const rate = (l) => (l.length ? l.filter((a) => a.ok).length / l.length : null);
  const days = (from) => new Set(att.filter((a) => a.t >= from).map((a) => new Date(a.t).toDateString())).size;
  const last = Math.max(0, ...att.map((a) => a.t), ...Object.values(st.savedAt));
  return { id: PID, name: st.name, st, games, subjects, att, stars, rank, rankName: RANK_NAMES[rank], outcome, mastered, rate, days, last,
    played: games.filter((g) => st.saves[g.id]), done: games.filter((g) => st.saves[g.id]?.done),
    gameRate: (g) => rate(att.filter((a) => a.oc.some((o) => g.outcomes.includes(o)))),
    progress: (g) => progressOf(g.id, st.saves[g.id]), levels: (g) => GAME_LEVELS[g.id] || 0,
    lvDone: games.reduce((a, g) => a + (st.saves[g.id]?.done ? GAME_LEVELS[g.id] || 0 : Math.min(GAME_LEVELS[g.id] || 0, st.saves[g.id]?.li || 0)), 0),
    totalLv: games.reduce((a, g) => a + (GAME_LEVELS[g.id] || 0), 0) };
}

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

/** Rozetler (öğretmen "Rozet ve Ödüller" ile aynı kurallar): yalnız çocuğun kendi ilerlemesinden. */
export function badges(c) {
  const careful = Object.values(c.st.saves).reduce((a, s) => a + Object.values(s?.taskStars || {}).filter((x) => x === 3).length, 0);
  const subj = new Set(c.played.map((g) => g.subject)).size;
  const L = [['🌟', 'Yıldız Toplayıcı', '60 yıldız', c.stars, 60], ['🎮', 'İlk Oyun', 'Bir oyuna başla', c.played.length ? 1 : 0, 1], ['🏁', 'Görev Tamamlayıcı', 'Bir seviye bitir', c.lvDone, 1],
    ['🧠', 'Dikkatli Çözücü', '5 görevi ipucusuz 3 yıldızla bitir', careful, 5], ['🏆', 'Oyun Bitirici', 'Bir oyunu bitir', c.done.length, 1],
    ['🥇', 'Usta', '250 yıldız', c.stars, 250], ['🧩', 'Tüm Seviyeler', 'Açık oyunların tüm seviyeleri', c.lvDone, Math.max(1, c.totalLv)],
    ['🎯', 'Kazanım Avcısı', '3 kazanımda ipucusuz yeni görev doğru', c.mastered.size, 3], ['🌍', 'İki Ders', 'İki farklı dersin oyununu oyna', subj, 2], ['👑', 'Arena Şampiyonu', '480 yıldız', c.stars, 480]];
  return L.map(([icon, name, rule, v, t]) => ({ icon, name, rule, v: Math.min(v, t), t, has: v >= t }));
}
