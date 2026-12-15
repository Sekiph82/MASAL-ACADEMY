# Öğrenci alt ekranlarını üretir: python tools/screens/gen-ogrenci.py apps/academy/public/giris
import sys, pathlib
OUT = pathlib.Path(sys.argv[1])
HEAD = '''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0f2a8a">
<title>ERA Academy — {title}</title>
<link rel="stylesheet" href="ekran.css">
<link rel="stylesheet" href="ogrenci-sayfa.css">
</head>
<!-- {note} -->
<body style="--img:url(matematik.webp);--ar:1671/941">
<main class="stage" id="stage" aria-label="ERA Academy — {title}"></main>
<p class="toast" id="toast" role="status" hidden></p>
<script type="module">
{js}
</script>
</body>
</html>
'''
NOTE = 'Sahne: sahibin Matematik görseli (üst çubuk + karakterler); orta panel aynı mavi cam biçiminde HTML. Veri yalnız bu cihazdaki kayıttan.'
P = {}

P['ogrenci-oyunlar'] = ('Oyunlar', r'''
import { page, h, pct, prog, empty, artStyle, catalog, play } from './ogrenci-sayfa.js';
import { progressOf } from './ogrenci-veri.js';
const q = new URLSearchParams(location.search);
const [cat, P] = await Promise.all([catalog(), page({ title: q.get('t') === 'tum' ? 'Tüm Oyunlar' : 'Oyunlar', sub: '6. Sınıf • açık oyunlar ve hazırlananlar', icon: '🎮' })]);
const { body, c } = P;
let cur = cat.subjects.some((s) => s.id === q.get('d')) ? q.get('d') : 'ALL';
const tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': 'Ders seç' }), list = h('div');
body.append(tabs, list);
const subs = [['ALL', 'Tümü'], ...cat.subjects.map((s) => [s.id, s.name])];
function gameCard(s, g) {
  const snap = c.st.saves[g.id], p = progressOf(g.id, snap);
  const chip = snap?.done ? h('span', { class: 'chip ok' }, '✓ Bitti') : snap ? h('span', { class: 'chip warn' }, 'Devam ediyor') : h('span', { class: 'chip' }, 'Yeni');
  return h('div', { class: 'card' }, h('div', { class: 'art', style: artStyle(g.id, s.id) }),
    h('div', { class: 'row' }, h('h3', {}, g.title), h('span', { class: 'sp' }), chip),
    h('p', { class: 'muted' }, `${s.name} • ${g.topic.split(';')[0]}`), prog(p, `${g.title} ilerlemesi`), h('p', {}, `İlerleme ${pct(p)}`),
    h('div', { class: 'row', style: { marginTop: '.6cqw', flexWrap: 'wrap' } },
      h('button', { class: 'btn', type: 'button', onclick: () => (location.href = play(g.id)) }, snap ? '▶ Devam Et' : '▶ Oyna'),
      snap ? h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = `degerlendirme.html?oyun=${g.id}`) }, '📋 Değerlendirme') : null));
}
function draw() {
  tabs.replaceChildren(...subs.map(([id, n]) => h('button', { type: 'button', 'aria-pressed': String(cur === id), onclick: () => { cur = id; draw(); } }, n)));
  const S = cat.subjects.filter((s) => cur === 'ALL' || s.id === cur);
  const open = S.flatMap((s) => s.games.map((g) => [s, g]));
  const soon = S.flatMap((s) => (s.candidates || []).filter((x) => !s.games.some((g) => g.id === x.id)).map((x) => [s, x]));
  list.replaceChildren(
    h('h2', { class: 'sec' }, `Oynayabileceğin oyunlar (${open.length})`),
    open.length ? h('div', { class: 'grid', style: { '--cols': 3 } }, open.map(([s, g]) => gameCard(s, g)))
      : empty('🎲', 'Bu derste henüz açık oyun yok', 'Oyunlar hazırlandıkça burada görünür. Şimdilik başka dersin oyunlarını oynayabilirsin.',
        h('button', { class: 'btn blue', type: 'button', onclick: () => { cur = 'ALL'; draw(); } }, 'Tüm dersleri göster')),
    h('h2', { class: 'sec' }, `Hazırlanan oyunlar (${soon.length})`),
    soon.length ? h('div', { class: 'grid', style: { '--cols': 4 } }, soon.map(([s, x]) => h('div', { class: 'card' },
      h('div', { class: 'art', style: { ...artStyle(x.id, s.id), height: '6cqw', filter: 'grayscale(.55) brightness(.95)' } }, '🔒'),
      h('h3', {}, x.name), h('p', { class: 'muted' }, `${s.name} • ${x.topic}`), h('span', { class: 'chip lock' }, 'Hazırlanıyor'))))
      : h('p', { class: 'card muted' }, 'Bu derste hazırlanan başka oyun yok.'),
    h('p', { class: 'card muted', style: { marginTop: '1cqw' } }, 'Hazırlanan oyunların konuları adaydır; resmî 2026-2027 programıyla doğrulanması sürüyor.'));
}
draw();
''')

