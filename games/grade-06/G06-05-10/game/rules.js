// Coğrafya Kâşifi — saf kurallar (DOM yok). Yer bilgisi land.js'teki ölçülebilir araziye dayanır.
(() => {
  'use strict';
  const ID = 'G06-05-10';
  // yuk: çevresine göre yükselti · egim · su: akarsu/deniz ilişkisi
  const FORMS = {
    vadi: { yuk: 'cukur', egim: 'duz', su: 'akarsu', kar: false },
    plato: { yuk: 'yuksek', egim: 'duz', su: 'yarik', kar: false },
    ova: { yuk: 'alcak', egim: 'duz', su: 'akarsu', kar: false },
    delta: { yuk: 'alcak', egim: 'duz', su: 'agiz', kar: false },
    koy: { yuk: 'alcak', egim: 'duz', su: 'koy', kar: false },
    yamac: { yuk: 'orta', egim: 'dik', su: 'yok', kar: false },
    dag: { yuk: 'yuksek', egim: 'dik', su: 'yok', kar: true },
  };
  const ERR = { yuk: 'E_HEIGHT', egim: 'E_SLOPE', su: 'E_WATER', kar: 'E_HEIGHT' };
  const RULE = { yuk: 'K1', egim: 'K2', su: 'K3', kar: 'K1' };
  // need: istek bu özellikleri sırayla ister; ilk uymayan özellik yanlışın nedenidir.
  // site: yer şekli. Aynı şeklin ikinci örneği haritada sonuna 2 alarak durur (plato2).
  const T = (id, w, site, need, build) => ({ id, w, site, need, build });
  const formOf = (place) => place.replace(/\d$/, '');
  const VADI = { egim: ['duz'], yuk: ['cukur'], su: ['akarsu'] }, OVA = { egim: ['duz'], yuk: ['alcak'], su: ['akarsu'] }, PLATO = { yuk: ['yuksek'], egim: ['duz'] };
  const TASKS = [
    T('vadi1', 0, 'vadi', { egim: ['duz'], yuk: ['cukur'], su: ['akarsu'] }, 'yol'),
    T('plato1', 0, 'plato', { yuk: ['yuksek'], egim: ['duz'] }, 'suru'), T('plato2', 0, 'plato', { yuk: ['yuksek'], egim: ['duz'] }, 'bugday'),
    T('ova1', 0, 'ova', { egim: ['duz'], yuk: ['alcak'], su: ['akarsu'] }, 'sehir'), T('ova2', 0, 'ova', { egim: ['duz'], yuk: ['alcak'], su: ['akarsu'] }, 'demiryolu'),
    T('delta1', 0, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'pirinc'), T('delta2', 0, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'bahce'),
    T('koy1', 0, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'balikci'), T('koy2', 0, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'liman'),
    T('yamac1', 0, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'bag'), T('yamac2', 0, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'zeytin'),
    T('dag1', 0, 'dag', { yuk: ['yuksek'], egim: ['dik'], kar: [true] }, 'kayak'), T('dag2', 0, 'dag', { yuk: ['yuksek'], egim: ['dik'], kar: [true] }, 'dagevi'),
    T('t-vadi1', 1, 'vadi', { egim: ['duz'], yuk: ['cukur'], su: ['akarsu'] }, 'yol'), T('t-vadi2', 1, 'vadi', { egim: ['duz'], yuk: ['cukur'], su: ['akarsu'] }, 'yol'),
    T('t-delta1', 1, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'kasaba'), T('t-delta2', 1, 'delta', { egim: ['duz'], yuk: ['alcak'], su: ['agiz'] }, 'pirinc'),
    T('t-yamac1', 1, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'cay'), T('t-yamac2', 1, 'yamac', { egim: ['dik'], kar: [false], yuk: ['orta'] }, 'findik'),
    T('t-koy1', 1, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'liman'), T('t-koy2', 1, 'koy', { yuk: ['alcak'], su: ['koy'] }, 'balikci'),
    // Bağımsız bölümlerde kullanılan ova, plato ve ek ölçüm istekleri
    T('ova3', 0, 'ova', OVA, 'sehir'), T('ova4', 0, 'ova', OVA, 'demiryolu'),
    T('plato3', 0, 'plato', PLATO, 'suru'), T('plato4', 0, 'plato', PLATO, 'bugday'), T('vadi2', 0, 'vadi', VADI, 'yol'),
    T('t-plato1', 1, 'plato', PLATO, 'suru'), T('t-plato2', 1, 'plato', PLATO, 'bugday'), T('t-dag1', 1, 'dag', { yuk: ['yuksek'], egim: ['dik'], kar: [true] }, 'kayak'),
  ];
  const J = window.GAME_JOBS, JOBS = Object.entries(J).filter(([k]) => k !== 'DEMO').flatMap(([, v]) => v), DEMOS = J.DEMO;
  const BY = Object.fromEntries([...TASKS, ...JOBS, ...DEMOS].map((t) => [t.id, t]));
  const ALL = ['E_HEIGHT', 'E_SLOPE', 'E_WATER'];
  const jobLevel = (n, jobs, phase, maxHint, errors, per = jobs.length - 2) => ({ id: ID + '-L' + String(n).padStart(2, '0'), phase, job: jobs[0].job, w: jobs[0].w, pick: jobs.map((j) => [j.id]), per: phase === 'guided' ? 0 : per, maxHint, errors });
  const LEVELS = [
    { id: ID + '-L01', phase: 'model', w: 0, pick: [['vadi1']], maxHint: 3, errors: ALL },
    { id: ID + '-L02', phase: 'guided', w: 0, free: [1], pick: [['plato1', 'plato2'], ['ova1', 'ova2']], maxHint: 3, errors: ALL },
    { id: ID + '-L03', phase: 'independent', w: 0, pick: [['delta1', 'delta2'], ['ova3', 'ova4'], ['yamac1', 'dag1', 'yamac2', 'dag2'], ['koy1', 'koy2']], spare: ['plato3', 'plato4', 'vadi2', 'yamac1', 'yamac2', 'dag1', 'dag2'], places: ['vadi2', 'plato2', 'ova2', 'delta', 'koy', 'yamac', 'dag'], maxHint: 1, errors: ALL },
    { id: ID + '-L04', phase: 'transfer', w: 1, free: [0], pick: [['t-vadi1', 't-vadi2'], ['t-delta1', 't-delta2'], ['t-plato1', 't-plato2'], ['t-yamac1', 't-koy1', 't-yamac2', 't-koy2']], spare: ['t-yamac1', 't-yamac2', 't-koy1', 't-koy2', 't-dag1'], maxHint: 1, errors: ALL },
    jobLevel(5, J.ROTA, 'guided', 2, ['E_SLOPE']),
    jobLevel(6, J.ONAR, 'guided', 2, ALL),
    jobLevel(7, J.DEFTER, 'independent', 1, [...ALL, 'E_FLOW', 'E_EVIDENCE'], 6),
    jobLevel(8, J.AKARSU, 'independent', 1, ['E_FLOW']),
    jobLevel(9, J.NUFUS, 'independent', 1, ['E_POP']),
    jobLevel(10, J.KOYK, 'independent', 1, ['E_HEIGHT', 'E_EVIDENCE']),
    jobLevel(11, J.UYUM, 'independent', 1, ['E_ADAPT']),
    jobLevel(12, J.ETKI, 'transfer', 1, ['E_IMPACT']),
    jobLevel(14, J.KERVAN, 'transfer', 1, ['E_ADAPT', 'E_SLOPE', 'E_WATER']),
    jobLevel(15, J.BULUT, 'independent', 1, ['E_CLIMATE'], 8), // 10 görevden 8’i sorulur; 2’si yeniden ölçüm yedeği
  ];
  const ERROR_TO_LEVEL = { E_HEIGHT: ID + '-L02', E_SLOPE: ID + '-L02', E_WATER: ID + '-L01', E_FLOW: ID + '-L08', E_POP: ID + '-L09', E_EVIDENCE: ID + '-L10', E_ADAPT: ID + '-L11', E_IMPACT: ID + '-L12', E_CLIMATE: ID + '-L15' };
  const SITES = [['vadi', 'plato', 'ova', 'delta', 'koy', 'yamac', 'dag'], ['vadi', 'plato', 'delta', 'koy', 'yamac', 'dag']];
  const demoOf = (job) => DEMOS.find((d) => d.job === job);
  // Gezginin defteri: cümlenin anlattığı yerler; damgalamadan önce hepsi ölçülmüş olmalı.
  const claimPins = (c) => (['higher', 'diff'].includes(c[0]) ? [c[1], c[2]] : [c[1]]);
  // free: bu sıradaki istekte ışıklar sönüktür; oyuncu Alaz'ı kendisi uçurup ışığı yakar.
  const isFree = (S) => S.step === 'fly' && !!LEVELS[S.li].free?.includes(S.qi);
  const INDEP = new Set(['independent', 'transfer']);

  const level = (S) => LEVELS[S.li];
  const cur = (S) => BY[S.q[S.qi]];
  // Uymayan ilk özellik; null ise yer isteğe uyar.
  function mismatch(task, site) { const f = FORMS[formOf(site)]; for (const [k, ok] of Object.entries(task.need)) if (!ok.includes(f[k])) return k; return null; }
  const emit = (S, type, payload) => { S.events.push({ type, payload }); };

  // ---- işler (5.–12. bölümler): kartı yere koy (put), yerleri sırayla seç (path), doğru kartları işaretle (on)
  const PATHS = new Set(['rota', 'akarsu']), LINES = new Set(['rota', 'kervan']);
  const isToggle = (tok) => tok.startsWith('e.') || /^[cm]\d$/.test(tok);
  const EVI = ['m1', 'm2', 'm3']; // defter: damgalanan cümlenin ölçü kanıtı; biri gerçek ölçüdür
  const edge = (t, a, b) => t.ok.includes(a + '-' + b) || t.ok.includes(b + '-' + a);
  // Defter kanıtı: üç ölçünün üçü de damgalanan cümleyi yalanlar, biri yerde gerçekten okunan ölçüdür; yalnız tahmin ya da okumayla ayrılamaz.
  // of(yer) → { m: yükselti (metre, onluk), s: 'flat'|'gentle'|'steep' }; rank: gerçek ölçünün küçükten büyüğe sırası (0–2), evi: düğme yeri (0–2).
  function evidence(c, of, evi, rank) {
    const [k, a, b] = c, A = of(a), v = Number(k === 'diff' ? c[3] : c[2]), ten = (x) => Math.round(x / 10) * 10;
    let base = [A.m], lo = 0, hi = Infinity, word = A.s;
    if (k === 'higher') { const B = of(b); base = A.m > B.m ? [B.m, A.m] : [A.m, B.m]; }
    else if (k === 'diff') { const B = of(b); base = [A.m, Math.abs(A.m - B.m) > v ? A.m + ten(v / 2) * (A.m > B.m ? -1 : 1) : B.m]; }
    else if (k === 'over') { hi = v - (v % 10); if (A.m > v) base = [ten(v * 0.6)]; }
    else if (k === 'flat') word = A.s === 'flat' ? 'gentle' : A.s;
    else if (k === 'steep') word = A.s === 'steep' ? 'flat' : A.s;
    const low = Math.min(...base), top = Math.max(...base);
    // adım: ölçüler gözle ayrılacak kadar farklı, ama sınırın (deniz seviyesi, cümledeki sayı) içinde
    let d = Math.max(30, Math.min(400, ten(top * 0.3)));
    if (rank > 0) d = Math.min(d, Math.floor((low - lo) / rank / 10) * 10);
    if (rank < 2) d = Math.min(d, Math.floor((hi - top) / (2 - rank) / 10) * 10);
    d = Math.max(10, d);
    const start = Math.max(lo - low, Math.min(-rank * d, hi - top - 2 * d)), places = k === 'higher' || k === 'diff' ? [a, b] : [a];
    const set = [0, 1, 2].map((n) => places.map((at, i) => ({ at, m: base[i] + start + n * d, s: word })));
    const real = set.splice(Math.round(-start / d), 1)[0]; set.splice(evi, 0, real);
    return set;
  }
  const defterErr = (t, c) => (t.id === 'd5' ? 'E_FLOW' : ['flat', 'steep'].includes(c[0]) ? 'E_SLOPE' : ['coast', 'wet'].includes(c[0]) ? 'E_WATER' : 'E_HEIGHT');
  const FORM_ERR = { vadi: 'E_SLOPE', plato: 'E_HEIGHT', ova: 'E_HEIGHT', delta: 'E_WATER', koy: 'E_WATER', yamac: 'E_SLOPE', dag: 'E_SLOPE' };
  const JOB_ERR = { nufus: 'E_POP', uyum: 'E_ADAPT', etki: 'E_IMPACT', bulut: 'E_CLIMATE' };
  // Denetim: null ise doğru; değilse ilk yanlışın nedeni ve gösterileceği yer.
  function judge(t, ans) {
    const { put, on, path } = ans;
    if (t.job === 'rota') return flaw(t.w, ans.track, t.build);
    if (t.job === 'kervan') return ans.load !== t.ends[0] ? { kind: 'source', at: ans.load, code: 'E_ADAPT' } : flaw(t.w, ans.track, t.build);
    if (t.job === 'akarsu') {
      for (let i = 0; i < Math.max(t.seq.length, path.length); i++) if (path[i] !== t.seq[i]) return { kind: 'order', n: i + 1, at: path[i] || path.at(-1), code: 'E_FLOW' };
      return null;
    }
    if (t.job === 'defter') return on[0] === t.on[0] ? null : { kind: 'claim', tok: on[0], at: claimPins(t.claims[on[0]])[0], code: defterErr(t, t.claims[on[0]]) };
    const need = t.job === 'koyk' ? ['yer'] : Object.keys(t.put);
    for (const tok of need) if (!t.put[tok].includes(put[tok])) return { kind: 'put', tok, at: put[tok], code: t.job === 'onar' ? FORM_ERR[formOf(tok.slice(2))] : JOB_ERR[t.job] || 'E_HEIGHT' };
    for (const tok of Object.keys(put)) if (!t.put[tok]) return { kind: 'put', tok, at: put[tok], code: JOB_ERR[t.job] };
    if (t.job === 'koyk') {
      const bad = on.find((e) => !t.on.includes(e)); if (bad) return { kind: 'ev', tok: bad, at: put.yer, code: 'E_EVIDENCE' };
      if (t.on.some((e) => !on.includes(e))) return { kind: 'missing', at: put.yer, code: 'E_EVIDENCE' };
    }
    return null;
  }
  // Doğru denetimden sonra dünyada kurulacaklar.
  const TOOL = { 't.taraca': 'bag', 't.kopru': 'kopru', 't.tunel': 'tunel', 't.dalgakiran': 'dalgakiran', 't.sedde': 'sedde', 't.teleferik': 'teleferik' };
  const POP = { 'u.bahce': 'tabela', 'u.harman': 'tabela', 'u.kanal': 'tabela', 'p.buyuk': 'sehir', 'p.buyuk2': 'kasaba', 'p.yogun': 'sehir', 'p.yogun2': 'kasaba', 'p.orta': 'evler', 'p.kucuk': 'mezra', 'p.seyrek': 'mezra', 'p.seyrek2': 'mezra', 'p.saglik': 'mezra', 'p.okul': 'kasaba', 'p.goc': 'evler' };
  const CARGO = { v1: 'pirinc', v2: 'elma', v3: 'balik', v4: 'pamuk', v5: 'balik', v6: 'meyve', v7: 'bugday', v8: 'pirinc', xkervan: 'pirinc' };
  function buildsOf(t, ans) {
    const B = (site, build, data) => ({ w: t.w, site, build, key: site + ':' + build, data: data || null, job: true });
    if (t.job === 'rota') return [B(t.ends[0], t.build, ans.track)];
    if (t.job === 'kervan') return [{ ...B(t.ends[1], 'karayolu', ans.track), cargo: CARGO[t.id] }];
    if (t.job === 'akarsu') return [B(t.seq[0], 'akis', t.seq)];
    if (t.job === 'onar') return t.pins.map((p) => B(p, 'tabela'));
    if (t.job === 'defter') return [B(claimPins(t.claims[t.on[0]])[0], 'tabela')];
    if (t.job === 'koyk') return [B(ans.put.yer, t.build)];
    if (t.job === 'nufus' || t.job === 'bulut') return Object.entries(ans.put).map(([tok, p]) => B(p, POP[tok]));
    if (t.job === 'uyum') return Object.entries(ans.put).map(([tok, p]) => B(p, TOOL[tok]));
    if (t.build === 'baraj') return [B(t.site, 'baraj', [ans.put['x.gol'], ans.put['x.azalan']])];
    if (t.build === 'karayolu') return [B('ova', 'karayolu', ['ova', 'gecit', 'vadi', 'vadi2', 'kuzey'])];
    if (t.build === 'yaylayolu') return [B(ans.put['x.yaz'], 'suru')];
    return [B(t.site || Object.values(ans.put)[0], t.build)];
  }
  const focusOf = (t, ans) => LINES.has(t.job) ? t.ends[1] : t.job === 'akarsu' ? t.seq.at(-1) : t.job === 'defter' ? claimPins(t.claims[t.on[0]])[0] : t.job === 'onar' ? t.pins[0] : t.job === 'koyk' ? ans.put.yer : t.site || Object.values(ans.put)[0];
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; const j = r % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Yol bölümlerinde yol, Alaz'ın çizdiği hattın kendisidir: parmakla sürükledikçe ya da araziye kısa dokunuşlarla noktalar eklenir; sayıya uçmak yol çizmez.
  const spot = (w, p) => window.GAME_LAND.at(w, p).map(Math.round);
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const reached = (S, t) => S.ans.track.length > 1 && near(S.ans.track.at(-1), spot(t.w, t.ends[1])) < 2;
  // İki parça kesişiyorsa kesişme noktası: kendi üstünden geçen hatta ilmik atılır.
  function cross(a, b, c, d) {
    const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0]; if (!den) return null;
    const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den; return t > 0 && t < 1 && u > 0 && u < 1 ? [Math.round(a[0] + r[0] * t), Math.round(a[1] + r[1] * t)] : null;
  }
  // Akarsu: yol suyun içinden gitmez. Suya düşen nokta, geldiği kıyıya alınır; karşı kıyıya yalnız tek, dik bir köprüyle geçilir.
  // Dönen: eklenecek noktalar (köprüde iki kıyı ayağı + nokta) ve kıyıya alınıp alınmadığı.
  const BANK = 6, FAR = 13; // kıyı payı; karşıya geçmiş saymak için suyun ötesinde gereken pay
  function shore(w, last, p) {
    const L = window.GAME_LAND, rivers = L.WORLDS[w].rivers, sideOf = (q, c) => ((q[0] - c.cx) * c.nx + (q[1] - c.cz) * c.nz < 0 ? -1 : 1), bank = (c, k) => [Math.round(c.cx + c.nx * k * (c.wide + BANK)), Math.round(c.cz + c.nz * k * (c.wide + BANK))];
    const hit = (q, from = last) => { let best = null; for (const r of rivers) for (let i = 0; i < r.line.length - 1; i++) { const x = cross(from, q, r.line[i], r.line[i + 1]); if (x && (!best || near(from, x) < near(from, best))) best = x; } return best; };
    const c = L.reach(w, p[0], p[1]), wet = c.d < c.wide + BANK - 1, x = hit(p);
    const o = L.reach(w, last[0], last[1]), afloat = o.d < o.wide; // hattın ucu suyun üstünde (başlangıç noktası akarsuda): kıyı parmağın yanıdır
    if (!wet && (!x || afloat)) return { add: [p], moved: false };
    if (x && !wet && c.d >= c.wide + FAR) { // karşıya köprüyle: deltada birkaç kol varsa her biri için bir köprü
      const add = []; let from = last, at = x; for (let n = 0; at && n < 3; n++) { const m = L.reach(w, at[0], at[1]), k = sideOf(from, m), a = bank(m, k), b = bank(m, -k); add.push(a, b); from = b; const next = hit(p, b); at = next && near(next, at) > 20 ? next : null; }
      return { add: [...add, p], moved: false };
    }
    const k = sideOf(afloat ? p : last, c), q = bank(c, k); const moved = c.d < c.wide - 2 || !!x; // açıklama yalnız parmak gerçekten suya girince; kıyıya değmek sayılmaz
    return !afloat && hit(q) ? { add: [], moved } : { add: [q], moved };
  }
  // Hat, çocuğun parmağının çizdiği yerdir. Geri sürüklemek siler; kendini kesen ilmik atılır; B'nin yanına gelince uca bağlanır.
  function lay(S, x, z) {
    const t = cur(S), track = S.ans?.track; if (S.done || S.demo || S.step !== 'fly' || !LINES.has(t?.job) || !track?.length) return false; // kervanda hat yük alınınca başlar
    const raw = [Math.round(x), Math.round(z)], last = track.at(-1); if (near(last, raw) < 10) return false;
    // geri gidildi: sonrası silinir (dokunulan yer suyun üstünde olabilir, kıyıya almadan önce bakılır)
    for (let i = 0; i < track.length - 2; i++) if (near(track[i], raw) < 9) { track.length = i + 1; S.err = null; S.wet = false; S.fixed = false; return true; }
    const b = spot(t.w, t.ends[1]), end = near(raw, b) < 28, s = end ? { add: [b], moved: false } : shore(t.w, last, raw), p = s.add.at(-1);
    S.wet = s.moved; if (!p || near(last, p) < 6) return false;
    for (let i = 0; i < track.length - 2; i++) if (near(track[i], p) < 9) { track.length = i + 1; S.err = null; return true; } // geri gidildi: sonrası silinir
    if (near(last, raw) > 90 || track.length > 600) return false;
    if (reached(S, t)) return false; // B'ye bağlanan hat yalnız geri sürüklenerek ya da silinerek değişir
    for (const q of s.add) {
      for (let i = 0; i < track.length - 2; i++) { const c = cross(track.at(-1), q, track[i], track[i + 1]); if (c) { track.length = i + 1; track.push(c); break; } }
      if (near(track.at(-1), q) >= 2) track.push(q);
    }
    S.err = null; S.fixed = false; return true;
  }
  function straightTo(w, track, p) {
    const a = track.at(-1), n = Math.ceil(near(a, p) / 12);
    for (let i = 1; i < n; i++) { const q = [Math.round(a[0] + (p[0] - a[0]) * i / n), Math.round(a[1] + (p[1] - a[1]) * i / n)]; for (const o of shore(w, track.at(-1), q).add) if (near(track.at(-1), o) >= 9) track.push(o); }
    for (const o of shore(w, track.at(-1), p).add.slice(0, -1)) if (near(track.at(-1), o) >= 2) track.push(o);
    track.push(p);
  }
  // Hattın ilk kusuru: dik yokuş ya da uzun deniz geçişi (akarsular köprüyle geçilir).
  const seenLines = new Map(); // arazi sabittir: aynı hat bir kez ölçülür
  // demir yolu kara yolundan daha az yokuş kaldırır: tren için dik parça daha kısa sayılır
  function flaw(w, track, build) {
    const most = build === 'rayli' ? 3 : 4;
    const key = w + ':' + most + ':' + track.join(';'); if (!seenLines.has(key)) { if (seenLines.size > 500) seenLines.clear(); seenLines.set(key, measureLine(w, track, most)); }
    return seenLines.get(key);
  }
  // Parmak payı: kusur, çizginin iki yanında (6 birim) da sürüyorsa sayılır. Kıl payı sıyırma sayılmaz; dağı ya da denizi kesen hat yine kalır.
  function wide(w, p, i, kind) {
    if (p[i].bridge) return true;
    const L = window.GAME_LAND, a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 2)], m = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / m * 6, nz = (b.x - a.x) / m * 6;
    return [1, -1].every((k) => (kind === 'sea' ? L.isSea(w, p[i].x + k * nx, p[i].z + k * nz) : Math.atan(Math.abs(Math.max(0, L.height(w, b.x + k * nx, b.z + k * nz)) - Math.max(0, L.height(w, a.x + k * nx, a.z + k * nz))) / m) * 180 / Math.PI >= 20));
  }
  // Çizgide yalnız kuralın saydığı tırmanış kırmızı görünür: kabul edilen yolda kırmızı parça kalmaz.
  function paint(w, line, build) {
    const most = build === 'rayli' ? 3 : 4, bad = line.map((p, i) => p.steep >= 20 && wide(w, line, i, 'steep'));
    for (let i = 0, from = 0; i <= line.length; i++) if (i === line.length || !bad[i]) { if (i - from < most) for (let j = from; j < i; j++) line[j].steep = Math.min(line[j].steep, 19); from = i + 1; }
    return line;
  }
  function measureLine(w, track, most) {
    const p = window.GAME_LAND.line(w, track); let sea = 0, steep = 0; // tek noktalık sürtünme yol sayılmaz: gerçek tırmanış ya da deniz geçişi aranır
    for (let i = 0; i < p.length; i++) {
      sea = p[i].sea && wide(w, p, i, 'sea') ? sea + 1 : 0; steep = p[i].steep >= 20 && wide(w, p, i, 'steep') ? steep + 1 : 0; const code = steep >= most ? 'E_SLOPE' : sea > 9 ? 'E_WATER' : null; if (!code) continue;
      const from = p[Math.max(0, i - 3)], to = p[Math.min(p.length - 1, i + 3)]; return { kind: 'line', code, at: [from.x, from.z], to: [to.x, to.z] };
    }
    return null;
  }
  // Kusurlu hattı onarmak için: ilk kusurdan önceki parça kalır.
  function trim(t, track) {
    for (let i = 2; i <= track.length; i++) if (flaw(t.w, track.slice(0, i), t.build)) return track.slice(0, Math.max(1, i - 2));
    return track.slice();
  }
  // İşe girerken: yer numaraları ve kart sırası karıştırılır (sıra ipucu vermez).
  function setTask(S) {
    const t = BY[S.q[S.qi]]; if (!t?.job) return;
    const L = level(S), r = (Math.imul(S.salt + 31, 2654435761) + LEVELS.indexOf(L) * 977 + S.qi * 131 + S.plays[L.id] * 389 + S.stats.wrong * 7919) >>> 0;
    S.w = t.w; S.sites = shuffle(t.pins, r); S.toks = shuffle(t.tok, (r ^ 0x5bd1e995) >>> 0); S.miss = 0; S.fixed = false; S.ans = { cloud: null, guess: null, put: { ...(t.start || {}) }, on: [], path: [], track: t.job === 'rota' ? [spot(t.w, t.ends[0])] : [], load: null }; S.evi = (r >>> 11) % 3; S.evr = (r >>> 17) % 3; if (t.job === 'defter') S.toks = [...S.toks.filter((k) => !EVI.includes(k)), ...EVI]; S.held = null; S.why = null; S.at = null; S.there = null; S.seen = []; S.rot = (r >>> 7) % 4;
  }
  // Ölçmek ve kart koymak için Alaz'ın o yere gerçekten varması gerekir.
  const arrived = (S) => !!S.at && S.there === S.at;
  const flying = (S) => !!S.at && !arrived(S); // yoldayken kart konmaz, yol döşenmez, denetlenmez
  function canPut(S, t) { if (!arrived(S)) return false; if (t.job === 'akarsu') return !S.ans.path.includes(S.at); if (LINES.has(t.job)) return false; return !!S.held && S.ans.put[S.held] !== S.at; }
  function canCheck(S, t) { const a = S.ans; return LINES.has(t.job) ? reached(S, t) : t.job === 'akarsu' ? a.path.length > 0 : t.job === 'defter' ? a.on.length > 1 && claimPins(t.claims[a.on[0]]).every((p) => S.seen?.includes(p)) : t.job === 'onar' ? t.tok.every((k) => a.put[k]) : t.job === 'koyk' ? !!a.put.yer : Object.keys(a.put).length > 0; }
  // Bölümün ilk görevinde rehberli adım: bir yol boyunca üç nokta (kıyı, yamaç, dağın ardı); çocuk en çok nerede yağacağını seçer, sonra izler.
  // Yol, cevabı olmayan yerlerden seçilir: yerleştirmenin cevabını göstermez. Puanlanmaz.
  const probes = new Map();
  function probe(t) {
    if (probes.has(t.id)) return probes.get(t.id);
    const L = window.GAME_LAND, W = L.WORLDS[t.w], answers = Object.values(t.put).flat(); let best = null;
    const [dx, dz] = L.heading(t.w, t.wind), aside = (p) => answers.every((q) => Math.abs((L.at(t.w, p)[0] - L.at(t.w, q)[0]) * dz - (L.at(t.w, p)[1] - L.at(t.w, q)[1]) * dx) > 60); // yol, cevap yerlerinden geçmez
    for (const pin of Object.keys({ ...W.sites, ...W.points }).filter((p) => !answers.includes(p) && aside(p))) {
      const { path, here } = L.cloud(t.w, ...L.at(t.w, pin), t.wind), first = Math.max(path.findIndex((p) => p.h > 0) + 3, here - 50);
      let top = first; for (let i = first; i < path.length - 24; i++) if (path[i].rain > path[top].rain) top = i;
      const after = top + 22, gap = path[top].rain - Math.max(path[first].rain, path[after]?.rain ?? 1); // yamaç, öncesinden ve sonrasından açıkça çok yağmalı
      const spots = [first, top, after].map((i) => path[i] && [path[i].x, path[i].z]);
      if (top - first >= 12 && gap >= 0.12 && spots.every((q) => Math.max(Math.abs(q[0]), Math.abs(q[1])) < 500) && (!best || (t.pins.includes(pin) ? 1 : 0) + gap > best.score)) best = { pin, score: (t.pins.includes(pin) ? 1 : 0) + gap, spots };
    }
    probes.set(t.id, best); return best;
  }
  // Bir yerin bulut deneyindeki durumu (tek yağış modelinden) ve oraya konan kart için söylenecek cümle.
  function facts(t, place) {
    const L = window.GAME_LAND, { path, here } = L.cloud(t.w, ...L.at(t.w, place), t.wind), p = path[here], m = (v) => Math.round(v * 2) * 10;
    let low = p.h; for (let k = Math.max(0, here - 12); k < here; k++) low = Math.min(low, path[k].h);
    return { rain: p.rain, word: L.rainWord(p.rain), climb: m(p.h - low), ridge: m(p.peak - p.h), lee: p.lee, left: Math.round(p.water * 100), slope: L.measure(t.w, ...L.at(t.w, place)).slope };
  }
  function told(t, tok, place) {
    const f = facts(t, place), say = (key) => ({ key: 'j.bulut.' + key, climb: f.climb, ridge: f.ridge, left: f.left });
    if (tok === 'u.bahce') return say(f.word === 'bol' ? 'ok.garden' : f.lee ? 'no.behind' : f.climb < 100 ? 'no.flat' : f.left < 50 ? 'no.spent' : 'no.some');
    if (f.word !== 'az') return say(f.climb >= 100 ? 'no.wet' : 'no.mid');
    return say(f.slope > 5 ? 'no.slope' : f.lee ? 'ok.lee' : 'ok.spent');
  }
  const guessing = (S, t) => t.job === 'bulut' && !S.demo && !S.ans.cloud && !!probe(t); // her iş bulutu izleyerek başlar
  // A, B, C harflerinin yol üstündeki sırası kayda göre değişir; yamaç sırası: order.indexOf(1).
  const guessOrder = (S) => { const a = [0, 1, 2]; let r = (S.salt + S.stats.wrong * 7 + 5) >>> 0; for (let i = 2; i > 0; i--) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; const j = (r >>> 16) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function jobActions(S, t) {
    if (guessing(S, t)) return [0, 1, 2].map((n) => ({ id: 'guess-' + (n + 1) }));
    const a = S.toks.map((tok, i) => ({ id: 'tok-' + (i + 1), tok })).filter((x) => t.job !== 'defter' || (S.ans.on.length ? x.tok === S.ans.on[0] || EVI.includes(x.tok) : !EVI.includes(x.tok))); // damgadan sonra yalnız damgalı cümle ve kanıtları
    S.sites.forEach((s, i) => { if (s !== S.at) a.push({ id: 'fly-' + (i + 1), site: s }); });
    if (canPut(S, t)) a.push({ id: 'put' });
    if (t.job === 'bulut' && S.demo && arrived(S) && !S.ans.cloud) a.push({ id: 'cloud' }); // yalnız örnekte; öğrencinin bulutu işin ilk adımıdır
    if (t.job === 'kervan' && arrived(S) && !S.ans.load && S.at !== t.ends[1]) a.push({ id: 'load' });
    // düz parça eylemi yalnız oynanmış örnek ve çözüm tanığı içindir: ekranda düğmesi yoktur, sayıya dokunmak yol çizmez
    if (LINES.has(t.job) && S.ans.track?.length && !reached(S, t) && !flying(S)) S.sites.forEach((s, i) => { if (near(S.ans.track.at(-1), spot(t.w, s)) >= 2) a.push({ id: 'draw-' + (i + 1), site: s, idle: true }); });
    if (S.ans.path.length || S.ans.track?.length > 1) a.push({ id: 'undo' });
    if (LINES.has(t.job) && S.ans.track?.length > 1) a.push({ id: 'back' }); // son parçayı sil
    if (!flying(S) && canCheck(S, t)) a.push({ id: 'check' });
    if (S.at) a.push({ id: 'arrive', idle: true }); // görünüm varışı bildirir; yinelemek zararsızdır
    return a;
  }
  // Çözüm yolunda sıradaki eylem (tanık ve testler için).
  function jobGood(S, t) {
    if (flying(S)) return 'arrive'; // önce varılır
    const { put, on, path } = S.ans, tok = (k) => 'tok-' + (S.toks.indexOf(k) + 1), go = (place) => S.at !== place ? 'fly-' + (S.sites.indexOf(place) + 1) : arrived(S) ? 'put' : 'arrive';
    if (t.job === 'defter') { const p = claimPins(t.claims[t.on[0]]).find((x) => !S.seen?.includes(x)); if (p) return go(p) === 'put' ? 'arrive' : go(p); if (on[0] !== t.on[0]) return tok(on[0] || t.on[0]); return on[1] === EVI[S.evi] ? 'check' : tok(EVI[S.evi]); }
    if (t.job === 'akarsu') { if (path.some((p, i) => p !== t.seq[i])) return 'undo'; return path.length < t.seq.length ? go(t.seq[path.length]) : 'check'; }
    if (LINES.has(t.job)) {
      if (t.job === 'kervan') { const src = t.ends[0]; if (!S.ans.load) return S.at !== src ? 'fly-' + (S.sites.indexOf(src) + 1) : arrived(S) ? 'load' : 'arrive'; if (S.ans.load !== src) return 'undo'; }
      if (S.ans.track.length >= 400 || flaw(t.w, S.ans.track, t.build)) return 'undo'; if (reached(S, t)) return 'check';
      const end = S.ans.track.at(-1), last = t.pins.find((p) => near(end, spot(t.w, p)) < 2); if (!last) return 'undo';
      const next = (p) => 'draw-' + (S.sites.indexOf(p) + 1);
      const leg = (a, b) => (t.ok ? edge(t, a, b) : !flaw(t.w, [spot(t.w, a), spot(t.w, b)], t.build)), seen = new Set([last]), q = t.pins.filter((p) => p !== last && leg(last, p)).map((p) => [p, p]);
      for (let i = 0; i < q.length; i++) { const [p, first] = q[i]; if (p === t.ends[1]) return next(first) || 'undo'; for (const n of t.pins) if (!seen.has(n) && !q.some((x) => x[0] === n) && leg(p, n)) q.push([n, first]); }
      return 'undo';
    }
    if (guessing(S, t)) return 'guess-' + (guessOrder(S).indexOf(1) + 1);
    if (t.job === 'bulut' && !S.ans.cloud) { if (!S.at) return 'fly-1'; return arrived(S) ? 'cloud' : 'arrive'; }
    const extra = Object.keys(put).find((k) => !t.put[k]); if (extra) return tok(extra);
    const fixed = (k) => t.put[k]?.includes(put[k]);
    for (const k of Object.keys(t.put)) {
      if (fixed(k)) continue;
      const target = t.put[k].find((p) => !Object.keys(put).some((o) => o !== k && put[o] === p && fixed(o)));
      return S.held !== k ? tok(k) : go(target);
    }
    if (t.job === 'koyk') { const x = on.find((e) => !t.on.includes(e)) || t.on.find((e) => !on.includes(e)); if (x) return tok(x); }
    return 'check';
  }
  function jobApply(S, id, t, L) {
    const a = S.ans;
    if (id.startsWith('tok-')) {
      const k = S.toks[Number(id.slice(4)) - 1];
      if (t.job === 'defter') { if (EVI.includes(k)) a.on = [a.on[0], ...(a.on[1] === k ? [] : [k])]; else a.on = a.on[0] === k ? [] : [k]; }
      else if (isToggle(k)) { a.on = a.on.includes(k) ? a.on.filter((x) => x !== k) : [...a.on, k]; }
      else if (S.held === k) S.held = null; else { delete a.put[k]; S.held = k; } // konmuş kart yeniden ele alınır
      return;
    }
    if (id === 'put') {
      if (PATHS.has(t.job)) { a.path.push(S.at); return; }
      for (const [o, p] of Object.entries(a.put)) if (p === S.at) delete a.put[o]; // bir yerde bir kart
      a.put[S.held] = S.at; S.held = null; return;
    }
    if (id === 'cloud') { a.cloud = S.at; return; }
    if (id.startsWith('guess-')) { a.guess = guessOrder(S)[Number(id.slice(6)) - 1]; a.cloud = probe(t).pin; return; }
    if (id === 'back') { a.track.length = Math.max(1, a.track.length - 5); S.at = null; S.there = null; return; }
    if (id.startsWith('draw-')) { const p = spot(t.w, S.sites[Number(id.slice(5)) - 1]); if (a.track.length && a.track.length < 400 && !reached(S, t) && near(a.track.at(-1), p) >= 2) { straightTo(t.w, a.track, p); S.err = null; S.fixed = false; } return; }
    if (id === 'load') {
      a.load = S.at; a.track = [spot(t.w, S.at)]; S.fixed = false;
      if (S.at !== t.ends[0] && !S.demo) judged(S, t, L, { kind: 'source', at: S.at, code: 'E_ADAPT' }, 'yukle'); // yanlış kaynak yolun sonunda değil, hemen söylenir
      return;
    }
    if (id === 'undo') { if (LINES.has(t.job)) { if (t.job === 'rota') a.track.length = 1; else { a.load = null; a.track = []; } S.at = null; S.there = null; } else a.path.pop(); return; }
    // check
    judged(S, t, L, judge(t, a) || (t.job === 'defter' && a.on[1] !== EVI[S.evi] ? { kind: 'evidence', tok: a.on[0], at: claimPins(t.claims[a.on[0]])[0], code: 'E_EVIDENCE' } : null), 'denetle');
  }
  function judged(S, t, L, why, stepId) {
    const a = S.ans, ok = !why; S.held = null;
    if (S.demo) { S.why = why; S.err = null; S.landed = focusOf(t, a); S.step = 'landed'; S.built.push(...buildsOf(t, a).map((b) => ({ ...b, key: 'ornek' + b.key, demo: true }))); return; } // örnek puanlanmaz
    S.stats.land++;
    emit(S, 'attempt', { levelId: L.id, taskId: ID + '-' + t.id, stepId, correct: ok, errorCode: ok ? null : why.code, hintLevel: S.hint, response: LINES.has(t.job) ? (a.load ? a.load + ':' : '') + 'hat:' + a.track.length : PATHS.has(t.job) ? a.path.join('>') : [...Object.entries(a.put).map(([k, v]) => k + '=' + v), ...a.on].join(',') });
    S.why = why; S.err = ok ? null : why.code; S.landed = ok ? focusOf(t, a) : why.kind === 'line' ? t.ends[1] : why.at || S.at || S.sites[0]; S.step = 'landed';
    if (ok) {
      if (S.wrongs === 0 && S.hint === 0) S.clean.push(t.id);
      const made = buildsOf(t, a), keys = new Set(made.map((b) => b.w + b.key));
      const rest = S.built.filter((b) => !(b.job && keys.has(b.w + b.key)));
      const old = rest.filter((b) => !b.job), job = [...rest.filter((b) => b.job), ...made]; S.built = [...old, ...job.slice(-6)]; // en çok altı iş yapısı görünür kalır
    } else { S.wrongs++; S.miss++; S.stats.wrong++; if (S.wrongs >= 2 && S.hint < L.maxHint) { S.hint++; S.helped = true; emit(S, 'hint_used', { levelId: L.id, taskId: ID + '-' + t.id, hintLevel: S.hint }); } }
  }
  // Yanlıştan sonra aynı görev ezbere denenemez: bölümde yedek varsa başka bir görev gelir; yoksa yerler yeniden
  // numaralanır ve kartlar geri alınır (yeniden ölçmek gerekir).
  function jobRetry(S) {
    const L = level(S), used = new Set([...S.q, ...(S.dropped || [])]), spare = L.pick.map((p) => p[0]).find((id) => !used.has(id)) || (S.dropped || []).find((id) => !S.q.includes(id)); // yedek bitince en eski bırakılan döner, az önceki değil
    if (spare) { S.dropped = [...(S.dropped || []).filter((id) => id !== spare), S.q[S.qi]]; S.q[S.qi] = spare; }
    setTask(S);
  }
  // Çizim görevinde ilk yanlışta görev ve hattın kusursuz bölümü kalır; onarılan görev ustalık saymaz (wrongs > 0).
  function repair(S, t) {
    const a = S.ans;
    if (S.why?.kind === 'source') { a.load = null; a.track = []; } else { a.track = trim(t, a.track); S.fixed = a.track.length < 5 ? 'bas' : true; }
  }
  // Oynanmış örnek: her dokunuş bir adım gösterir; sonunda bölümün başına dönülür.
  function demoStep(S) {
    if (S.step === 'landed') { const keep = S.demoQ; S.demo = false; S.q = keep; S.qi = 0; S.built = S.built.filter((b) => !b.demo); setTask(S); S.step = 'intro'; S.demoSeen = true; S.caption = null; return; }
    const t = cur(S), id = jobGood(S, t); if (id === 'arrive') return;
    S.caption = { id, tok: id.startsWith('tok-') ? S.toks[Number(id.slice(4)) - 1] : S.held, at: id.startsWith('fly-') ? S.sites[Number(id.slice(4)) - 1] : S.at };
    if (id.startsWith('fly-')) { const to = S.sites[Number(id.slice(4)) - 1]; if (to !== S.at) S.there = null; S.at = to; } else jobApply(S, id, t, level(S)); // yeni hedefe ancak uçarak varılır
  }

  // Oyuncu kendi sütunlarını seed'e bağlı sırayla görür; ad ve sıra ipucu vermez.
  function order(S, L) { const a = (L.places || SITES[L.w]).slice(); let r = (S.salt + LEVELS.indexOf(L) * 97 + S.plays[L.id] * 389 + 13) >>> 0; for (let i = a.length - 1; i > 0; i--) { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; const j = r % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // Yanlıştan sonraki ek ölçüm: bu bölümde istenmemiş ve daha önce açılmamış bir yer. Önce oyuncunun yanıldığı şekil,
  // o uygun değilse istenen şekle ölçüleri en çok benzeyen şekil sorulur.
  function extra(S, t) {
    const L = level(S), asked = new Set(S.q.map((q) => BY[q].site)), done = new Set(S.built.filter((b) => b.w === L.w).map((b) => b.site)), want = FORMS[t.site];
    const near = (f) => (f === formOf(S.at) ? 10 : 0) + ['yuk', 'egim', 'su', 'kar'].filter((k) => FORMS[f][k] === want[k]).length;
    return (L.spare || []).map((q) => BY[q]).filter((x) => !asked.has(x.site) && !done.has(S.sites.find((p) => formOf(p) === x.site))).sort((a, b) => near(b.site) - near(a.site))[0];
  }
  function openLevel(S, li) {
    S.li = li; S.qi = 0; S.wrongs = 0; S.demo = false; S.dropped = []; S.built = S.built.filter((b) => !b.demo); S.hint = 0; S.at = null; S.err = null; S.landed = null; S.done = false;
    const L = LEVELS[li], n = (S.plays[L.id] = (S.plays[L.id] || 0) + 1) - 1;
    // bağımsız iş bölümlerinde iki görev yedekte kalır: yeniden oynayışta önce görülmemiş görevler gelir
    const pick = L.per ? Array.from({ length: L.per }, (_, k) => L.pick[(n * 2 + k) % L.pick.length]) : L.pick;
    S.q = pick.map((pool, k) => pool[(S.salt + k * 3 + n) % pool.length]); S.base = S.q.length; S.clean = []; S.helped = false;
    S.step = 'intro'; S.lit = []; S.why = null;
    if (L.job) setTask(S); else { S.sites = order(S, L); S.w = L.w; if (INDEP.has(L.phase)) S.built = S.built.filter((b) => b.w !== L.w); } // bağımsız bölüm boş haritayla başlar
    emit(S, 'level_started', { levelId: L.id, phase: L.phase });
  }
  function init(seed) {
    const S = { v: 1, salt: seed >>> 0, li: 0, plays: {}, mastered: {}, completed: {}, stars: {}, unlocked: 0, built: [], lit: [], found: [], events: [], stats: { land: 0, wrong: 0 }, q: [], qi: 0 };
    openLevel(S, 0); return S;
  }
  function jumpTo(S, li) { if (li < 0 || li >= LEVELS.length || li > S.unlocked) return false; openLevel(S, li); return true; }

  const IDLE = { id: 'listen', idle: true };
  function actions(S) {
    if (S.done) return [];
    if (S.demo) { if (S.step === 'fly' && S.at) return arrived(S) ? [{ id: 'demo-next' }, { id: 'arrive', idle: true }, IDLE] : [{ id: 'arrive', idle: true }, IDLE]; return [{ id: 'demo-next' }, IDLE]; } // görünüm kendiliğinden varsa da 'arrive' kabul edilir
    if (S.step === 'intro') return level(S).job ? [{ id: 'start' }, { id: 'demo' }, IDLE] : [{ id: 'start' }, IDLE];
    if (S.step === 'landed') return [{ id: 'next' }, IDLE];
    const t = cur(S);
    const a = t.job ? jobActions(S, t) : S.sites.map((s, i) => ({ id: 'fly-' + (i + 1), site: s })).filter((x) => x.site !== S.at);
    if (!t.job && S.at) a.unshift({ id: 'confirm-land' });
    if (S.hint < level(S).maxHint) a.push({ id: 'hint' });
    a.push(IDLE);
    return a;
  }
  const siteOf = (S, id) => S.sites[Number(id.slice(4)) - 1];
  // Son ekrandan yeniden başlama. Çekirdek oyun bitince eylem kabul etmediği için eylem değil, doğrudan işlevdir.
  function restart(S) { S.events = []; S.built = []; openLevel(S, 0); }
  function apply(S, a) {
    const id = a.id, L = level(S), t = cur(S); S.events = [];
    if (id === 'start') { S.step = 'fly'; return; }
    if (id === 'listen') return;
    if (id === 'demo') { S.demo = true; S.demoQ = S.q; S.q = [demoOf(L.job).id]; S.qi = 0; setTask(S); S.step = 'fly'; S.caption = null; return; }
    if (id === 'demo-next') return demoStep(S);
    if (id === 'arrive') { if (S.at) { S.there = S.at; if (!S.seen.includes(S.at)) S.seen.push(S.at); } return; } // uçmak ölçtürür, yol çizmez
    if (id === 'hint') { S.hint++; S.helped = true; emit(S, 'hint_used', { levelId: L.id, taskId: ID + '-' + t.id, hintLevel: S.hint }); return; }
    if (id.startsWith('fly-')) { const to = siteOf(S, id); if (to !== S.at) S.there = null; S.at = to; if (!S.lit.includes(S.at)) S.lit.push(S.at); S.err = null; return; }
    if (t.job && (id === 'put' || id === 'cloud' || id.startsWith('guess-') || id === 'load' || id === 'undo' || id === 'back' || id === 'check' || id.startsWith('tok-') || id.startsWith('draw-'))) return jobApply(S, id, t, L);
    if (id === 'confirm-land') {
      const bad = mismatch(t, S.at), ok = bad === null; S.stats.land++;
      emit(S, 'attempt', { levelId: L.id, taskId: ID + '-' + t.id, stepId: 'yer', correct: ok, errorCode: ok ? null : ERR[bad], hintLevel: S.hint, response: formOf(S.at) });
      S.landed = S.at; S.err = bad; S.step = 'landed';
      if (ok) {
        if (S.wrongs === 0 && S.hint === 0) S.clean.push(t.id);
        S.built.push({ w: L.w, site: S.at, build: t.build }); if (!S.found.includes(formOf(S.at))) S.found.push(formOf(S.at));
      } else {
        S.wrongs++; S.stats.wrong++;
        if (INDEP.has(L.phase) && S.wrongs === 1 && S.q.length < S.base + 2) { const alt = extra(S, t); if (alt) S.q.push(alt.id); } // en çok iki ek ölçüm
        if (S.wrongs >= 2 && S.hint < L.maxHint) { S.hint++; S.helped = true; emit(S, 'hint_used', { levelId: L.id, taskId: ID + '-' + t.id, hintLevel: S.hint }); }
      }
      return;
    }
    if (id === 'next') {
      if (S.err) { if (LINES.has(t.job) && S.miss < 2) repair(S, t); else if (t.job) jobRetry(S); S.step = 'fly'; S.at = null; S.there = null; S.landed = null; S.why = null; return; }
      S.qi++; S.wrongs = 0; S.hint = 0; S.at = null; S.landed = null; S.err = null; S.lit = []; S.why = null; S.step = 'fly';
      if (S.qi < S.q.length) { setTask(S); return; }
      const total = S.q.length, ind = INDEP.has(L.phase) ? S.clean.length : 0;
      emit(S, 'level_completed', { levelId: L.id, phase: L.phase, tasksTotal: total, tasksCorrect: total, tasksIndependentCorrect: ind });
      if (L.phase === 'guided') emit(S, 'tutorial_completed', { levelId: L.id });
      S.completed[L.id] = true;
      // Ustalık: en az üç farklı istek ilk denemede ve ipucusuz, yanlış oranı en çok üçte bir.
      const ok = INDEP.has(L.phase) && ind >= 3 && ind * 3 >= total * 2; if (ok) S.mastered[L.id] = true;
      S.stars[L.id] = Math.max(S.stars[L.id] || 0, S.clean.length === total ? 3 : ok ? 2 : 1);
      S.unlocked = Math.max(S.unlocked, Math.min(LEVELS.length - 1, S.li + 1));
      if (S.li + 1 < LEVELS.length) openLevel(S, S.li + 1); else { S.done = true; S.step = 'end'; S.qi = S.q.length - 1; }
    }
  }
  const goodActions = (S) => {
    if (S.done) return new Set(); if (S.demo) return new Set([S.at && !arrived(S) && S.step === 'fly' ? 'arrive' : 'demo-next']); if (S.step === 'intro') return new Set(['start']); if (S.step === 'landed') return new Set(['next']);
    const t = cur(S); if (t.job) return new Set([jobGood(S, t)]); return new Set([S.at && formOf(S.at) === t.site ? 'confirm-land' : 'fly-' + (S.sites.findIndex((p) => formOf(p) === t.site) + 1)]);
  };
  function tags(S, a) {
    if (S.step !== 'fly' || S.done) return []; const t = cur(S);
    if (t.job) return a.id === 'check' ? [t.job + (judge(t, S.ans) ? ':violate' : ':follow')] : a.id === 'load' && S.at !== t.ends[0] ? [t.job + ':violate'] : [];
    const site = a.id === 'confirm-land' ? S.at : a.id.startsWith('fly-') ? siteOf(S, a.id) : null; if (!site) return [];
    const bad = mismatch(t, site); return bad ? [RULE[bad] + ':violate'] : Object.keys(t.need).map((k) => RULE[k] + ':follow');
  }
  const count = (l) => l.per || l.pick.length, total = LEVELS.reduce((n, l) => n + count(l), 0);
  const progress = (S) => S.done ? 1 : (LEVELS.slice(0, S.li).reduce((n, l) => n + count(l), 0) + Math.min(S.qi, count(level(S)))) / total;
  function witness(seed) { const S = init(seed), out = []; while (!S.done && out.length < 2000) { const id = [...goodActions(S)][0]; out.push(id); apply(S, { id }); } return out; }
  // Eski kayıtlar: 4. bölümü bitirmiş oyuncuya yeni bölümler açılır; bitiş ekranında kalan oyuncu 5. bölümün başına geçer.
  function normalize(S) {
    S.seen ??= []; S.there ??= null; S.at ??= null; S.rot ??= 0; S.dropped ??= []; S.demo ??= false; S.lit ??= []; S.found ??= []; S.built ??= []; S.plays ??= {}; S.clean ??= []; S.wrongs ??= 0; S.miss ??= 0; S.fixed ??= false; S.hint ??= 0; S.salt ??= 1; S.stats ??= { land: 0, wrong: 0 }; S.mastered ??= {}; S.completed ??= {}; S.stars ??= {}; S.base ??= S.q?.length; S.events ??= [];
    const L = LEVELS[S.li]; if (!L) return;
    if (!L.job || S.done || !['intro', 'fly', 'landed'].includes(S.step)) return; const t = BY[S.q?.[S.qi]];
    if (!t || t.job !== L.job) { openLevel(S, S.li); return; }
    const same = (a, b) => Array.isArray(a) && a.length === b.length && b.every((x) => a.includes(x));
    const want = t.job === 'defter' ? [...t.tok, ...EVI] : t.tok;
    if (!same(S.sites, t.pins) || !same(S.toks, want) || !S.ans?.put || !S.ans.on || !S.ans.path || !S.ans.track || S.evi == null || S.evr == null) { const step = S.step; setTask(S); S.step = step === 'intro' ? 'intro' : 'fly'; }
  }
  // Eski ya da eksik alanlı kayıtlar oyunu kilitlemez.
  function upgrade(S) {
    if (S.li == null) return false;
    normalize(S);
    if (!S.completed[ID + '-L04']) return false;
    if (S.unlocked < 4) S.unlocked = 4;
    if (S.step === 'end' && S.li === 3) { S.done = false; S.events = []; openLevel(S, 4); return true; }
    if (S.step === 'end' && S.li === 12) { S.done = false; S.events = []; S.unlocked = Math.max(S.unlocked, 13); openLevel(S, 13); return true; }
    if (S.step === 'end' && S.li === 11) { S.done = false; S.events = []; S.unlocked = Math.max(S.unlocked, 12); openLevel(S, 12); return true; }
    return false;
  }
  window.GAME_RULES = {
    upgrade, judge, edge, facts, told, probe, guessOrder, guessing, JOBS, DEMOS, demoOf, claimPins, evidence, lay, paint, flaw, reached, arrived, PATHS, TASKS_BY: BY, ID, FORMS, TASKS, LEVELS, ERROR_TO_LEVEL, SITES, init, actions, apply, tags, goodActions, mismatch, level, cur, jumpTo, restart, isFree, formOf, progress,
    status: (S) => S.done ? 'won' : 'playing', phase: (S) => 'unit-' + (S.li + 1), step: (S) => ({ kind: S.step }),
    structureWitness: () => ({ version: 1, fill: 'none', routes: [1, 2, 3].map((seed) => ({ seed, actions: witness(seed) })) }),
  };
})();
