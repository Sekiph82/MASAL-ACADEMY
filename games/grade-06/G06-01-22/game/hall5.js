// Takım Menajeri — L05 “Koçun derdi” (MAT.6.5.1 a,b: araştırma gerektiren durumu ayırt etme ve araştırma
// sorusu oluşturma; d’nin yalnız veriyi okuma kısmı). Cevap sahada yapılan iştir: çocuk ya bakınca belli olan
// oyuncuyu koça gösterir ya da kimin, nereden atacağını ve tabelanın neyi sayacağını kurup antrenmanı başlatır.
// Saf kurallar, DOM yok; metinler game/i18n/tr.json içindedir (hall.*, q.h.*, why.E_*, fb.h.*).
(() => {
  'use strict';
  window.TM_HALL = (H) => {
    const { int, shuffle, pickOne, attempt, say, next, nameOf, IDS } = H;
    const ZONES = ['far', 'line', 'near'], MEASURES = ['basket', 'rim', 'time'];
    const ERRORS = ['E_GUESS', 'E_NEEDLESS', 'E_GLANCE', 'E_GROUP', 'E_OFF_TOPIC', 'E_MEASURE', 'E_ASK_PICK', 'E_READ_COUNT'];
    const KINDS = ['glance', 'one', 'three', 'four', 'speed'];
    const PLAN = ['hall1', 'hall2', 'hall3', 'hall4', 'hall5', 'hallMatch'];
    const TALL = 'sirik', SMALL = 'zipir';

    const list = (ids) => {
      const names = ids.map(nameOf);
      return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ve ${names.at(-1)}`;
    };
    /** Bir oyuncunun bir noktadan 10 atışı: 2 sepet, 1 yalnız çember, 0 boş; ve atışın kaç saniyede çıktığı. */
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
     * olan, öteki iki ölçüde en iyi değildir: yanlış şeyi sayan defter yanlış oyuncuyu gösterir.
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

    function build(S, kind) {
      const zone = pickOne(S, ZONES), out = pickOne(S, IDS), rest = IDS.filter((p) => p !== out);
      const st = { k: 'hall', kind, zone, out: null, who: [], measure: null, variant: null, target: null };
      if (kind === 'glance') {
        st.variant = pickOne(S, ['tall', 'small', 'fist']);
        st.target = st.variant === 'tall' ? TALL : st.variant === 'small' ? SMALL : out;
      } else if (kind === 'one') {
        st.who = [out]; st.measure = pickOne(S, ['basket', 'rim']);
      } else {
        const all = kind === 'four' || (kind === 'match' && int(S, 0, 1) === 1);
        st.who = all ? IDS.slice() : rest; st.out = all ? null : out;
        st.measure = kind === 'three' ? 'basket' : kind === 'four' ? 'rim' : kind === 'speed' ? 'time' : pickOne(S, ['basket', 'time']);
      }
      if (kind !== 'glance') { st.data = practiceData(S, st.who, st.zone, st.measure); st.best = bestOf(st.data, st.who, st.zone, st.measure); }
      const name = `hall${kind[0].toUpperCase()}${kind.slice(1)}`;
      return { kind: name, hall: true, rows: [], steps: [st], ...(kind === 'match' ? { us: 10, them: 11, team: 1 } : {}) };
    }
    /** Görev sırası her bölüm açılışında karışır; yanlıştan sonra aynı türden yeni bir dert gelir. */
    function kindAt(S, i) {
      if (!S.order5 || (i === 0 && !(S.task?.hall && S.task.failed))) S.order5 = shuffle(S, KINDS);
      return S.order5[i];
    }
    const tasks = Object.fromEntries(PLAN.map((name, i) => [name, (S) => build(S, name === 'hallMatch' ? 'match' : kindAt(S, i))]));

    const current = (S) => S.task.steps[S.si];
    function reset(S) { S.h = { phase: 'set', plan: {}, sel: null, measure: null, ran: null, pick: null, made: null }; }

    /** Koçun derdi: metnin anahtarı ve parçaları. */
    function worry(S) {
      const st = current(S);
      if (st.kind === 'glance') return { key: `hall.glance.${st.variant}`, vars: {} };
      return {
        key: `hall.${st.kind}`,
        vars: { z: `s.h.z.${st.zone}`, m: `s.h.${st.kind === 'one' ? 'm1' : 'm'}.${st.measure}`, p: nameOf(st.who[0]), who: list(st.who), out: st.out ? nameOf(st.out) : '', o: st.out ? `s.h.out` : 's.h.all' },
      };
    }
    /** Çocuğun seçimlerinden o anda yazılan araştırma sorusu. */
    function question(S) {
      const plan = S.h.plan, ids = IDS.filter((p) => plan[p]), measure = S.h.measure;
      if (!ids.length) return { key: 'q.h.empty', vars: {} };
      const zones = [...new Set(ids.map((p) => plan[p]))];
      const vars = { who: list(ids), z: zones.length === 1 ? `s.h.q.${zones[0]}` : 's.h.q.mixed', m: measure ? `s.h.${ids.length === 1 ? 'q1' : 'qn'}.${measure}` : 's.h.qnone' };
      return { key: ids.length === 1 ? 'q.h.one' : 'q.h.many', vars };
    }

    function fault(S, st) {
      const plan = S.h.plan, ids = IDS.filter((p) => plan[p]);
      if (ids.length !== st.who.length || ids.some((p) => !st.who.includes(p))) return 'E_GROUP';
      if (ids.some((p) => plan[p] !== st.zone)) return 'E_OFF_TOPIC';
      return S.h.measure === st.measure ? null : 'E_MEASURE';
    }
    function finish(S, code, okKey, vars) {
      S.h.phase = 'done'; S.h.sel = null;
      if (code) { S.task.failed = true; S.taskWrong = true; }
      return next(S, code ? `why.${code}` : okKey, vars);
    }
    function judge(S, stepId, code, response) { attempt(S, stepId, !code, code, response); }
    const facts = (S, st) => ({ who: list(st.who), z: `s.h.q.${st.zone}`, m: `s.h.count.${st.measure || 'basket'}`, c: S.h.measure ? `s.h.count.${S.h.measure}` : '' });

    function apply(S, id) {
      const st = current(S), h = S.h, [verb, arg] = id.split('-');
      if (h.phase === 'set') {
        if (verb === 'sel') { if (h.plan[arg]) { delete h.plan[arg]; h.sel = null; } else h.sel = h.sel === arg ? null : arg; return; }
        if (verb === 'spot') { if (h.sel) { h.plan[h.sel] = arg; h.sel = null; } return; }
        if (verb === 'm') { h.measure = arg; return; }
        if (verb === 'coach') {
          if (!h.sel) return;
          const who = h.sel; h.pick = who;
          const code = st.kind !== 'glance' ? 'E_GUESS' : who === st.target ? null : 'E_GLANCE';
          judge(S, 'coach', code, who);
          return finish(S, code, 'fb.h.glance', { name: nameOf(who) });
        }
        if (verb !== 'run') return;
        const ids = IDS.filter((p) => h.plan[p]);
        if (!ids.length) { say(S, 'fb.h.empty', 'warn'); return; }
        if (!h.measure) { say(S, 'fb.h.noMeasure', 'warn'); return; }
        // antrenman gerçekten atılır: kurulan neyse deftere o yazılır
        const data = st.data || practiceData(S, ids, h.plan[ids[0]], h.measure);
        h.ran = { measure: h.measure, rows: ids.map((p) => ({ p, zone: h.plan[p], shots: data[p][h.plan[p]] })) };
        h.sel = null;
        const code = st.kind === 'glance' ? 'E_NEEDLESS' : fault(S, st);
        judge(S, 'setup', code, `${ids.map((p) => `${p}.${h.plan[p]}`).join(' ')} ${h.measure}`);
        if (code) return finish(S, code, null, facts(S, st));
        h.phase = 'read';
        say(S, st.kind === 'one' ? 'fb.h.readOne' : st.kind === 'match' ? 'fb.h.readMatch' : 'fb.h.read', 'ok');
        return;
      }
      if (h.phase !== 'read') return;
      if (verb === 'num') {
        const n = Number(arg), right = value(st.data[st.who[0]][st.zone], st.measure);
        h.pick = n;
        const code = n === right ? null : 'E_READ_COUNT';
        judge(S, 'read', code, n);
        return finish(S, code, `fb.h.count.${st.measure}`, { name: nameOf(st.who[0]), n: right });
      }
      if (verb !== 'line' || !h.plan[arg]) return;
      const code = arg === st.best ? null : 'E_ASK_PICK', v = value(st.data[arg][st.zone], st.measure);
      h.pick = arg;
      judge(S, 'pick', code, arg);
      const vars = { name: nameOf(arg), v, m: `s.h.count.${st.measure}` };
      if (st.kind !== 'match') return finish(S, code, `fb.h.pick.${st.measure}`, vars);
      // son hücum: şans o noktadaki antrenman sepetleriyle aynı
      h.made = int(S, 1, 10) <= value(st.data[arg][st.zone], 'basket');
      if (h.made) S.score += 2;
      return finish(S, code, h.made ? 'fb.h.scored' : 'fb.h.missed', vars);
    }
    function actions(S, add) {
      const st = current(S), h = S.h;
      if (h.phase === 'set') {
        for (const p of IDS) add(`sel-${p}`);
        if (h.sel) { for (const z of ZONES) add(`spot-${z}`); add('coach'); }
        for (const m of MEASURES) if (h.measure !== m) add(`m-${m}`);
        add('run');
      } else if (h.phase === 'read') {
        if (st.kind === 'one') for (let n = 0; n <= 10; n++) add(`num-${n}`);
        else for (const p of IDS) if (h.plan[p]) add(`line-${p}`);
      }
    }
    function good(S) {
      const st = current(S), h = S.h;
      if (h.phase === 'read') return st.kind === 'one' ? `num-${value(st.data[st.who[0]][st.zone], st.measure)}` : `line-${st.best}`;
      if (st.kind === 'glance') return h.sel === st.target ? 'coach' : `sel-${st.target}`;
      const off = IDS.find((p) => h.plan[p] && (!st.who.includes(p) || h.plan[p] !== st.zone));
      if (off) return `sel-${off}`;
      const missing = st.who.find((p) => !h.plan[p]);
      if (missing) return h.sel === missing ? `spot-${st.zone}` : `sel-${missing}`;
      return h.measure === st.measure ? 'run' : `m-${st.measure}`;
    }
    return { ZONES, MEASURES, ERRORS, KINDS, PLAN, tasks, reset, apply, actions, good, worry, question, value, list };
  };
})();
