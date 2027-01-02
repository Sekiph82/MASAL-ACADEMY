// Atlayış benzetimi: Boğaz arazisi, dalış, paket, paraşüt. DOM yok; 60 adım/sn, belirlenimci.
// Dünya: x batı, z kuzey (uçuş yönü), y yükselti (m). Kuzeye uçan pilotun SAĞI doğudur (Asya yakası); harita gibi görünür.
(() => {
  'use strict';
  const { sin, abs, min, max, hypot, round, floor, asinh } = Math;
  const cl = (x, a, b) => max(a, min(b, x));
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const DT = 1 / 60;
  const START = 1150, GUST = 520, BRIDGE = { z: 1650, y: 66, tower: 230 }, MEADOW = { z: 2300, side: 260, r: 150, h: 58 };
  const WIND = 900; // fırtına: rüzgâr paketi bir yöne savurur; oyuncu o yöne dönmelidir
  const CATCH = 0.9;
  const LOW = 35; // bunun altında paraşüt açmak geç kalmaktır
  const centre = (z) => 110 * sin(z / 520) + 50 * sin(z / 190 + 1);
  // Kıyı düz çizgi değildir: küçük koylar ve burunlar.
  // Kıyı düz çizgi değildir: küçük koylar; kuzeyde Karadeniz, güneyde Marmara ağzına doğru açılır (bake-arazi.py ile aynı).
  const half = (z) => 125 + 35 * sin(z / 330 + 2) + 7 * sin(z / 61) * sin(z / 143 + 1) + 16 * max(0, sin(z / 97 + 2)) ** 4 + 900 * ss(3900, 5200, z) + 700 * ss(-900, -2200, z);
  const meadow = () => ({ x: centre(MEADOW.z) - half(MEADOW.z) - MEADOW.side, z: MEADOW.z });
  // Arazi haritası: uçuş hattında sık, uzakta seyrek bükülmüş ızgara (art/bake-arazi.py ile aynı eşleme).
  const AX = 3600, KX = 500, ZC = 1400, ZH = 4600, KZ = 900, AU = asinh(AX / KX), AV = asinh(ZH / KZ);
  const uAt = (x) => 0.5 + 0.5 * asinh(x / KX) / AU, vAt = (z) => 0.5 + 0.5 * asinh((z - ZC) / KZ) / AV;
  /** Pişirilmiş yükselti verisinden çift doğrusal okuyan işlev. */
  function field(data) {
    const raw = atob(data.y), w = data.w, h = data.h, y = new Int16Array(w * h);
    for (let i = 0; i < y.length; i++) y[i] = raw.charCodeAt(i * 2) | (raw.charCodeAt(i * 2 + 1) << 8);
    return (x, z) => {
      const gx = cl(uAt(x), 0, 1) * (w - 1), gz = cl(vAt(z), 0, 1) * (h - 1), i = min(w - 2, floor(gx)), j = min(h - 2, floor(gz)), fx = gx - i, fz = gz - j, k = j * w + i;
      return ((y[k] * (1 - fx) + y[k + 1] * fx) * (1 - fz) + (y[k + w] * (1 - fx) + y[k + w + 1] * fx) * fz) * data.step;
    };
  }
  const land = field(window.ARAZI);
  /** Arazi yüksekliği; 0 deniz. Çizilen arazi de çarpışma da bu veriden okur. */
  function ground(x, z) {
    const d = abs(x - centre(z)) - half(z);
    return d <= 0 ? 0 : max(0.8, land(x, z));
  }
  const height = (p) => p.y - ground(p.x, p.z);

  /** mode: 'paket' (doğru yer) ya da 'bos' (yanlış yer: paket yok, uçak alır). side: rüzgârın yönü. */
  function make(mode, side = 'dogu') {
    return {
      mode, side, t: 0, phase: 'dus', x: centre(0), y: START, z: 0, vx: 0, vy: -20, vz: 52, pose: 0, energy: 1,
      dirT: -1, x0: 0, dirOk: null, lostT: 0,
      pack: { x: centre(60), y: START - 60, z: 60 }, got: false, catchT: 0, openT: 0, openH: 0, landT: 0, hookT: 0,
      dead: null, banked: false, near: 0, cue: '', hidden: false,
    };
  }

  /** Paketin yatay yolu: rüzgârdan önce boğazın ortasında, sonra savrulduğu yakada. s: +1 batı, -1 doğu, 0 orta. */
  const packX = (y, z, t, s = 0) => centre(z) + s * half(z) * 0.42 + (s ? 18 : 10) * sin(t * 0.62 + 0.4);
  const sideSign = (w) => (w.side === 'dogu' ? -1 : 1);

  function die(w, why) { w.dead = why; w.phase = 'beyaz'; }

  /** input: { left, right, dive, flare, open } */
  function tick(w, input = {}) {
    if (w.dead || w.banked) return;
    w.t += DT;
    const steer = (input.left ? 1 : 0) - (input.right ? 1 : 0); // sol = +x (batı)
    if (w.mode === 'bos' && w.phase === 'dus') {
      w.vy += (-32 - w.vy) * 0.03; w.vx += (steer * 30 - w.vx) * 0.06; w.x += w.vx * DT; w.y += w.vy * DT; w.z += w.vz * DT;
      if (w.t > 5.5) { w.phase = 'kanca'; w.hookT = 0; }
      return;
    }
    if (w.phase === 'kanca') {
      w.hookT += DT;
      if (w.hookT > 1.1) { w.y += 30 * DT * min(6, (w.hookT - 1.1) * 8); w.z += 70 * DT; }
      if (w.hookT > 3) w.banked = true;
      return;
    }
    if (w.phase === 'inis') {
      w.landT += DT;
      const run = max(0, 1 - w.landT / 1.7);
      w.z += 9 * run * DT; w.y = ground(w.x, w.z) + 1;
      if (w.landT > 2.6) { w.phase = 'kanca'; w.hookT = 0; }
      return;
    }
    const h = height(w);
    if (w.phase === 'parasut') {
      w.openT += DT;
      const m = meadow(), T = max(2.2, (w.y - ground(m.x, m.z)) / max(6, min(34, h / 4 + 5)));
      const k = w.openT < 0.4 ? w.openT / 0.4 : 1;
      w.vx += ((m.x - w.x) / T + steer * 8 * ss(20, 120, h) - w.vx) * 0.05;
      w.vz += ((m.z - w.z) / T - w.vz) * 0.05;
      const over = ground(m.x, m.z);
      let sink = -max(3, (w.y - over) / T);
      if (h < 14) sink = max(sink, -4.5);
      w.vy += (sink - w.vy) * (0.02 + 0.08 * k);
      w.x += w.vx * DT; w.y += w.vy * DT; w.z += w.vz * DT;
      const g = ground(w.x, w.z);
      // Suyun ya da alçak yamacın üstünde paraşüt kıyıya kadar süzülür; çayıra gelmeden yere değmez.
      if (hypot(m.x - w.x, m.z - w.z) > MEADOW.r * 0.8) w.y = max(w.y, g + 12);
      else if (w.y <= g + 1) { w.y = g + 1; w.phase = 'inis'; w.landT = 0; w.vx = w.vy = 0; }
      return;
    }
    // Serbest dalış: gövde duruşu hızı belirler.
    const dive = !!input.dive, flare = !!input.flare && w.energy > 0.02;
    w.pose += ((dive ? 1 : flare ? -1 : 0) - w.pose) * 0.12;
    w.energy = cl(w.energy + (flare ? -DT / 2.2 : DT / 6), 0, 1);
    const close = h < 45 || (w.z > BRIDGE.z - 40 && w.z < BRIDGE.z + 40 && abs(w.y - BRIDGE.y) < 40) ? 1 : 0;
    w.near += (close - w.near) * 0.08;
    const boost = 1 + 0.3 * w.near;
    const slow = w.catchT > 0 ? 0.3 : 1; // yakalama anında ağır çekim
    const vy = dive ? -55 : flare ? -12 : -29;
    w.vy += (vy - w.vy) * 0.05;
    w.vz += ((dive ? 66 : flare ? 40 : 56) * boost - w.vz) * 0.03;
    w.vx += (steer * 38 - w.vx) * 0.07;
    w.x = cl(w.x + w.vx * DT * slow, centre(w.z) - 520, centre(w.z) + 520); w.y += w.vy * DT * slow; w.z += w.vz * DT * slow;
    if (w.catchT > 0) w.catchT = max(0, w.catchT - DT);

    // Rüzgâr kapısı: yön söylenir, oyuncu o yöne kayar (en az 30 m). Ters yön ya da beklemek paketi kaybettirir.
    if (w.mode === 'paket' && !w.got && w.dirOk === null) {
      if (w.dirT < 0 && w.y <= WIND) { w.dirT = 0; w.x0 = w.x; }
      if (w.dirT >= 0) {
        w.dirT += DT;
        const moved = (w.x - w.x0) * sideSign(w);
        if (moved >= 30 && w.dirT > 0.6) w.dirOk = true;
        else if (w.dirT >= 4.2 || w.y <= WIND - 190) w.dirOk = false;
      }
    }
    if (w.dirOk === false && (w.lostT += DT) > 1.6) return die(w, `yon_${w.side}`);

    if (!w.got && w.mode === 'paket') {
      const p = w.pack, dy = w.y - p.y, s = w.dirOk === null ? 0 : sideSign(w);
      if (w.dirOk === null) { // rüzgâra kadar hemen ileride durur
        p.z += (w.z + 34 - p.z) * 0.12; p.y += (w.y - 30 - p.y) * 0.05; p.x += (packX(p.y, p.z, w.t) - p.x) * 0.03;
      } else {
        // Uzakta bekler, yakında kaçar; yüksekte bir rüzgâr onu elden kapar. Oyuncu bunu sayı olarak görmez.
        const pvy = dy > 70 ? -18 : dy > 30 ? -26 : p.y > GUST ? -60 : -33;
        const ahead = cl(dy * 0.55, -6, 46);
        p.z += ((w.z + ahead) - p.z) * 0.12;
        p.y = max(ground(p.x, p.z) + 22, p.y + pvy * DT);
        p.x += (packX(p.y, p.z, w.t, s) - p.x) * (w.dirOk ? 0.025 : 0.05);
      }
      w.cue = w.dirOk === false ? 'kayip' : w.dirT >= 0 && w.dirOk === null ? 'yon' : w.dirOk && w.y > GUST + 60 ? 'tamam' : '';
      if (w.dirOk && p.y <= GUST && abs(w.x - p.x) < 8 && abs(w.y - p.y) < 8 && abs(w.z - p.z) < 12) { w.got = true; w.catchT = CATCH; w.cue = ''; }
    }
    const g = ground(w.x, w.z);
    if (w.z > BRIDGE.z - 12 && w.z < BRIDGE.z + 12) {
      const off = abs(w.x - centre(BRIDGE.z));
      if (abs(w.y - BRIDGE.y) < 5 && off < half(BRIDGE.z) + 60) return die(w, 'kopru');
      if (abs(off - half(BRIDGE.z)) < 9 && w.y < BRIDGE.tower) return die(w, 'kopru');
    }
    if (w.y <= g + 3) return die(w, g > 0 ? 'yamac' : 'deniz');
    if (w.got && input.open && w.catchT <= 0) {
      if (w.y - g < LOW) return die(w, 'gec');
      w.phase = 'parasut'; w.openT = 0; w.openH = round(w.y - g);
      return;
    }
    if (w.y - g < LOW * 0.6) return die(w, w.got ? 'gec' : 'paketsiz');
  }

  /** Doğrulayıcının pilotu: pakete dalar, yakalayınca 180 m'de açar. */
  function pilot(w) {
    if (w.mode === 'bos') return {};
    if (!w.got) {
      if (w.dirOk === null) {
        if (w.dirT >= 0) return { left: w.side === 'bati', right: w.side === 'dogu' };
        const c = centre(w.z + 40) - w.x - w.vx * 0.4; return { left: c > 6, right: c < -6 };
      }
      const p = w.pack, dx = p.x - w.x - w.vx * 0.4, dy = w.y - p.y;
      return { left: dx > 3, right: dx < -3, dive: dy > 9, flare: dy < -5 };
    }
    if (w.phase !== 'dus') return {};
    const off = w.x - (centre(w.z + 60) - half(w.z + 60) * 0.5);
    return { left: off < -15, right: off > 15, open: height(w) < 185, dive: height(w) > 330 };
  }

  window.UCUS = { field, uAt, vAt, make, tick, pilot, ground, height, centre, half, meadow, packX, START, WIND, GUST, CATCH, BRIDGE, MEADOW, LOW, DT };
})();
