// Takım Menajeri — L05 “Koçun derdi” (MAT.6.5.1 a,b: araştırma gerektiren durumu ayırt etme ve araştırma
// sorusu oluşturma; d’nin yalnız veriyi okuma kısmı). Her görev bir iddia ya da atışmayla açılır ve açılış
// türünü belli etmez; çocuk kavganın nasıl biteceğine kendisi karar verir: bakarak (look), dolu defterden
// (page) ya da iki oyuncuyla yeni atışlarla (duel). Koşullar salondadır: kim oynayabilir, savunma nerede.
// Saf kurallar, DOM yok; metinler game/i18n/tr.json içindedir (hall.*, h.c.*, s.h.*, why.E_*, fb.h.*).
(() => {
  'use strict';
  window.TM_HALL = (H) => {
    const { int, shuffle, pickOne, attempt, say, next, nameOf, IDS } = H;
    const ZONES = ['far', 'line', 'near'], MEASURES = ['basket', 'rim', 'time'];
    const ERRORS = ['E_GUESS', 'E_NEEDLESS', 'E_GLANCE', 'E_INFO', 'E_GROUP', 'E_ONE', 'E_OFF_TOPIC', 'E_MEASURE', 'E_ASK_PICK',
      'E_MATCH_ZONE', 'E_MATCH_PLAYER', 'E_MATCH_HURT', 'E_BOOK_MEASURE', 'E_BOOK_ZONE', 'E_BOOK_WHO'];
    const KINDS = ['look', 'look', 'page', 'page', 'duel', 'duel'];
    const PLAN = ['hall1', 'hall2', 'hall3', 'hall4', 'hall5', 'hall6', 'hallMatch'];
    /** Boydan kısaya (çizimdeki boylar). */
    const HEIGHT = ['sirik', 'komur', 'diken', 'zipir'];
    const GLANCE = ['tall', 'small'], INFO = ['num', 'balls', 'water'];
    /** Her oyuncunun forması hep aynıdır. */
    const JERSEY = { diken: 7, sirik: 12, komur: 5, zipir: 9 };
    /**
     * İddiadaki yer sözleri. “fl” ve “ln” sözleri iki yere uyar: savunma birini kapatır, atış ötekinden yapılır.
     * Her anahtarın `h.c.z.{anahtar}.{n}` biçiminde o kadar cümlesi vardır.
     */
    const PLACE = { far: 6, line: 6, near: 6, fl: 4, ln: 4 };
    const FITS = { far: ['far'], line: ['line'], near: ['near'], fl: ['far', 'line'], ln: ['line', 'near'] };
    const WORDS = 8, THIRD = 8, PAIRS = 2;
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
    /** Atış başına: defterde bir hücre 10 ya da (yeniden atılınca) 20+ atışlık olabilir. */
    const rate = (row, measure) => value(row, measure) / row.length;
    /** Cümleye yazılan sonuç: kaç atışta ne kadar. “14/20” gibi oran yazımı ve sayıya ek yoktur. */
    const tally = (k, n, measure) => (measure === 'time' ? `${n} atışta toplam ${k} saniye` : measure === 'rim' ? `${n} atışta ${k} kez çembere değdi` : `${n} atışta ${k} isabet`);
    const said = (row, measure) => tally(value(row, measure), row.length, measure);
    /** Sahadaki sayaç: sayı ve bu sayının kaç atışta toplandığı. Toplam hep kaydın kendisinden gelir. */
    const disc = (rows, measure) => ({ v: value(rows, measure), n: rows.length });
    const pageDisc = (r) => ({ v: r.v, n: r.n || 10 });
    const bestOf = (data, who, zone, measure) => who.reduce((m, p) => ((measure === 'time' ? rate(data[p][zone], measure) < rate(data[m][zone], measure) : rate(data[p][zone], measure) > rate(data[m][zone], measure)) ? p : m), who[0]);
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
    /**
     * Bölümün tek antrenman defteri (oyuncu × yer × 10 atış). Defter sayfaları ve son hücumun tablosu yalnız
     * buradan okunur; yeni atışlar da buraya yazılır. Her noktada dört oyuncunun en iyisi bellidir, eşitlik olabilir.
     */
    function newBook(S) {
      for (let tries = 0; tries < 400; tries++) {
        const nb = Object.fromEntries(IDS.map((p) => [p, {}]));
        for (const z of ZONES) {
          const b = shuffle(S, pickOne(S, [[1, 3, 5, 7], [3, 3, 5, 7], [1, 5, 5, 7], [3, 5, 7, 7]])), r = shuffle(S, [2, 4, 6, 8]), sec = shuffle(S, pickOne(S, [[16, 22, 28, 34], [16, 22, 22, 34], [19, 19, 25, 31]]));
          IDS.forEach((p, i) => { nb[p][z] = shots(S, b[i], Math.min(10, b[i] + Math.max(0, r[i] - 2)), sec[i]); });
        }
        // kim kenarda kalırsa kalsın: bir noktanın en iyisi her noktanın en iyisi değildir
        if (IDS.every((out) => new Set(ZONES.map((z) => bestOf(nb, IDS.filter((p) => p !== out), z, 'basket'))).size > 1)) return nb;
      }
      throw new Error('antrenman defteri üretilemedi');
    }
    /** Salon her görevde aynı biçimde dolar; hangi görev olduğu görünüşten anlaşılmaz. */
    function hallState(S, resting, hurt = null) {
      const drawn = shuffle(S, IDS).slice(0, resting), rest = !hurt ? drawn : [hurt, ...drawn.filter((p) => p !== hurt)].slice(0, Math.max(1, resting)), healthy = IDS.filter((p) => !rest.includes(p));
      const [ball, bottle] = shuffle(S, healthy);
      const [balls, water, vests] = shuffle(S, IDS);
      const open = pickOne(S, ZONES);
      return { rest, ball, bottle, nums: { ...JERSEY }, duty: { balls, water, vests }, open, guard: [other(S, ZONES, open)] };
    }
    /** Yarı yarıya, iddiaya karışmadan lafa giren üçüncü biri; konuşma sırası karışıktır. */
    function talk(S, st, a, b) {
      const lines = [a, b];
      if (int(S, 0, 1)) lines.push({ p: pickOne(S, IDS.filter((p) => p !== a.p && p !== b.p)), key: `h.c.third.${int(S, 0, THIRD - 1)}` });
      st.claims = shuffle(S, lines);
    }
    /**
     * Bakınca biten iddia: iki kişi aynı şeyi iddia eder. Biri haklıdır ya da ikisi de yanılıyordur (o zaman doğru
     * kişiyi salondan çocuk bulur). Boy iddiası sıralama ister: ayaktakiler içinde ikinci en uzun / en kısa.
     */
    function look(S) {
      const variant = pickOne(S, [...GLANCE, ...INFO]);
      const hurt = (variant === 'tall' || variant === 'small') && int(S, 0, 1) ? pickOne(S, IDS) : null;
      const st = { k: 'hall', kind: 'look', variant, ...hallState(S, pickOne(S, [0, 1]), hurt), who: [], measure: null };
      const ranked = HEIGHT.filter((p) => !st.rest.includes(p));
      st.target = variant === 'tall' ? ranked[1] : variant === 'small' ? ranked.at(-2) : variant === 'num' ? pickOne(S, IDS) : st.duty[variant];
      const others = shuffle(S, IDS.filter((p) => p !== st.target)), side = int(S, 0, 2);
      const [a, b] = side === 0 ? [st.target, others[0]] : side === 1 ? [others[0], st.target] : others;
      const n = int(S, 0, PAIRS - 1), line = (p, i) => ({ p, key: variant === 'num' ? `h.a.num.${st.target}.${i}` : `h.a.${variant}.${n}.${i}` });
      talk(S, st, line(a, 0), line(b, 1));
      st.side = side; st.claimants = [a, b];
      // defter her iddiada vardır: görünüşü türü ele vermesin
      st.pages = pagesFor(S, { a, b, open: st.open, measure: pickOne(S, MEASURES), fits: [st.open] }, false);
      return st;
    }
    /** Atış kavgası: yer birinin, ölçü ötekinin sözünden çıkar. `page` görevinde defterde hazır cevabı vardır. */
    function quarrel(S, kind) {
      const st = { k: 'hall', kind, ...hallState(S, pickOne(S, [0, 1])), measure: pickOne(S, MEASURES) };
      const healthy = IDS.filter((p) => !st.rest.includes(p));
      let [a, b] = shuffle(S, healthy);
      // defter sorusunda iki oyuncunun o noktadaki atış sayısı eşit olsun (yeniden atılan hücre 20 atışlıktır):
      // uyan ikili yoksa söz başka bir yer için kurulur
      const many = (p) => S.nb[p][st.open].length;
      const pairs = () => healthy.flatMap((p, i) => healthy.slice(i + 1).map((q) => [p, q])).filter(([p, q]) => many(p) === many(q));
      let place, fits;
      for (let n = 0; n < 20; n++) {
        place = pickOne(S, int(S, 0, 9) < 8 ? ['fl', 'ln'] : ZONES); fits = FITS[place];
        st.open = pickOne(S, fits);
        if (kind !== 'page' || pairs().length) break;
      }
      st.guard = [fits.length > 1 ? fits.find((z) => z !== st.open) : other(S, ZONES, st.open)];
      if (kind === 'page' && many(a) !== many(b)) [a, b] = shuffle(S, pairs())[0] || [a, b];
      st.who = IDS.filter((p) => p === a || p === b); st.fits = fits;
      talk(S, st, { p: a, key: `h.c.z.${place}.${int(S, 0, PLACE[place] - 1)}` }, { p: b, key: `h.c.m.${st.measure}.${int(S, 0, WORDS - 1)}` });
      const tie = int(S, 0, 4) === 0;
      st.a = a; st.b = b;
      if (kind === 'duel') {
        st.data = practiceData(S, st.who, st.open, st.measure);
        const at = (p) => st.data[p][st.open], v = (rows) => value(rows, st.measure);
        if (tie) st.data[b][st.open] = shuffle(S, at(a).map((q) => ({ ...q })));
        st.best = tie ? null : bestOf(st.data, st.who, st.open, st.measure);
        // yarıda (5’er atış) kim önde: “swing” turunda sonunda kaybeden öndedir
        const swing = int(S, 0, 1) === 1;
        const lead = () => { const x = v(at(a).slice(0, 5)), y = v(at(b).slice(0, 5)); return x === y ? null : (st.measure === 'time' ? x < y : x > y) ? a : b; };
        for (let n = 0; n < 300; n++) {
          const l = lead();
          if (tie || (swing ? l && l !== st.best : l === st.best)) break;
          st.data[a][st.open] = shuffle(S, at(a)); st.data[b][st.open] = shuffle(S, at(b));
        }
        st.early = lead();
      }
      st.pages = pagesFor(S, st, kind === 'page');
      return st;
    }
    /**
     * Dolu defter her görevde vardır. Cevaplayan sayfa (yalnız `page` görevinde) aynı yeri, aynı şeyi ve kavga
     * eden iki kişiyi yazar. Biçime bakarak bulunmasın diye her özellik (yer, ölçü, ikili) dört sayfada ikişer
     * kez geçer ve sayfalar ikişer ikişer benzer; cevabı olmayan defter de aynı biçimdedir.
     */
    function pagesFor(S, st, exact) {
      const { a, b, open: z, measure: m, fits } = st;
      const z2 = pickOne(S, ZONES.filter((x) => !fits.includes(x))), m2 = other(S, MEASURES, m);
      const keep = int(S, 0, 1) ? a : b, pair2 = [keep, pickOne(S, IDS.filter((x) => x !== a && x !== b))];
      // bit sırası: ikili, yer, ölçü; 0 = kavgadaki
      const k = pickOne(S, [1, 2, 4]), base = [0, k, 7 ^ k, 7], shift = exact ? 0 : pickOne(S, [1, 2, 4].filter((x) => x !== k));
      const list = base.map((bits) => {
        const w = bits ^ shift, zone = w & 2 ? z2 : z, measure = w & 4 ? m2 : m, who = w & 1 ? pair2 : [a, b];
        const rows = who.map((p) => ({ p, v: value(S.nb[p][zone], measure), n: S.nb[p][zone].length })).sort((i, j) => IDS.indexOf(i.p) - IDS.indexOf(j.p));
        return { z: zone, m: measure, rows, code: w & 1 ? 'E_BOOK_WHO' : w & 2 ? 'E_BOOK_ZONE' : w & 4 ? 'E_BOOK_MEASURE' : null };
      });
      return shuffle(S, list);
    }
    /** Pages: kazanan (eşitse null). */
    const winner = (page, measure) => {
      const [x, y] = page.rows, i = x.v / (x.n || 10), j = y.v / (y.n || 10);
      return i === j ? null : (measure === 'time' ? i < j : i > j) ? x.p : y.p;
    };
    /** Son hücumun tablosu bölümün defteridir; bu bölümde atılan atışlar yıldızlıdır. */
    function matchState(S) {
      const st = { k: 'hall', kind: 'match', ...hallState(S, 1), measure: 'basket' };
      st.who = IDS.filter((p) => !st.rest.includes(p));
      const seen = S.seen5 || {};
      st.seen = st.who.flatMap((p) => ZONES.filter((z) => seen[p]?.[z]).map((z) => `${p}.${z}`));
      st.data = JSON.parse(JSON.stringify(S.nb));
      // son hücum atış sayısı eşit olan bir noktada sorulur (varsa)
      const even = (z) => new Set(st.who.map((p) => st.data[p][z].length)).size === 1;
      if (!even(st.open)) st.open = ZONES.find(even) || st.open;
      st.best = bestOf(st.data, st.who, st.open, 'basket');
      return st;
    }
    function build(S, kind) {
      S.nb ??= newBook(S);
      const st = kind === 'match' ? matchState(S) : kind === 'look' ? look(S) : quarrel(S, kind);
      const name = `hall${kind[0].toUpperCase()}${kind.slice(1)}`;
      return { kind: name, hall: true, rows: [], steps: [st], ...(kind === 'match' ? { us: 10, them: 11, team: 1 } : {}) };
    }
    /** Görev sırası her bölüm açılışında karışır; yanlıştan sonra aynı türden yeni bir iddia gelir. */
    function kindAt(S, i) {
      if (!S.order5 || S.order5.length !== KINDS.length || (S.newRun && i === 0)) { S.order5 = shuffle(S, KINDS); S.seen5 = {}; S.nb = newBook(S); }
      S.newRun = false;
      return S.order5[i];
    }
    const tasks = Object.fromEntries(PLAN.map((name, i) => [name, (S) => build(S, name === 'hallMatch' ? 'match' : kindAt(S, i))]));

    const current = (S) => S.task.steps[S.si];
    const rowsOf = (st, plan, measure) => ({ measure, rows: IDS.filter((p) => plan[p]).map((p) => ({ p, zone: plan[p], shots: st.data[p][plan[p]] })) });
    function reset(S) {
      const st = current(S);
      // koçun panosunun üç parçası: kim (who), nereden (zone), ne sayılsın (measure)
      S.h = { phase: 'set', who: [], zone: null, plan: {}, measure: null, ran: null, pick: null, made: null, mark: null, code: null, demo: false, half: false, guess: null, none: false, pin: null, proof: null, dup: false, sum: null };
      // bölümün ilk görevinde savunmanın neden önemli olduğu bir kez gösterilir (tür ne olursa olsun)
      if (st.kind !== 'match' && !S.blockShown) { S.h.demo = true; S.blockShown = true; }
    }

    /** Koçun kutusundaki yönerge: her iddia görevinde aynıdır, türü söylemez. */
    function worry(S) {
      return { key: current(S).kind === 'match' ? 'hall.match' : `hall.claim.${S.variant % 4}`, vars: {} };
    }
    /** Panodaki üç parçadan çıkan araştırma sorusu (üçü de doluysa). */
    function question(S) {
      const h = S.h, ids = IDS.filter((p) => h.who.includes(p));
      if (!ids.length || !h.zone || !h.measure) return null;
      return { key: `q.${ids.length === 1 ? 'one' : 'team'}.${h.measure}`, vars: { z: `s.h.q.${h.zone}`, p: list(ids) } };
    }
    /** Salonda gözle görülenler: görünüm bunu çizer; test botu da yalnız bunu (ve yazıları) okur. */
    function scene(S) {
      const st = current(S);
      return {
        players: IDS.map((id) => ({ id, injured: st.rest.includes(id), ball: st.ball === id, bottle: st.bottle === id, number: st.nums[id] })),
        defense: st.kind === 'match' ? ZONES.filter((z) => z !== st.open) : st.guard,
        duty: st.duty,
        worry: worry(S),
        claims: st.claims || [],
        pages: st.pages?.map((p) => ({ z: p.z, m: p.m, rows: p.rows })) || null,
        question: question(S),
        table: st.kind === 'match' ? IDS.map((p) => ({ p, counts: ZONES.map((z) => value(st.data[p][z], 'basket')), shots: ZONES.map((z) => st.data[p][z].length), seen: ZONES.map((z) => st.seen.includes(`${p}.${z}`)) })) : null,
        book: S.h.ran,
      };
    }

    /** Kurulumun kavgaya uymayan ilk yanı. */
    function fault(S, st) {
      const plan = S.h.plan, ids = IDS.filter((p) => plan[p]);
      if (ids.length === 1) return 'E_ONE';
      if (ids.length !== st.who.length || ids.some((p) => !st.who.includes(p))) return 'E_GROUP';
      if (ids.some((p) => plan[p] !== st.open)) return 'E_OFF_TOPIC';
      return S.h.measure === st.measure ? null : 'E_MEASURE';
    }
    function judge(S, stepId, code, response) { attempt(S, stepId, !code, code, response); }
    function finish(S, code, key, vars, mark) {
      S.h.phase = 'done'; S.h.mark = mark || null; S.h.code = code;
      if (code) { S.task.failed = true; S.taskWrong = true; }
      return next(S, key, vars);
    }
    /** Yanlış iş: ileti gönderileni de gerekeni de adıyla söyler; ikisi sahada ışıklanır. */
    function wrong(S, st, code) {
      const plan = S.h.plan, ids = IDS.filter((p) => plan[p]), off = ids.filter((p) => plan[p] !== st.open);
      const vars = {
        sent: list(ids), need: list(st.who), sz: off.length ? `s.h.q.${plan[off[0]]}` : '', nz: `s.h.zn.${st.open}`,
        c: S.h.measure ? `s.h.count.${S.h.measure}` : '', m: `s.h.count.${st.measure}`,
      };
      const mark = code === 'E_GROUP' || code === 'E_ONE' ? { bad: ids.filter((p) => !st.who.includes(p)), need: st.who.filter((p) => !ids.includes(p)) }
        : code === 'E_OFF_TOPIC' ? { bad: off, need: [] } : null;
      const key = code === 'E_OFF_TOPIC' && !off.some((p) => st.guard.includes(plan[p])) ? 'why.E_OFF_TOPIC.open' : `why.${code}`;
      return finish(S, code, key, vars, mark);
    }

    /** Panodaki kim + nereden sahaya yansır: seçilen oyuncular o noktaya gider. */
    const move = (h) => { h.plan = h.zone ? Object.fromEntries(IDS.filter((p) => h.who.includes(p)).map((p) => [p, h.zone])) : {}; };
    /** Atışlar bitti: skor okunur. */
    const toRead = (S) => { S.h.phase = 'read'; say(S, 'fb.h.read', 'ok'); };
    const need = (st) => (st.kind === 'look' ? { bad: [], need: [st.target] } : null);

    /** Defterden bir sayfa panoya asılır; iki oyuncu sayfayı sahada canlandırır. Yanlış sayfa hemen belli olur. */
    function pin(S, st, i) {
      const h = S.h;
      h.pick = i;
      if (st.kind === 'look') {
        const code = GLANCE.includes(st.variant) ? 'E_GLANCE' : 'E_INFO';
        judge(S, 'book', code, `${i}`);
        return finish(S, code, `why.page.look.${st.variant}`, {}, null);
      }
      const pg = st.pages[i];
      h.pin = i;
      h.plan = Object.fromEntries(pg.rows.map((r) => [r.p, pg.z]));
      if (pg.code) {
        judge(S, 'book', pg.code, `${pg.z} ${pg.m} ${pg.rows.map((r) => r.p).join(' ')}`);
        const vars = { c: `s.h.count.${st.measure}`, m: `s.h.count.${pg.m}`, sz: `s.h.zn.${pg.z}`, nz: `s.h.zn.${st.open}`, p: list(pg.rows.map((r) => r.p).filter((p) => !st.who.includes(p))), need: list(st.who) };
        return finish(S, pg.code, `why.${pg.code}`, vars, null);
      }
      h.phase = 'read';
      say(S, 'fb.h.pinned', 'ok');
    }

    function apply(S, id) {
      const st = current(S), h = S.h, [verb, arg] = id.split('-');
      if (h.phase === 'race') {
        if (verb === 'halftime') h.half = true;
        else if (verb === 'guess') { h.half = true; h.guess = arg; }
        else if (verb === 'raced') toRead(S);
        return;
      }
      if (h.phase === 'set') {
        if (verb === 'sel') {
          // maçta tek atıcı vardır: yeni oyuncu eskisinin yerine geçer
          h.who = h.who.includes(arg) ? h.who.filter((p) => p !== arg) : st.kind === 'match' ? [arg] : [...h.who, arg];
          move(h); return;
        }
        if (verb === 'spot') { h.zone = arg; move(h); if (!h.who.length) say(S, 'fb.h.pickFirst', 'info'); return; }
        if (verb === 'note') return pin(S, st, Number(arg));
        if (verb === 'none') { if (st.kind !== 'match') h.none = !h.none; return; }
        const ids = IDS.filter((p) => h.who.includes(p));
        if (st.kind === 'match') {
          if (verb !== 'run') return;
          if (!ids.length) { say(S, 'fb.h.emptyMatch', 'warn'); return; }
          if (!h.zone) { say(S, 'fb.h.noZone', 'warn'); return; }
          const who = ids[0], zone = h.zone, cell = st.data[who][zone];
          const top = rate(st.data[st.best][st.open], 'basket'), ties = st.who.filter((p) => rate(st.data[p][st.open], 'basket') === top);
          const code = st.rest.includes(who) ? 'E_MATCH_HURT' : zone !== st.open ? 'E_MATCH_ZONE' : !ties.includes(who) ? 'E_MATCH_PLAYER' : null;
          judge(S, 'attack', code, `${who}.${zone}`);
          // karar veriye göre yargılanır; topun girip girmemesi 10'daki sayıya göre çekilir (savunmadan geçmez)
          h.pick = who; h.made = zone === st.open && !st.rest.includes(who) && int(S, 0, cell.length - 1) < value(cell, 'basket');
          const v = said(cell, 'basket'), bv = said(st.data[st.best][st.open], 'basket');
          if (h.made) S.score += 2;
          const vars = { name: nameOf(who), bname: nameOf(st.best), v, bv, nzz: `s.h.zn.${st.open}`, us: S.score, them: S.task.them, at: `s.h.q.${st.open}`, z: `s.h.q.${zone}`, other: nameOf(ties.find((p) => p !== who) || who) };
          const key = !code ? `fb.h.${h.made ? (ties.length > 1 ? 'tieScored' : 'scored') : ties.length > 1 ? 'tieMissed' : 'missedRight'}`
            : code === 'E_MATCH_PLAYER' && h.made ? 'why.E_MATCH_PLAYER.lucky' : `why.${code}`;
          return finish(S, code, key, vars, code ? { bad: [who], need: code === 'E_MATCH_ZONE' ? [] : [st.best] } : { bad: [], need: [who] });
        }
        if (verb === 'm') { h.measure = arg; return; }
        if (verb === 'coach') {
          if (ids.length !== 1) return;
          const who = ids[0];
          if (st.kind !== 'look') {
            h.pick = who;
            judge(S, 'coach', 'E_GUESS', who);
            return finish(S, 'E_GUESS', 'why.E_GUESS', { name: nameOf(who) }, { bad: [who], need: [] });
          }
          // iddia sahibi olmayan biri ancak “ikisi de yanılıyor” dendikten sonra gösterilir
          const claimed = st.claimants.includes(who);
          if (claimed === h.none) { say(S, h.none ? 'fb.h.noneClaimant' : 'fb.h.notClaimant', 'warn', { name: nameOf(who) }); return; }
          h.pick = who;
          const right = who === st.target && (st.side === 2) === h.none;
          const glance = GLANCE.includes(st.variant), code = right ? null : glance ? 'E_GLANCE' : 'E_INFO';
          judge(S, 'coach', code, `${h.none ? 'none ' : ''}${who}`);
          // söylenen sahada denenir: herkes yan yana durur, sıralama ya da bilgi kendini gösterir
          h.proof = { variant: st.variant, ids: IDS.filter((p) => (glance ? !st.rest.includes(p) : true)) };
          const vars = { name: nameOf(who), need: nameOf(st.target), n: st.nums[st.target] };
          const key = code ? `why.${code}.${glance ? st.variant : st.variant === 'num' ? 'num' : 'duty'}` : `fb.h.${glance ? 'glance' : 'info'}`;
          return finish(S, code, key, vars, { bad: code ? [who] : [], need: [st.target] });
        }
        if (verb !== 'run') return;
        if (!ids.length) { say(S, 'fb.h.empty', 'warn'); return; }
        if (!h.zone) { say(S, 'fb.h.noZone', 'warn'); return; }
        if (!h.measure) { say(S, 'fb.h.noMeasure', 'warn'); return; }
        // antrenman gerçekten atılır: kurulan neyse deftere o yazılır
        const code = st.kind === 'look' ? 'E_NEEDLESS' : fault(S, st);
        // yeni veri toplamak yanlış değildir: sayfa hazır olsa da kurulum doğruysa atışlar yapılır
        if (st.kind === 'page' && !code) {
          // yeni atışlar defterdekilerin üstüne eklenir; soru hepsine birlikte bakılarak yargılanır
          const old = Object.fromEntries(st.who.map((p) => [p, { [st.open]: S.nb[p][st.open] }]));
          st.data = practiceData(S, st.who, st.open, st.measure);
          const all = Object.fromEntries(st.who.map((p) => [p, { [st.open]: old[p][st.open].concat(st.data[p][st.open]) }]));
          const lead = (d) => { const [x, y] = st.who.map((p) => rate(d[p][st.open], st.measure)); return x === y ? null : bestOf(d, st.who, st.open, st.measure); };
          st.best = lead(all);
          st.early = null; h.dup = true;
          h.sum = { turned: lead(old) !== st.best, rows: st.who.map((p) => ({ p, old: value(old[p][st.open], st.measure), oldN: old[p][st.open].length,
            add: value(st.data[p][st.open], st.measure), total: value(all[p][st.open], st.measure), n: all[p][st.open].length })) };
          // gereksiz atışma cezasızdır ama iş ilk denemede çözülmüş sayılmaz
          S.taskWrong = true;
        }
        const data = st.data && st.who.every((p) => h.plan[p]) && ids.length === 2 && h.zone === st.open ? st.data : practiceData(S, ids, h.zone, h.measure);
        h.ran = rowsOf({ data }, h.plan, h.measure);
        S.seen5 ??= {};
        for (const r of h.ran.rows) { (S.seen5[r.p] ??= {})[r.zone] = r.shots; S.nb[r.p][r.zone] = S.nb[r.p][r.zone].concat(r.shots); }
        judge(S, 'setup', code, `${ids.join(' ')} ${h.zone} ${h.measure}`);
        if (st.kind === 'look') return finish(S, code, `why.E_NEEDLESS.${st.variant}`, {}, null);
        if (code) return wrong(S, st, code);
        h.phase = 'race';
        say(S, 'fb.h.race', 'info');
        S.duels = (S.duels || 0) + 1;
        return;
      }
      if (h.phase !== 'read' || (verb !== 'tie' && (verb !== 'line' || !h.plan[arg]))) return;
      const [a, b] = st.who, pg = h.pin === null ? null : st.pages[h.pin];
      const sum = h.sum, row = (p) => (pg ? pg.rows : sum?.rows)?.find((r) => r.p === p);
      const v = (p) => { const r = row(p); return r ? tally(pg ? r.v : r.total, r.n || 10, pg ? pg.m : st.measure) : said(st.data[p][st.open], st.measure); };
      const win = pg ? winner(pg, pg.m) : st.best;
      const pick = verb === 'tie' ? null : arg, code = pick === win ? null : 'E_ASK_PICK';
      h.pick = pg ? h.pin : pick || 'tie';
      judge(S, pg ? 'book' : 'pick', code, pick || 'tie');
      const lose = win ? st.who.find((p) => p !== win) : null, t = st.measure === 'time' ? '.time' : '';
      const vars = { name: nameOf(win || a), v: v(win || a), lname: nameOf(lose || b), lv: v(lose || b) };
      // “az atış yanıltır” yalnız yarıda öndeki gerçekten değiştiyse söylenir
      const swung = !pg && !!win && !!st.early && st.early !== win;
      const where = pg ? 'page' : sum ? 'dup' : 'duel';
      if (sum) vars.n = sum.rows[0].n;
      const key = code ? (!win ? `why.E_ASK_PICK.${sum ? 'dup.' : ''}tie` : `why.E_ASK_PICK.${where}${t}`)
        : h.dup ? `fb.h.dup${sum?.turned ? '.turn' : ''}${win ? t : '.tie'}`
          : !win ? `fb.h.${where}.tie` : pg ? `fb.h.page${t}` : swung ? `fb.h.duel.swing${t}` : `fb.h.duel.win${t}`;
      if (st.early) vars.early = nameOf(st.early);
      return finish(S, code, key, vars, code ? { bad: pick ? [pick] : [], need: win ? [win] : st.who } : { bad: [], need: win ? [win] : st.who });
    }
    function actions(S, add) {
      const h = S.h, st = current(S);
      if (h.phase === 'race') { if (!h.guess) for (const p of st.who) add(`guess-${p}`); if (!h.half) add('halftime'); add('raced'); }
      else if (h.phase === 'set') {
        for (const p of IDS) add(`sel-${p}`);
        for (const z of ZONES) add(`spot-${z}`);
        if (st.kind !== 'match') {
          if (h.who.length === 1) add('coach');
          add('none');
          for (const m of MEASURES) if (h.measure !== m) add(`m-${m}`);
          st.pages?.forEach((pg, i) => add(`note-${i}`));
        }
        add('run');
      } else if (h.phase === 'read') { for (const p of IDS) if (h.plan[p]) add(`line-${p}`); add('tie'); }
    }
    function good(S) {
      const st = current(S), h = S.h;
      if (h.phase === 'race') return 'raced';
      if (h.phase === 'read') { const w = h.pin === null ? st.best : winner(st.pages[h.pin], st.pages[h.pin].m); return w ? `line-${w}` : 'tie'; }
      if (st.kind === 'page') return `note-${st.pages.findIndex((p) => !p.code)}`;
      if (st.kind === 'look' && h.none !== (st.side === 2)) return 'none';
      const wanted = st.kind === 'look' ? [st.target] : st.kind === 'match' ? [st.best] : st.who;
      const extra = h.who.find((p) => !wanted.includes(p));
      if (extra) return `sel-${extra}`;
      const missing = wanted.find((p) => !h.who.includes(p));
      if (missing) return `sel-${missing}`;
      if (st.kind === 'look') return 'coach';
      if (h.zone !== st.open) return `spot-${st.open}`;
      if (st.kind !== 'match' && h.measure !== st.measure) return `m-${st.measure}`;
      return 'run';
    }
    return { ZONES, MEASURES, ERRORS, KINDS, PLAN, HEIGHT, PLACE, FITS, WORDS, THIRD, PAIRS, tasks, reset, apply, actions, good, worry, question, scene, value, winner, list, rate, tally, disc, pageDisc };
  };
})();
