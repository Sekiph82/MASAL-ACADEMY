// ERA Academy — bir öğrencinin özeti (öğrenci, veli ekranları ortak). Yalnız bu cihazdaki kayıttan, salt okunur.
import { masteredSet } from './ustalik.js';
import { loadStudent, progressOf, GAME_LEVELS, RANKS, RANK_NAMES } from './ogrenci-veri.js';

/** Öğrencinin verisi + katalog + kazanım dizini. */
export async function summarize(sid) {
  const [st, cat, kz, sira] = await Promise.all([loadStudent(sid),
    fetch('../catalog.json').then((r) => r.json()).catch(() => ({ subjects: [] })),
    fetch('../kazanimlar.json').then((r) => r.json()).catch(() => ({ outcomes: [] })),
    fetch('oyun-sira.json').then((r) => r.json()).then((j) => j.sira || {}).catch(() => ({}))]);
  // Oyunlar resmî konu sırasıyla (oyun-sira.json); ders sırası katalogdaki gibi.
  const order = (l) => l.map((g, i) => [g, i]).sort((x, y) => (sira[x[0].id] ?? Infinity) - (sira[y[0].id] ?? Infinity) || x[1] - y[1]).map(([g]) => g);
  const games = cat.subjects.flatMap((s) => order(s.games).map((g) => ({ id: g.id, name: g.title, topic: g.topic, subject: s.id, subjectName: s.name, outcomes: g.outcomeIds || [] })));
  const subjects = cat.subjects.map((s) => ({ id: s.id, name: s.name, games: order(s.games).map((g) => g.id), candidates: (s.candidates || []).length }));
  const att = st.attempts.map((a) => ({ t: Date.parse(a.at), ok: !!a.correct, oc: a.outcomeIds || [], help: a.helpLevel || 0, novel: !!a.novel }));
  const stars = Object.values(st.saves).reduce((a, s) => a + (s?.stars || 0), 0);
  const rank = RANKS.reduce((r, v, i) => (stars >= v ? i : r), 0);
  const outcome = (id) => kz.outcomes.find((x) => x.id === id) || { id, code: id, subject: '', theme: '', topic: '' };
  const mastered = masteredSet(att);
  const rate = (l) => (l.length ? l.filter((a) => a.ok).length / l.length : null);
  const days = (from) => new Set(att.filter((a) => a.t >= from).map((a) => new Date(a.t).toDateString())).size;
  const last = Math.max(0, ...att.map((a) => a.t), ...Object.values(st.savedAt));
  return { id: sid, name: st.name, st, games, subjects, att, stars, rank, rankName: RANK_NAMES[rank], outcome, mastered, rate, days, last,
    played: games.filter((g) => st.saves[g.id]), done: games.filter((g) => st.saves[g.id]?.done),
    gameRate: (g) => rate(att.filter((a) => a.oc.some((o) => g.outcomes.includes(o)))),
    progress: (g) => progressOf(g.id, st.saves[g.id]), levels: (g) => GAME_LEVELS[g.id] || 0,
    lvDone: games.reduce((a, g) => a + (st.saves[g.id]?.done ? GAME_LEVELS[g.id] || 0 : Math.min(GAME_LEVELS[g.id] || 0, st.saves[g.id]?.li || 0)), 0),
    totalLv: games.reduce((a, g) => a + (GAME_LEVELS[g.id] || 0), 0) };
}


/** Rozet amblemleri (öğrenci, öğretmen ve veli ekranlarında aynı resim): public/rozet/<anahtar>.webp, badges() sırasıyla. */
export const BADGE_KEYS = ['yildiz', 'ilk-oyun', 'gorev', 'dikkatli', 'bitirici', 'usta', 'tum-seviye', 'kazanim-avci', 'iki-ders', 'sampiyon'];
export const badgeImg = (k) => `../rozet/${k}.webp`;
/** Rozetler (öğretmen "Rozet ve Ödüller" ile aynı kurallar): yalnız çocuğun kendi ilerlemesinden. */
export function badges(c) {
  const careful = Object.values(c.st.saves).reduce((a, s) => a + Object.values(s?.taskStars || {}).filter((x) => x === 3).length, 0);
  const subj = new Set(c.played.map((g) => g.subject)).size;
  const L = [['🌟', 'Yıldız Toplayıcı', '60 yıldız', c.stars, 60], ['🎮', 'İlk Oyun', 'Bir oyuna başla', c.played.length ? 1 : 0, 1], ['🏁', 'Görev Tamamlayıcı', 'Bir seviye bitir', c.lvDone, 1],
    ['🧠', 'Dikkatli Çözücü', '5 görevi ipucusuz 3 yıldızla bitir', careful, 5], ['🏆', 'Oyun Bitirici', 'Bir oyunu bitir', c.done.length, 1],
    ['🥇', 'Usta', '250 yıldız', c.stars, 250], ['🧩', 'Tüm Seviyeler', 'Açık oyunların tüm seviyeleri', c.lvDone, Math.max(1, c.totalLv)],
    ['🎯', 'Kazanım Avcısı', '3 kazanımda ipucusuz yeni görev doğru', c.mastered.size, 3], ['🌍', 'İki Ders', 'İki farklı dersin oyununu oyna', subj, 2], ['👑', 'Arena Şampiyonu', '480 yıldız', c.stars, 480]];
  return L.map(([icon, name, rule, v, t], i) => ({ icon, img: badgeImg(BADGE_KEYS[i]), name, rule, v: Math.min(v, t), t, has: v >= t }));
}