P['ders'] = ('Ders', r'''
import { page, h, pct, prog, empty, artStyle, catalog, play, subjectIcon } from './ogrenci-sayfa.js';
import { progressOf } from './ogrenci-veri.js';
const q = new URLSearchParams(location.search);
if (q.get('d') === 'MAT') location.replace('matematik.html');
const cat = await catalog();
const s = cat.subjects.find((x) => x.id === q.get('d')) || cat.subjects.find((x) => x.id === 'FEN') || { id: 'FEN', name: 'Fen Bilimleri', games: [], candidates: [] };
const { head, body, c } = await page({ title: s.name, sub: '6. Sınıf', icon: subjectIcon(s.id), back: 'derslerim.html' });
const outs = [...new Set(s.games.flatMap((g) => [...(g.outcomeIds || []), ...(g.levels || []).flatMap((l) => l.outcomeIds || [])]))];
const got = outs.filter((o) => c.mastered.has(o)).length;
const avg = s.games.length ? s.games.reduce((a, g) => a + progressOf(g.id, c.st.saves[g.id]), 0) / s.games.length : 0;
head.append(h('div', { class: 'card', style: { padding: '.6cqw 1cqw', minWidth: '17cqw' } }, h('b', {}, `Ders ilerlemesi ${pct(avg)}`), prog(avg, 'Ders ilerlemesi')),
  h('button', { class: 'card tile', type: 'button', style: { padding: '.6cqw 1cqw' }, onclick: () => (location.href = `ogrenci-kazanimlar.html?d=${s.id}`) }, h('b', {}, '🎯 Kazanımlar'), h('p', {}, `${got} / ${outs.length} ›`)));
const soon = (s.candidates || []).filter((x) => !s.games.some((g) => g.id === x.id));
body.append(h('h2', { class: 'sec' }, 'Oyunlar'));
if (s.games.length) {
  body.append(h('div', { class: 'grid', style: { '--cols': s.games.length > 1 ? 2 : 1 } }, s.games.map((g) => {
    const snap = c.st.saves[g.id], p = progressOf(g.id, snap);
    return h('div', { class: 'card row', style: { alignItems: 'stretch', gap: '1.4cqw' } },
      h('div', { class: 'art', style: { ...artStyle(g.id, s.id), width: '24cqw', height: 'auto', minHeight: '13cqw', margin: 0, flex: 'none' } }),
      h('div', { style: { flex: 1 } }, h('div', { class: 'row' }, h('h2', {}, g.title), h('span', { class: 'sp' }),
        snap?.done ? h('span', { class: 'chip ok' }, '✓ Bitti') : snap ? h('span', { class: 'chip warn' }, 'Devam ediyor') : h('span', { class: 'chip' }, 'Yeni')),
      h('p', {}, g.topic), h('p', { class: 'muted' }, `${(g.levels || []).length} seviye • ${pct(p)} tamamlandı`), prog(p, `${g.title} ilerlemesi`),
      h('div', { class: 'row', style: { marginTop: '.8cqw', flexWrap: 'wrap' } },
        h('button', { class: 'btn', type: 'button', onclick: () => (location.href = play(g.id)) }, snap ? '▶ Kaldığın Yerden Devam Et' : '▶ Oyuna Başla'),
        snap ? h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = `degerlendirme.html?oyun=${g.id}`) }, '📋 Değerlendirme') : null)));
  })));
} else {
  body.append(empty('🛠️', `${s.name} oyunları hazırlanıyor`, 'Bu dersin ilk oyunu tamamlanınca burada açılır. O zamana kadar diğer derslerin oyunlarını oynayabilirsin.',
    h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = 'ogrenci-oyunlar.html?t=tum') }, '🎮 Açık oyunlara git')));
}
body.append(h('div', { class: 'row', style: { margin: '1.2cqw 0 .2cqw', flexWrap: 'wrap' } },
  h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = 'ogrenci-gorevler.html') }, '📅 Bugünkü Görevler'),
  h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = `ogrenci-oyunlar.html?d=${s.id}`) }, '🎮 Tüm Oyunlar'),
  h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = 'ogrenci-ilerleme.html') }, '📊 Genel İlerlemem')));
if (soon.length) body.append(h('h2', { class: 'sec' }, `Hazırlanan konular (${soon.length})`),
  h('div', { class: 'grid', style: { '--cols': 4 } }, soon.map((x) => h('div', { class: 'card' }, h('h3', {}, `🔒 ${x.name}`), h('p', { class: 'muted' }, x.topic)))),
  h('p', { class: 'card muted', style: { marginTop: '1cqw' } }, 'Konular adaydır; resmî 2026-2027 programıyla doğrulanması sürüyor.'));
''')

