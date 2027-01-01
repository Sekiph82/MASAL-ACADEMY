// Konum bilgisi: nokta Türkiye'de mi, karada mı, hangi kıtada, hangi okyanusta? DOM yok; kurallar ve testler aynı işlevi okur.
// Kıyı ve Türkiye sınırı harita-veri.js'ten (Natural Earth 5.1.2) gelir. Başka ülke sınırı kullanılmaz.
(() => {
  'use strict';
  const H = () => window.HARITA;
  const wrap = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;
  const inRing = (r, x, y) => { // r: [x0,y0,x1,y1,...]
    let inside = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      if ((r[i + 1] > y) !== (r[j + 1] > y) && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
    }
    return inside;
  };
  const isLand = (lon, lat) => { const x = wrap(lon) * 100, y = lat * 100; let n = 0; for (const r of H().world) if (inRing(r, x, y)) n += 1; return lat < -84 || n % 2 === 1; };
  const inTurkey = (lon, lat) => H().turkey.some((r) => inRing(r, wrap(lon) * 100, lat * 100));
  /** Türkiye sınırına uzaklık (yaklaşık derece; içerideyse 0). */
  function turkeyDist(lon, lat) {
    if (inTurkey(lon, lat)) return 0;
    const k = Math.cos((lat * Math.PI) / 180), px = wrap(lon) * k, py = lat;
    let best = 1e9;
    for (const r of H().turkey) for (let i = 0; i < r.length - 2; i += 2) {
      const ax = (r[i] / 100) * k, ay = r[i + 1] / 100, bx = (r[i + 2] / 100) * k, by = r[i + 3] / 100;
      const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
      best = Math.min(best, Math.hypot(px - ax - t * dx, py - ay - t * dy));
    }
    return best;
  }
  /** Okul atlasındaki kıta ayrımı (Ural, Kafkas, Süveyş, Kızıldeniz). Yalnız kara noktaları için. */
  function continentOf(lon0, lat) {
    const lon = wrap(lon0);
    if (lat <= -60) return 'antarktika';
    if (lat > 59 && lon > -75 && lon < -10 && !(lon > -26 && lat < 68)) return 'kuzey-amerika'; // Grönland
    if (lon <= -30) return lat > 13 || (lat > 7 && lon < -77.2) ? 'kuzey-amerika' : 'guney-amerika';
    if (lat < -10 && lon > 112) return 'okyanusya';
    if (lat < 0 && lon > 141) return 'okyanusya';
    if (lon > 165 && lat < 20) return 'okyanusya';
    if (lon < -25) return 'guney-amerika';
    // Afrika: Akdeniz'in güneyi, Süveyş ve Kızıldeniz'in batısı.
    const redSea = lat >= 30 ? 32.6 : lat >= 12.6 ? 32.6 + ((30 - lat) / 17.4) * 10.8 : 52;
    const medLat = lon < -2 ? 35.9 : lon < 12 ? 37.4 : lon < 35 ? 33.5 : 30;
    if (lat < medLat && lon < redSea && lon < 52) return 'afrika';
    // Avrupa: batıdan Ural Dağları'na; güneyde Akdeniz, Karadeniz ve Kafkasya.
    const south = lon < 27 ? 35 : lon < 47 ? 43 : 47;
    if (lon < 60 && lat > south) return lon > 27 && lon < 40 && lat < 43 ? 'asya' : 'avrupa';
    return lon > 180 ? 'okyanusya' : 'asya';
  }
  /** Deniz noktasının adı. */
  function seaOf(lon0, lat) {
    const lon = wrap(lon0);
    if (lon > 27.3 && lon < 42 && lat > 40.9 && lat < 47.5) return 'karadeniz';
    if (lon > -5.5 && lon < 36.5 && lat > 30 && lat < 46 && !(lon < 0 && lat > 43)) return 'akdeniz';
    if (lon > 46 && lon < 55 && lat > 36 && lat < 47.5) return 'hazar';
    if (lat >= 66) return 'arktik';
    if (lat <= -60) return 'guney';
    if (lon >= 20 && lon < 100 && lat < 31) return 'hint';
    if (lon >= 100 && lon < 147 && lat < -10) return 'hint';
    if (lon >= 100 || lon < -100) return 'buyuk';
    if (lon < -70 && (lat < 8 || (lat < 18 && lon < -84))) return 'buyuk';
    return 'atlas';
  }
  /** Bir noktadan Türkiye'nin ortasına yön: 'dogu', 'guneybati' ... */
  function dirToTurkey(lon, lat) {
    const dx = wrap(35 - lon) * Math.cos((((lat + 39) / 2) * Math.PI) / 180), dy = 39 - lat;
    const a = (Math.atan2(dy, dx) * 180) / Math.PI; // 0 doğu, 90 kuzey
    const names = ['dogu', 'kuzeydogu', 'kuzey', 'kuzeybati', 'bati', 'guneybati', 'guney', 'guneydogu'];
    return names[(Math.round(a / 45) + 8) % 8];
  }
  /** Seçilen noktanın oyun için anlamı. Parmak payı: sınırdan 1 dereceye kadar Türkiye sayılır. */
  function judge(lon, lat) {
    const d = turkeyDist(lon, lat);
    if (d <= 1) return { ok: true, code: null, place: 'turkiye', dir: null };
    const land = isLand(lon, lat), dir = dirToTurkey(lon, lat);
    if (!land) return { ok: false, code: 'E_OKYANUS', place: seaOf(lon, lat), dir, sea: true };
    const c = continentOf(lon, lat);
    return { ok: false, code: d < 14 ? 'E_YAKIN' : 'E_BASKA_KITA', place: c, dir, sea: false };
  }
  window.GEO = { wrap, isLand, inTurkey, turkeyDist, continentOf, seaOf, dirToTurkey, judge };
})();
