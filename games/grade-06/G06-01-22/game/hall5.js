// Takım Menajeri — L05 “Koçun derdi” (MAT.6.5.1 a,b: araştırma gerektiren durumu ayırt etme ve araştırma
// sorusu oluşturma; d’nin yalnız veriyi okuma kısmı). Koşullar cümlede değil salondadır: kim oynayabilir
// (kenarda sargılı oturanlar), nereden atılacak (rakip savunmanın boş bıraktığı yer), ne sayılacak (koçun
// derdinden çıkarılır). Cevap bazen bakınca, bazen duvardaki listeden ya da formadan, bazen antrenmanla bulunur.
// Saf kurallar, DOM yok; metinler game/i18n/tr.json içindedir (hall.*, s.h.*, q.h.*, why.E_*, fb.h.*).
(() => {
  'use strict';
  window.TM_HALL = (H) => {
    const { int, shuffle, pickOne, attempt, say, next, nameOf, IDS } = H;
    const ZONES = ['far', 'line', 'near'], MEASURES = ['basket', 'rim', 'time'];
    const ERRORS = ['E_GUESS', 'E_NEEDLESS', 'E_GLANCE', 'E_INFO', 'E_GROUP', 'E_ONE', 'E_OFF_TOPIC', 'E_MEASURE', 'E_ASK_PICK', 'E_READ_COUNT', 'E_MISSED', 'E_BOOK_MEASURE', 'E_BOOK_ZONE', 'E_BOOK_WHO'];
    const KINDS = ['glance', 'info', 'one', 'trial', 'repair', 'book'];
    const PLAN = ['hall1', 'hall2', 'hall3', 'hall4', 'hall5', 'hall6', 'hallMatch'];
    /** Boydan kısaya (çizimdeki boylar). */
    const HEIGHT = ['sirik', 'komur', 'diken', 'zipir'];
    const GLANCE = ['tall', 'small', 'ball', 'bottle'], INFO = ['num', 'balls', 'water'];

    const list = (ids) => {
      const names = IDS.filter((p) => ids.includes(p)).map(nameOf);
      return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ve ${names.at(-1)}`;
    };
    /** Bir oyuncunun bir noktadan 10 atışı: 2 sepet, 1 yalnız pota, 0 boş; ve atışın kaç saniyede çıktığı. */
    function shots(S, baskets, rims, total) {
      const flags = shuffle(S, Array.from({ length: 10 }, (_, i) => (i < baskets ? 2 : i < rims ? 1 : 0)));
      const time = Array.from({ length: 10 }, () => 1);
      for (let left = total - 10; left > 0;) { const i = int(S, 0, 9); if (time[i] < 5) { time[i] += 1; left -= 1; } }
      return flags.map((r, i) => ({ r, t: time[i] }));
    }
    const value = (row, measure) => (measure === 'basket' ? row.filter((x) => x.r === 2).length : measure === 'rim' ? row.filter((x) => x.r > 0).length : row.reduce((a, x) => a + x.t, 0));
    const bestOf = (data, who, zone, measure) => who.reduce((m, p) => ((measure === 'time' ? value(data[p][zone], measure) < value(data[m][zone], measure) : value(data[p][zone], measure) > value(data[m][zone], measure)) ? p : m), who[0]);
    /**
     * Her noktada her oyuncunun sayıları farklıdır (aralarında en az 2 sepet / 4 saniye). İstenen ölçüde en iyi
     * olan, öteki iki ölçünün en az birinde en iyi değildir: yanlış şeyi sayan defter yanlış oyuncuyu gösterir.
     */
    function practiceData(S, who, zone, measure) {
      for (let tries = 0; tries < 500; tries++) {
        const data = Object.fromEntries(IDS.map((p) => [p, {}]));
        for (const z of ZONES) {
          const b = shuffle(S, [1, 3, 5, 7]), r = shuffle(S, [2, 4, 6, 8]), s = shuffle(S, [16, 22, 28, 34]);
          IDS.forEach((p, i) => { data[p][z] = shots(S, b[i], Math.min(10, b[i] + Math.max(0, r[i] - 2)), s[i]); });
        }
        if (who.length < 2) return data;
        const best = bestOf(data, who, zone, measure);
        const margin = who.filter((p) => p !== best).every((p) => Math.abs(value(data[p][zone], measure) - value(data[best][zone], measure)) >= (measure === 'time' ? 4 : 2));
        if (margin && MEASURES.filter((m) => m !== measure).some((m) => bestOf(data, who, zone, m) !== best)) return data;
      }
      throw new Error('antrenman verisi üretilemedi');
    }
    /** Salon her görevde aynı biçimde dolar; hangi görev olduğu görünüşten anlaşılmaz. */
    function hallState(S, resting) {
      const rest = shuffle(S, IDS).slice(0, resting), healthy = IDS.filter((p) => !rest.includes(p));
      const [ball, bottle] = shuffle(S, healthy), jerseys = shuffle(S, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
      const [balls, water, vests] = shuffle(S, IDS);
      return { rest, ball, bottle, nums: Object.fromEntries(IDS.map((p, i) => [p, jerseys[i]])), duty: { balls, water, vests }, open: pickOne(S, ZONES) };
    }

    function build(S, kind) {
      const resting = kind === 'glance' ? pickOne(S, [0, 1, 1, 2]) : kind === 'repair' || kind === 'book' ? 1 : pickOne(S, [0, 1]);
      const st = { k: 'hall', kind, ...hallState(S, resting), who: [], measure: null, variant: null, target: null, worry: int(S, 0, 1) };
      const healthy = IDS.filter((p) => !st.rest.includes(p)), tallest = HEIGHT.filter((p) => healthy.includes(p));
      if (kind === 'glance') {
        st.variant = pickOne(S, GLANCE);
        st.target = st.variant === 'tall' ? tallest[0] : st.variant === 'small' ? tallest.at(-1) : st[st.variant];
      } else if (kind === 'info') {
        st.variant = pickOne(S, INFO);
        st.target = st.variant === 'num' ? pickOne(S, IDS) : st.duty[st.variant];
      } else if (kind === 'one') {
        st.who = [st.ball]; st.measure = pickOne(S, ['basket', 'rim']);
      } else {
        st.who = healthy; st.measure = pickOne(S, MEASURES);
      }
      if (st.who.length) { st.data = practiceData(S, st.who, st.open, st.measure); st.best = bestOf(st.data, st.who, st.open, st.measure); }
      if (kind === 'repair') {
        // yardımcının antrenmanında tek bir kusur vardır
        const fault = pickOne(S, ['zone', 'measure', 'group']);
        st.spoil = {
          fault,
          plan: Object.fromEntries((fault === 'group' ? [...st.who, ...st.rest] : st.who).map((p) => [p, fault === 'zone' ? pickOne(S, ZONES.filter((z) => z !== st.open)) : st.open])),
          measure: fault === 'measure' ? pickOne(S, MEASURES.filter((m) => m !== st.measure)) : st.measure,
        };
        if (fault === 'zone') { const z = st.spoil.plan[st.who[0]]; for (const p of st.who) st.spoil.plan[p] = z; }
      }
      if (kind === 'book') {
        const m = st.measure, otherM = pickOne(S, MEASURES.filter((x) => x !== m)), otherZ = pickOne(S, ZONES.filter((z) => z !== st.open));
        st.notes = shuffle(S, [{ z: st.open, m, code: null }, { z: st.open, m: otherM, code: 'E_BOOK_MEASURE' }, { z: otherZ, m, code: 'E_BOOK_ZONE' }, { z: st.open, m, p: st.rest[0], code: 'E_BOOK_WHO' }]);
      }
      const name = `hall${kind[0].toUpperCase()}${kind.slice(1)}`;
      return { kind: name, hall: true, rows: [], steps: [st], ...(kind === 'match' ? { us: 10, them: 11, team: 1 } : {}) };
    }
    /** Görev sırası her bölüm açılışında karışır; yanlıştan sonra aynı türden yeni bir dert gelir. */
    function kindAt(S, i) {
      if (!S.order5 || S.order5.length !== KINDS.length || (i === 0 && !(S.task?.hall && S.task.failed))) S.order5 = shuffle(S, KINDS);
      return S.order5[i];
    }
    const tasks = Object.fromEntries(PLAN.map((name, i) => [name, (S) => build(S, name === 'hallMatch' ? 'match' : kindAt(S, i))]));

    const current = (S) => S.task.steps[S.si];
    const rowsOf = (st, plan, measure) => ({ measure, rows: IDS.filter((p) => plan[p]).map((p) => ({ p, zone: plan[p], shots: st.data[p][plan[p]] })) });
    function reset(S) {
      const st = current(S);
      S.h = { phase: 'set', plan: {}, sel: null, measure: null, hung: false, ran: null, pick: null, made: null, mark: null };
      if (st.kind === 'repair') Object.assign(S.h, { phase: 'run', plan: { ...st.spoil.plan }, measure: st.spoil.measure });
      if (st.kind === 'book') {
        Object.assign(S.h, { phase: 'book', plan: Object.fromEntries(st.who.map((p) => [p, st.open])), measure: st.measure });
        S.h.ran = rowsOf(st, S.h.plan, st.measure);
      }
    }

    /** Koçun derdi: metnin anahtarı ve parçaları. Koşulları söylemez; onlar salonda görünür. */
    function worry(S) {
      const st = current(S), w = `s.h.w.${st.measure}${st.worry}`;
      if (st.kind === 'glance') return { key: `hall.${st.variant}`, vars: {} };
      if (st.kind === 'info') return { key: `hall.${st.variant}`, vars: st.variant === 'num' ? { n: st.nums[st.target] } : {} };
      if (st.kind === 'one') return { key: `hall.one.${st.measure}${st.worry}`, vars: {} };
      if (st.kind === 'book') return { key: 'hall.book', vars: {} };
      return { key: `hall.${st.kind}`, vars: { w } };
    }
    /** Çocuğun seçimlerinden o anda yazılan araştırma sorusu. */
    function question(S) {
      const plan = S.h.plan, ids = IDS.filter((p) => plan[p]), measure = S.h.measure;
      if (!ids.length) return { key: 'q.h.empty', vars: {} };
      const zones = [...new Set(ids.map((p) => plan[p]))];
      const vars = { who: list(ids), z: zones.length === 1 ? `s.h.q.${zones[0]}` : 's.h.q.mixed', m: measure ? `s.h.${ids.length === 1 ? 'q1' : 'qn'}.${measure}` : 's.h.qnone' };
      return { key: ids.length === 1 ? 'q.h.one' : 'q.h.many', vars };
    }
    const note = (n) => ({ key: n.p ? 's.h.note.who' : 's.h.note.team', vars: { z: `s.h.n.${n.z}`, m: `s.h.nm.${n.m}`, p: n.p ? nameOf(n.p) : '' } });

    /** Salonda gözle görülenler: görünüm bunu çizer; test botu da yalnız bunu (ve yazıları) okur. */
    function scene(S) {
      const st = current(S);
      return {
        players: IDS.map((id) => ({ id, injured: st.rest.includes(id), ball: st.ball === id, bottle: st.bottle === id, number: st.nums[id] })),
        defense: ZONES.filter((z) => z !== st.open),
        duty: st.duty,
        worry: worry(S),
        notes: st.notes?.map(note) || null,
        book: S.h.ran,
      };
    }

    /** Kurulumun derde uymayan ilk yanı. */
    function fault(S, st) {
      const plan = S.h.plan, ids = IDS.filter((p) => plan[p]);
      if (st.kind !== 'one' && ids.length === 1) return 'E_ONE';
      if (ids.length !== st.who.length || ids.some((p) => !st.who.includes(p))) return 'E_GROUP';
      if (ids.some((p) => plan[p] !== st.open)) return 'E_OFF_TOPIC';
      return S.h.measure === st.measure ? null : 'E_MEASURE';
    }
    function judge(S, stepId, code, response) { attempt(S, stepId, !code, code, response); }
    function finish(S, code, key, vars, mark) {
      S.h.phase = 'done'; S.h.sel = null; S.h.mark = mark || null;
      if (code) { S.task.failed = true; S.taskWrong = true; }
      return next(S, key, vars);
    }
    /** Yanlış iş: ileti gönderileni de gerekeni de adıyla söyler; ikisi sahada ve defterde ışıklanır. */
    function wrong(S, st, code, extra = {}) {
      const plan = S.h.plan, ids = IDS.filter((p) => plan[p]), off = ids.filter((p) => plan[p] !== st.open);
      const vars = {
        sent: list(ids), need: list(st.who), sz: off.length ? `s.h.q.${plan[off[0]]}` : '', nz: `s.h.zn.${st.open}`,
        c: S.h.measure ? `s.h.count.${S.h.measure}` : '', m: st.measure ? `s.h.count.${st.measure}` : '', ...extra,
      };
      const mark = code === 'E_GROUP' || code === 'E_ONE' ? { bad: ids.filter((p) => !st.who.includes(p)), need: st.who.filter((p) => !ids.includes(p)) }
        : code === 'E_OFF_TOPIC' ? { bad: off, need: [] } : null;
      const key = code === 'E_GROUP' && st.kind === 'one' ? 'why.E_GROUP.one' : `why.${code}`;
      return finish(S, code, key, vars, mark);
    }

    function apply(S, id) {
      const st = current(S), h = S.h, [verb, arg] = id.split('-');
      const unhang = () => { h.hung = false; };
      if (h.phase === 'run') {
        if (verb === 'stop') { h.phase = 'set'; say(S, 'fb.h.stopped', 'info'); return; }
        if (verb !== 'letrun') return;
        judge(S, 'repair', 'E_MISSED', st.spoil.fault);
        h.ran = rowsOf(st, h.plan, h.measure);
        return finish(S, 'E_MISSED', 'why.E_MISSED', { what: `s.h.f.${st.spoil.fault}` });
      }
      if (h.phase === 'book') {
        if (verb !== 'note') return;
        const n = st.notes[Number(arg)];
        h.pick = Number(arg);
        judge(S, 'book', n.code, `${n.z} ${n.m}${n.p ? ` ${n.p}` : ''}`);
        return finish(S, n.code, n.code ? `why.${n.code}` : 'fb.h.book', { c: `s.h.count.${st.measure}`, m: `s.h.count.${n.m}`, sz: `s.h.q.${st.open}`, nz: `s.h.q.${n.z}`, p: n.p ? nameOf(n.p) : '' });
      }
      if (h.phase === 'set') {
        if (verb === 'sel') { if (h.plan[arg]) { delete h.plan[arg]; h.sel = null; unhang(); } else h.sel = h.sel === arg ? null : arg; return; }
        if (verb === 'spot') {
          if (!h.sel) { say(S, 'fb.h.pickFirst', 'info'); return; }
          h.plan[h.sel] = arg; h.sel = null; unhang(); return;
        }
        if (verb === 'm') { h.measure = arg; unhang(); return; }
        const ids = IDS.filter((p) => h.plan[p]);
        if (verb === 'hang') {
          if (!ids.length || !h.measure) return;
          h.hung = true; say(S, 'fb.h.hung', 'info'); return;
        }
        if (verb === 'coach') {
          if (!h.sel) return;
          const who = h.sel; h.pick = who;
          if (st.kind !== 'glance' && st.kind !== 'info') {
            judge(S, 'coach', 'E_GUESS', who);
            return finish(S, 'E_GUESS', 'why.E_GUESS', { name: nameOf(who) }, { bad: [who], need: [] });
          }
          const code = who === st.target ? null : st.kind === 'glance' ? 'E_GLANCE' : 'E_INFO';
          judge(S, 'coach', code, who);
          const vars = { name: nameOf(who), need: nameOf(st.target), n: st.nums[st.target] };
          const key = code ? `why.${code}.${st.kind === 'glance' ? st.variant : st.variant === 'num' ? 'num' : 'duty'}` : `fb.h.${st.kind}`;
          return finish(S, code, key, vars, code ? { bad: [who], need: [st.target] } : { bad: [], need: [who] });
        }
        if (verb !== 'run') return;
        if (!ids.length) { say(S, 'fb.h.empty', 'warn'); return; }
        if (!h.measure) { say(S, 'fb.h.noMeasure', 'warn'); return; }
        if (!h.hung) { say(S, 'fb.h.hangFirst', 'warn'); return; }
        // antrenman gerçekten atılır: kurulan neyse deftere o yazılır
        const data = st.data || practiceData(S, ids, h.plan[ids[0]], h.measure);
        h.ran = rowsOf({ data }, h.plan, h.measure);
        h.sel = null;
        const looked = st.kind === 'glance' || st.kind === 'info';
        const code = looked ? 'E_NEEDLESS' : fault(S, st);
        judge(S, 'setup', code, `${ids.map((p) => `${p}.${h.plan[p]}`).join(' ')} ${h.measure}`);
        if (looked) return finish(S, code, 'why.E_NEEDLESS', { need: nameOf(st.target) }, { bad: [], need: [st.target] });
        if (code) return wrong(S, st, code);
        h.phase = 'read';
        say(S, st.kind === 'one' ? 'fb.h.readOne' : st.kind === 'match' ? 'fb.h.readMatch' : 'fb.h.read', 'ok');
        return;
      }
      if (h.phase !== 'read') return;
      if (verb === 'num') {
        const n = Number(arg), right = value(st.data[st.who[0]][st.open], st.measure);
        h.pick = n;
        const code = n === right ? null : 'E_READ_COUNT';
        judge(S, 'read', code, n);
        const key = code ? `why.E_READ_COUNT.${st.measure}` : `fb.h.count.${st.measure}`;
        return finish(S, code, key, { name: nameOf(st.who[0]), n: right, said: n }, code ? { bad: [], need: [st.who[0]] } : null);
      }
      if (verb !== 'line' || !h.plan[arg]) return;
      const code = arg === st.best ? null : 'E_ASK_PICK', v = value(st.data[arg][st.open], st.measure);
      h.pick = arg;
      judge(S, 'pick', code, arg);
      const vars = { name: nameOf(arg), v, m: `s.h.count.${st.measure}`, bname: nameOf(st.best), bv: value(st.data[st.best][st.open], st.measure) };
      const mark = code ? { bad: [arg], need: [st.best] } : { bad: [], need: [arg] };
      if (code) return finish(S, code, `why.E_ASK_PICK.${st.measure}`, vars, mark);
      if (st.kind !== 'match') return finish(S, code, `fb.h.pick.${st.measure}`, vars, mark);
      // son hücum: şans o noktadaki antrenman sepetleriyle aynı
      h.made = int(S, 1, 10) <= value(st.data[arg][st.open], 'basket');
      if (h.made) S.score += 2;
      return finish(S, code, h.made ? 'fb.h.scored' : 'fb.h.missed', vars, mark);
    }
    function actions(S, add) {
      const h = S.h, st = current(S);
      if (h.phase === 'run') { add('stop'); add('letrun'); }
      else if (h.phase === 'book') st.notes.forEach((_, i) => add(`note-${i}`));
      else if (h.phase === 'set') {
        for (const p of IDS) add(`sel-${p}`);
        for (const z of ZONES) add(`spot-${z}`);
        if (h.sel) add('coach');
        for (const m of MEASURES) if (h.measure !== m) add(`m-${m}`);
        if (!h.hung && h.measure && IDS.some((p) => h.plan[p])) add('hang');
        add('run');
      } else if (h.phase === 'read') {
        if (st.kind === 'one') for (let n = 0; n <= 10; n++) add(`num-${n}`);
        else for (const p of IDS) if (h.plan[p]) add(`line-${p}`);
      }
    }
    function good(S) {
      const st = current(S), h = S.h;
      if (h.phase === 'run') return 'stop';
      if (h.phase === 'book') return `note-${st.notes.findIndex((n) => !n.code)}`;
      if (h.phase === 'read') return st.kind === 'one' ? `num-${value(st.data[st.who[0]][st.open], st.measure)}` : `line-${st.best}`;
      if (st.kind === 'glance' || st.kind === 'info') return h.sel === st.target ? 'coach' : `sel-${st.target}`;
      const off = IDS.find((p) => h.plan[p] && (!st.who.includes(p) || h.plan[p] !== st.open));
      if (off) return `sel-${off}`;
      const missing = st.who.find((p) => !h.plan[p]);
      if (missing) return h.sel === missing ? `spot-${st.open}` : `sel-${missing}`;
      if (h.measure !== st.measure) return `m-${st.measure}`;
      return h.hung ? 'run' : 'hang';
    }
    return { ZONES, MEASURES, ERRORS, KINDS, PLAN, HEIGHT, tasks, reset, apply, actions, good, worry, question, note, scene, value, list };
  };
})();