P['ogrenci-deneyler'] = ('Deneyler', r'''
import { page, h, empty, catalog, play, levelState, artStyle } from './ogrenci-sayfa.js';
const [cat, P] = await Promise.all([catalog(), page({ title: 'Deneyler', sub: 'Oyunların içindeki deney laboratuvarları', icon: '🧪' })]);
const { body, c } = P;
// Deney içeren seviyeler: Kuvvet Arenası 18–23 (kuvvet ve hareket deneyleri), 24–27 (bilimsel süreç: hipotez, değişken, veri, çıkarım)
const LABS = [['G06-02-04', 'Kuvvet ve hareket deneyleri', 'Deneyi başlat, hız ve grafiği izle, kuvvetin harekete etkisini gözle.', [18, 19, 20, 21, 22, 23]],
  ['G06-02-04', 'Bilimsel süreç laboratuvarı', 'Araştırma sorusu kur, değişkenleri seç, veri kaydet ve sonuç çıkar.', [24, 25, 26, 27]]];
const games = cat.subjects.flatMap((s) => s.games);
let any = false;
for (const [gid, title, text, ns] of LABS) {
  const g = games.find((x) => x.id === gid); if (!g) continue; any = true;
  const ls = levelState(c.st.saves[gid]);
  body.append(h('div', { class: 'card row', style: { gap: '1.4cqw', marginBottom: '1cqw' } },
    h('div', { class: 'art', style: { ...artStyle(gid, 'FEN'), width: '18cqw', height: '10cqw', margin: 0, flex: 'none' } }),
    h('div', {}, h('h2', {}, `${g.title}: ${title}`), h('p', {}, text))));
  body.append(h('div', { class: 'grid', style: { '--cols': 2, marginBottom: '1.2cqw' } }, ns.map((n) => {
    const i = n - 1, L = g.levels[i]; if (!L) return null;
    const done = !!ls.completed[L.levelId], open = i <= ls.unlocked;
    return h('div', { class: 'card lvl' }, h('span', { class: `n ${done ? 'ok' : open ? '' : 'lock'}`, 'aria-hidden': 'true' }, done ? '✓' : n),
      h('div', {}, h('h3', {}, L.title), h('p', { class: 'muted' }, done ? 'Tamamlandı — istersen tekrar dene.' : open ? 'Açık — hemen başlayabilirsin.' : `Kilitli: önce önceki seviyeleri bitir (şu an Seviye ${ls.unlocked + 1}).`)),
      h('button', { class: `btn ${open ? '' : 'grey'}`, type: 'button', disabled: !open, onclick: () => (location.href = play(gid, L.levelId)) }, open ? '🧪 Deneye git' : '🔒'));
  })));
}
if (!any) body.append(empty('🧪', 'Henüz açık deney yok', 'Deney içeren oyunlar açıldığında burada görünür.'));
body.append(h('p', { class: 'card muted' }, 'Deneyler oyunun içinde, güvenli sanal düzenekte yapılır. Gerçek deney için öğretmeninin yönlendirmesini bekle.'));
''')

P['ogrenci-oduller'] = ('Ödüllerim', r'''
import { page, h, prog, badges } from './ogrenci-sayfa.js';
import { RANKS, RANK_NAMES } from './ogrenci-veri.js';
const { body, c } = await page({ title: 'Ödüllerim', sub: 'Yıldızların, rütben ve rozetlerin', icon: '🏆' });
const careful = Object.values(c.st.saves).reduce((a, s) => a + Object.values(s?.taskStars || {}).filter((x) => x === 3).length, 0);
const B = badges(c), got = B.filter((b) => b.has).length;
body.append(h('div', { class: 'grid', style: { '--cols': 4 } },
  h('div', { class: 'card stat' }, h('p', {}, '⭐ Yıldız'), h('p', { class: 'big' }, c.stars), h('p', { class: 'muted' }, 'Tüm oyunlarda')),
  h('div', { class: 'card stat' }, h('p', {}, '💎 Puan'), h('p', { class: 'big' }, c.stars * 10), h('p', { class: 'muted' }, 'Yıldız × 10')),
  h('div', { class: 'card stat' }, h('p', {}, '❤️ Dikkatli çözüm'), h('p', { class: 'big' }, careful), h('p', { class: 'muted' }, 'İpucusuz 3 yıldız')),
  h('button', { class: 'card stat tile', type: 'button', onclick: () => (location.href = 'ogrenci-rutbe.html') }, h('p', {}, '🛡️ Rütbem'), h('p', { class: 'big', style: { fontSize: '2.1cqw' } }, RANK_NAMES[c.rank]), h('p', { class: 'muted' }, c.rank < 3 ? `Sonraki: ${RANKS[c.rank + 1] - c.stars} yıldız ›` : 'En yüksek rütbe ›'))));
body.append(h('h2', { class: 'sec' }, `Rozetlerim (${got} / ${B.length})`),
  h('div', { class: 'grid', style: { '--cols': 5 } }, B.map((b) => h('div', { class: 'card stat', style: { opacity: b.has ? 1 : 0.8 } },
    h('p', { style: { fontSize: '3.6cqw', lineHeight: 1, filter: b.has ? 'none' : 'grayscale(1)' }, 'aria-hidden': 'true' }, b.icon),
    h('h3', { style: { margin: '.4cqw 0 .2cqw' } }, b.name), h('p', { class: 'muted', style: { fontSize: '1.2cqw' } }, b.rule),
    prog(b.v / b.t, `${b.name} ilerlemesi`), b.has ? h('span', { class: 'chip ok' }, '✓ Kazanıldı') : h('span', { class: 'chip' }, `${b.v} / ${b.t}`)))));
body.append(h('p', { class: 'card', style: { marginTop: '1.2cqw' } }, '🔒 Ödüller satın alınmaz ve kaybedilmez; yalnız öğrenerek kazanılır. Sınıf sıralaması yoktur: kendi ilerlemenle yarışırsın.'));
''')

