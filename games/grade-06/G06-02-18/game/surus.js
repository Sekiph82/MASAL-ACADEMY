// Termal Mühendis — sürüş benzetimi (saf, saniyede 60 sabit adım). Sayılar oyun duygusu için ayarlanmıştır.
(() => {
  'use strict';
  const DT = 1 / 60, G = 9.81, FLOOR = 3.2, TOP = 39;
  const D = () => window.DUNYA;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SIN = Math.sin(Math.atan(0.36));

  function make(courseId, opts = {}) {
    const C = D().COURSES[courseId], s = opts.s || 0, x = D().centre(C, s);
    return {
      c: courseId, t: 0, s, x, y: D().surface(C, x, s), v: opts.v || 16, head: 0, steer: 0, crouch: 0, vy: 0, air: false,
      airT: 0, spin: 0, flip: 0, takeVy: -0.36 * (opts.v || 16), grab: 0, grabbed: false, jumpBuf: 0, coyote: 0, hold: 0, heat: opts.heat || 0, burn: 0, boost: 0,
      wobble: 0, rail: -1, railT: 0, ash: s - (opts.gap ?? 32), ashT: 0, inAsh: 0, escaped: 0, mult: 1, score: 0, near: [], bombs: C.bombs.map((b) => ({ s: b.s, x: b.x, t: -1, done: false })),
      trees: (C.waves || C.trees || []).map((at) => ({ s: at, t: -1, fall: 0 })), coach: opts.coach ? { i: 0, at: s + 55, miss: 0 } : null, ease: !!opts.ease, bridge: opts.bridge || null, built: !!opts.built, cheered: false, fault: opts.fault || null, ventT: 0, dry: false, sideT: 0, crash: null, end: false, ev: [], jumpHeld: false, onLava: 0,
    };
  }
  const note = (w, e) => { w.ev.push(e); if (w.ev.length > 12) w.ev.shift(); };
  function crash(w, why) { if (w.crash || w.coach) return; w.crash = why; note(w, { k: 'crash', why }); }
  const bonus = (w, add, key) => { w.mult = Math.min(9, w.mult + add); note(w, { k: 'bonus', key, add }); };

  /** girdi: { x: -1..1, egil, zipla, hiz, tut } */
  function tick(w, input = {}) {
    if (w.crash || w.end) return w;
    const C = D().COURSES[w.c];
    w.t += DT;
    const want = clamp(input.x || 0, -1, 1);
    w.steer += (want - w.steer) * Math.min(1, DT * 11);
    w.crouch += ((input.egil ? 1 : 0) - w.crouch) * Math.min(1, DT * 9);
    w.grab += ((input.tut && w.air ? 1 : 0) - w.grab) * Math.min(1, DT * 12);
    if (input.tut && w.air) w.grabbed = true;
    if (input.zipla && !w.jumpHeld && !w.dry) w.jumpBuf = w.ease ? 0.4 : D().lavaAt(C, w.x, w.s + 6) ? 0.25 : 0.12;
    w.jumpHeld = !!input.zipla;
    w.jumpBuf = Math.max(0, w.jumpBuf - DT);
    w.coyote = w.air ? Math.max(0, w.coyote - DT) : w.ease ? 0.28 : 0.1;

    // Isı birikince güç düğmesi açılır.
    if (input.hiz && w.boost <= 0 && w.heat >= 1) { w.boost = 0.8 + 0.55 * clamp(w.heat - 1, 0, 1); w.heat = 0; note(w, { k: 'boost' }); }

    const boost = w.boost > 0 ? 13 : 0;
    w.boost = Math.max(0, w.boost - DT);
    let acc = G * SIN * Math.cos(w.head) + boost;
    if (!w.air) {
      const k = 0.0044 - 0.00135 * w.crouch - (w.rail >= 0 ? 0.0011 : 0);
      acc -= 0.18 + k * w.v * w.v + (w.rail >= 0 ? 0 : 3.6 * Math.abs(w.steer) ** 3);
    } else acc = boost * 0.6 + 0.6;
    w.v = clamp(w.v + acc * DT, FLOOR, (w.ease ? 22 : TOP) + (boost ? 6 : 0));

    // Yön: yavaşken dar, hızlıyken geniş döner.
    const target = w.steer * 0.58 * (w.air ? 0.3 : 1);
    w.head += (target - w.head) * Math.min(1, DT * (5.2 - 2.6 * w.v / TOP));
    const prevS = w.s, prevX = w.x;
    w.s += w.v * Math.cos(w.head) * DT;
    w.x += w.v * Math.sin(w.head) * DT;

    // Kenar setleri: tırmanır gibi yavaşlatır ve geri iter.
    const cx = D().centre(C, w.s), hw = D().halfWidth(C, w.s) + 1.2, B = C.bridge;
    const onBridge = B && w.s > B.a - 1 && w.s < B.b + 1;
    if (Math.abs(w.x - cx) > hw) {
      const side = Math.sign(w.x - cx);
      w.x = cx + side * hw; w.head = -side * 0.12; w.v = Math.max(FLOOR, w.v * (1 - DT * (onBridge ? 0.3 : 0.9)));
      w.wobble = Math.min(1, w.wobble + DT * 2);
    }
    if (onBridge) w.x = clamp(w.x, B.x - B.hw + 0.3, B.x + B.hw - 0.3);

    // Raylar
    let rail = -1;
    C.rails.forEach((r, i) => {
      if (w.s < r.s0 || w.s > r.s1) return;
      const rx = D().centre(C, w.s) + r.x, top = D().surface(C, rx, w.s) + 0.75;
      const near = Math.abs(w.x - rx) < (w.rail === i ? 1.3 : 0.95);
      if (near && (!w.air || (w.y < top + 0.5 && w.y > top - 1.2 && w.vy < 1))) rail = i;
    });
    if (rail >= 0) {
      const r = C.rails[rail], rx = D().centre(C, w.s) + r.x;
      if (w.rail !== rail) { if (!w.railT) bonus(w, 0.5, 'rail'); note(w, { k: 'grind' }); w.air = false; w.spinDone = 0; }
      w.x += (rx - w.x) * Math.min(1, DT * 14); w.head *= 0.8; w.railT += DT;
      w.heat = Math.min(2, w.heat + DT * 0.9);
      w.lean = Math.abs(want) > 0.85 ? (w.lean || 0) + DT : Math.max(0, (w.lean || 0) - DT * 2);
      w.wobble = Math.min(1, w.lean * 1.4);
      if (w.lean > 0.75) crash(w, 'denge');
    } else w.lean = 0;
    if (w.rail >= 0 && rail < 0) w.coyote = 0.1;
    w.rail = rail;

    // Düşey hareket
    const groundY = rail >= 0 ? D().surface(C, w.x, w.s) + 0.75 : D().surface(C, w.x, w.s);
    // Az önce geçilen eğim (rampa ucundaki basamak hıza karışmasın diye geriye dönük ölçülür).
    const backS = Math.max(0, w.s - 0.7);
    const groundVy = rail >= 0 ? -0.36 * w.v : (D().surface(C, w.x, backS + 0.6) - D().surface(C, w.x, backS)) / 0.6 * w.v * Math.cos(w.head);
    if (w.jumpBuf > 0 && (!w.air || w.coyote > 0)) {
      w.arm = Math.abs(want) < 0.35; w.jumpBuf = 0; w.coyote = 0; w.air = true; w.hold = 0.225; w.airT = 0;
      w.vy = (w.takeVy ?? groundVy) + 4.1; w.y += 0.05; note(w, { k: 'jump' });
    }
    if (w.air) {
      w.airT += DT;
      if (w.hold > 0 && input.zipla) w.vy += 13 * DT;
      w.hold -= DT;
      w.vy -= G * DT; w.y += w.vy * DT;
      // Havada: sağ-sol döndürür, eğil takla attırır; bırakınca tahta en yakın tam tura toparlanır.
      // Dönerken basılı kalan yön parmağı havada dönüş başlatmaz: yön havadayken yeniden verilmelidir.
      if (Math.abs(want) < 0.35) w.arm = true;
      if (w.airT > 0.16) {
        if (Math.abs(want) > 0.6 && w.arm) w.spin += Math.sign(want) * 6.4 * DT;
        else w.spin += clamp(Math.round(w.spin / (Math.PI * 2)) * Math.PI * 2 - w.spin, -3 * DT, 3 * DT);
        if (input.egil && w.airT > 0.22) w.flip += 6.6 * DT;
        else w.flip += clamp(Math.round(w.flip / (Math.PI * 2)) * Math.PI * 2 - w.flip, -3.4 * DT, 3.4 * DT);
      }
      if (w.y <= groundY && w.airT > 0.08) land(w, C, groundY, groundVy);
    } else {
      // Kenardan ya da rampa ucundan çıkınca uçar.
      if (rail < 0 && groundY < w.y + (w.takeVy || 0) * DT - 0.12) { w.air = true; w.airT = 0; w.arm = Math.abs(want) < 0.35; w.vy = Math.min(w.takeVy, 9); w.y += w.vy * DT; }
      else { w.y = groundY; w.takeVy = groundVy; w.vy = groundVy; }
    }

    // Lav: koyu kabuk tahtanın kenarını ısıtır, parlak orta tutuşturur.
    const lv = !w.air && rail < 0 ? D().lavaAt(C, w.x, w.s) : 0;
    w.onLava = lv;
    if (lv) {
      if (!w.wasLava) note(w, { k: 'lava' });
      w.burn = Math.min(3, w.burn + DT * (lv === 2 ? 1.25 : 0.55));
      w.heat = Math.min(2, w.heat + DT * (lv === 2 ? 1.1 : 0.75));
      if (w.burn >= 3) crash(w, 'yandi');
    } else w.burn = Math.max(0, w.burn - DT * 0.7);
    w.wasLava = lv > 0;
    w.wobble = Math.max(0, w.wobble - DT * (Math.sign(want) !== Math.sign(w.wobbleDir || 0) && want ? 1.8 : 0.7));
    if (w.wobble >= 0.999 && rail < 0) crash(w, 'denge');

    // Yarık: üstünden zıplanır.
    if (!w.air && w.rail < 0 && D().holeAt(C, w.s)) crash(w, w.dry ? w.fault : 'yarik');
    // Devrilen ağaç: yaklaşınca çatırdar, yola uzanır; üstünden zıplanır.
    for (const tr of w.trees) {
      if (tr.t < 0 && tr.s - w.s < w.v * 2 && tr.s > w.s) { tr.t = 1.2; note(w, { k: C.waves ? 'waveWarn' : 'treeWarn' }); }
      if (tr.t > 0) { tr.t = Math.max(0, tr.t - DT); if (tr.t === 0) note(w, { k: C.waves ? 'waveDown' : 'treeDown', s: tr.s }); }
      tr.fall = tr.t < 0 ? 0 : 1 - tr.t / 1.2;
      if (prevS < tr.s && w.s >= tr.s && tr.fall > 0.85 && (!w.air || w.y < D().surface(C, w.x, w.s) + 0.5)) crash(w, C.waves ? 'dalga' : 'agac');
    }
    // Alçak kiriş: altından eğilerek geçilir.
    for (const at of C.low || []) if (prevS < at && w.s >= at) { if (w.air || w.crouch < (w.ease ? 0.2 : 0.5)) crash(w, 'tavan'); else bonus(w, 0.3, 'near'); }
    // Yandan bastıran kül: içinde iki saniye kalan yutulur.
    // Balon bacayı kapattıysa yandan kül püskürmez.
    const side = C.id === 'yan' && w.built && !w.fault && w.s > C.shelter ? null : D().sideEdge(C, w.s);
    if (w.fault) consequence(w, C, input);
    if (side && side.dir * (w.x - D().centre(C, w.s)) > side.edge) { if (!w.sideT) note(w, { k: 'ashIn' }); w.sideT += DT; if (w.sideT >= 2) crash(w, 'kul'); } else w.sideT = Math.max(0, w.sideT - DT * 0.5);

    // Alıştırma: her hareket kendi zararsız engeliyle; yapamazsan engel ileride yeniden gelir.
    const q = w.coach;
    if (q && q.i < 3 && prevS < q.at && w.s >= q.at) {
      const own = q.i === 0 ? Math.abs(w.x - D().centre(C, w.s)) > 2.6 : q.i === 1 ? w.air : !w.air && w.crouch >= 0.5;
      // Üç kez yapamayan çocuk takılmaz: koç o engelden geçirir.
      const done = own || q.miss >= 2;
      if (done) { q.i += 1; q.miss = 0; note(w, { k: own ? 'coachOk' : 'coachCarry' }); } else { q.miss += 1; w.wobble = Math.min(0.8, w.wobble + 0.5); note(w, { k: 'coachNo' }); }
      q.at = w.s + 55;
      if (q.i === 3) q.end = w.s + 18;
    }
    if (q && q.i === 3 && w.s >= q.end) { w.end = true; note(w, { k: 'finish' }); }

    // Yapı taşıdı: engeller geride kalınca bir kez kutlanır; önü açıksa kısa bir hız hediyesi.
    if (w.built && !w.fault && !w.cheered && C.shelter != null && w.s >= crossAt(C)) {
      w.cheered = true; note(w, { k: 'crossed' });
      const ahead = (s) => s > w.s && s < w.s + 60;
      if (!C.rocks.some((r) => ahead(r.s)) && !(C.low || []).some(ahead) && !(C.holes || []).some(([a]) => ahead(a)) && !(C.waves || C.trees || []).some(ahead)) w.boost = Math.max(w.boost, 0.7);
    }

    // Kayalar
    C.rocks.forEach((r, i) => {
      const rx = D().centre(C, r.s) + r.x, ds = r.s - w.s;
      if (ds > 6 || ds < -6) return;
      const crossed = prevS <= r.s && w.s > r.s, gap = Math.abs(w.x - rx) - r.r;
      const hit = Math.hypot(w.x - rx, ds) < r.r + 0.3 && w.y < D().surface(C, rx, r.s) + r.r * 1.3;
      if (hit) {
        if (gap > -0.25) { w.x = rx + Math.sign(w.x - rx || 1) * (r.r + 0.35); w.wobble = Math.min(0.9, w.wobble + 0.45); w.wobbleDir = Math.sign(w.x - rx); w.v *= 0.86; }
        else crash(w, 'kaya');
      } else if (crossed && gap > 0.3 && gap < 1.4 && !w.near.includes(i)) { w.near.push(i); bonus(w, 0.3, 'near'); }
    });

    // Lav bombaları: önce yerde kızıl halka, sonra taş iner.
    for (const b of w.bombs) {
      if (b.done) continue;
      if (b.t < 0 && b.s - w.s < w.v * 1.9 && b.s > w.s) { b.t = 1.8; note(w, { k: 'bombWarn' }); }
      if (b.t >= 0) {
        b.t -= DT;
        if (b.t <= 0) {
          b.done = true; note(w, { k: 'boom', s: b.s, x: b.x });
          if (Math.hypot(w.x - (D().centre(C, b.s) + b.x), w.s - b.s) < 2.3 && !w.air) crash(w, 'bomba');
        }
      }
    }

    // Köprü: ayarlanan aralık yanlışsa kiriş bükülür ya da boşluk kalır.
    if (B && w.bridge && !w.bridge.ok && prevS < bridgeFault(C, w.bridge) && w.s >= bridgeFault(C, w.bridge)) crash(w, w.bridge.why);
    if (C.deck && w.s > C.deck.lip && w.y < -0.36 * C.deck.lip - C.deck.y - 6) crash(w, 'gemi');
    if (C.bridge && w.y < D().deckY(C, clamp(w.s, B.a, B.b)) - 6 && w.s > B.a && w.s < B.b) crash(w, 'yandi');

    // Kül bulutu: dalgalı hızla gelir, geride kalırsa hızlanır.
    ash(w);
    w.score += w.v * Math.cos(w.head) * DT * w.mult;
    void prevX;
    if (C.deck) { if (w.s > C.deck.a && !w.air && !w.crash) { w.v = Math.max(0, w.v); if (w.s >= C.deck.b - 14) { w.end = true; note(w, { k: 'ship' }); } } }
    else if (w.s >= C.len) { w.end = true; note(w, { k: 'finish' }); }
    return w;
  }
  /** Sığınakta yanlış kurulan şeyin inişteki sonucu (köprü yapıları ayrıca ele alınır). */
  function consequence(w, C, input) {
    const A = C.shelter, f = w.fault;
    // Fener yanmadı: karanlıkta kayaya çarpılır.
    if (f === 'karanlik' && w.s > A + 62) crash(w, f);
    // Kapı açılmadı: fren yapılır; durulursa kül yetişir, durulmazsa kapıya çarpılır.
    // Erken alarmda kapı birden iner: yavaşlamaya vakit yoktur, yolcu kapıya çarpar (kapı düşüşte görünür).
    if (f === 'erken' && w.s >= A + 78.4) crash(w, f);
    if (f === 'kapi' && w.s > A + 40) {
      w.v = Math.max(0, w.v - (input.egil ? 16 : 6) * DT);
      if (w.s >= A + 78.8 || w.v <= 3.4) crash(w, f);
    }
    // Yakıt yetmedi: tahta yavaşlar, sıçrayamaz; ilk yarıkta ya da biraz sonra biter.
    if ((f === 'yakit' || f === 'tasti') && w.s > A + 12) {
      w.dry = true; w.heat = 0; w.boost = 0; w.v = Math.max(5, w.v - 7 * DT);
      if (w.s > A + 70 || (w.v <= 5 && w.s > A + 42)) crash(w, f);
    }
    // Delik, çıkıntı ya da çöken bağlantı: kurulan yer yolda yolcuyu düşürür.
    if ((f === 'delik' || f === 'cikinti' || f === 'cokme') && w.s > A + 55) crash(w, f);
    // Baca açık kaldı (ya da buhar kaçtı): püsküren şey yolcuyu yana savurur.
    if ((f === 'baca' || f === 'buhar' || f === 'kazan') && w.s > A + 22) {
      w.ventT += DT; w.x += 7 * DT; w.wobble = Math.min(0.9, w.wobble + DT);
      if (w.ventT >= 1.6) crash(w, f);
    }
  }
  /** Yapının ve son engelin geride kaldığı yer. */
  const crossAt = (C) => Math.min(C.len - 20, Math.max(C.bridge ? C.bridge.b + 1 : C.shelter + 84, ...(C.waves || C.trees || []).map((s) => s + 4), ...(C.low || []).map((s) => s + 4), ...(C.holes || []).map(([, b]) => b + 4)));
  const bridgeFault = (C, br) => (br.under ? (C.bridge.a + C.bridge.b) / 2 : C.bridge.b - 1.2);

  function land(w, C, groundY, groundVy) {
    const impact = groundVy - w.vy;
    // Alıştırmada takla ve dönüş sayılmaz: erken basılan Eğil düşürmez.
    if (w.coach) { w.spin = 0; w.flip = 0; }
    const off = (a) => Math.abs(a - Math.round(a / (Math.PI * 2)) * Math.PI * 2);
    const bad = Math.max(off(w.spin), off(w.flip));
    const onDeck = C.deck && w.s >= C.deck.a;
    w.y = groundY; w.air = false; w.vy = groundVy; w.takeVy = groundVy;
    if (!onDeck && impact > 16) return crash(w, 'sert');
    if (bad > 2.2) return crash(w, 'donus');
    if (bad > 0.55) { w.wobble = Math.min(0.92, 0.25 + bad * 0.3); w.wobbleDir = Math.sign(Math.sin(w.spin)) || 1; w.v *= 0.82; note(w, { k: 'wobble' }); }
    else {
      const trick = Math.round(Math.abs(w.spin) / (Math.PI * 2)) + 1.5 * Math.round(Math.abs(w.flip) / (Math.PI * 2)) + (w.grabbed ? 0.5 : 0);
      if (trick) bonus(w, trick, 'trick');
    }
    w.spin = 0; w.flip = 0; w.grabbed = false; note(w, { k: 'land', impact });
  }

  function ash(w) {
    const gap = w.s - w.ash;
    let speed = 21 + 2 * Math.sin(w.t * 0.47) + Math.sin(w.t * 1.31) * 0.6 - (w.t < 10 ? 2 : 0) + 0.64 * Math.min(6, Math.floor(w.t / 29));
    if (gap > 40) speed = Math.max(speed, w.v + 1.5);
    if (gap > 108) speed = Math.max(speed, w.v + 6);
    // Ders yamaçlarında kül hiç uzakta kalmaz: yolcuyu yakından kovalar.
    if (D().COURSES[w.c].shelter != null && gap > 16) speed = Math.max(speed, w.v + (w.ease ? 0.8 : 1.6));
    // İçindeyken bulut yolcuyla birlikte sürüklenmez: güçle dışarı çıkılabilir.
    w.ash += speed * DT;
    // Alıştırmada kül arkada görünür ama yaklaşmaz.
    if (w.coach) w.ash = Math.min(w.ash, w.s - 26);
    if (w.s - w.ash < -14) w.ash = w.s + 14;
    if (w.s - w.ash < 0) {
      if (!w.inAsh) note(w, { k: 'ashIn' });
      w.inAsh += DT;
      if (w.boost > 0) w.ash -= 9 * DT;
      if (w.inAsh >= 2) crash(w, 'kul');
    } else if (w.inAsh) {
      if (w.inAsh > 0.25) { bonus(w, 0.6, 'escape'); w.escaped += 1; }
      w.inAsh = 0;
    }
  }

  /** Doğru oynayan yardımcı: yalnız ekranda görünen engellere bakar. */
  function pilot(w) {
    const C = D().COURSES[w.c];
    const cx = D().centre(C, w.s + 14), hw = D().halfWidth(C, w.s + 14) - 1.5;
    let best = 0, bestCost = 1e9;
    for (let off = -hw; off <= hw; off += 1.2) {
      const x = cx + off;
      let cost = Math.abs(x - w.x) * 0.35 + Math.abs(off) * 0.12;
      for (const r of C.rocks) { const ds = r.s - w.s; if (ds > -1 && ds < 42) { const rx = D().centre(C, r.s) + r.x, d = Math.abs(x - rx) - r.r; if (d < 2.2) cost += (2.2 - d) * (ds < 24 ? 55 : 18); if (ds < 24) { const at = w.x + (x - w.x) * Math.min(1, ds / 16), e = Math.abs(at - rx) - r.r; if (e < 1) cost += (1 - e) * 60; } } }
      for (const b of w.bombs) { const ds = b.s - w.s; if (!b.done && ds > -2 && ds < 58 && Math.abs(x - (D().centre(C, b.s) + b.x)) < 3.4) cost += 25; }
      for (let ds = 4; ds <= 26; ds += 4) { const l = D().lavaAt(C, x, w.s + ds); if (l) cost += l * 3; }
      if (cost < bestCost) { bestCost = cost; best = x; }
    }
    const B = C.bridge;
    const side = D().sideEdge(C, w.s + 22);
    if (side) best = cx - side.dir * 4;
    if (B && w.s > B.a - 45 && w.s < B.b) best = B.x;
    if (C.deck && w.s > C.deck.lip - 60) best = 0;
    // Yarığın üstünde ray varsa rayın hizasına geçer.
    for (const r of C.rails) if (r.s0 - w.s < 30 && r.s1 > w.s && (C.holes || []).some(([a, b]) => a < r.s1 && b > r.s0)) best = D().centre(C, w.s) + r.x;
    const q = w.coach;
    if (q) best = cx + (q.i === 0 && q.at - w.s < 45 ? 5 : 0);
    const wantHead = Math.atan2(best - w.x, 11);
    let x = D().clamp(wantHead / 0.4, -1, 1);
    if (w.rail >= 0) x = D().clamp(x, -0.6, 0.6);
    if (w.air) x = 0;
    const lavaAhead = D().lavaAt(C, w.x, w.s + 5) === 2 && w.burn > 1.2;
    const duck = !w.air && (C.low || []).some((at) => at > w.s && at - w.s < 14) || (!!q && q.i === 2 && q.at > w.s && q.at - w.s < 14);
    const hop = (C.waves || C.trees || []).some((a) => a > w.s && a - w.s < 2 + w.v * 0.2) || (C.holes || []).some(([a]) => a > w.s && a - w.s < 2 + w.v * 0.2) || (!!q && q.i === 1 && q.at > w.s && q.at - w.s < w.v * 0.2);
    return { x, duck, egil: duck || (!w.air && Math.abs(x) < 0.35), zipla: (lavaAhead || hop) && !w.air && !w.dry, hiz: !hop && !duck && w.heat >= 1 && w.s - w.ash < (C.shelter != null ? 12 : 30) };
  }

  window.SURUS = { make, tick, pilot, DT, bridgeFault, crossAt };
})();
