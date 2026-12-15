// Pizza İmparatorluğu — görünüm. Kurallar rules.js'te; görünüm durumu okur, eylemleri kernel'e iletir.
// Dünya canvas'ta çizilir (pizzacı tezgâhı, pizzalar, müşteri); eylemler dünyadaki nesnelerin üstünde
// erişilebilir DOM düğmeleridir (data-ga-action). Tarif defteri ve tuş takımı dokunmatik, ≥48 px.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES;
  const K = window.GAKernel(R);
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (id) => document.getElementById(id);
  const canvas = $('stage');
  const g = canvas.getContext('2d');
  const hot = $('hotspots');
  const book = $('notebook');
  const fb = $('feedback');
  const hud = { level: $('level'), goal: $('goal'), progress: $('progress') };
  const tools = $('tools');
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };

  // ------------------------------------------------------------ ses (WebAudio sentez; dosya/lisans yok)
  let muted = params.has('mute');
  let ac = null;
  const tone = (f, d = 0.12, type = 'sine', v = 0.18, delay = 0) => {
    if (muted || FAST) return;
    try {
      ac = ac || new AudioContext();
      const o = ac.createOscillator(), gn = ac.createGain();
      const t0 = ac.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t0);
      gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(v, t0 + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch { /* ses yoksa sessiz devam */ }
  };
  const sfx = {
    chop: () => { tone(220, 0.07, 'triangle', 0.2); tone(160, 0.08, 'square', 0.05, 0.03); },
    pick: () => tone(660, 0.06, 'sine', 0.12),
    ok: () => { tone(784, 0.12); tone(1046, 0.18, 'sine', 0.16, 0.09); },
    warn: () => tone(196, 0.22, 'triangle', 0.14),
    bell: () => { tone(1318, 0.5, 'sine', 0.12); tone(1760, 0.6, 'sine', 0.06, 0.02); },
    key: () => tone(520, 0.04, 'sine', 0.06),
  };
  const muteBtn = $('mute');
  const syncMute = () => { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.textContent = muted ? t('ui.soundOff') : t('ui.soundOn'); };
  muteBtn.addEventListener('click', () => { muted = !muted; syncMute(); });
  syncMute();
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });

  // ------------------------------------------------------------ kamera
  const WORLD = { w: 1600, h: 900 };
  const cam = { s: 1, ox: 0, oy: 0, W: 0, H: 0 };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); // adaptif render ölçeği (SM-X810 DPR≈2)
    cam.W = innerWidth; cam.H = innerHeight;
    canvas.width = Math.round(cam.W * dpr); canvas.height = Math.round(cam.H * dpr);
    canvas.style.width = `${cam.W}px`; canvas.style.height = `${cam.H}px`;
    // Tezgâh bölgesi (dünya x 0–1000), defterin ve geri bildirim satırının dışında kalan boş alana sığdırılır.
    // Yatay: defter sağda (36vw); dikey: defter altta (40vh). Alttan araç çubuğu 70 + geri bildirim payı 84 px.
    const portrait = cam.H > cam.W;
    const region = portrait ? { x: 0, y: 130, w: 1000, h: 770 } : { x: 0, y: 60, w: 1000, h: 840 };
    const box = portrait
      ? { x: 0, y: 112, w: cam.W, h: Math.max(200, cam.H - 70 - 0.4 * cam.H - 84 - 112) }
      : { x: 0, y: 0, w: cam.W * 0.64 - 8, h: cam.H - 70 - 84 };
    cam.box = box;
    cam.s = Math.min(box.w / region.w, box.h / region.h);
    cam.ox = box.x + (box.w - region.w * cam.s) / 2 - region.x * cam.s;
    cam.oy = box.y + (box.h - region.h * cam.s) / 2 - region.y * cam.s;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    document.documentElement.style.setProperty('--world-s', cam.s);
    document.documentElement.style.setProperty('--world-ox', `${cam.ox}px`);
    document.documentElement.style.setProperty('--world-oy', `${cam.oy}px`);
    dirty = true;
  }
  const toScreen = (x, y) => ({ x: cam.ox + x * cam.s, y: cam.oy + y * cam.s });

  // ------------------------------------------------------------ yerleşim: pizzalar
  // Görev türüne göre hangi pizzaların görüneceği ve konumları (dünya koordinatı).
  function counterMode(S) {
    const T=R.task(S);
    return !S.done && T.v9 && T.unit<5 && !T.data.odd && !T.data.change && T.data.order.length===1 && R.step(S).kind==='field';
  }
  function counterGeometry() {
    const {x,y,w,h}=cam.box;
    return {x:x+w*.5,y:y+h*.58,r:Math.max(102,Math.min(190,h*.31,w*.32))};
  }
  function pizzaSlots(S) {
    if(counterMode(S)){
      const c=counterGeometry();
      return [{p:0,x:(c.x-cam.ox)/cam.s,y:(c.y-cam.oy)/cam.s,r:(c.r-40)/cam.s}];
    }
    const T = R.task(S);
    const u = T.unit;
    const r = 150;
    if(T.data.cut)return [];
    if(T.kind==='batch') return R.step(S).id==='portion' ? [{p:1,x:500,y:560,r:178}] : [];
    if (T.kind==='ruler') return [];
    if(T.kind==='assemble' && R.step(S).kind==='select') return [{p:0,x:500,y:540,r:185}];
    if (T.kind==='ledger') return [{p:0,x:470,y:560,r:190}];
    if (T.data.odd) return [0,1,2,3].map(p=>({p,x:125+245*p,y:520,r:106}));
    if (T.v9 && T.data.order.length === 3) return [0,1,2].map(p=>({p,x:175+320*p,y:535,r:140}));
    if (T.v9 && T.data.order.length === 2) return [{p:0,x:260,y:510,r:165},{p:1,x:740,y:510,r:165}];
    if (u === 1) return [{ p: 0, x: 470, y: 560, r: 190 }];
    if (u === 2) return [{ p: 0, x: 300, y: 560, r }, { p: 1, x: 690, y: 560, r }];
    if (u === 3) return [{ p: 0, x: 330, y: 560, r: 170 }, { p: 1, x: 700, y: 600, r: 120 }];
    return [{ p: 0, x: 210, y: 430, r: 115 }, { p: 1, x: 500, y: 430, r: 115 }, { p: 2, x: 355, y: 640, r: 135 }];
  }
  const sliceAngle = (n, i, unequal) => {
    if (!unequal) return [(-Math.PI / 2) + (i * 2 * Math.PI) / n, (-Math.PI / 2) + ((i + 1) * 2 * Math.PI) / n];
    // eş olmayan kesim: sabit, belirgin farklı açılar
    const w = Array.from({ length: n }, (_, k) => 1 + ((k * 7) % 5) * 0.35);
    const tot = w.reduce((a, b) => a + b, 0);
    let a0 = -Math.PI / 2;
    for (let k = 0; k < i; k++) a0 += (w[k] / tot) * 2 * Math.PI;
    return [a0, a0 + (w[i] / tot) * 2 * Math.PI];
  };

  // ------------------------------------------------------------ çizim
  const css = getComputedStyle(document.documentElement);
  const col = (n, d) => css.getPropertyValue(n).trim() || d;
  let dirty = true;
  let pulse = null; // {kind:'ok'|'warn', start}
  const tween = new Map();
  const ease = (k, v, rate = 0.2) => { const c = tween.has(k) ? tween.get(k) : v; const n = FAST || reduced.matches ? v : c + (v - c) * rate; tween.set(k, n); if (Math.abs(n - v) > 0.002) dirty = true; return n; };

  function drawBackdrop(now) {
    // sıcak pizzacı duvarı: karo, raf, fırın ağzı
    const grd = g.createLinearGradient(0, 0, 0, cam.H);
    grd.addColorStop(0, '#f6e3c4'); grd.addColorStop(1, '#eccfa1');
    g.fillStyle = grd; g.fillRect(0, 0, cam.W, cam.H);
    g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
    g.fillStyle = '#f2dcb6';
    for (let y = 0; y < 330; y += 44) for (let x = (y / 44) % 2 ? -22 : 0; x < 920; x += 88) { g.fillRect(x + 3, y + 3, 82, 38); }
    // fırın
    g.fillStyle = '#8a4b2a'; roundRect(40, 60, 250, 210, 120, true);
    const glow = 0.55 + (reduced.matches ? 0 : 0.15 * Math.sin(now / 420));
    const og = g.createRadialGradient(165, 210, 10, 165, 210, 120);
    og.addColorStop(0, `rgba(255,190,80,${glow})`); og.addColorStop(1, 'rgba(120,40,10,0.9)');
    g.fillStyle = og; roundRect(78, 120, 174, 140, 86, true);
    // raf ve kavanozlar
    g.fillStyle = '#9c6b43'; g.fillRect(330, 150, 520, 14);
    const jars = ['#c0392b', '#e9b949', '#4c8f4a', '#d35400', '#7f8c8d'];
    jars.forEach((c, i) => { g.fillStyle = '#ffffff99'; roundRect(350 + i * 100, 86, 64, 64, 12, true); g.fillStyle = c; roundRect(358 + i * 100, 104, 48, 40, 8, true); });
    // tezgâh
    const cg = g.createLinearGradient(0, 330, 0, 900);
    cg.addColorStop(0, '#b9825a'); cg.addColorStop(1, '#8c5a3a');
    g.fillStyle = cg; g.fillRect(-1000, 330, 4000, 2400);
    g.fillStyle = '#d9a77b'; g.fillRect(-1000, 330, 4000, 18);
    g.restore();
  }
  function roundRect(x, y, w, h, r, fill) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) g.fill();
  }

  function drawCustomer(S, now) {
    const T = R.task(S);
    const bob = reduced.matches ? 0 : Math.sin(now / 380) * 4;
    const x = T.v9 ? 410 : 120, y = (T.v9 ? 325 : 300) + bob;
    const hue = (S.ti * 67 + S.li * 31) % 360;
    g.fillStyle = `hsl(${hue} 45% 45%)`; roundRect(x - 55, y - 10, 110, T.v9 ? 42 : 120, 24, true); // gövde
    g.fillStyle = '#f1c27d'; g.beginPath(); g.arc(x, y - 55, 46, 0, Math.PI * 2); g.fill(); // baş
    g.fillStyle = `hsl(${(hue + 180) % 360} 35% 25%)`; g.beginPath(); g.arc(x, y - 72, 44, Math.PI, 0); g.fill(); // saç
    g.fillStyle = '#2d1f1a'; g.beginPath(); g.arc(x - 15, y - 55, 5, 0, 7); g.arc(x + 15, y - 55, 5, 0, 7); g.fill();
    if (T.v9) {
      g.fillStyle='#fff'; g.beginPath(); g.arc(x-14,y-57,1.8,0,7); g.arc(x+16,y-57,1.8,0,7); g.fill();
      g.fillStyle='#dd795a88';
      for (const side of [-1,1]) {g.beginPath();g.ellipse(x+side*27,y-42,8,5,0,0,7);g.fill();}
      g.fillStyle='#fdf2ce'; roundRect(x-28,y-4,56,35,9,true);
      g.fillStyle='#efaa71'; for (const dx of [-48,48]) roundRect(x+dx-14,y+8,28,20,10,true);
    }
    const happy = pulse && pulse.kind === 'ok' && now - pulse.start < 900;
    g.strokeStyle = '#2d1f1a'; g.lineWidth = 4; g.beginPath();
    if (happy) g.arc(x, y - 42, 14, 0.1 * Math.PI, 0.9 * Math.PI); else { g.moveTo(x - 10, y - 34); g.lineTo(x + 10, y - 34); }
    g.stroke();
    // sipariş balonu: kesir(ler) büyük yazı
    const o = T.data.order;
    if (T.v9) g.translate(0,45);
    const txt = T.v9 ? 'Fiş ' + T.id : o.map((f) => `${f.a}/${f.b}`).join(' + ');
    g.fillStyle = '#fffdf6'; roundRect(x + 70, y - 150, 60 + txt.length * 26, 92, 22, true);
    g.beginPath(); g.moveTo(x + 80, y - 70); g.lineTo(x + 60, y - 40); g.lineTo(x + 110, y - 62); g.fill();
    g.fillStyle = '#7a2e12'; g.font = `700 52px ${col('--ga-font', 'sans-serif')}`; g.textBaseline = 'middle';
    g.fillText(txt, x + 98, y - 104);
    if (T.v9) g.translate(0,-45);
  }

  function drawPizza(S, slot, now) {
    const T = R.task(S);
    const { p, x, y, r } = slot;
    const n = S.cut[p] || 0;
    const sel = new Set(S.sel[p]);
    const unequal = (S.unequal ?? T.data.unequal) && p === 0;
    const tray = T.rep === 'tray';
    // tahta
    g.fillStyle = '#6e4327'; g.beginPath(); g.ellipse(x, y + r * 0.92, r * 1.12, r * 0.22, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c8935f';
    if (tray) roundRect(x - r * 1.15, y - r * 0.85, r * 2.3, r * 1.7, 18, true);
    else { g.beginPath(); g.arc(x, y, r * 1.1, 0, Math.PI * 2); g.fill(); }
    const pieces = Math.max(1, n);
    for (let i = 0; i < pieces; i++) {
      const lift = sel.has(i) ? ease(`lift-${p}-${i}`, 1) : ease(`lift-${p}-${i}`, 0);
      g.save();
      if (tray) {
        const w = (r * 2.1) / pieces; const x0 = x - r * 1.05 + i * w;
        g.translate(0, -lift * 10);
        g.beginPath(); g.rect(x0 + 2, y - r * 0.75, w - 4, r * 1.5);
        paintDough(x0 + w / 2, y, r, sel.has(i), n === 0);
        g.restore(); continue;
      }
      const [a0, a1] = n ? sliceAngle(n, i, unequal) : [0, Math.PI * 2];
      const mid = (a0 + a1) / 2;
      g.translate(Math.cos(mid) * lift * 14, Math.sin(mid) * lift * 14);
      g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath();
      paintDough(x, y, r, sel.has(i), n === 0);
      if (T.data.ingredients && sel.has(i)) {
        const mushroom=!S.transfers.length || S.transfers[0].includes(i);
        g.save(); g.clip(); g.translate(x+Math.cos(mid)*r*.53,y+Math.sin(mid)*r*.53);
        if(mushroom){
          g.fillStyle='#6a3924'; g.fillRect(-9,-1,18,24);
          g.beginPath();g.arc(0,0,25,Math.PI,2*Math.PI);g.fill();
        } else {
          g.fillStyle='#ffcc49';g.fillRect(-18,-18,36,36);
          g.fillStyle='#a45312';g.beginPath();g.arc(4,5,7,0,7);g.fill();
        }
        g.restore();
      }
      if (T.data.topping && n) {
        g.save(); g.clip();
        g.fillStyle = sel.has(i) ? '#ffda63' : '#ffe7a6';
        g.beginPath(); g.arc(x,y,r*.79,0,7); g.fill();
        g.translate(x+Math.cos(mid)*r*.53, y+Math.sin(mid)*r*.53);
        if (sel.has(i) && T.data.topping === 'mushroom') {
          g.fillStyle='#71412f'; g.fillRect(-8,-3,16,24);
          g.beginPath(); g.arc(0,1,24,Math.PI,2*Math.PI); g.fill();
          g.fillStyle='#fff3d0'; g.fillRect(-5,1,10,17);
        } else if (T.data.topping === 'cheese') {
          if (sel.has(i)) {
            g.fillStyle='#b67215'; for(const [a,b] of [[0,-8],[-9,7],[10,7]]) { g.beginPath(); g.arc(a,b,5,0,7); g.fill(); }
          } else {
            g.fillStyle='#308049'; g.beginPath(); g.ellipse(0,0,11,24,.7,0,7); g.fill();
            g.fillStyle='#ce3923'; g.beginPath(); g.arc(-12,-8,10,0,7); g.fill();
          }
        }
        g.restore();
      }
      g.restore();
    }
    if (T.data.change && p===1 && n) {
      if (T.id==='023' && R.step(S).id==='sameArea') {
        g.save();
        const end=2*Math.PI*2/5-Math.PI/2;
        g.fillStyle='rgba(24,124,102,.35)';
        g.beginPath();g.moveTo(x,y);g.arc(x,y,r,-Math.PI/2,end);g.closePath();g.fill();
        g.lineWidth=4;g.strokeStyle='#176456';g.setLineDash([7,5]);
        for(let i=0;i<5;i++){
          const angle=2*Math.PI*i/5-Math.PI/2;
          g.beginPath();g.moveTo(x,y);g.lineTo(x+r*Math.cos(angle),y+r*Math.sin(angle));g.stroke();
        }
        g.restore();
      }
      // Kaynak porsiyonun yayı sağdaki kesimin üzerine taşınır.
      const f=T.data.order[0];
      g.beginPath();g.arc(x,y,r*.9,-Math.PI/2,Math.PI*2*f.a/f.b-Math.PI/2);
      g.strokeStyle='#176456';g.lineWidth=8;g.stroke();
    }
    // kesim çizgileri
    if (n > 1) {
      g.strokeStyle = '#5a2d14aa'; g.lineWidth = 3;
      for (let i = 0; i < n; i++) {
        if (tray) { const w = (r * 2.1) / n; const xx = x - r * 1.05 + i * w; g.beginPath(); g.moveTo(xx, y - r * 0.75); g.lineTo(xx, y + r * 0.75); g.stroke(); continue; }
        const [a0] = sliceAngle(n, i, unequal);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r); g.stroke();
      }
    }
    // sayaç: seçilen / toplam
    if (n && !counterMode(S)) {
      g.fillStyle = '#fffdf6'; roundRect(x - 62, y + r * 1.0, 124, 50, 16, true);
      g.fillStyle = '#7a2e12'; g.font = `700 32px ${col('--ga-font', 'sans-serif')}`; g.textAlign = 'center';
      g.fillText(`${sel.size}/${n}`, x, y + r * 1.0 + 26); g.textAlign = 'start';
    }
  }
  function paintDough(cx, cy, r, selected, whole) {
    g.save(); g.clip();
    const dg = g.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.05);
    dg.addColorStop(0, selected ? '#ffd166' : '#f7d79a'); dg.addColorStop(0.82, selected ? '#f4a640' : '#eab676'); dg.addColorStop(1, '#b86b2c');
    g.fillStyle = dg; g.fill();
    // sos + peynir
    g.fillStyle = selected ? '#e85d3a' : '#d98c6a88'; g.beginPath(); g.arc(cx, cy, r * 0.84, 0, Math.PI * 2); g.fill();
    g.fillStyle = selected ? '#ffe9a8' : '#f5e6c4aa'; g.beginPath(); g.arc(cx, cy, r * 0.78, 0, Math.PI * 2); g.fill();
    // malzemeler: deterministik desen
    for (let k = 0; k < 26; k++) {
      const a = k * 2.399, d = r * 0.72 * Math.sqrt((k + 0.5) / 26);
      const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d;
      g.fillStyle = k % 3 ? (selected ? '#b3261e' : '#b3261e77') : (selected ? '#2f7d32' : '#2f7d3277');
      g.beginPath(); g.arc(px, py, k % 3 ? r * 0.07 : r * 0.045, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    g.strokeStyle = selected ? '#7a2e12' : '#7a2e1255'; g.lineWidth = selected ? 4 : 2; g.stroke();
    if (whole) { g.strokeStyle = '#7a2e12'; g.lineWidth = 3; g.stroke(); }
  }

  function drawWorld(now) {
    const S = K.S;
    drawBackdrop(now);
    g.save(); g.translate(cam.ox, cam.oy); g.scale(cam.s, cam.s);
    if(!counterMode(S)) drawCustomer(S, now);
    if(R.task(S).kind==='batch' && R.step(S).id!=='portion'){
      const T=R.task(S);
      const boxing=R.step(S).id==='box';
      for(let i=0;i<5;i++){
        const x=140+i*180;
        g.fillStyle=boxing && S.sel[0].includes(i)?'#11624e':'#dbab77';
        roundRect(x-84,425,168,195,15,true);
        g.beginPath();g.arc(x,512,74,0,Math.PI*2);
        paintDough(x,512,75,boxing && S.sel[0].includes(i),false);
        if(!boxing){
          const per=T.data.L;
          const input=Number(S.values[S.focus]||0);
          const filled=S.focus==='trays'?input*per:input;
          if(['trays','rnum','leftover'].includes(S.focus)){
            const shown=S.focus==='leftover' ? input+Number(S.values.trays)*per : filled;
            g.beginPath();g.moveTo(x,512);g.arc(x,512,74,-Math.PI/2,Math.PI*(2*Math.min(1,Math.max(0,shown/per-i))-.5));
            g.fillStyle='#16845b88';g.fill();
          }
          for(let j=0;j<per;j++){
            const a=2*Math.PI*j/per-Math.PI/2;g.beginPath();g.moveTo(x,512);
            g.lineTo(x+74*Math.cos(a),512+74*Math.sin(a));g.strokeStyle='#733d23';g.lineWidth=2;g.stroke();
          }
        }
      }
    }
    for (const slot of pizzaSlots(S)) drawPizza(S, slot, now);
    drawEndingWorld(now);
    if(counterMode(S)){
      const c=counterGeometry();
      g.save(); g.setTransform(canvas.width/cam.W,0,0,canvas.height/cam.H,0,0);
      const ring=(radius,color,width,end=1)=>{
        g.beginPath(); g.arc(c.x,c.y,radius,-Math.PI/2,Math.PI*2*end-Math.PI/2);
        g.strokeStyle=color;g.lineWidth=width;g.stroke();
      };
      ring(c.r,'#593720',58);ring(c.r,'#b77944',50);
      const value=Number(S.values[S.focus]||0);
      const n=S.cut[0], radius=c.r-34;
      ring(radius,'#fff3cf',10);
      ring(radius,value>n?'#bd382b':'#177965',10,Math.min(1,value/n));
      for(let j=0;j<n;j++){
        const a=j*Math.PI*2/n-Math.PI/2;
        g.beginPath();g.moveTo(c.x+Math.cos(a)*(radius-6),c.y+Math.sin(a)*(radius-6));
        g.lineTo(c.x+Math.cos(a)*(radius+6),c.y+Math.sin(a)*(radius+6));
        g.strokeStyle='#553324';g.lineWidth=2;g.stroke();
      }
      g.restore();
    }
    g.restore();
    if (pulse && now - pulse.start < 600 && !reduced.matches) {
      g.fillStyle = pulse.kind === 'ok' ? 'rgba(60,170,90,0.10)' : 'rgba(200,80,40,0.10)';
      g.fillRect(0, 0, cam.W, cam.H); dirty = true;
    }
  }
  function drawEndingWorld(now) {
    if (K.api.status() !== 'won') return;
    // kazanım: yıldızlar ve konfeti (metin gizli olsa da ayırt edilir)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + (reduced.matches ? 0 : now / 2000);
      g.fillStyle = i % 2 ? '#ffd166' : '#ef476f';
      g.beginPath(); g.arc(470 + Math.cos(a) * 300, 470 + Math.sin(a) * 230, 14, 0, 7); g.fill();
    }
    dirty = true;
  }

  // ------------------------------------------------------------ DOM: dünya üstü dokunma noktaları
  function button(action, cls, label, parent, extra) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.dataset.gaAction = action;
    if (label !== null) b.textContent = label;
    if (extra) Object.assign(b, extra);
    parent.append(b);
    return b;
  }

  function packingBoard(S,T,st,ids){
    const {stock,L,size}=T.data,share=T.kind==='share';
    const {x,y,w,h}=cam.box;
    const pane=document.createElement('section');
    pane.className='pack-station';
    Object.assign(pane.style,{left:(x+w/2)+'px',top:(y+h*.56)+'px',width:Math.min(680,w-24)+'px'});
    hot.append(pane);
    if(!size){pane.textContent=t('emptyLadle');return;}
    const picked=S.sel.flat().length*(share?1:size);
    const caption=document.createElement('strong');
    caption.textContent=picked>stock?t('noStock'):t('stockScale',{L});
    pane.append(caption);
    const rack=document.createElement('div');rack.className='rack';
    pane.append(rack);
    for(let i=0;i<stock;i++){
      const chip=document.createElement('i');
      chip.className=i<picked?'taken':'';
      if(i && i%L===0)chip.style.marginLeft='6px';
      rack.append(chip);
    }
    if(st.kind!=='select' && !S.sel.flat().length)return;
    const cartons=document.createElement('div');
    cartons.className='cartons';pane.append(cartons);
    const p=share?(st.pizza??S.sel.length-1):0;
    for(let i=0;i<S.cut[p];i++){
      const id='slice-'+p+'-'+i,on=S.sel[p].includes(i);
      const el=button(id,'parcel',on?'✓':String(i+1),cartons);
      el.setAttribute('aria-label',t(share?'pieceLabel':'packLabel',{i:i+1,p:p+1}));
      el.setAttribute('aria-pressed',String(on));
      if(!ids.has(id)){delete el.dataset.gaAction;el.disabled=true;}
      if(!share)for(let j=0;j<size;j++)el.append(document.createElement('i'));
    }
    if(share){
      const guests=document.createElement('div');
      guests.className='guests';
      S.sel.forEach((sel,i)=>{
        const plate=document.createElement('span');
        plate.className=p===i?'active':'';
        plate.textContent=sel.length+'/'+L;guests.append(plate);
      });
      pane.append(guests);
    }
  }
  function portionBoard(S,T,st,ids){
    const board=document.createElement('div');
    board.className='portion-board';
    const [first,second]=T.data.order;
    const area=T.kind==='area',bulk=T.kind==='bulk';
    const cols=area?S.cut[0]+1:bulk?S.cut[0]:S.cut[0]+1;
    const rows=area?S.cut[1]+1:bulk?1:S.cut.length;
    const {x,y,w,h}=cam.box;
    const head=y?0:100;
    const size=Math.max(48,Math.min(76,(w-36)/cols,(h-head-24)/rows));
    Object.assign(board.style,{left:(x+w/2)+'px',top:(y+(h+head)/2)+'px',gridTemplateColumns:'repeat('+cols+','+size+'px)',gridAutoRows:size+'px'});
    function tile(text,cls){
      const el=document.createElement('span');
      el.className=cls; el.textContent=text;board.append(el);
      return el;
    }
    function mark(p,i,text){
      const id='slice-'+p+'-'+i, on=S.sel[p].includes(i);
      const label=on?'✓':text;
      const el=ids.has(id)?button(id,'tile',label,board):tile(label,'tile fixed');
      el.setAttribute('aria-pressed',String(on));
      el.setAttribute('aria-label',t(area?(p?'rowLabel':'colLabel'):bulk?'groupLabel':'pieceLabel',{i:i+1,p:p+1}));
      return el;
    }
    if(area){
      tile('×','');
      for(let i=0;i<S.cut[0];i++)mark(0,i,String(i+1));
      for(let j=0;j<S.cut[1];j++){
        mark(1,j,String(j+1));
        for(let i=0;i<S.cut[0];i++){
          const col=S.sel[0].includes(i), hit=col&&S.sel[1].includes(j);
          const el=tile(hit?'✦':'','crust '+(hit?'herb':col?'cheese':''));
          if(i && i%first.b===0)el.classList.add('new-pie');
        }
      }
    }else if(bulk){
      for(let i=0;i<second.b;i++){
        const el=mark(0,i,'');el.classList.add('bundle');
        for(let k=0;k<first.a/second.b;k++)el.append(document.createElement('i'));
      }
    }else S.cut.forEach((n,p)=>{
      tile(String(p+1)+'.','');
      for(let i=0;i<n;i++){
        const el=mark(p,i,'');el.classList.add('crust');
        if(i && i%first.b===0)el.classList.add('new-pie');
      }
    });
    hot.append(board);
  }
  function layoutHotspots(S, legal) {
    hot.replaceChildren();
    const st = R.step(S);
    const ids = new Set(legal.map((a) => a.id));
    if(counterMode(S)){
      const c=counterGeometry();
      for(let digit=0;digit<10;digit++){
        const a=digit*Math.PI/5-Math.PI/2;
        const b=button('key-'+digit,'dial-digit',String(digit),hot);
        b.dataset.gaWorldObject='pizza-0';
        Object.assign(b.style,{left:(c.x+c.r*Math.cos(a)-24)+'px',top:(c.y+c.r*Math.sin(a)-24)+'px'});
      }
    }
    const current=R.task(S);
    if(current.unit===7)packingBoard(S,current,st,ids);
    if(current.unit===6)portionBoard(S,current,st,ids);
    if(current.kind==='batch' && st.id==='box'){
      for(let i=0;i<5;i++){
        const c=toScreen(140+i*180,512);
        const b=button('slice-0-'+i,'box-pizza',S.sel[0].includes(i)?'✓':String(i+1),hot);
        b.setAttribute('aria-pressed',String(S.sel[0].includes(i)));
        b.setAttribute('aria-label',(i+1)+'. pizza');
        Object.assign(b.style,{left:c.x+'px',top:c.y+'px'});
      }
    }
    if(current.kind==='ruler'){
      const {divisions,end}=current.data;
      const rail=document.createElement('div');
      rail.className='rail';
      Object.assign(rail.style,{width:(cam.box.w-96)+'px',left:'48px',top:(cam.box.y+cam.box.h*.65)+'px'});
      for(let i=0;i<=end*divisions;i++){
        const tick=document.createElement('div');
        tick.className='tick';
        tick.style.left=(100*i/(end*divisions))+'%';
        const labels=S.placed.filter(mark=>mark.index===i).map(mark=>mark.label==='?'?i+'/'+divisions:mark.label);
        if(labels.length)tick.dataset.label=labels.join(' = ');
        if(i%divisions===0)tick.dataset.unit=String(i/divisions);
        if(st.kind==='choice' && st.label){
          const b=button('pick-'+i,'pin',null,tick);
          b.setAttribute('aria-label',i+' adım');
        }
        rail.append(tick);
      }
      hot.append(rail);
    }
    for (const slot of pizzaSlots(S)) {
      const n = S.cut[slot.p] || 0;
      const T = R.task(S);
      if(st.rank!==undefined && ids.has('pick-'+slot.p)){
        const c=toScreen(slot.x,slot.y);
        const f=T.data.order[slot.p];
        const plate=button('pick-'+slot.p,'plate',f.a+'/'+f.b,hot);
        Object.assign(plate.style,{left:c.x+'px',top:c.y+'px'});
      }
      const tray = T.rep === 'tray';
      const unequal = (S.unequal ?? T.data.unequal) && slot.p === 0;
      for (let i = 0; i < n; i++) {
        const id = `slice-${slot.p}-${i}`;
        if (!ids.has(id)) continue;
        if(T.kind==='assemble' && n>12){
          const left=cam.box.x+cam.box.w/2-3*54;
          const top=cam.box.y+cam.box.h*.56-2*54;
          const b=button(id,'grid-slice',String(i+1),hot);
          b.setAttribute('aria-pressed',String(S.sel[0].includes(i)));
          Object.assign(b.style,{left:(left+i%6*54)+'px',top:(top+Math.floor(i/6)*54)+'px'});
          continue;
        }
        // Hedefler ≥48 px ve birbirini örtmez: dilim içinde yer yoksa hedefler numaralı kenar sekmelerine taşınır
        // (yuvarlakta daha geniş halka, tepside iki sıra). Dokunulan sekme aynı dilimi seçer.
        let cx, cy, rim = false;
        const gap = 52 / cam.s; // dünya biriminde komşu hedef merkezleri arası en az mesafe
        if (tray) {
          const w = (slot.r * 2.1) / n; cx = slot.x - slot.r * 1.05 + (i + 0.5) * w; cy = slot.y;
          if (w < gap) { rim = true; cy = slot.y + (i % 2 ? 1 : -1) * (slot.r * 0.55 + 30 / cam.s); }
        } else {
          const [a0, a1] = sliceAngle(n, i, unequal); const m = (a0 + a1) / 2;
          let rho = slot.r * 0.6;
          const need = (gap * n) / (2 * Math.PI);
          if (rho < need && !unequal) { rim = true; rho = Math.max(need, slot.r + 30 / cam.s); }
          cx = slot.x + Math.cos(m) * rho; cy = slot.y + Math.sin(m) * rho;
        }
        const c = toScreen(cx, cy);
        const size = rim ? 48 : Math.max(48, Math.min(96, ((tray ? (slot.r * 2.1) / n : (slot.r * 2 * Math.PI * 0.6) / n) * cam.s)));
        const b = button(id, rim ? 'slice-hot rim' : 'slice-hot', rim ? String(i + 1) : null, hot);
        b.setAttribute('aria-label', t('ui.slice', { i: i + 1, n }));
        b.setAttribute('aria-pressed', String(S.sel[slot.p].includes(i)));
        b.dataset.gaWorldObject = `pizza-${slot.p}`;
        Object.assign(b.style, { left: `${c.x - size / 2}px`, top: `${c.y - size / 2}px`, width: `${size}px`, height: `${size}px` });
      }
      if (st.kind === 'cut' && st.pizza === slot.p) {
        const c = toScreen(slot.x, slot.y + slot.r * 1.18);
        const row = document.createElement('div');
        row.className = 'knives'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', t('ui.knives'));
        Object.assign(row.style, { left: `${c.x}px`, top: `${c.y}px` });
        for (const n2 of R.CUTS) {
          const b = button(`cut-${n2}`, 'knife', String(n2), row);
          b.setAttribute('aria-label', t('ui.cut', { n: n2 }));
          b.dataset.gaWorldObject = `pizza-${slot.p}`;
        }
        // İlk siparişte tahminden sonraki yönlendirme: bıçak sırası (doğru sayı gösterilmez).
        if (S.li === 0 && S.ti === 0 && st.kind === 'cut') {
          const cue = document.createElement('span'); cue.className = 'knife-cue'; cue.dataset.gaPrompt = 'cut';
          cue.textContent = t('ui.knifeCue'); row.prepend(cue);
        }
        hot.append(row);
        // Dar (dikey) ekranda bıçak sırası dünya alanının dışına taşmasın.
        // Bıçak sırası defterin ve kenarların altına girmesin: kamera kutusuna kıstırılır, gerekirse satır kırar.
        row.style.maxWidth = `${cam.box.w - 16}px`;
        const rb = row.getBoundingClientRect(), hb = { left: cam.box.x, right: cam.box.x + cam.box.w };
        const dx = Math.max(hb.left + 8 - rb.left, 0) - Math.max(rb.right - (hb.right - 8), 0);
        if (dx) row.style.left = `${c.x + dx}px`;
      }
    }
  }

  // ------------------------------------------------------------ defter (sağ panel)
  function renderNotebook(S, legal) {
    const T = R.task(S), st = R.step(S), lv = R.level(S);
    const ids = new Set(legal.map((a) => a.id));
    const indep = R.independent(S);
    book.replaceChildren();
    const h = document.createElement('h2'); h.textContent = T.v9 ? T.id+' · '+t('ticket'+T.id) : t(`phase.${lv.phase}`); book.append(h);
    const allFields = indep && T.steps.every((x) => x.kind === 'field');
    if (st.kind === 'field' || allFields) {
      const rows = T.unit>=6?[st]:['batch','assemble'].includes(T.kind) ? [st] : allFields ? R.fieldSteps(S) : T.steps.filter((x, i) => x.kind === 'field' && i <= S.si);
      const list = document.createElement('div'); list.className = 'rows';
      for (const f of rows) {
        const row = document.createElement('div');
        row.className = 'row' + (S.fieldOk[f.id] ? ' ok' : '') + (S.focus === f.id ? ' focus' : '');
        const lab = document.createElement('span'); lab.className = 'lab';
        lab.textContent = t(f.label, { ...varsOf(T), ...(f.vars || {}) });
        const val = ids.has(`focus-${f.id}`) ? button(`focus-${f.id}`, 'val', S.values[f.id] || '…', row) : document.createElement('span');
        if (!ids.has(`focus-${f.id}`)) { val.className = 'val'; val.textContent = S.values[f.id] || (S.focus === f.id ? '▍' : '…'); row.append(val); }
        val.setAttribute('aria-label', `${lab.textContent} ${S.values[f.id] || ''}`);
        row.prepend(lab);
        list.append(row);
      }
      if(['batch','assemble'].includes(T.kind) && S.fieldOk.lcm){
        const receipt=document.createElement('p');
        receipt.className='prompt';
        const pairs=T.data.order.map((f,i)=> f.a+'/'+f.b+' = '+(S.values['n'+(i+1)]||'?')+'/'+S.values.lcm);
        receipt.textContent=pairs.join('   ·   ');
        if(Number(S.values.lcm)!==T.data.L) receipt.textContent+=' · '+t('bundled',{k:Number(S.values.lcm)/T.data.L});
        book.append(receipt);
      }
      book.append(list);
      if (S.focus) {
        const pad = document.createElement('div'); pad.className = 'keypad'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', t('ui.keypad'));
        if(counterMode(S)){
          pad.classList.add('dial-control');
          const cue=document.createElement('p'); cue.className='prompt';cue.textContent=t('dialHelp');book.append(cue);
        } else for (const k of [7, 8, 9, 4, 5, 6, 1, 2, 3]) button(`key-${k}`, 'key', String(k), pad);
        button('key-del', 'key', '⌫', pad).setAttribute('aria-label', t('ui.del'));
        if(!counterMode(S)) button('key-0', 'key', '0', pad);
        const chk = button('check', 'key check', t('ui.check'), pad);
        if (!S.turn && st.kind === 'field') chk.dataset.gaPrompt = 'check';
        book.append(pad);
      } else if (ids.has('check')) {
        button('check', 'key check wide', t('ui.check'), book);
      }
    } else if (st.kind === 'choice') {
      const p = document.createElement('p'); p.className = 'prompt'; p.textContent = t(st.prompt.key, { ...varsOf(T), ...(st.prompt.vars || {}) }); book.append(p);
      // İlk ekranda tek yönlendirme: soru satırı seçenek türünü ("pick") işaret eder.
      if (!S.turn && S.li === 0) p.dataset.gaPrompt = 'pick';
      if(st.label){
        p.textContent=st.label==='?'?t('between'):st.label+' · '+t('place');
      } else if(st.rank!==undefined){
        const sequence=S.placed.map(({index})=>T.data.order[index]);
        const output=document.createElement('p');
        output.className='prompt';
        output.textContent=sequence.map(f=>f.a+'/'+f.b).join(T.data.descending?' > ':' < ');
        book.append(output);
      } else for (const o of st.options) button(`pick-${o.id}`, 'opt', t(o.text, varsOf(T)), book);
    } else if (st.kind === 'judge') {
      const p = document.createElement('p'); p.className = 'prompt'; p.textContent = t('prompt.judge', { b: st.claim.b }); book.append(p);
      const row = document.createElement('div'); row.className = 'pair';
      button('judge-yes', 'opt', t('ui.yes'), row); button('judge-no', 'opt', t('ui.no'), row); book.append(row);
    } else if (st.kind === 'blame') {
      const p = document.createElement('p'); p.className = 'prompt'; p.textContent = t('prompt.blame'); book.append(p);
      for (const l of st.lines) button(`blame-${l.id}`, 'opt line', t(l.text, l.vars), book);
    } else if (st.kind === 'select') {
      const p = document.createElement('p'); p.className = 'prompt'; p.textContent = T.unit===7?t(T.kind+'Prompt',{...varsOf(T),i:st.pizza+1}):T.unit===6?t(T.kind==='bulk'?'selectBulk':T.kind==='repeat'?'selectRepeat':st.pizza?'selectRow':'selectCol',{i:st.pizza+1,b:T.data.order[0].b}):T.kind==='batch' ? t(st.id==='box'?'boxPrompt':'portionPrompt') : T.kind==='assemble' ? t(T.data.op>0?'serveAdd':'serveSub') : T.kind==='ledger' ? '' : T.data.change ? t('recut') : T.data.mixed ? t(st.pizza===T.data.order.length-1?'mixedPart':'mixedFull') : T.v9 ? t('action'+T.id+(['','b','c'][st.pizza])) : t(`prompt.select.${T.kind}`, { ...varsOf(T), e: st.expect }); book.append(p);
      if(T.kind==='ledger') p.textContent=T.data.ingredients ? t(S.transfers.length?'addCheese':'addMushroom') : t(st.delta<0?'removePortion':'addPortion',{n:Math.abs(st.delta)});
      button('serve', 'key check wide', t(T.data.cut?'applyPart':T.kind==='ledger'?'lockPortion':'ui.serve'), book);
    } else if (st.kind === 'cut') {
      const p = document.createElement('p'); p.className = 'prompt'; p.textContent = T.data.change ? t('recutCut') : T.data.mixed && st.pizza ? t('mixedCut') : T.v9 && T.id==='006' ? t(st.pizza?'cutRight':'cutLeft') : t(`prompt.cut.${T.kind}`, varsOf(T)); book.append(p);
    }
  }
  const varsOf = (T) => { const o = T.data.order; return { a: o[0]?.a, b: o[0]?.b, c: o[1]?.a, d: o[1]?.b, L: T.data.L }; };

  function renderTools(S, legal) {
    tools.replaceChildren();
    const ids = new Set(legal.map((a) => a.id));
    if (ids.has('hint')) button('hint', 'ga-button tool', t('ui.hint', { n: S.taskHint }), tools);
    button('listen', 'ga-button tool', t('ui.listen'), tools);
    const map = button(null, 'ga-button tool', t('ui.map'), tools);
    delete map.dataset.gaAction; map.addEventListener('click', openMap);
  }

  function renderHud(S) {
    const lv = R.level(S);
    hud.level.textContent = t('hud.level', { n: lv.n, unit: lv.unit, phase: t(`phase.${lv.phase}`) });
    hud.goal.textContent = R.task(S).v9 ? t('goalV'+lv.n) : t(`goal.unit${lv.unit}`);
    hud.progress.textContent = t('hud.task', { i: Math.min(S.ti + 1, lv.count), n: lv.count, s: S.served });
    const f = S.feedback || { key: 'fb.start', tone: 'info' };
    fb.textContent = t(f.key, { ...varsOf(R.task(S)), ...(f.vars || {}) });
    if(R.task(S).kind==='ruler' && f.key==='fb.tick' && f.vars?.i!=null) fb.textContent=f.vars.i+' / '+f.vars.d+' · '+fb.textContent;
    if (R.task(S).v9 && (f.key === 'fb.listen' || f.key === 'intro.concept') && R.task(S).id !== '001') fb.textContent = t('ticket'+R.task(S).id);
    fb.dataset.tone = f.tone;
    if (lastAction) fb.dataset.gaConfirmed = lastAction; else delete fb.dataset.gaConfirmed;
    const won = K.api.status() === 'won';
    $('result').hidden = !won;
    $('result').textContent = t('ending.won');
    const end = $('end-actions'); end.replaceChildren();
    if (won) {
      const retry = document.createElement('button');
      retry.type = 'button'; retry.className = 'ga-button'; retry.setAttribute('data-ga-restart', ''); retry.setAttribute('data-ga-ui', 'restart');
      retry.textContent = t('ui.again'); end.append(retry);
    }
  }

  // ------------------------------------------------------------ seviye haritası (menü)
  const mapDlg = $('map');
  function openMap() {
    const S = K.S;
    const list = $('map-list'); list.replaceChildren();
    for (const [i, l] of R.LEVELS.entries()) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'opt';
      b.textContent = `${l.n}. ${t(`phase.${l.phase}`)} — ${t(`goal.unit${l.unit}`)}`;
      b.disabled = i > S.unlocked;
      if (S.completed[l.id]) b.textContent += ' ✓';
      b.addEventListener('click', () => { jump(i); mapDlg.close(); });
      list.append(b);
    }
    mapDlg.showModal();
  }
  $('map-close').addEventListener('click', () => mapDlg.close());
  function jump(li) {
    const snap = K.api.snapshot();
    if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); render(); }
  }

  // ------------------------------------------------------------ köprü (MASAL kabuğu)
  function relay(events) {
    for (const ev of events || []) {
      if (ev.payload) bridge.emit(ev.type, ev.payload);
    }
  }
  let saveTimer = null;
  function save() {
    if (!bridge.embedded) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => bridge.emit('save', { snapshot: K.api.snapshot() }), 250);
  }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    if (p.savedSnapshot) { try {
      const saved=p.savedSnapshot;
      K.api.reset(saved.seed || 1);
      K.api.restore(R.migrate(saved,K.api.snapshot()));
    } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
    render();
  });
  bridge.on('pause', () => { if (bridge.embedded) bridge.emit('save', { snapshot: K.api.snapshot() }); });

  // ------------------------------------------------------------ eylem
  // Harness K.api.step'i doğrudan da çağırabilir; bu yüzden tepki K.on içinde, tıklama yalnız step çağırır.
  let lastAction = null;
  function onStep(action) {
    const S = K.S;
    const id = action.id;
    lastAction = id;
    const tone2 = S.feedback?.tone;
    if (id.startsWith('cut-')) sfx.chop(); else if (id.startsWith('slice-')) sfx.pick(); else if (id.startsWith('key-')) sfx.key();
    const served = (S.events || []).some((e) => e.type === 'served');
    if (served) { sfx.bell(); pulse = { kind: 'ok', start: performance.now() }; }
    else if (tone2 === 'ok' && !id.startsWith('slice-') && !id.startsWith('key-')) { sfx.ok(); pulse = { kind: 'ok', start: performance.now() }; }
    if (tone2 === 'warn') { sfx.warn(); pulse = { kind: 'warn', start: performance.now() }; }
    relay(S.events);
    save();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(Number(params.get('seed')) || 1); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });

  function render() {
    const S = K.S;
    const legal = K.api.legalActions();
    if (S.done) { hot.replaceChildren(); book.replaceChildren(); renderHud(S); dirty = true; return; }
    layoutHotspots(S, legal);
    renderNotebook(S, legal);
    renderTools(S, legal);
    renderHud(S);
    dirty = true;
  }

  // Görünüm güncellemesi birleştirilir: aynı görev içinde ardışık çok adım (ajan, geri yükleme) tek çizim yapar.
  let renderQueued = false;
  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    queueMicrotask(() => { renderQueued = false; render(); });
  }
  K.on((ev, action) => {
    if (ev === 'step') onStep(action); else lastAction = null;
    scheduleRender();
  });
  // Doğrulama kancası (oyuncu denetimlerinde yok): bu tohum için baştan sona doğru eylem dizisi.
  K.api.structureWitness = () => {
    const seed = K.S.seed;
    const H = window.GAKernel(R);
    H.api.reset(seed);
    return { version: 1, fill: 'pizza-v9-opening-and-practice', routes: [{ seed, actions: R.solve(H.S) }] };
  };
  window.__GA__ = K.api;
  const seed = Number(params.get('seed')) || 1;
  K.api.reset(seed);
  addEventListener('resize', () => { resize(); render(); });
  resize();
  render();
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  (function loop(now) {
    if (dirty || (!reduced.matches && !FAST && !document.hidden)) { dirty = false; drawWorld(now); }
    requestAnimationFrame(loop);
  })(performance.now());
})();
