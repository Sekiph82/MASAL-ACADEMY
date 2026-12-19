// precheck-game.mjs için tarayıcı içi işlevler. Playwright bunları fn.toString() ile sayfaya taşır: dış kapsam kullanmazlar.
// logicSuite yalnız window.GAME_RULES + window.GAKernel ister (tests/unit/precheck.test.ts jsdom'da sınar).
// ------------------------------------------------------------------ tarayıcı içi yardımcılar
// Sayfa yüklenmeden: three devtools kancası (kamera/sahne), ses sayaçları.
export function initHooks() {
  const PC = (window.__PC = { scenes: [], cam: null, audio: 0, media: 0 });
  const dt = new EventTarget();
  dt.addEventListener('observe', (e) => {
    const d = e.detail;
    if (d && d.isScene && !d.__pc) {
      d.__pc = 1; PC.scenes.push(d);
      const prev = d.onBeforeRender;
      d.onBeforeRender = function (rd, sc, cam, ...rest) { sc.__pcCam = cam; return prev && prev.call(this, rd, sc, cam, ...rest); };
    }
  });
  window.__THREE_DEVTOOLS__ = dt;
  if (window.AudioScheduledSourceNode) {
    const s = AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (...a) { PC.audio++; return s.apply(this, a); };
  }
  const p = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { PC.media++; return p.apply(this, a); };
}