P['ogrenci-rutbe'] = ('Rütbem', r'''
import { page, h, prog, crop } from './ogrenci-sayfa.js';
import { RANKS, RANK_NAMES } from './ogrenci-veri.js';
const { body, c } = await page({ title: 'Rütbem', sub: 'Rütbe yalnız topladığın yıldızlara bağlıdır', icon: '🛡️' });
const shield = crop(['matematik.webp', 1671, 941], [1458, 152, 1592, 268]);
const next = RANKS[c.rank + 1];
body.append(h('div', { class: 'card row', style: { gap: '1.6cqw' } },
  h('span', { style: { ...shield, width: '10cqw', height: '8.7cqw', flex: 'none' }, 'aria-hidden': 'true' }),
  h('div', { style: { flex: 1 } }, h('p', { class: 'muted' }, 'Şu anki rütben'), h('p', { class: 'big' }, `${RANK_NAMES[c.rank]} • Seviye ${c.rank + 1}`),
    next ? [prog((c.stars - RANKS[c.rank]) / (next - RANKS[c.rank]), 'Sonraki rütbeye ilerleme'), h('p', {}, `⭐ ${c.stars} / ${next} — ${RANK_NAMES[c.rank + 1]} rütbesine ${next - c.stars} yıldız kaldı.`)]
      : h('p', { class: 'ok' }, `⭐ ${c.stars} — en yüksek rütbedesin!`))));
body.append(h('h2', { class: 'sec' }, 'Rütbe basamakları'),
  h('div', { class: 'grid', style: { '--cols': 4 } }, RANKS.map((v, i) => h('div', { class: 'card stat', style: i === c.rank ? { boxShadow: '0 0 0 .35cqw #ffd43b, 0 .25cqw .6cqw #0a1a5c55' } : {} },
    h('span', { style: { ...shield, display: 'block', margin: '0 auto', width: '7cqw', height: '6cqw', filter: i <= c.rank ? 'none' : 'grayscale(1) opacity(.6)' }, 'aria-hidden': 'true' }),
    h('h3', {}, RANK_NAMES[i]), h('p', { class: 'muted' }, `Seviye ${i + 1} • ⭐ ${v}+`),
    i < c.rank ? h('span', { class: 'chip ok' }, '✓ Geçildi') : i === c.rank ? h('span', { class: 'chip warn' }, 'Şu an buradasın') : h('span', { class: 'chip lock' }, '🔒')))));
body.append(h('div', { class: 'card', style: { marginTop: '1.2cqw' } }, h('h3', {}, 'Rütbe nasıl kazanılır?'),
  h('p', {}, '⭐ Her görevi çözünce yıldız kazanırsın; ipucusuz ve ilk denemede çözersen daha çok yıldız alırsın.'),
  h('p', {}, '🛡️ Rütbe hiç düşmez, yıldız kaybedilmez. Süre baskısı yoktur: acele etmeden düşünerek çöz.')));
''')

P['ogrenci-ilerleme'] = ('İlerlemem', r'''
import { page, h, pct, prog, empty, artStyle, crop, play, weekStart, when } from './ogrenci-sayfa.js';
import { RANK_NAMES } from './ogrenci-veri.js';
const { body, c } = await page({ title: 'İlerlemem', sub: 'Profilin ve tüm derslerdeki gelişimin', icon: '📊' });
const outs = [...new Set(c.games.flatMap((g) => g.outcomes))];
body.append(h('div', { class: 'card row', style: { gap: '1.4cqw' } },
  h('span', { class: 'avatar', style: crop(['matematik.webp', 1671, 941], [410, 8, 496, 94]), 'aria-hidden': 'true' }),
  h('div', { style: { flex: 1, minWidth: 0 } }, h('h2', { style: { fontSize: '2.2cqw' } }, c.name), h('p', { class: 'muted' }, `6. Sınıf • Ortaokul • Rütbe: ${RANK_NAMES[c.rank]}`)),
  h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = 'ogrenci-ayar.html') }, '⚙️ Ayarlar')));
body.append(h('div', { class: 'grid', style: { '--cols': 4, marginTop: '1cqw' } },
  h('div', { class: 'card stat' }, h('p', {}, '🏁 Seviye'), h('p', { class: 'big' }, `${c.lvDone} / ${c.totalLv}`), prog(c.totalLv ? c.lvDone / c.totalLv : 0, 'Seviye ilerlemesi')),
  h('button', { class: 'card stat tile', type: 'button', onclick: () => (location.href = 'ogrenci-kazanimlar.html') }, h('p', {}, '🎯 Kazanım'), h('p', { class: 'big' }, `${outs.filter((o) => c.mastered.has(o)).length} / ${outs.length}`), h('p', { class: 'muted' }, 'Kazanımlarım ›')),
  h('div', { class: 'card stat' }, h('p', {}, '✅ Doğru oranı'), h('p', { class: 'big' }, c.att.length ? pct(c.rate(c.att)) : '—'), h('p', { class: 'muted' }, `${c.att.length} çözüm adımı`)),
  h('div', { class: 'card stat' }, h('p', {}, '📅 Bu hafta'), h('p', { class: 'big' }, `${c.days(weekStart())} gün`), h('p', { class: 'muted' }, 'çalıştığın gün'))));
body.append(h('h2', { class: 'sec' }, 'Oyunlarım'));
if (!c.played.length) body.append(empty('🚀', 'Henüz oyun oynamadın', 'İlk oyununu seç; ilerlemen burada görünecek.', h('button', { class: 'btn', type: 'button', onclick: () => (location.href = 'ogrenci-oyunlar.html?t=tum') }, '🎮 Oyun seç')));
else body.append(h('div', { class: 'grid', style: { '--cols': 2 } }, c.games.map((g) => {
  const snap = c.st.saves[g.id], p = c.progress(g), r = c.gameRate(g);
  return h('div', { class: 'card row', style: { gap: '1.2cqw', alignItems: 'stretch' } },
    h('div', { class: 'art', style: { ...artStyle(g.id, g.subject), width: '13cqw', height: 'auto', margin: 0, flex: 'none' } }),
    h('div', { style: { flex: 1, minWidth: 0 } }, h('h3', {}, g.name), h('p', { class: 'muted' }, `${g.subjectName} • son: ${when(c.st.savedAt[g.id])}`),
      prog(p, `${g.name} ilerlemesi`), h('p', {}, snap ? `İlerleme ${pct(p)} • doğru ${r == null ? '—' : pct(r)}` : 'Başlanmadı'),
      h('div', { class: 'row', style: { marginTop: '.5cqw', flexWrap: 'wrap' } },
        h('button', { class: 'btn', type: 'button', onclick: () => (location.href = play(g.id)) }, snap ? '▶ Devam' : '▶ Başla'),
        snap ? h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = `degerlendirme.html?oyun=${g.id}`) }, '📋 Değerlendirme') : null)));
})));
body.append(h('h2', { class: 'sec' }, 'Derslere göre'), h('div', { class: 'grid', style: { '--cols': 5 } }, c.subjects.map((s) => {
  const gs = c.games.filter((g) => g.subject === s.id), p = gs.length ? gs.reduce((a, g) => a + c.progress(g), 0) / gs.length : 0;
  return h('button', { class: 'card tile', type: 'button', onclick: () => (location.href = s.id === 'MAT' ? 'matematik.html' : `ders.html?d=${s.id}`) },
    h('h3', { style: { fontSize: '1.35cqw' } }, s.name), gs.length ? [prog(p, `${s.name} ilerlemesi`), h('p', {}, pct(p))] : h('p', { class: 'muted' }, 'Oyun hazırlanıyor'));
})));
''')

