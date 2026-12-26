// L12–L17 ve MEB masası: araç seçimi, defter denetimi, vinç yükü, eşit hacim, banyo, kavanoz. Saf kurallar, DOM yok.
// Her iş: seq (adımlar), actions, apply, good. ctx: { check(stepId, yanıt, hataKodu) → doğruysa true, advance() }.
(() => {
  'use strict';
  const range = n => [...Array(n).keys()];
  const flags = ['flag-float', 'flag-stay', 'flag-sink'];
  const pad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', ','].map(k => 'key-' + k);
  const num = t => t === '' || t === ',' ? NaN : Number(t.replace(',', '.'));
  const show = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const typed = (s, goal) => s.input === goal ? 'check' : goal.startsWith(s.input) ? 'key-' + goal[s.input.length] : 'key-del';
  function type(s, k) {
    const ch = k.slice(4);
    if (ch === 'del') s.input = s.input.slice(0, -1);
    else if (s.input.length < 6 && !(ch === ',' && s.input.includes(','))) s.input += ch;
  }
  const total = s => (s.job.blocks || []).reduce((a, b) => a + b, 0);
  const fills = s => s.job.fill || [0, 0, 0];
  const place = (m, v) => m / v < 1 ? 'float' : m === v ? 'stay' : 'sink';
  // Cismin bir sıvıdaki yeri (yoğunluklar tam sayı oranıyla kıyaslanır).
  const inLiquid = (o, l) => o.m * l.v < l.m * o.v ? 'float' : o.m * l.v === l.m * o.v ? 'stay' : 'sink';

  // L12: çubuk kararında yanılınca düzeneğe başka bir cisim gelir (yeni veri); doğru hamle onun suda ne yaptığına bakılarak bulunur.
  // Sırayla dört cisim: “öbür düğmeye bas” ezberi işlemez. Eski kayıttaki doğru/yanlış işareti 1/0 sayılır.
  const piece = (s, q) => { const list = [q, q.alt, ...(q.more || [])], n = (Number(s.job.alt) || 0) % list.length; return n ? { ...q, ...list[n] } : q; };
  // L15: yanlış yere konunca başka bir kap ikiye katlanır (yeni durum); deneme cezasızdır.
  const doubled = (s, q) => (q.double + (s.job.tries || 0)) % 3;
  const slotOf = (s, q) => q.order.indexOf(doubled(s, q));
  // L17: yanlış bırakıştan sonra başka bir boncuk takımı gelir.
  const setsOf = q => [q.beads, q.beads2, ...(q.more || [])];
  const beadsOf = (s, q) => setsOf(q)[s.job.set || 0];
  // L13: çocuğun yazdığı değer gerçek silindirde/tankta denenir; tutmuyorsa gözle görülür.
  const fits = (s, q) => q.cell === 'place' ? s.job.fix === q.fix : Math.abs(s.job.fix - q.fix) < .006;

  // L18: kutu = gövde (+ varsa yük) + takılan modüller. “İndirmeden bil” görevinde kutu hazır gelir ve sırayla değişir.
  const sets = q => [q.start, ...(q.more || [])];
  const boxOf = (s, q) => q.way === 'bpredict' ? sets(q)[(s.job.set || 0) % sets(q).length] : s.job.box || q.start || [];
  const boxSum = (q, list) => list.reduce((a, i) => ({ m: a.m + q.parts[i].m, v: a.v + q.parts[i].v }), { m: q.base.m + (q.cargo?.m || 0), v: q.base.v + (q.cargo?.v || 0) });
  const boxMeets = (q, o) => inLiquid(o, q.liquid) === q.goal && (!q.also || inLiquid(o, q.also.liquid) === q.also.goal);
  const count = (list, i) => list.filter(x => x === i).length;
  // Kutudaki dizilim: aynı modüller yan yana, eni hacmiyle orantılı (10 cm³ = 0,3). Sahne ve düğmeler aynı yerleri kullanır.
  const wide = p => p.mat === 'water' ? .2 : .03 * p.v;
  function layout(q, list) {
    let x = -list.reduce((a, i) => a + wide(q.parts[i]), 0) / 2;
    return [...new Set(list)].sort().map(i => { const n = count(list, i), from = x; x += n * wide(q.parts[i]); return { i, n, from, to: x }; });
  }
  // Kurulabilecek bütün modül kümeleri; “tek değişiklik” görevinde yalnız bir ekleme ya da çıkarma.
  function builds(q) {
    const out = [], tops = q.parts.map((p, i) => q.only === 'remove' ? count(q.start, i) : p.n);
    const walk = (list, from) => {
      out.push([...list]);
      if (list.length < q.slots) for (let i = from; i < q.parts.length; i++) if (count(list, i) < tops[i]) walk([...list, i], i);
    };
    walk([], 0);
    const off = list => q.parts.reduce((a, p, i) => a + Math.abs(count(list, i) - count(q.start || [], i)), 0);
    return q.oneChange ? out.filter(l => off(l) <= 1) : out;
  }
  // “En hafif” / “en küçük” istenen görevlerde hedefi sağlayan kutular arasındaki en küçük değer.
  const least = q => Math.min(...builds(q).map(l => boxSum(q, l)).filter(o => boxMeets(q, o)).map(o => o[q.least]));
  const boxOk = (q, o) => boxMeets(q, o) && (!q.least || o[q.least] === least(q));
  // Hedefi sağlayan, şimdiki kutuya en yakın modül kümesi (çözüm yolu ve denetim için).
  function boxGoal(s, q) {
    const now = boxOf(s, q), off = list => q.parts.reduce((a, p, i) => a + Math.abs(count(list, i) - count(now, i)), 0);
    return builds(q).filter(l => boxOk(q, boxSum(q, l))).sort((a, b) => off(a) - off(b))[0];
  }
  // L19: kovadaki sıvı (tuz kaşığı 1 cm³’ü 0,1 g ağırlaştırır) ve içinde kalan türler.
  // Sofra tuzu suda sınırsız çözünmez: en çok iki kaşık (1 cm³ = 1,2 g); fazlası dibe çöker.
  const SALT_MAX = 2;
  const salty = n => ({ name: 'Tuzlu su', m: 10 + n, v: 10, color: '#27b36a' });
  // Seçilmiş ama daha dökülmemiş sıvı.
  const nextLiquid = (s, q) => !s.job.next ? null : s.job.next.salt ? salty(s.job.next.salt) : q.liquids[s.job.next.liq];
  const sieveLiquid = (s, q) => s.job.liq == null ? null : s.job.salt ? salty(s.job.salt) : q.liquids[s.job.liq];
  const left = (s, q) => q.kinds.map((k, i) => i).filter(i => !(s.job.out || []).includes(i));
  const floating = (q, list, l) => list.filter(i => inLiquid(q.kinds[i], l) === 'float');
  const lightest = (q, list) => list.reduce((x, y) => q.kinds[x].m * q.kinds[y].v <= q.kinds[y].m * q.kinds[x].v ? x : y);
  // Bu sıvılardan biri (tuzlu karışımlar dahil) kalanları ikiye ayırabiliyor mu?
  const separable = (q, rest) => [...q.liquids, ...(q.salt ? [1, SALT_MAX].map(salty) : [])].some(l => { const up = floating(q, rest, l).length; return up > 0 && up < rest.length; });
  // Tek kepçede istenen küme: genelde yalnız en hafif tür; “dipte bırak” görevinde o tür dışındaki her şey.
  const wanted = (q, rest, up) => q.keep === undefined ? up.length === 1 : up.length === rest.length - 1 && !up.includes(q.keep);
  // Arkadaşın planında karışımı bozan ilk döküm (yoksa plan tutar).
  function planFail(q, plan) {
    let rest = q.kinds.map((k, i) => i);
    for (let n = 0; n < plan.length; n++) { const up = floating(q, rest, q.liquids[plan[n]]); if (up.length !== 1) return n; rest = rest.filter(i => i !== up[0]); }
    return 'ok';
  }
  const planOf = (s, q) => q.plans[(s.job.set || 0) % q.plans.length];
  // “Dökmeden bil”: sırayla değişen sıvı.
  const askOf = (s, q) => q.liquids[(s.job.set || 0) % q.liquids.length];

  const JOBS = {
    box: {
      seq: ['bbuild', 'blabel', 'observe'],
      actions(s, q) {
        if (s.step === 'bpredict') return ['flag-float', 'flag-stay', 'flag-sink', ...(s.flag ? ['let'] : [])];
        const box = boxOf(s, q);
        if (s.step === 'blabel') return [...pad, ...(s.input ? ['check'] : []), 'open'];
        const locked = q.oneChange && s.job.box;
        return [...(locked || q.only === 'remove' || box.length >= q.slots ? [] : q.parts.map((p, i) => count(box, i) < p.n ? 'part-' + i : null).filter(Boolean)),
          ...(locked ? [] : [...new Set(box)].sort().map(i => 'take-' + i)), ...(s.job.changed ? ['seal'] : []), ...(s.job.box ? ['redo'] : [])];
      },
      apply(s, q, k, ctx) {
        const [a, b] = k.split('-'), box = boxOf(s, q);
        if (s.step === 'bpredict') {
          if (a === 'flag') { s.flag = b; s.job.seen = null; return true; }
          if (k !== 'let' || !s.flag) return false;
          const sum = boxSum(q, box), r = inLiquid(sum, q.liquid);
          s.job.seen = { box, ...sum, r, guess: s.flag };
          if (ctx.check('bpredict', s.flag, s.flag === r ? null : 'E_BOX_PREDICT')) ctx.advance();
          else { s.job.set = (s.job.set || 0) + 1; s.flag = null; }
          return true;
        }
        if (s.step === 'bbuild') {
          if (a === 'part') { s.job.box = [...box, Number(b)]; s.job.changed = true; s.job.test = null; return true; }
          if (a === 'take') { const at = box.lastIndexOf(Number(b)); s.job.box = box.filter((x, k) => k !== at); s.job.changed = true; s.job.test = null; return true; }
          if (k === 'redo') { s.job = {}; return true; }
          if (k === 'seal' && s.job.changed) { s.step = 'blabel'; s.job.field = 0; s.job.miss = 0; s.input = ''; return true; }
          return false;
        }
        // Etiket: suya indirmeden önce toplam kütle ve toplam hacim yazılır. Yazım hatası cezasızdır.
        if (a === 'key') { type(s, k); return true; }
        if (k === 'open') { s.step = 'bbuild'; s.input = ''; return true; }
        if (k !== 'check') return false;
        const sum = boxSum(q, box), field = s.job.field;
        if (Math.abs(num(s.input) - (field ? sum.v : sum.m)) > .006) { s.job.miss++; s.err = 'E_BOX_LABEL'; s.input = ''; return true; }
        s.input = ''; s.job.miss = 0;
        if (!field) { s.job.field = 1; return true; }
        const r = inLiquid(sum, q.liquid), r2 = q.also && inLiquid(sum, q.also.liquid), meets = boxMeets(q, sum);
        const rank = { float: 0, stay: 1, sink: 2 };
        s.job.test = { ...sum, r, r2 }; s.job.changed = false;
        const code = boxOk(q, sum) ? null : meets ? 'E_BOX_NOTLEAST' : q.also ? 'E_BOX_BETWEEN' : rank[r] > rank[q.goal] ? 'E_BOX_HEAVY' : 'E_BOX_LIGHT';
        if (ctx.check('box', sum.m + ' g / ' + sum.v + ' cm³', code)) ctx.advance();
        else s.step = 'bbuild';
        return true;
      },
      good(s, q) {
        const sum = boxSum(q, boxOf(s, q));
        if (s.step === 'bpredict') { const r = inLiquid(sum, q.liquid); return s.flag === r ? 'let' : 'flag-' + r; }
        if (s.step === 'blabel') return typed(s, show(s.job.field ? sum.v : sum.m));
        const want = boxGoal(s, q), box = boxOf(s, q);
        const extra = box.findIndex((x, k) => count(box.slice(0, k + 1), x) > count(want, x));
        const missing = want.find((x, k) => count(want.slice(0, k + 1), x) > count(box, x));
        if (q.oneChange && s.job.box && (extra >= 0 || missing !== undefined)) return 'redo';
        if (extra >= 0) return 'take-' + box[extra];
        return missing !== undefined ? 'part-' + missing : s.job.changed ? 'seal' : box.length ? 'take-' + box[0] : 'part-0';
      }
    },
    sieve: {
      seq: ['sieve', 'observe'],
      actions(s, q) {
        if (s.step === 'spick') return [...q.kinds.map((k, i) => 'kind-' + i), 'pour'];
        if (s.step === 'splan') return [...planOf(s, q).map((x, n) => 'step-' + n), 'step-ok'];
        const used = s.job.used || [], full = q.pours && used.length >= q.pours, next = s.job.next;
        return [...(full ? [] : q.liquids.map((x, i) => q.once && used.includes(i) ? null : 'jug-' + i).filter(Boolean)),
          ...(q.salt && !next && s.job.liq === 0 && !s.job.full ? ['salt'] : []),
          ...(next ? [...left(s, q).map(i => 'kind-' + i), 'pour'] : s.job.liq != null ? ['skim'] : []), 'cannot', ...(q.once && used.length ? ['redo'] : [])];
      },
      apply(s, q, k, ctx) {
        const [a, b] = k.split('-');
        if (s.step === 'spick') {
          if (a === 'kind') { const i = Number(b), p = s.job.picked || []; s.job.picked = p.includes(i) ? p.filter(x => x !== i) : [...p, i]; s.job.seen = null; return true; }
          if (k !== 'pour') return false;
          const l = askOf(s, q), picked = s.job.picked || [], up = floating(q, q.kinds.map((x, i) => i), l);
          const miss = q.kinds.map((x, i) => i).find(i => picked.includes(i) !== up.includes(i));
          s.job.seen = { set: s.job.set || 0, up, picked }; s.job.bad = miss ?? null;
          if (ctx.check('spick', l.name + ' → ' + (picked.map(i => q.kinds[i].name).join(' + ') || 'hiçbiri'), miss === undefined ? null : 'E_SIEVE_PREDICT')) ctx.advance();
          else { s.job.set = (s.job.set || 0) + 1; s.job.picked = []; }
          return true;
        }
        if (s.step === 'splan') {
          if (a !== 'step') return false;
          const plan = planOf(s, q), fail = planFail(q, plan), said = b === 'ok' ? 'ok' : Number(b);
          s.job.seen = { set: s.job.set || 0, plan, fail, said };
          let rest = q.kinds.map((x, i) => i);
          for (let n = 0; n < (fail === 'ok' ? plan.length : fail); n++) rest = rest.filter(i => !floating(q, rest, q.liquids[plan[n]]).includes(i));
          s.job.bad = fail === 'ok' ? rest[0] ?? lightest(q, q.kinds.map((x, i) => i)) : lightest(q, rest);
          if (ctx.check('splan', String(b), said === fail ? null : 'E_SIEVE_PLAN')) ctx.advance();
          else s.job.set = (s.job.set || 0) + 1;
          return true;
        }
        // Sürahi ya da kaşık yalnız seçer; dökmeden önce yüzecek türler işaretlenir.
        if (a === 'jug') { s.job.next = { liq: Number(b), salt: 0 }; s.job.mark = []; s.job.last = null; return true; }
        if (k === 'salt') {
          if ((s.job.salt || 0) >= SALT_MAX) { s.job.full = true; return true; } // doymuş: bir şey değişmez
          s.job.next = { liq: s.job.liq, salt: (s.job.salt || 0) + 1 }; s.job.mark = []; s.job.last = null; return true;
        }
        if (k === 'redo') { s.job = { out: s.job.out }; return true; }
        const rest = left(s, q);
        if (a === 'kind') { const i = Number(b), m = s.job.mark || []; s.job.mark = m.includes(i) ? m.filter(x => x !== i) : [...m, i]; return true; }
        if (k === 'pour') {
          if (!s.job.next) return false;
          const to = s.job.next, mark = s.job.mark || [];
          if (!to.salt) s.job.used = [...(s.job.used || []), to.liq];
          s.job.liq = to.liq; s.job.salt = to.salt; s.job.next = null; s.job.full = false; s.job.pours = (s.job.pours || 0) + 1;
          const l = sieveLiquid(s, q), up = floating(q, rest, l), miss = rest.find(i => mark.includes(i) !== up.includes(i));
          s.job.bad = miss ?? null;
          ctx.check('sieve', l.name + ' · ' + (mark.map(i => q.kinds[i].name).join(' + ') || 'hiçbiri') + ' yüzer', miss === undefined ? null : 'E_SIEVE_MARK');
          return true;
        }
        if (k === 'cannot') {
          const ok = !separable(q, rest);
          s.job.bad = ok ? null : lightest(q, rest); s.job.said = ok; s.job.next = null;
          if (ctx.check('sieve', 'bu sıvılarla ayrılamaz', ok ? null : 'E_SIEVE_CAN')) ctx.advance();
          return true;
        }
        if (k !== 'skim' || s.job.liq == null || s.job.next) return false;
        const l = sieveLiquid(s, q), up = floating(q, rest, l), ok = wanted(q, rest, up);
        // Yanlış kepçede karışan parçalar kovaya geri döner; tek sorulacak tür, karışan ya da kalkmayan türdür.
        s.job.bad = ok ? null : q.keep !== undefined ? (up.includes(q.keep) ? q.keep : lightest(q, rest.filter(i => i !== q.keep && !up.includes(i)))) : up.length ? up[up.length - 1] : lightest(q, rest);
        s.job.last = up.length; s.job.tried = { n: (s.job.tried?.n || 0) + 1, up, liq: s.job.liq, ok };
        if (ok) s.job.out = [...(s.job.out || []), ...up];
        else if (q.once) { s.job.liq = null; s.job.used = []; }
        const code = ok ? null : q.keep !== undefined ? 'E_SIEVE_KEEP' : up.length ? 'E_SIEVE_MIX' : 'E_SIEVE_NONE';
        if (ctx.check('sieve', l.name + ' → ' + (up.map(i => q.kinds[i].name).join(' + ') || 'boş'), code) && left(s, q).length === 1) ctx.advance();
        return true;
      },
      good(s, q) {
        if (s.step === 'spick') {
          const up = floating(q, q.kinds.map((x, i) => i), askOf(s, q)), picked = s.job.picked || [];
          const i = q.kinds.map((x, n) => n).find(n => picked.includes(n) !== up.includes(n));
          return i === undefined ? 'pour' : 'kind-' + i;
        }
        if (s.step === 'splan') return 'step-' + planFail(q, planOf(s, q));
        const rest = left(s, q), want = lightest(q, rest), used = s.job.used || [], l = sieveLiquid(s, q);
        if (!separable(q, rest)) return 'cannot';
        const fits = l => { const up = floating(q, rest, l); return wanted(q, rest, up) && (q.keep !== undefined || up[0] === want); };
        if (s.job.next) {
          const up = floating(q, rest, nextLiquid(s, q)), mark = s.job.mark || [], i = rest.find(n => mark.includes(n) !== up.includes(n));
          return i === undefined ? 'pour' : 'kind-' + i;
        }
        if (l && fits(l)) return 'skim';
        const jug = q.liquids.findIndex((x, i) => (!q.once || !used.includes(i)) && fits(x));
        if (jug >= 0 && (!q.pours || used.length < q.pours)) return 'jug-' + jug;
        if (q.salt) return s.job.liq === 0 ? 'salt' : 'jug-0';
        return 'redo';
      }
    },
    tool: {
      seq: ['tvessel', 'twater', 'tdip', 'tpush', 'tread', 'observe'],
      actions: s => ({ tvessel: () => range(3).map(i => 'vessel-' + i), twater: () => range(3).map(i => 'water-' + i), tdip: () => ['dip'], tpush: () => ['push-rod', 'push-read'],
        tread: () => [...pad, ...(s.input ? ['check'] : [])] })[s.step](),
      apply(s, q, k, ctx) {
        const [a, b] = k.split('-'), x = piece(s, q);
        if (a === 'vessel') {
          const i = Number(b), c = q.vessels[i];
          s.job.vessel = s.job.tried = i;
          const code = c.width < q.width ? 'E_TOOL_FIT' : c.cap < c.cover + q.max ? 'E_TOOL_SMALL' : null;
          if (ctx.check('tvessel', c.cap + ' cm³ kap', code)) ctx.advance(); else s.job.vessel = null;
          return true;
        }
        if (a === 'water') {
          const w = q.waters[Number(b)];
          s.job.water = Number(b);
          const code = w < q.cover ? 'E_TOOL_COVER' : w > q.vessels[q.vessel].cap - q.max ? 'E_TOOL_OVER' : null;
          if (ctx.check('twater', w + ' cm³', code)) ctx.advance(); else s.job.water = null;
          return true;
        }
        if (k === 'dip') { ctx.advance(); return true; }
        // Yüzen cisim bastırılmadan okunmaz; batan cisme çubuk sokulursa çubuğun hacmi de eklenir.
        if (a === 'push') {
          s.job.push = b;
          const code = b === 'read' && x.result === 'float' ? 'E_TOOL_DIP' : b === 'rod' && x.result !== 'float' ? 'E_TOOL_ROD' : null;
          if (ctx.check('tpush', b, code)) ctx.advance(); else { s.job.push = null; s.job.alt = (Number(s.job.alt) || 0) + 1; }
          return true;
        }
        if (a === 'key') { type(s, k); return true; }
        if (k === 'check') {
          const n = num(s.input);
          if (ctx.check('tread', s.input, n === x.v ? null : 'E_TOOL_READ')) ctx.advance(); else s.input = '';
          return true;
        }
        return false;
      },
      good: (s, q) => ({ tvessel: () => 'vessel-' + q.vessel, twater: () => 'water-' + q.water, tdip: () => 'dip', tpush: () => piece(s, q).result === 'float' ? 'push-rod' : 'push-read',
        tread: () => typed(s, show(piece(s, q).v)) })[s.step]()
    },
    audit: {
      seq: ['arow', 'acell', 'afix', 'atest', 'observe'],
      actions: (s, q) => ({ arow: () => range(4).map(i => 'row-' + i), acell: () => ['cell-v', 'cell-d', 'cell-place'],
        afix: () => q.cell === 'place' ? [...flags] : [...pad, ...(s.input ? ['check'] : [])], atest: () => s.job.tested ? ['redo'] : ['test'] })[s.step](),
      apply(s, q, k, ctx) {
        const [a, b] = k.split('-');
        if (a === 'row') {
          s.job.row = Number(b);
          if (ctx.check('arow', q.rows[Number(b)].name, Number(b) === q.row ? null : 'E_AUDIT_ROW')) ctx.advance(); else s.job.row = null;
          return true;
        }
        if (a === 'cell') { if (ctx.check('acell', b, b === q.cell ? null : 'E_AUDIT_CELL')) ctx.advance(); return true; }
        if (a === 'key') { type(s, k); return true; }
        if (a === 'flag') { s.job.fix = b; ctx.advance(); return true; }
        if (s.step === 'afix' && k === 'check') { const n = num(s.input); if (Number.isFinite(n)) { s.job.fix = n; ctx.advance(); } return true; }
        if (k === 'test') {
          s.job.tested = true;
          if (ctx.check('afix', s.job.fix, fits(s, q) ? null : 'E_AUDIT_FIX')) { s.job.tested = false; ctx.advance(); }
          return true;
        }
        if (k === 'redo') { s.step = 'afix'; s.input = ''; s.job.tested = false; delete s.job.fix; return true; }
        return false;
      },
      good: (s, q) => ({ arow: () => 'row-' + q.row, acell: () => 'cell-' + q.cell, afix: () => q.cell === 'place' ? 'flag-' + q.fix : typed(s, show(q.fix)),
        atest: () => !s.job.tested ? 'test' : 'redo' })[s.step]()
    },
    crane: {
      seq: ['build', 'observe'],
      actions: (s, q) => s.job.lifted ? ['unload'] : [...((s.job.blocks || []).length < 8 ? q.blocks.map(b => 'add-' + b) : []), ...((s.job.blocks || []).length ? ['back', 'lift'] : [])],
      apply(s, q, k, ctx) {
        s.job.blocks = s.job.blocks || [];
        if (k.startsWith('add-')) { s.job.blocks.push(Number(k.slice(4))); return true; }
        if (k === 'back') { s.job.blocks.pop(); return true; }
        if (k === 'unload') { s.job.blocks = []; s.job.lifted = false; return true; }
        if (k !== 'lift') return false;
        const got = total(s), near = x => Math.abs(got - x) < 1;
        const inverse = q.ask === 'v' ? q.m * q.d : q.v / q.d;
        const other = q.table.some(r => r.name !== q.material && near(q.ask === 'v' ? q.m / r.d : r.d * q.v));
        const code = got === q.answer ? null : near(inverse) ? 'E_INVERSE' : other ? 'E_TABLE_ROW' : 'E_LOAD';
        s.job.got = got;
        if (ctx.check('build', got + (q.ask === 'v' ? ' cm³' : ' g'), code)) ctx.advance(); else s.job.lifted = true;
        return true;
      },
      good(s, q) {
        const left = q.answer - total(s);
        if (s.job.lifted) return 'unload';
        return !left ? 'lift' : left < 0 ? 'back' : 'add-' + q.blocks.find(b => b <= left);
      }
    },
    equal: {
      seq: ['fill', 'erank', 'edouble', 'eplace', 'observe'],
      actions: s => ({
        fill: () => [...range(3).filter(i => fills(s)[i] < 70).map(i => 'fill-' + i), ...range(3).filter(i => fills(s)[i] > 0).map(i => 'drain-' + i), ...(fills(s).every(x => x > 0) ? ['weigh'] : [])],
        erank: () => [...range(3).filter(i => !(s.job.rank || []).includes(i)).map(i => 'rank-' + i), ...((s.job.rank || []).length ? ['back'] : [])],
        edouble: () => ['more'],
        eplace: () => range(3).map(i => 'gap-' + i)
      })[s.step](),
      apply(s, q, k, ctx) {
        const [a, b] = k.split('-'), i = Number(b);
        if (a === 'fill' || a === 'drain') { s.job.fill = [...fills(s)]; s.job.fill[i] = a === 'fill' ? s.job.fill[i] + 10 : 0; return true; }
        if (k === 'weigh') {
          const f = fills(s), code = new Set(f).size > 1 ? 'E_EQUAL_VOL' : f[0] !== q.line ? 'E_LINE' : null;
          if (ctx.check('fill', f.join('/') + ' cm³', code)) ctx.advance();
          return true;
        }
        if (s.step === 'erank' && k === 'back') { s.job.rank.pop(); return true; }
        if (a === 'rank') {
          s.job.rank = [...(s.job.rank || []), i];
          if (s.job.rank.length < 3) return true;
          const flip = s.job.rank.every((x, n) => x === q.order[2 - n]);
          const code = s.job.rank.every((x, n) => x === q.order[n]) ? null : flip ? 'E_EQ_FLIP' : 'E_EQ_ORDER';
          if (ctx.check('erank', s.job.rank.map(x => q.liquids[x].name).join(' / '), code)) ctx.advance(); else s.job.rank = [];
          return true;
        }
        if (k === 'more') { ctx.advance(); return true; }
        if (a === 'gap') {
          s.job.pos = i;
          if (ctx.check('eplace', i, i === slotOf(s, q) ? null : 'E_AMOUNT')) ctx.advance();
          else { s.job.tries = (s.job.tries || 0) + 1; s.job.pos = null; s.step = 'edouble'; }
          return true;
        }
        return false;
      },
      good(s, q) {
        if (s.step === 'erank') return 'rank-' + q.order[(s.job.rank || []).length];
        if (s.step === 'edouble') return 'more';
        if (s.step === 'eplace') return 'gap-' + slotOf(s, q);
        const f = fills(s), over = f.findIndex(x => x > q.line), low = f.findIndex(x => x < q.line);
        return over >= 0 ? 'drain-' + over : low >= 0 ? 'fill-' + low : 'weigh';
      }
    },
    bath: {
      seq: ['bath', 'third', 'observe'],
      actions: s => s.step === 'third' ? [...flags] : s.job.wrong ? ['empty'] : [...range(4).map(i => 'bath-' + i), ...(s.sel !== null ? ['pour'] : [])],
      apply(s, q, k, ctx) {
        const [a, b] = k.split('-');
        if (a === 'bath') { s.sel = Number(b); s.job.poured = null; return true; }
        if (k === 'empty') { s.sel = null; s.job.poured = null; s.job.wrong = false; return true; }
        if (k === 'pour') {
          const l = q.liquids[s.sel];
          const code = inLiquid(q.a, l) !== q.a.goal ? 'E_BATH_FIRST' : inLiquid(q.b, l) !== q.b.goal ? 'E_BATH_SECOND' : null;
          s.job.poured = s.sel;
          if (ctx.check('bath', l.name, code)) ctx.advance(); else { s.sel = null; s.job.wrong = true; }
          return true;
        }
        if (a === 'flag') { if (ctx.check('third', b, b === q.c.result ? null : 'E_BATH_THIRD')) { s.flag = b; ctx.advance(); } return true; }
        return false;
      },
      good: (s, q) => s.step === 'third' ? 'flag-' + q.c.result : s.job.wrong ? 'empty' : s.sel === q.answer ? 'pour' : 'bath-' + q.answer
    },
    // Kavanoz: halkada duracak boncuğu seçip bırakmak. Boncuk gerçek yerine iner; yanlışsa halkada kalmaz.
    drop: {
      seq: ['drop', 'drop2', 'observe'],
      actions: s => range(4).filter(i => !(s.job.placed || []).includes(i)).map(i => 'bead-' + i),

      apply(s, q, k, ctx) {
        if (!k.startsWith('bead-')) return false;
        const i = Number(k.slice(5)), want = q.targets[s.step === 'drop' ? 0 : 1], bead = beadsOf(s, q)[i], at = bead.rest;
        s.job.fell = null;
        if (ctx.check(s.step, bead.name, at === want ? null : at < want ? 'E_DROP_UP' : 'E_DROP_DOWN')) { s.job.placed = [...(s.job.placed || []), i]; ctx.advance(); }
        else { s.job.fell = { ...bead, i }; s.job.set = ((s.job.set || 0) + 1) % setsOf(q).length; s.job.placed = []; s.step = 'drop'; }
        return true;
      },
      good: (s, q) => 'bead-' + beadsOf(s, q).findIndex(b => b.rest === q.targets[s.step === 'drop' ? 0 : 1])
    },
    // L24 yeni durum: başka bir sıvı, silindirde okunacak hacim, yardım yok. Çocuk cismi sıvıda duracağı yere koyup bırakır;
    // her bırakıştan sonra ne olduğu ve nedeni görülür, sonra sıradaki cisim gelir.
    site: {
      seq: ['s0', 's1', 's2', 'observe'],
      actions: s => s.job.shown ? ['next'] : [...flags, ...(s.flag ? ['let'] : [])],
      apply(s, q, k, ctx) {
        const n = Number(s.step[1]), o = q.objects[n];
        if (k.startsWith('flag-') && !s.job.shown) { s.flag = k.slice(5); return true; }
        if (k === 'next' && s.job.shown) { s.job.shown = false; s.flag = null; ctx.advance(); return true; }
        if (k !== 'let' || !s.flag || s.job.shown) return false;
        const a = s.flag;
        const code = a === o.result ? null : a === place(o.m, o.v) ? 'E_SITE_WATER' : a === inLiquid({ m: o.m, v: o.after }, q.liquid) ? 'E_SITE_LAST' : 'E_SITE';
        s.job.given = [...(s.job.given || []), a];
        s.job.shown = true;
        ctx.check(s.step, o.name + ' ' + a, code);
        return true;
      },
      good: (s, q) => { const r = q.objects[Number(s.step[1])].result; return s.job.shown ? 'next' : s.flag === r ? 'let' : 'flag-' + r; }
    },
    // MEB masası: soru görseli yalnız sınıf girişiyle açılır; açılamazsa soru sayılmadan geçilir.
    meb: {
      seq: ['meb', 'observe'],
      // Görseli görünmeyen soruya cevap verilmez: ekran hazır demeden yalnız "geç" vardır.
      actions: (s, q) => window.SINK_IMAGE_READY && !window.SINK_IMAGE_READY(q) ? ['skip'] : ['meb-A', 'meb-B', 'meb-C', 'meb-D', 'skip'],
      apply(s, q, k, ctx) {
        if (k === 'skip') { ctx.skip(); return true; }
        if (!k.startsWith('meb-')) return false;
        const a = k.slice(4);
        s.job.given = a;
        ctx.check('meb', a, a === q.answer ? null : 'E_MEB');
        s.err = null; // tek cevap: sonuç gösterilir, bir daha denenmez
        ctx.advance();
        return true;
      },
      good: (s, q) => window.SINK_IMAGE_READY && !window.SINK_IMAGE_READY(q) ? 'skip' : 'meb-' + q.answer
    }
  };
  const repairs = { E_TOOL_FIT: 'tvessel', E_TOOL_SMALL: 'tvessel', E_TOOL_COVER: 'twater', E_TOOL_OVER: 'twater', E_TOOL_DIP: 'tpush', E_TOOL_ROD: 'tpush', E_TOOL_READ: 'tread',
    E_AUDIT_ROW: 'arow', E_AUDIT_CELL: 'acell', E_AUDIT_FIX: 'afix', E_INVERSE: 'build', E_TABLE_ROW: 'build', E_LOAD: 'build',
    E_EQUAL_VOL: 'fill', E_LINE: 'fill', E_EQ_FLIP: 'erank', E_EQ_ORDER: 'erank', E_AMOUNT: 'eplace',
    E_BOX_HEAVY: 'bbuild', E_BOX_LIGHT: 'bbuild', E_BOX_BETWEEN: 'bbuild', E_BOX_LABEL: 'blabel', E_BOX_NOTLEAST: 'bbuild', E_BOX_PREDICT: 'bpredict', E_SIEVE_MIX: 'sieve', E_SIEVE_NONE: 'sieve', E_SIEVE_KEEP: 'sieve', E_SIEVE_CAN: 'sieve', E_SIEVE_MARK: 'sieve', E_SIEVE_PREDICT: 'spick', E_SIEVE_PLAN: 'splan',
    E_SITE_WATER: 's0', E_SITE_LAST: 's0', E_SITE: 's0',
    E_BATH_FIRST: 'bath', E_BATH_SECOND: 'bath', E_BATH_THIRD: 'third', E_DROP_UP: 'drop', E_DROP_DOWN: 'drop', E_MEB: 'meb' };
  const own = {};
  for (const [code, step] of Object.entries(repairs)) own[code] = { tvessel: 'L12', twater: 'L12', tdip: 'L12', tpush: 'L12', tread: 'L12', arow: 'L13', acell: 'L13', afix: 'L13',
    build: 'L14', fill: 'L15', erank: 'L15', edouble: 'L15', eplace: 'L15', atest: 'L13', s0: 'L24', bbuild: 'L18', blabel: 'L18', bpredict: 'L18', sieve: 'L19', spick: 'L19', splan: 'L19', bath: 'L16', third: 'L16', drop: 'L17', drop2: 'L17', meb: 'L23' }[step];
  window.SINK_JOBS = { JOBS, repairs, own, total, fills, inLiquid, place, piece, doubled, slotOf, beadsOf, setsOf, fits, boxOf, boxSum, boxOk, sieveLiquid, nextLiquid, left, floating, planOf, askOf, separable, layout, wide };
})();