// Kural motoru denetimleri (1–4) + temsilci anlık görüntüler. Tümü başsız kernelde; canlı oyun etkilenmez.
export function logicSuite({ seed }) {
  const R = window.GAME_RULES, GK = window.GAKernel;
  if (!R || !GK) return { error: 'window.GAME_RULES / window.GAKernel yok' };
  const LEVELS = R.LEVELS || [];
  const INDEP = new Set(['independent', 'transfer', 'exam', 'assessment', 'advanced']);
  const SUBMIT = /^(check|serve|submit|ok|done|run|test|send|confirm|go|kontrol|teslim)/;
  const ATT = (evs) => evs.filter((e) => e && e.type === 'attempt').map((e) => e.payload);
  const kernel = (s) => { const H = GK(R); H.api.reset(s); H.S.events = []; return H; };
  const drain = (H) => { const ev = H.S.events || []; H.S.events = []; return ev; };
  const legal = (H) => H.api.legalActions();
  const isLegal = (H, id) => legal(H).some((a) => a.id === id);
  const goodSet = (H) => {
    if (R.goodActions) return R.goodActions(H.S);
    const s = new Set();
    for (const a of legal(H)) if ((R.tags ? R.tags(H.S, a) : []).some((t) => t.endsWith(':follow'))) s.add(a.id);
    return s;
  };
  const stepGood = (H) => { const g = goodSet(H); const a = legal(H).find((x) => g.has(x.id)); if (!a) return null; H.api.step(a.id); return a.id; };
  const restore = (H, snap) => { H.api.restore(snap); H.S.events = []; };
  const jump = (H, li) => {
    H.S.unlocked = Math.max(H.S.unlocked ?? 0, li); H.S.done = false;
    const ok = R.jumpTo ? R.jumpTo(H.S, li) !== false : false; drain(H); return ok;
  };
  const prefix = (id) => id.replace(/-[^-]*$/, '');
  const kindOf = (H) => { try { return (R.step && R.step(H.S)?.kind) || ''; } catch { return ''; } };
  const lvOf = (H) => { try { return R.level ? R.level(H.S) : LEVELS[H.S.li]; } catch { return null; } };
  const markOf = (S, lvId, tids) => {
    const out = {};
    for (const k of Object.keys(S)) {
      if (!/complet|master|solved|star|clean|badge|medal|unlock/i.test(k)) continue;
      const v = S[k];
      if (typeof v === 'number') { out[k] = v; continue; }
      if (!v || typeof v !== 'object') continue;
      if (lvId in v) out[`${k}.${lvId}`] = v[lvId];
      for (const t of tids) { const short = t.replace(/^G\d\d-\d\d-\d\d-/, ''); if (t in v) out[`${k}.${t}`] = v[t]; else if (short in v) out[`${k}.${short}`] = v[short]; }
    }
    return JSON.stringify(out);
  };

  // seviye düzeyindeki ustalık işareti (görev bazlı kayıtlar hariç): completed[lv], mastered[lv], stars[lv]…
  const lvMark = (S, lvId) => { const o = {}; for (const k of Object.keys(S)) { const v = S[k]; if (/complet|master|star|badge|medal|clean/i.test(k) && v && typeof v === 'object' && lvId in v) o[k] = v[lvId]; } return JSON.stringify(o); };
  function injectWrong(H) {
    const baseSnap = H.api.snapshot(); const good = goodSet(H);
    const cands = legal(H).filter((a) => !a.idle && !good.has(a.id) && (R.tags ? R.tags(H.S, a) : []).some((t) => t.endsWith(':violate')));
    for (const a of cands.slice(0, 14)) {
      restore(H, baseSnap); H.api.step(a.id); const ev = drain(H);
      if (ATT(ev).some((x) => !x.correct)) return { actions: [a.id], events: ev };
      const mid = H.api.snapshot();
      for (const s of legal(H).filter((x) => SUBMIT.test(x.id)).slice(0, 4)) {
        restore(H, mid); H.api.step(s.id); const ev2 = drain(H);
        if (ATT(ev2).some((x) => !x.correct)) return { actions: [a.id, s.id], events: ev.concat(ev2) };
      }
    }
    restore(H, baseSnap); return null;
  }
  function playLevel(H, li, { wrong = false, limit = 4000 } = {}) {
    const lvId = LEVELS[li].id; const log = { attempts: [], completed: null, wrong: null, stuck: false };
    for (let n = 0; n < limit && H.api.status() === 'playing'; n++) {
      let ev;
      if (wrong && !log.wrong) { const w = injectWrong(H); if (w) { log.wrong = w.actions; ev = w.events; } }
      if (!ev) { const id = stepGood(H); if (!id) { log.stuck = true; break; } ev = drain(H); }
      log.attempts.push(...ATT(ev).filter((a) => a.levelId === lvId));
      const lc = ev.find((e) => e.type === 'level_completed' && e.payload.levelId === lvId);
      if (lc) { log.completed = lc.payload; break; }
    }
    return log;
  }
  const ids = (atts) => [...new Set(atts.map((a) => a.taskId))];
  const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

  // ---- tam doğru oynanış: kayıtlar
  const out = { levels: LEVELS.map((l, i) => ({ i, id: l.id, phase: l.phase })), mastery: [], remeasure: [], locked: [], equiv: [], choices: [], reps: [], exam: [], notes: [] };
  const H = kernel(seed);
  let prev = H.api.snapshot(); let curLv = lvOf(H)?.id; let steps = 0; const seenSig = new Set();
  const multi = []; const numPending = {}; const pairs = [];
  const addRep = (snap, sig, lv) => { if (!seenSig.has(sig) && out.reps.length < 28) { seenSig.add(sig); out.reps.push({ sig, level: lv, snap }); } };
  addRep(prev, 'start', curLv);
  while (H.api.status() === 'playing' && steps < 60000) {
    const lv = lvOf(H); const kind = kindOf(H); const L = legal(H); const good = goodSet(H);
    const sig = `${INDEP.has(lv?.phase) ? 'I' : 'G'}|${kind}|${[...new Set(L.filter((a) => !a.idle).map((a) => prefix(a.id)))].sort().join(',')}`;
    addRep(prev, sig, lv?.id);
    // seçenek grubu (≥3, tek doğru): uzunluk ipucu için
    const groups = {};
    for (const a of L) if (!a.idle) (groups[prefix(a.id)] ||= []).push(a.id);
    for (const g of Object.values(groups)) {
      const goods = g.filter((x) => good.has(x));
      if (g.length >= 3 && goods.length === 1 && !/^(key|focus|slice|goto|digit|num)/.test(g[0])) out.choices.push({ level: lv?.id, ids: g, good: goods[0], snap: prev });
    }
    const id = stepGood(H); if (!id) { out.notes.push(`çözücü ${lv?.id} içinde takıldı (adım ${steps})`); break; }
    steps++;
    const ev = drain(H); const atts = ATT(ev);
    if (atts.length >= 2 && multi.length < 40) multi.push({ snap: prev, action: id, atts });
    for (const a of atts) {
      const m = /^(.*)num$/.exec(a.stepId); const d = /^(.*)den$/.exec(a.stepId);
      if (a.correct && m && /^\d+$/.test(a.response)) numPending[a.taskId + '|' + m[1]] = { snap: prev, action: id, stepId: a.stepId, v: Number(a.response), level: a.levelId, taskId: a.taskId };
      if (a.correct && d && /^\d+$/.test(a.response)) {
        const p = numPending[a.taskId + '|' + d[1]];
        if (p && pairs.length < 30) pairs.push({ num: p, den: { snap: prev, action: id, stepId: a.stepId, v: Number(a.response), same: p.action === id && p.snap === prev } });
      }
    }
    if (ev.some((e) => e.type === 'level_started')) curLv = lvOf(H)?.id;
    prev = H.api.snapshot();
  }
  out.steps = steps; out.finished = H.api.status();
  if (out.finished !== 'playing') out.reps.push({ sig: 'end', level: 'son', snap: H.api.snapshot() });
  if (out.choices.length > 80) { const k = Math.ceil(out.choices.length / 80); out.choicesTotal = out.choices.length; out.choices = out.choices.filter((_, i) => i % k === 0); }

  // ---- 1 + 2: ustalık ve tekrar ölçüm (bağımsız aşama seviyeleri)
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  LEVELS.forEach((lv, li) => {
    if (!INDEP.has(lv.phase)) return;
    const Hc = kernel(seed); if (!jump(Hc, li)) { out.notes.push(`${lv.id}: jumpTo yok/başarısız`); return; }
    const clean = playLevel(Hc, li);
    const He = kernel(seed); jump(He, li);
    const err = playLevel(He, li, { wrong: true });
    const cleanIds = ids(clean.attempts); const errIds = ids(err.attempts);
    const markClean = markOf(Hc.S, lv.id, cleanIds); const markErr = markOf(He.S, lv.id, errIds);
    const errAtt = err.attempts.find((a) => !a.correct);
    out.mastery.push({ level: lv.id, phase: lv.phase, tasks: cleanIds.length, injected: err.wrong, errTask: errAtt?.taskId, errCode: errAtt?.errorCode,
      cleanCompleted: clean.completed, errCompleted: err.completed, markClean, markErr, lvClean: lvMark(Hc.S, lv.id), lvErr: lvMark(He.S, lv.id), unlockedClean: Hc.S.unlocked, unlockedErr: He.S.unlocked });
    // onarım sonrası yeniden ölçüm: aynı seviyeyi yeniden aç → görev kimlikleri
    let again = [];
    if (err.wrong) { jump(He, li); again = ids(playLevel(He, li).attempts); }
    const Hs = kernel(seed + 7); jump(Hs, li); const seedIds = ids(playLevel(Hs, li).attempts);
    out.remeasure.push({ level: lv.id, cleanIds, errIds, again, seedIds, autoRetest: errIds.some((t) => !cleanIds.includes(t)),
      sameAgain: again.length > 0 && sameSet(again, cleanIds), seedVaries: !sameSet(seedIds, cleanIds), injected: !!err.wrong });
  });

  // ---- 3: kilitlenen yanlış ara cevap (çok alanlı tek denetim)
  function typeValues(Hx, values) {
    for (const [fid, v] of Object.entries(values)) {
      if (isLegal(Hx, `focus-${fid}`)) { Hx.api.step(`focus-${fid}`); drain(Hx); }
      else if (Hx.S.focus !== undefined && Hx.S.focus !== fid) return false;
      for (let k = 0; k < 6 && isLegal(Hx, 'key-del'); k++) { Hx.api.step('key-del'); drain(Hx); }
      for (const ch of String(v)) { if (!isLegal(Hx, `key-${ch}`)) return false; Hx.api.step(`key-${ch}`); drain(Hx); }
    }
    return true;
  }
  let probes = 0, unsupported = 0;
  for (const m of multi) {
    const nums = m.atts.filter((a) => /^\d+$/.test(String(a.response)));
    if (nums.length < 2) continue;
    const clean = Object.fromEntries(nums.map((a) => [a.stepId, Number(a.response)]));
    for (let i = 0; i < Math.min(2, nums.length - 1); i++) {
      const fi = nums[i].stepId; const w = clean[fi] + 1;
      // bağımlı alanlar yanlış değere "tutarlı" yazılır: toplamsal (n1+n2) ve çarpımsal (k·n) yayılım
      for (const mode of ['add', 'mul']) {
      const values = { [fi]: w };
      for (let j = i + 1; j < nums.length; j++) {
        const c = clean[nums[j].stepId];
        const v = mode === 'add' ? c + (w - clean[fi]) : clean[fi] ? (c * w) / clean[fi] : NaN;
        if (Number.isInteger(v) && v >= 0) values[nums[j].stepId] = v;
      }
      const Hx = kernel(seed); restore(Hx, m.snap);
      if (!typeValues(Hx, values) || !isLegal(Hx, m.action)) { unsupported++; continue; }
      probes++;
      Hx.api.step(m.action); const a2 = ATT(drain(Hx));
      const wrongI = a2.find((a) => a.stepId === fi && !a.correct);
      const accepted = a2.filter((a) => a.correct && a.stepId !== fi && values[a.stepId] !== undefined && values[a.stepId] !== clean[a.stepId]);
      if (!wrongI || !accepted.length) continue;
      const taskId = a2[0].taskId; const later = []; let done = false;
      for (let k = 0; k < 400; k++) {
        const id = stepGood(Hx); if (!id) break; const ev = drain(Hx); const at = ATT(ev);
        later.push(...at.filter((a) => a.taskId === taskId));
        if (at.some((a) => a.taskId !== taskId) || ev.some((e) => e.type === 'level_completed' || e.type === 'served')) { done = true; break; }
      }
      for (const acc of accepted) if (!later.some((x) => x.stepId === acc.stepId) && !out.locked.some((x) => x.taskId === taskId && x.lockedField === acc.stepId)) {
        out.locked.push({ level: m.atts[0].levelId, taskId, wrongField: fi, wrongValue: w, lockedField: acc.stepId, lockedValue: values[acc.stepId], correctValue: clean[acc.stepId], taskFinished: done, mode });
      }
      }
    }
  }
  out.lockedProbe = { probes, unsupported, multiChecks: multi.length };

  // ---- 4: eşdeğer kesir cevabı (a/b yerine a:g / b:g)
  for (const p of pairs) {
    const a = p.num.v, b = p.den.v, g = gcd(a, b); if (g <= 1) continue;
    const Hx = kernel(seed); restore(Hx, p.num.snap);
    const vals = { [p.num.stepId]: a / g }; if (p.den.same) vals[p.den.stepId] = b / g;
    if (!typeValues(Hx, vals) || !isLegal(Hx, p.num.action)) { out.equiv.push({ ...strip(p), probe: 'unsupported' }); continue; }
    Hx.api.step(p.num.action); let at = ATT(drain(Hx));
    let numOk = at.find((x) => x.stepId === p.num.stepId)?.correct; let denOk = p.den.same ? at.find((x) => x.stepId === p.den.stepId)?.correct : undefined;
    if (numOk && !p.den.same) {
      for (let k = 0; k < 6 && denOk === undefined; k++) {
        const snap = Hx.api.snapshot();
        if (typeValues(Hx, { [p.den.stepId]: b / g }) && isLegal(Hx, p.den.action)) { Hx.api.step(p.den.action); denOk = ATT(drain(Hx)).find((x) => x.stepId === p.den.stepId)?.correct; break; }
        restore(Hx, snap); if (!stepGood(Hx)) break; drain(Hx);
      }
    }
    out.equiv.push({ ...strip(p), reduced: `${a / g}/${b / g}`, numOk: !!numOk, denOk, accepted: !!numOk && denOk !== false, whole: a % b === 0 });
  }
  function strip(p) { return { level: p.num.level, taskId: p.num.taskId, fields: `${p.num.stepId}/${p.den.stepId}`, answer: `${p.num.v}/${p.den.v}` }; }

  // ---- 11: sınav seviyeleri için anlık görüntü + iyi eylemler
  LEVELS.forEach((lv, li) => {
    if (lv.phase !== 'exam' && lv.phase !== 'assessment') return;
    const He = kernel(seed); if (!jump(He, li)) return;
    out.exam.push({ level: lv.id, snap: He.api.snapshot(), good: [...goodSet(He)], hintLegal: legal(He).filter((a) => /hint|ipucu/i.test(a.id)).map((a) => a.id) });
  });
  return out;
}