P['ogrenci-kazanimlar'] = ('Kazanımlarım', r'''
import { page, h, pct, prog, empty, catalog } from './ogrenci-sayfa.js';
const q = new URLSearchParams(location.search);
const [cat, P] = await Promise.all([catalog(), page({ title: 'Kazanımlarım', sub: 'Açık oyunların öğrettiği resmî öğrenme çıktıları', icon: '🎯' })]);
const { body, c } = P;
const subs = cat.subjects.filter((s) => s.games.length && (!q.get('d') || s.id === q.get('d')));
body.append(h('p', { class: 'card' }, '🎯 Bir kazanım, ', h('b', {}, 'yeni görevlerde en az iki kez ipucusuz'), ' doğru çözünce ve ', h('b', {}, 'son denemen de doğruysa'), ' "Öğrendim" olur. Tek bir şanslı doğru sayılmaz.'));
if (!subs.length) body.append(empty('📚', 'Bu derste henüz kazanım yok', 'Dersin oyunu açılınca kazanımları burada görünür.'));
for (const s of subs) {
  const outs = [...new Set(s.games.flatMap((g) => [...(g.outcomeIds || []), ...(g.levels || []).flatMap((l) => l.outcomeIds || [])]))];
  body.append(h('h2', { class: 'sec' }, `${s.name} (${outs.filter((o) => c.mastered.has(o)).length} / ${outs.length})`));
  body.append(h('div', { class: 'grid', style: { '--cols': 2 } }, outs.map((id) => {
    const o = c.outcome(id), A = c.att.filter((a) => a.oc.includes(id)), ind = A.filter((a) => a.novel), r = c.rate(A);
    const st = c.mastered.has(id) ? h('span', { class: 'chip ok' }, '✓ Öğrendim') : A.length ? h('span', { class: 'chip warn' }, 'Çalışıyorum') : h('span', { class: 'chip lock' }, 'Başlamadım');
    const gs = s.games.filter((g) => [...(g.outcomeIds || []), ...(g.levels || []).flatMap((l) => l.outcomeIds || [])].includes(id));
    return h('div', { class: 'card' }, h('div', { class: 'row' }, h('h3', {}, o.code || id), h('span', { class: 'sp' }), st),
      h('p', {}, o.topic || o.theme || 'Konu etiketi yok'), o.verified === false ? h('p', { class: 'muted' }, 'Kazanım metni doğrulama bekliyor.') : null,
      prog(r || 0, `${o.code || id} doğru oranı`),
      h('p', { class: 'muted' }, A.length ? `${A.length} çözüm • doğru ${pct(r)} • bağımsız görevde ${ind.filter((a) => a.ok).length}/${ind.length}` : 'Henüz çözüm yok'),
      h('p', { class: 'muted' }, `Oyun: ${gs.map((g) => g.title).join(', ')}`));
  })));
}
''')

