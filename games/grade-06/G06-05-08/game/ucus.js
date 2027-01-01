// Atlayış benzetimi: Boğaz arazisi, dalış, paket, paraşüt. DOM yok; 60 adım/sn, belirlenimci.
// Dünya: x batı, z kuzey (uçuş yönü), y yükselti (m). Kuzeye uçan pilotun SAĞI doğudur (Asya yakası); harita gibi görünür.
(() => {
  'use strict';
  const { sin, abs, min, max, hypot, round } = Math;
  const cl = (x, a, b) => max(a, min(b, x));
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const DT = 1 / 60;
  const START = 1500, GUST = 860, BRIDGE = { z: 1980, y: 66, tower: 170 }, MEADOW = { z: 2450, side: 300, r: 150, h: 58 };
  const LOW = 35; // bunun altında paraşüt açmak geç kalmaktır
  const centre = (z) => 110 * sin(z / 520) + 50 * sin(z / 190 + 1);
  const half = (z) => 175 + 55 * sin(z / 330 + 2);
  const noise = (x, z) => 0.5 + 0.25 * sin(x / 97 + sin(z / 131) * 2) + 0.25 * sin(z / 173 + x / 211 + 4);
  const meadow = () => ({ x: centre(MEADOW.z) - half(MEADOW.z) - MEADOW.side, z: MEADOW.z });
  /** Arazi yüksekliği; 0 deniz. */
  function ground(x, z) {
    const off = x - centre(z), d = abs(off) - half(z);
    if (d <= 0) return 0;
    const east = off < 0 ? 1 : 0.8;
    let h = 3 + 34 * ss(6, 46, d) + ss(50, 380, d) * (60 + 120 * noise(x, z)) * east;
    const m = meadow(), r = hypot(x - m.x, z - m.z);
    if (r < MEADOW.r * 2) h += (MEADOW.h - h) * (1 - ss(MEADOW.r, MEADOW.r * 2, r));
    return h;
  }
  const height = (p) => p.y - ground(p.x, p.z);

  /** mode: 'paket' (doğru yer) ya da 'bos' (yanlış yer: paket yok, uçak alır). */
  function make(mode) {
    return {
      mode, t: 0, phase: 'dus', x: centre(0), y: START, z: 0, vx: 0, vy: -20, vz: 46, pose: 0, energy: 1,
      pack: { x: centre(70) + 10, y: START - 120, z: 70 }, got: false, catchT: 0, openT: 0, openH: 0, landT: 0, hookT: 0,
      dead: null, banked: false, near: 0, cue: '', hidden: false,
    };
  }

  /** Paketin yatay yolu: 950 m'nin altında doğuya (Asya yakasına) kayar. */
  const packX = (y, z, t) => centre(z) - ss(0, 1, (950 - y) / 260) * half(z) * 0.72 + 30 * sin(t * 0.62 + 0.4);

  function die(w, why) { w.dead = why; w.phase = 'beyaz'; }

  /** input: { left, right, dive, flare, open } */
  function tick(w, input = {}) {
    if (w.dead || w.banked) return;
    w.t += DT;
    const steer = (input.left ? 1 : 0) - (input.right ? 1 : 0); // sol = +x (batı)
    if (w.mode === 'bos' && w.phase === 'dus') {
      w.vy += (-40 - w.vy) * 0.03; w.vx += (steer * 30 - w.vx) * 0.06; w.x += w.vx * DT; w.y += w.vy * DT; w.z += w.vz * DT;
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
    const slow = w.catchT > 0 ? 0.35 : 1; // yakalama anında yarım saniyelik ağır çekim
    const vy = dive ? -64 : flare ? -15 : -34;
    w.vy += (vy - w.vy) * 0.05;
    w.vz += ((dive ? 50 : flare ? 38 : 46) * boost - w.vz) * 0.03;
    w.vx += (steer * 38 - w.vx) * 0.07;
    w.x = cl(w.x + w.vx * DT * slow, centre(w.z) - 520, centre(w.z) + 520); w.y += w.vy * DT * slow; w.z += w.vz * DT * slow;
    if (w.catchT > 0) w.catchT = max(0, w.catchT - DT);

    if (!w.got && w.mode === 'paket') {
      const p = w.pack, dy = w.y - p.y;
      // Uzakta bekler, yakında kaçar; yüksekte bir rüzgâr onu elden kapar. Oyuncu bunu sayı olarak görmez.
      const pvy = dy > 70 ? -20 : dy > 30 ? -30 : p.y > GUST ? -68 : -38;
      const ahead = cl(dy * 0.55, -6, 46);
      p.z += ((w.z + ahead) - p.z) * 0.12;
      p.y = max(ground(p.x, p.z) + 22, p.y + pvy * DT);
      p.x += (packX(p.y, p.z, w.t) - p.x) * 0.03;
      w.cue = p.y < 960 && p.y > 640 ? 'dogu' : '';
      w.hidden = w.y < 900 && w.y > 760 && dy > 25;
      if (p.y <= GUST && abs(w.x - p.x) < 8 && abs(w.y - p.y) < 8 && abs(w.z - p.z) < 12) { w.got = true; w.catchT = 0.5; w.cue = ''; w.hidden = false; }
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
      const p = w.pack, dx = p.x - w.x - w.vx * 0.4, dy = w.y - p.y;
      return { left: dx > 3, right: dx < -3, dive: dy > 9, flare: dy < -5 };
    }
    if (w.phase !== 'dus') return {};
    const off = w.x - (centre(w.z + 60) - half(w.z + 60) * 0.5);
    return { left: off < -15, right: off > 15, open: height(w) < 190, dive: height(w) > 420 };
  }

  window.UCUS = { make, tick, pilot, ground, height, centre, half, meadow, packX, START, BRIDGE, MEADOW, LOW, DT };
})();
