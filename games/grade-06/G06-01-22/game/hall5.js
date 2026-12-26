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
    const ERRORS = ['E_GUESS', 'E_NEEDLESS', 'E_GLANCE', 'E_INFO', 'E_GROUP', 'E_ONE', 'E_OFF_TOPIC', 'E_MEASURE', 'E_ASK_PICK', 'E_READ_COUNT', 'E_MISSED', 'E_STOPPED', 'E_Q_ZONE', 'E_Q_MEASURE', 'E_Q_LOOK',
      'E_MATCH_ZONE', 'E_MATCH_PLAYER', 'E_MATCH_HURT', 'E_BOOK_MEASURE', 'E_BOOK_ZONE', 'E_BOOK_WHO'];
    const KINDS = ['glance', 'info', 'one', 'trial', 'repair', 'book'];
    const PLAN = ['hall1', 'hall2', 'hall3', 'hall4', 'hall5', 'hall6', 'hallMatch'];
    /** Boydan kısaya (çizimdeki boylar). */
    const HEIGHT = ['sirik', 'komur', 'diken', 'zipir'];
    const GLANCE = ['tall', 'small', 'ball', 'bottle'], INFO = ['num', 'balls', 'water'];
    /** Araştırma sorusu olmayan kartlar: bir bakış ya da duvardaki liste cevaplar. */
    const LOOK = ['tall', 'ball', 'water'];
    const other = (S, all, not) => pickOne(S, all.filter((x) => x !== not));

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
    function hallState(S, resting, hurt = null) {
      const drawn = shuffle(S, IDS).slice(0, resting), rest = !hurt ? drawn : [hurt, ...drawn.filter((p) => p !== hurt)].slice(0, Math.max(1, resting)), healthy = IDS.filter((p) => !rest.includes(p));
      const [ball, bottle] = shuffle(S, healthy), jerseys = shuffle(S, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
      const [balls, water, vests] = shuffle(S, IDS);
      return { rest, ball, bottle, nums: Object.fromEntries(IDS.map((p, i) => [p, jerseys[i]])), duty: { balls, water, vests }, open: pickOne(S, ZONES) };
    }

    /**
     * Koçun panosu için üç kart: biri derde uyar, biri yanlış yer ya da yanlış ölçü sorar, biri araştırma
     * sorusu değildir. Antrenman gerektirmeyen dertte iki araştırma kartı da gereksizdir.
     */
    function cards(S, st) {
      if (st.kind === 'glance' || st.kind === 'info') {
        const z = pickOne(S, ZONES), m = pickOne(S, MEASURES);
        return shuffle(S, [{ z, m, code: 'E_NEEDLESS' }, { z: other(S, ZONES, z), m: other(S, MEASURES, m), code: 'E_NEEDLESS' }, { look: st.variant, code: 'look' }]);
      }
      const who = st.kind === 'one' ? st.who[0] : null, right = { z: st.open, m: st.measure, p: who, code: null };
      // onarımda yanlış kart hep yeri şaşırtır: yer yalnız salonda görünür, derdi okumak yetmez
      const zone = st.kind === 'repair' || int(S, 0, 1) === 0;
      const wrong = zone ? { z: other(S, ZONES, st.open), m: st.measure, p: who, code: 'E_Q_ZONE' }
        : { z: st.open, m: other(S, who ? ['basket', 'rim'] : MEASURES, st.measure), p: who, code: 'E_Q_MEASURE' };
      return shuffle(S, [right, wrong, { look: pickOne(S, LOOK), code: 'E_Q_LOOK' }]);
    }
    /**
     * Dolu defter: dört not iki yer × iki ölçüdür (her değer iki kez geçer); ikisi bir oyuncunun adını anar.
     * Defter yarı yarıya tek oyuncunundur: o zaman doğru not adlı olandır.
     */
    function notesFor(S, st) {
      const z0 = st.open, z1 = other(S, ZONES, z0), m0 = st.measure, m1 = other(S, MEASURES, m0), single = st.who.length === 1;
      const note = (z, m, named) => {
        const p = !named ? null : single && z === z0 && m === m0 ? st.who[0] : pickOne(S, IDS);
        const code = p && !st.who.includes(p) ? 'E_BOOK_WHO' : !p && single ? 'E_BOOK_WHO' : z !== z0 ? 'E_BOOK_ZONE' : m !== m0 ? 'E_BOOK_MEASURE' : null;
        return { z, m, p, code };
      };
      return shuffle(S, [note(z0, m0, single), note(z1, m1, single), note(z0, m1, !single), note(z1, m0, !single)]);
    }

    function build(S, kind) {
      const resting = kind === 'glance' ? pickOne(S, [0, 1, 1, 2]) : kind === 'repair' || kind === 'book' || kind === 'match' ? 1 : pickOne(S, [0, 1]);
      const variant = kind === 'glance' ? pickOne(S, GLANCE) : null;
      // “en uzun / en ufak” sorulduğunda o uçtaki oyuncu yarı yarıya sargılıdır: cevap hep aynı kişi olmaz
      const hurt = (variant === 'tall' || variant === 'small') && int(S, 0, 1) ? (variant === 'tall' ? HEIGHT[0] : HEIGHT.at(-1)) : null;
      const st = { k: 'hall', kind, ...hallState(S, resting, hurt), who: [], measure: null, variant: null, target: null, worry: int(S, 0, 1) };
      const healthy = IDS.filter((p) => !st.rest.includes(p)), tallest = HEIGHT.filter((p) => healthy.includes(p));
      if (kind === 'glance') {
        st.variant = variant;
        st.target = st.variant === 'tall' ? tallest[0] : st.variant === 'small' ? tallest.at(-1) : st[st.variant];
      } else if (kind === 'info') {
        st.variant = pickOne(S, INFO);
        st.target = st.variant === 'num' ? pickOne(S, IDS) : st.duty[st.variant];
      } else if (kind === 'one') {
        st.who = [st.ball]; st.measure = pickOne(S, ['basket', 'rim']);
      } else if (kind === 'book') {
        st.who = int(S, 0, 1) ? healthy : [pickOne(S, healthy)]; st.measure = pickOne(S, MEASURES);
      } else {
        st.who = healthy; st.measure = kind === 'match' ? 'basket' : pickOne(S, MEASURES);
      }
      if (st.who.length) { st.data = practiceData(S, st.who, st.open, st.measure); st.best = bestOf(st.data, st.who, st.open, st.measure); }
      // son hücumda sütun karıştırılırsa başka oyuncu çıkar: boş yerin en iyisi her yerde en iyi değildir
      if (kind === 'match') while (ZONES.every((z) => bestOf(st.data, healthy, z, 'basket') === st.best)) { st.data = practiceData(S, st.who, st.open, 'basket'); st.best = bestOf(st.data, st.who, st.open, 'basket'); }
      if (kind === 'repair') {
        // yardımcının antrenmanı yarı yarıya sağlamdır; bozuksa tek bir kusuru vardır
        const fault = int(S, 0, 1) ? null : pickOne(S, ['zone', 'measure', 'group']);
        const zone = fault === 'zone' ? other(S, ZONES, st.open) : st.open;
        st.spoil = {
          fault,
          plan: Object.fromEntries((fault === 'group' ? [...st.who, ...st.rest] : st.who).map((p) => [p, zone])),
          measure: fault === 'measure' ? other(S, MEASURES, st.measure) : st.measure,
        };
      }
      if (kind === 'book') st.notes = notesFor(S, st);
      else if (kind !== 'match') st.cards = cards(S, st);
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
      S.h = { phase: 'set', plan: {}, sel: null, measure: null, hung: false, asked: [], ran: null, pick: null, made: null, mark: null, code: null, demo: false };
      if (st.kind === 'repair') Object.assign(S.h, { phase: 'run', plan: { ...st.spoil.plan }, measure: st.spoil.measure });
      if (st.kind === 'book') {
        Object.assign(S.h, { phase: 'book', plan: Object.fromEntries(st.who.map((p) => [p, st.open])), measure: st.measure });
        S.h.ran = rowsOf(st, S.h.plan, st.measure);
      }
      // ilk antrenman görevinde savunmanın neden önemli olduğu bir kez gösterilir
      if (['one', 'trial', 'repair'].includes(st.kind) && !S.blockShown) { S.h.demo = true; S.blockShown = true; }
    }

    /** Koçun derdi: metnin anahtarı ve parçaları. Koşulları söylemez; onlar salonda görünür. */
    function worry(S) {
      const st = current(S), w = `s.h.w.${st.measure}${st.worry}`;
      if (st.kind === 'glance') return { key: `hall.${st.variant}`, vars: {} };
      if (st.kind === 'info') return { key: `hall.${st.variant}`, vars: st.variant === 'num' ? { n: st.nums[st.target] } : {} };
      if (st.kind === 'one') return { key: `hall.one.${st.measure}${st.worry}`, vars: {} };
      if (st.kind === 'book') return { key: 'hall.book', vars: {} };
      if (st.kind === 'match') return { key: 'hall.match', vars: {} };
      return { key: `hall.${st.kind}`, vars: { w } };
    }
    /** Kartın yazısı. */
    function card(c) {
      if (c.look) return { key: `q.look.${c.look}`, vars: {} };
      return { key: `q.${c.p ? 'one' : 'team'}.${c.m}`, vars: { z: `s.h.q.${c.z}`, p: c.p ? nameOf(c.p) : '' } };
    }
    const note = (n) => ({ key: n.p ? `s.h.note.who.${n.m}` : 's.h.note.team', vars: { z: `s.h.n.${n.z}`, m: `s.h.nm.${n.m}`, p: n.p ? nameOf(n.p) : '' } });

    /** Salonda gözle görülenler: görünüm bunu çizer; test botu da yalnız bunu (ve yazıları) okur. */
    function scene(S) {
      const st = current(S);
      return {
        players: IDS.map((id) => ({ id, injured: st.rest.includes(id), ball: st.ball === id, bottle: st.bottle === id, number: st.nums[id] })),
        defense: ZONES.filter((z) => z !== st.open),
        duty: st.duty,
        worry: worry(S),
        notes: st.notes?.map(note) || null,
        cards: st.cards?.map(card) || null,
        table: st.kind === 'match' ? IDS.map((p) => ({ p, counts: ZONES.map((z) => value(st.data[p][z], 'basket')) })) : null,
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
      S.h.phase = 'done'; S.h.sel = null; S.h.mark = mark || null; S.h.code = code;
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

    /** Panoya kart asmak: yanlış soru hemen yanıt bulur ve o kart kalkar. */
    function hang(S, st, i) {
      const h = S.h, c = st.cards[i];
      if (c.code === null) { h.hung = i; say(S, st.kind === 'repair' && h.phase === 'run' ? 'fb.h.hungRun' : 'fb.h.hung', 'info'); return; }
      h.asked.push(i);
      if (c.code === 'look') { say(S, 'fb.h.lookQ', 'info'); return; }
      judge(S, 'question', c.code, `${c.look || `${c.z} ${c.m}`}`);
      if (c.code === 'E_NEEDLESS') return finish(S, c.code, 'why.E_NEEDLESS.q', { need: nameOf(st.target) }, { bad: [], need: [st.target] });
      S.task.failed = true; S.taskWrong = true;
      say(S, `why.${c.code}`, 'warn', { sz: c.z ? `s.h.q.${c.z}` : '', c: c.m ? `s.h.count.${c.m}` : '', m: `s.h.count.${st.measure}` });
    }
    /** Antrenman doldu; yanlış soru asmışsa görev yine sayılmaz. */
    const toRead = (S, st) => { S.h.phase = 'read'; say(S, st.kind === 'one' ? 'fb.h.readOne' : 'fb.h.read', 'ok'); };

    function apply(S, id) {
      const st = current(S), h = S.h, [verb, arg] = id.split('-');
      if (verb === 'q' && (h.phase === 'set' || h.phase === 'run')) return hang(S, st, Number(arg));
      if (h.phase === 'run') {
        if (verb === 'stop') {
          if (!st.spoil.fault) {
            judge(S, 'repair', 'E_STOPPED', 'stop');
            return finish(S, 'E_STOPPED', 'why.E_STOPPED', { need: list(st.who), nz: `s.h.zn.${st.open}`, m: `s.h.count.${st.measure}` }, { bad: [], need: st.who });
          }
          h.phase = 'set'; say(S, 'fb.h.stopped', 'info'); return;
        }
        if (verb !== 'letrun') return;
        if (h.hung === false) { say(S, 'fb.h.hangRun', 'warn'); return; }
        h.ran = rowsOf(st, h.plan, h.measure);
        judge(S, 'repair', st.spoil.fault ? 'E_MISSED' : null, st.spoil.fault || 'sound');
        if (!st.spoil.fault) return toRead(S, st);
        return finish(S, 'E_MISSED', 'why.E_MISSED', { what: `s.h.f.${st.spoil.fault}` });
      }
      if (h.phase === 'book') {
        if (verb !== 'note') return;
        const n = st.notes[Number(arg)];
        h.pick = Number(arg);
        judge(S, 'book', n.code, `${n.z} ${n.m}${n.p ? ` ${n.p}` : ''}`);
        const key = !n.code ? 'fb.h.book' : n.code === 'E_BOOK_WHO' && !n.p ? 'why.E_BOOK_WHO.one' : `why.${n.code}`;
        return finish(S, n.code, key, { c: `s.h.count.${st.measure}`, m: `s.h.count.${n.m}`, sz: `s.h.q.${st.open}`, nz: `s.h.q.${n.z}`, p: nameOf(n.p || st.who[0]) });
      }
      if (h.phase === 'set' && st.kind === 'match') {
        if (verb === 'sel') { if (h.plan[arg]) { delete h.plan[arg]; h.sel = null; } else h.sel = h.sel === arg ? null : arg; return; }
        if (verb === 'spot') {
          if (!h.sel) { say(S, 'fb.h.pickFirst', 'info'); return; }
          h.plan = { [h.sel]: arg }; h.sel = null; return;
        }
        if (verb !== 'run') return;
        const who = IDS.find((p) => h.plan[p]);
        if (!who) { say(S, 'fb.h.emptyMatch', 'warn'); return; }
        const zone = h.plan[who];
        const code = st.rest.includes(who) ? 'E_MATCH_HURT' : zone !== st.open ? 'E_MATCH_ZONE' : who !== st.best ? 'E_MATCH_PLAYER' : null;
        judge(S, 'attack', code, `${who}.${zone}`);
        h.pick = who; h.made = !code;
        if (!code) S.score += 2;
        const vars = { name: nameOf(who), bname: nameOf(st.best), v: value(st.data[who][st.open], 'basket'), bv: value(st.data[st.best][st.open], 'basket'), sz: `s.h.q.${zone}`, nz: `s.h.zn.${st.open}`, at: `s.h.q.${st.open}` };
        return finish(S, code, code ? `why.${code}` : 'fb.h.scored', vars, code ? { bad: [who], need: code === 'E_MATCH_ZONE' ? [] : [st.best] } : { bad: [], need: [who] });
      }
      if (h.phase === 'set') {
        if (verb === 'sel') { if (h.plan[arg]) { delete h.plan[arg]; h.sel = null; } else h.sel = h.sel === arg ? null : arg; return; }
        if (verb === 'spot') {
          if (!h.sel) { say(S, 'fb.h.pickFirst', 'info'); return; }
          h.plan[h.sel] = arg; h.sel = null; return;
        }
        if (verb === 'm') { h.measure = arg; return; }
        const ids = IDS.filter((p) => h.plan[p]);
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
        const looked = st.kind === 'glance' || st.kind === 'info';
        if (!looked && h.hung === false) { say(S, 'fb.h.hangFirst', 'warn'); return; }
        // antrenman gerçekten atılır: kurulan neyse deftere o yazılır
        const data = st.data || practiceData(S, ids, h.plan[ids[0]], h.measure);
        h.ran = rowsOf({ data }, h.plan, h.measure);
        h.sel = null;
        const code = looked ? 'E_NEEDLESS' : fault(S, st);
        judge(S, 'setup', code, `${ids.map((p) => `${p}.${h.plan[p]}`).join(' ')} ${h.measure}`);
        if (looked) return finish(S, code, 'why.E_NEEDLESS', { need: nameOf(st.target) }, { bad: [], need: [st.target] });
        if (code) return wrong(S, st, code);
        return toRead(S, st);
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
      const vars = { name: nameOf(arg), v, bname: nameOf(st.best), bv: value(st.data[st.best][st.open], st.measure) };
      return finish(S, code, code ? `why.E_ASK_PICK.${st.measure}` : `fb.h.pick.${st.measure}`, vars, code ? { bad: [arg], need: [st.best] } : { bad: [], need: [arg] });
    }
    function actions(S, add) {
      const h = S.h, st = current(S);
      // kartlar ancak çocuk sahaya oyuncu gönderince gelir: hangi dert antrenman ister, önceden belli olmaz
      const hangable = () => { if (h.hung === false && st.cards && IDS.some((p) => h.plan[p])) st.cards.forEach((_, i) => { if (!h.asked.includes(i)) add(`q-${i}`); }); };
      if (h.phase === 'run') { add('stop'); add('letrun'); hangable(); }
      else if (h.phase === 'book') st.notes.forEach((_, i) => add(`note-${i}`));
      else if (h.phase === 'set') {
        for (const p of IDS) add(`sel-${p}`);
        for (const z of ZONES) add(`spot-${z}`);
        if (st.kind !== 'match') {
          if (h.sel) add('coach');
          for (const m of MEASURES) if (h.measure !== m) add(`m-${m}`);
        }
        hangable();
        add('run');
      } else if (h.phase === 'read') {
        if (st.kind === 'one') for (let n = 0; n <= 10; n++) add(`num-${n}`);
        else for (const p of IDS) if (h.plan[p]) add(`line-${p}`);
      }
    }
    function good(S) {
      const st = current(S), h = S.h, right = () => `q-${st.cards.findIndex((c) => c.code === null)}`;
      if (h.phase === 'run') return st.spoil.fault ? 'stop' : h.hung === false ? right() : 'letrun';
      if (h.phase === 'book') return `note-${st.notes.findIndex((n) => !n.code)}`;
      if (h.phase === 'read') return st.kind === 'one' ? `num-${value(st.data[st.who[0]][st.open], st.measure)}` : `line-${st.best}`;
      if (st.kind === 'glance' || st.kind === 'info') return h.sel === st.target ? 'coach' : `sel-${st.target}`;
      if (st.kind === 'match') return h.plan[st.best] === st.open ? 'run' : h.sel === st.best ? `spot-${st.open}` : h.plan[st.best] ? `sel-${st.best}` : `sel-${st.best}`;
      const off = IDS.find((p) => h.plan[p] && (!st.who.includes(p) || h.plan[p] !== st.open));
      if (off) return `sel-${off}`;
      const missing = st.who.find((p) => !h.plan[p]);
      if (missing) return h.sel === missing ? `spot-${st.open}` : `sel-${missing}`;
      if (h.measure !== st.measure) return `m-${st.measure}`;
      return h.hung === false ? right() : 'run';
    }
    return { ZONES, MEASURES, ERRORS, KINDS, PLAN, HEIGHT, tasks, reset, apply, actions, good, worry, card, note, scene, value, list };
  };
})();