P['ogrenci-gorevler'] = ('Bugünkü Görevler', r'''
import { page, h, empty, catalog, play, errorLevels, levelState } from './ogrenci-sayfa.js';
const [cat, P] = await Promise.all([catalog(), page({ title: 'Bugünkü Görevler', sub: 'Öğretmeninin görevleri ve senin için önerilen tekrarlar', icon: '📅' })]);
const { body, c } = P;
const games = cat.subjects.flatMap((s) => s.games), G = (id) => games.find((g) => g.id === id);
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
const today = new Date().toISOString().slice(0, 10);
let n = 0;
// 1) Öğretmenin duyuruları (tek yönlü; sohbet yok)
const news = read('era.duyuru').slice(0, 3);
if (news.length) { n++; body.append(h('h2', { class: 'sec' }, '📢 Öğretmeninden duyuru'), ...news.map((d) => h('div', { class: 'card', style: { marginBottom: '.7cqw' } }, h('p', {}, d.text), h('p', { class: 'muted' }, new Date(d.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }))))); }
// 2) Öğretmenin atadığı oyun görevleri (sınıfa)
const tasks = read('era.tasks').filter((t) => G(t.gameId)).sort((a, b) => String(a.due).localeCompare(String(b.due)));
if (tasks.length) {
  n++; body.append(h('h2', { class: 'sec' }, '🧑‍🏫 Öğretmeninin görevleri'), h('div', { class: 'grid', style: { '--cols': 2 } }, tasks.map((t) => {
    const g = G(t.gameId), saved = c.st.savedAt[t.gameId] || 0, done = (t.outcome && c.mastered.has(t.outcome)) || (c.st.saves[t.gameId]?.done && saved >= (t.at || 0));
    const late = !done && t.due && t.due < today;
    return h('div', { class: 'card' }, h('div', { class: 'row' }, h('h3', {}, t.title || g.title), h('span', { class: 'sp' }),
      done ? h('span', { class: 'chip ok' }, '✓ Tamamlandı') : late ? h('span', { class: 'chip bad' }, 'Tarihi geçti') : saved > (t.at || 0) ? h('span', { class: 'chip warn' }, 'Çalışıyorsun') : h('span', { class: 'chip' }, 'Yeni')),
      h('p', {}, `🎮 ${g.title}${t.outcome ? ` • 🎯 ${c.outcome(t.outcome).code || t.outcome}` : ''}`), h('p', { class: 'muted' }, t.due ? `Son gün: ${new Date(t.due).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}` : 'Son gün yok'),
      h('button', { class: 'btn', type: 'button', style: { marginTop: '.5cqw' }, onclick: () => (location.href = play(t.gameId)) }, done ? '↻ Tekrar oyna' : '▶ Göreve başla'));
  })));
}
// 3) Önerilen tekrar: yanlışların hata koduna göre oyunun eşlediği seviye
const recs = games.flatMap((g) => errorLevels(g, c.st.attempts.filter((a) => String(a.familyId || '').startsWith(g.id) && Date.parse(a.at) > Date.now() - 14 * 864e5)).slice(0, 2).map((e) => ({ g, e })));
if (recs.length) {
  n++; body.append(h('h2', { class: 'sec' }, '🔁 Senin için önerilen tekrar'), h('div', { class: 'grid', style: { '--cols': 2 } }, recs.map(({ g, e }) => {
    const open = e.index <= levelState(c.st.saves[g.id]).unlocked;
    return h('div', { class: 'card' }, h('h3', {}, `${g.title} • Seviye ${e.index + 1}: ${e.title}`), h('p', { class: 'muted' }, `Son iki haftada bu beceride ${e.n} hata. Kısa bir tekrar iyi gelir.`),
      h('button', { class: `btn ${open ? '' : 'grey'}`, type: 'button', disabled: !open, style: { marginTop: '.5cqw' }, onclick: () => (location.href = play(g.id, e.levelId)) }, open ? '🔁 Tekrara git' : '🔒 Henüz açık değil'));
  })));
}
// 4) Kaldığın yerden
const unf = c.played.filter((g) => !c.st.saves[g.id]?.done);
if (unf.length) { n++; body.append(h('h2', { class: 'sec' }, '▶ Kaldığın yerden'), h('div', { class: 'grid', style: { '--cols': 3 } }, unf.map((g) => h('div', { class: 'card' }, h('h3', {}, g.name), h('p', { class: 'muted' }, `İlerleme %${Math.round(c.progress(g) * 100)}`), h('button', { class: 'btn', type: 'button', style: { marginTop: '.5cqw' }, onclick: () => (location.href = play(g.id)) }, '▶ Devam Et'))))); }
if (!n) body.append(empty('🌤️', 'Bugün için görev yok', 'Öğretmenin görev verince burada görünür. İstersen yeni bir oyuna başlayabilirsin.', h('button', { class: 'btn', type: 'button', onclick: () => (location.href = 'ogrenci-oyunlar.html?t=tum') }, '🎮 Oyunlara git')));
body.append(h('p', { class: 'card muted', style: { marginTop: '1cqw' } }, 'Görevlerde süre baskısı yok; kısa oturumlarla çalışabilirsin.'));
''')

P['ogrenci-ayar'] = ('Ayarlar', r'''
import { page, h, SID } from './ogrenci-sayfa.js';
const { body, say, c } = await page({ title: 'Ayarlar', sub: 'Ses, yazı boyutu, görünen ad ve hesap', icon: '⚙️' });
const K = (k) => `era.${k}.${SID || 'misafir'}`, get = (k) => { try { return localStorage.getItem(K(k)); } catch { return null; } };
const put = (k, v) => { try { v == null ? localStorage.removeItem(K(k)) : localStorage.setItem(K(k), v); } catch { /* yok say */ } };
const sw = (on, label, fn) => { const b = h('button', { class: 'sw', type: 'button', role: 'switch', 'aria-checked': String(on), 'aria-label': label }); b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); fn(v); }; return b; };
const opts = (list, cur, fn) => { const w = h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '.6cqw' } }); const draw = (v) => w.replaceChildren(...list.map(([k, t]) => h('button', { class: 'opt', type: 'button', 'aria-pressed': String(k === v), onclick: () => { fn(k); draw(k); } }, t))); draw(cur); return w; };
const NICKS = ['Yıldız Kaşif', 'Bilge Baykuş', 'Hızlı Roket', 'Neşeli Robot', 'Cesur Kartal', 'Parlak Atom', 'Mavi Balina', 'Meraklı Tilki'];
const real = (() => { try { return SID && localStorage.getItem(`era.name.${SID}`); } catch { return null; } })();
body.append(h('div', { class: 'grid', style: { '--cols': 2 } },
  h('div', { class: 'card' }, h('h2', {}, '🔊 Ses'),
    h('div', { class: 'row' }, h('p', { style: { flex: 1 } }, 'Oyun sesleri ve müzik'), sw(get('mute') !== '1', 'Oyun sesleri', (v) => { put('mute', v ? null : '1'); say(v ? 'Oyun sesleri açık.' : 'Oyun sesleri kapalı. Oyun açılınca sessiz başlar.'); })),
    h('p', { class: 'muted' }, 'Tercihin oyun açılınca uygulanır; bu cihazda senin hesabına kaydedilir.')),
  h('div', { class: 'card' }, h('h2', {}, '🔠 Yazı boyutu'), opts([['n', 'Normal'], ['l', 'Büyük']], get('fs') === 'l' ? 'l' : 'n', (v) => { put('fs', v === 'l' ? 'l' : null); document.documentElement.classList.toggle('fs-l', v === 'l'); say(v === 'l' ? 'Bu ekranlarda yazılar büyüdü.' : 'Yazı boyutu normal.'); }),
    h('p', { class: 'muted' }, 'Menü ekranlarında geçerlidir; oyunların yazıları tablete göre ayarlıdır.')),
  h('div', { class: 'card' }, h('h2', {}, '🦸 Görünen ad'), h('p', {}, `Sınıf listesindeki adın: ${real || '— (öğretmen henüz eklemedi)'}`),
    h('div', { class: 'row', style: { margin: '.4cqw 0' } }, h('p', { style: { flex: 1 } }, 'Ekranlarda takma adımı göster'),
      sw(!!get('nick'), 'Takma ad kullan', (v) => { put('nick', v ? get('nick') || NICKS[0] : null); say(v ? `Takma adın: ${get('nick')}` : 'Sınıf listesindeki adın gösterilecek.'); setTimeout(() => location.reload(), 900); })),
    opts(NICKS.map((n) => [n, n]), get('nick'), (v) => { put('nick', v); say(`Takma adın: ${v}`); setTimeout(() => location.reload(), 900); }),
    h('p', { class: 'muted' }, 'Takma adlar hazır listeden seçilir; kişisel bilgi yazılmaz.')),
  h('div', { class: 'card' }, h('h2', {}, '🔐 Hesap'), h('p', {}, 'Giriş: TC kimlik numaran ve son 6 hanesi. Şifren değiştirilemez; sorun olursa öğretmenine söyle.'),
    h('p', { class: 'muted' }, 'TC numaran bu cihazda saklanmaz; yalnız ondan türetilen gizli bir kimlik tutulur. Verilerin hiçbir yere gönderilmez.'),
    h('button', { class: 'btn red', type: 'button', style: { marginTop: '.6cqw' }, onclick: () => { try { localStorage.removeItem('era.session'); localStorage.removeItem('era.remember'); } catch { /* yok say */ } location.href = 'ogrenci.html'; } }, '🚪 Çıkış Yap'))));
''')