// DOM ölçümü (denetim 6–8 ve 11): görünür eyleme düğmeleri, taşma, örtüşme, kırpılma, can/kalp sayaçları.
export function domProbe() {
  const vw = innerWidth, vh = innerHeight;
  const vis = (el) => {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const cs = getComputedStyle(el); if (cs.pointerEvents === 'none') return false;
    const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0;
  };
  const name = (el) => el.dataset.gaAction || (el.id && `#${el.id}`) || `${el.tagName.toLowerCase()}:"${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)}"`;
  const acts = [...document.querySelectorAll('[data-ga-action],button,[role="button"],input,select,textarea,a[href]')].filter(vis)
    .filter((el, _, arr) => !arr.some((o) => o !== el && o.contains(el) && o.matches('[data-ga-action],button,[role="button"]')));
  const small = [], out = [], occluded = [], clipped = [], overlaps = [], labels = [];
  const R = acts.map((el) => el.getBoundingClientRect());
  acts.forEach((el, i) => {
    const b = R[i];
    if (Math.min(b.width, b.height) < 47.5) small.push(`${name(el)} ${Math.round(b.width)}×${Math.round(b.height)}`);
    if (b.left < -0.5 || b.top < -0.5 || b.right > vw + 0.5 || b.bottom > vh + 0.5) out.push(`${name(el)} [${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}]`);
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (!/(hidden|clip|auto|scroll)/.test(cs.overflow + cs.overflowX + cs.overflowY)) continue;
      const pb = p.getBoundingClientRect();
      if (b.left < pb.left - 1 || b.top < pb.top - 1 || b.right > pb.right + 1 || b.bottom > pb.bottom + 1) {
        clipped.push(`${name(el)} kesik (${/(auto|scroll)/.test(cs.overflow + cs.overflowY) ? 'kaydırma gerekir' : 'gizli taşma'}: ${p.id ? '#' + p.id : p.className || p.tagName})`); break;
      }
    }
    const cx = Math.min(vw - 1, Math.max(0, b.left + b.width / 2)), cy = Math.min(vh - 1, Math.max(0, b.top + b.height / 2));
    const hit = document.elementFromPoint(cx, cy);
    if (hit && !el.contains(hit) && !hit.contains(el)) occluded.push(`${name(el)} ← ${hit.id ? '#' + hit.id : (hit.className && String(hit.className).slice(0, 30)) || hit.tagName}`);
    for (let j = i + 1; j < acts.length; j++) {
      const c = R[j]; const ix = Math.min(b.right, c.right) - Math.max(b.left, c.left), iy = Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top);
      if (ix > 1 && iy > 1 && !el.contains(acts[j]) && !acts[j].contains(el)) overlaps.push(`${name(el)} ∩ ${name(acts[j])} (${Math.round(ix)}×${Math.round(iy)})`);
    }
  });
  // metin etiketleri: kırpılma / ekrandan taşma / eylem düğmesini örtme
  const leaves = [...document.body.querySelectorAll('*')].filter((el) => el.childElementCount === 0 && (el.textContent || '').trim().length > 1 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  for (const el of leaves) {
    const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
    const cs = getComputedStyle(el); const t = el.textContent.trim().slice(0, 30);
    if (/(hidden|clip)/.test(cs.overflow + cs.overflowX) && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)) labels.push(`"${t}" metni kırpılıyor`);
    else if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) labels.push(`"${t}" … ile kesik`);
    if (b.right > vw + 1 || b.bottom > vh + 1 || b.left < -1 || b.top < -1) labels.push(`"${t}" ekran dışına taşıyor`);
    if (acts.some((a) => a.contains(el))) continue;
    for (let i = 0; i < acts.length; i++) {
      const c = R[i]; const ix = Math.min(b.right, c.right) - Math.max(b.left, c.left), iy = Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top);
      if (ix > 4 && iy > 4) {
        const hit = document.elementFromPoint(Math.max(c.left, b.left) + ix / 2, Math.max(c.top, b.top) + iy / 2);
        if (hit === el || el.contains(hit)) labels.push(`"${t}" etiketi ${name(acts[i])} düğmesini örtüyor`);
      }
    }
  }
  // can/kalp/hayat sayacı
  const lives = [...document.querySelectorAll('[id],[class],img')].filter((el) => el.checkVisibility()).filter((el) => {
    const s = `${el.id} ${typeof el.className === 'string' ? el.className : ''} ${el.getAttribute('src') || ''} ${el.getAttribute('alt') || ''}`;
    return /(heart|kalp|lives|\blife\b|\bcan(lar)?\b)/i.test(s) || /[❤♥💔]/u.test(el.childElementCount ? '' : el.textContent || '');
  }).map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className).split(' ')[0] || ''}${el.getAttribute('src') ? ' src=' + el.getAttribute('src').split('/').pop() : ''}`);
  const canvases = [...document.querySelectorAll('canvas')].filter((c) => c.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  const canvasArea = canvases.reduce((s, c) => { const b = c.getBoundingClientRect(); return s + Math.max(0, Math.min(b.right, vw) - Math.max(b.left, 0)) * Math.max(0, Math.min(b.bottom, vh) - Math.max(b.top, 0)); }, 0) / (vw * vh);
  return { n: acts.length, small, out, occluded, clipped, overlaps, labels: [...new Set(labels)], lives: [...new Set(lives)], canvasArea };
}