P['degerlendirme'] = ('Oyun Sonrası Değerlendirme', r'''
import { page, h, pct, prog, empty, catalog, play, errorLevels, levelState } from './ogrenci-sayfa.js';
const q = new URLSearchParams(location.search);
const cat = await catalog();
const games = cat.subjects.flatMap((s) => s.games.map((g) => ({ ...g, subjectName: s.name })));
const g = games.find((x) => x.id === q.get('oyun')) || games[0];
const { head, body, c } = await page({ title: 'Oyun Sonrası Değerlendirme', sub: g ? `${g.title} • ${g.subjectName}` : '', icon: '📋', back: 'ana.html' });
head.append(h('button', { class: 'btn', type: 'button', onclick: () => (location.href = play(g.id)) }, '▶ Oyuna dön'), h('button', { class: 'btn blue', type: 'button', onclick: () => (location.href = 'ana.html') }, '🏠 Ana sayfa'));
const A = c.st.attempts.filter((a) => String(a.familyId || '').startsWith(g.id)).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
const L = (lid) => g.levels.find((l) => l.levelId === lid), lidOf = (a) => String(a.familyId).split(':')[0];
if (!A.length) {
  body.append(empty('📝', 'Henüz değerlendirilecek çözüm yok', `${g.title} oyununda görev çözdükçe burada soru soru sonuçların, kazanımların ve önerilen tekrarların görünür.`,
    h('button', { class: 'btn', type: 'button', onclick: () => (location.href = play(g.id)) }, '▶ Oyuna başla')));
} else {
  const ind = A.filter((a) => a.novel), exam = A.filter((a) => a.phase === 'exam' || a.phase === 'assessment');
  const rate = (l) => (l.length ? l.filter((a) => a.correct).length / l.length : null);
  body.append(h('div', { class: 'grid', style: { '--cols': 4 } },
    h('div', { class: 'card stat' }, h('p', {}, '🧩 Çözüm adımı'), h('p', { class: 'big' }, A.length), h('p', { class: 'muted' }, `doğru ${pct(rate(A))}`)),
    h('div', { class: 'card stat' }, h('p', {}, '🧑‍🎓 Bağımsız görev'), h('p', { class: 'big' }, ind.length ? pct(rate(ind)) : '—'), h('p', { class: 'muted' }, `${ind.filter((a) => a.correct).length} / ${ind.length} doğru`)),
    h('div', { class: 'card stat' }, h('p', {}, '💡 İpucusuz doğru'), h('p', { class: 'big' }, A.filter((a) => a.correct && !a.helpLevel).length), h('p', { class: 'muted' }, 'adım')),
    h('div', { class: 'card stat' }, h('p', {}, '📝 Sınav soruları'), h('p', { class: 'big' }, exam.length ? pct(rate(exam)) : '—'), h('p', { class: 'muted' }, exam.length ? `${exam.filter((a) => a.correct).length} / ${exam.length} doğru` : 'sınav seviyesine gelince'))));
  // Kazanım analizi
  const outs = [...new Set([...(g.outcomeIds || []), ...g.levels.flatMap((l) => l.outcomeIds || [])])];
  body.append(h('h2', { class: 'sec' }, '🎯 Kazanım analizi'), h('div', { class: 'grid', style: { '--cols': Math.min(3, Math.max(1, outs.length)) } }, outs.map((id) => {
    const o = c.outcome(id), X = A.filter((a) => (a.outcomeIds || []).includes(id)), I = X.filter((a) => a.novel), r = rate(X);
    const st = c.mastered.has(id) ? ['ok', '✓ Öğrenildi'] : !X.length ? ['lock', 'Henüz ölçülmedi'] : (rate(I) ?? r) >= 0.8 ? ['warn', 'Neredeyse'] : ['bad', 'Tekrar gerekli'];
    return h('div', { class: 'card' }, h('div', { class: 'row' }, h('h3', {}, o.code || id), h('span', { class: 'sp' }), h('span', { class: `chip ${st[0]}` }, st[1])),
      h('p', {}, o.topic || ''), prog(r || 0, `${o.code || id} doğru oranı`),
      h('p', { class: 'muted' }, X.length ? `${X.length} adım • doğru ${pct(r)} • bağımsız ${I.filter((a) => a.correct).length}/${I.length} • ipucusuz doğru ${X.filter((a) => a.correct && !a.helpLevel).length}` : 'Bu kazanımın seviyelerine henüz gelmedin.'));
  })));
  // Eksik seviyeye yönlendirme
  const ls = levelState(c.st.saves[g.id]), recs = errorLevels(g, A).slice(0, 4);
  body.append(h('h2', { class: 'sec' }, '🔁 Eksik becerine göre önerilen seviyeler'));
  body.append(recs.length ? h('div', { class: 'grid', style: { '--cols': 2 } }, recs.map((e) => {
    const open = e.index <= ls.unlocked;
    return h('div', { class: 'card lvl' }, h('span', { class: 'n', 'aria-hidden': 'true' }, e.index + 1),
      h('div', {}, h('h3', {}, e.title), h('p', { class: 'muted' }, `${e.n} hatalı adım bu beceriye işaret ediyor (${[...e.codes].join(', ')}).`)),
      h('button', { class: `btn ${open ? '' : 'grey'}`, type: 'button', disabled: !open, onclick: () => (location.href = play(g.id, e.levelId)) }, open ? 'Seviyeye git' : '🔒'));
  })) : h('p', { class: 'card ok' }, '✓ Hatalı adımların bir beceride toplanmıyor; tekrar önerisi yok.'));
  // Tekrar ölçüm
  const snap = c.st.saves[g.id] || {}, retest = (snap.retest || []).length || (snap.pendingRetest || []).length;
  body.append(h('h2', { class: 'sec' }, '📏 Tekrar ölçüm'), h('div', { class: 'card row' },
    h('p', { style: { flex: 1 } }, retest ? `Sınavda yanlış yaptığın ${retest} soru için farklı sayılarla ve farklı bağlamla tekrar ölçüm hazır. Önce önerilen seviyeleri tekrar et, sonra devam et.`
      : snap.done ? '✓ Oyunu bitirdin. Sınavdaki yanlışların için tekrar ölçüm tamamlandı ya da gerekmedi.' : 'Sınav seviyesinde yanlış yaparsan, oyun sonunda aynı kazanımı farklı sorularla yeniden ölçer.'),
    retest ? h('button', { class: 'btn', type: 'button', onclick: () => (location.href = play(g.id)) }, '▶ Tekrar ölçüme geç') : null));
  // Soru bazında sonuçlar
  const byQ = new Map(); for (const a of A) { const e = byQ.get(a.questionId) || { tries: [], a }; e.tries.push(a); e.a = a; byQ.set(a.questionId, e); }
  const rows = [...byQ.values()].reverse().slice(0, 60);
  body.append(h('h2', { class: 'sec' }, `🧾 Soru bazında sonuçlar (son ${rows.length})`), h('div', { class: 'card', style: { padding: '.6cqw 1cqw' } }, h('table', { class: 'q' },
    h('thead', {}, h('tr', {}, ['Soru', 'Seviye', 'Sonuç', 'Deneme', 'İpucu', 'Hata → önerilen seviye', 'Kazanım'].map((t) => h('th', { scope: 'col' }, t)))),
    h('tbody', {}, rows.map(({ a, tries }) => {
      const lv = L(lidOf(a)), err = (a.errorCodes || []).map((code) => L(g.errorToLevel?.[code])?.title).filter(Boolean);
      return h('tr', {}, h('td', {}, String(a.questionId).replace(`${g.id}-`, '')), h('td', {}, lv ? `${g.levels.indexOf(lv) + 1}. ${lv.title}` : '—'),
        h('td', { class: a.correct ? 'ok' : 'bad' }, a.correct ? '✓ Doğru' : '✗ Yanlış'), h('td', {}, tries.length), h('td', {}, a.helpLevel ? `${a.helpLevel}. düzey` : 'yok'),
        h('td', {}, err.length ? err.join(', ') : '—'), h('td', {}, (a.outcomeIds || []).map((o) => c.outcome(o).code || o).join(', ') || 'önkoşul'));
    })))));
}
body.append(h('div', { class: 'card', style: { marginTop: '1.2cqw' } }, h('h3', {}, '🏛️ MEB değerlendirmesi'),
  h('p', {}, 'İzinli resmî MEB soruları henüz eklenmedi: kaynak ve kullanım hakkı doğrulaması bekliyor. Bu sayfadaki tüm sorular ERA Academy\'nin özgün sorularıdır; MEB sorusu değildir.'),
  h('p', { class: 'muted' }, 'Toplam puan tek başına değerlendirme değildir: her soru, kazanımı ve hatanın nedeniyle birlikte gösterilir.')));
''')

for name, (title, js) in P.items():
    (OUT / f'{name}.html').write_text(HEAD.format(title=title, note=NOTE, js=js.strip()), encoding='utf8')
    print('wrote', name)
