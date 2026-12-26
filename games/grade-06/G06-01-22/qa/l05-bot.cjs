// L05 “yalnız ekranda görünen” çözücü: bir çocuğun yaptığı gibi tartışmadaki cümleleri anlar, salona ve
// deftere bakar. Oyun durumuna bakmaz; girdi ekrandaki yazılar ve nesnelerdir (tarayıcıda DOM'dan, birim
// testte sahne modelinden kurulur). Cümleyi anlamak = cümlenin hangi anlama geldiğini bilmek: sözlük
// çeviri dosyasından kurulur. Girdi: { actors:[{id,name,injured,ball,bottle,number,zone,selected,score}],
// claims:[{id,text}], defense:[bölge], duty:{balls,water} (ad), zone ve measure (panodaki), ids:Set (şu an
// dokunulabilen), pages:[{zone,measure,rows:[{id,v}]}]|null (defter kapalıysa null), table:[{id,counts}] }.
(() => {
  const ZONES = ['far', 'line', 'near'];
  const TALL = ['sirik', 'komur', 'diken', 'zipir'];
  const FITS = { far: ['far'], line: ['line'], near: ['near'], fl: ['far', 'line'], ln: ['line', 'near'] };
  /** Çeviri dosyasından “cümle → anlam”. */
  function lexicon(tr) {
    const out = [];
    for (const [k, text] of Object.entries(tr)) {
      let m;
      const re = () => new RegExp(`^${text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace('{n}', '(\\d+)')}$`);
      if ((m = k.match(/^h\.c\.z\.(\w+)\.\d+$/))) out.push({ re: re(), fits: FITS[m[1]] });
      else if ((m = k.match(/^h\.c\.m\.(\w+)\.\d+$/))) out.push({ re: re(), measure: m[1] });
      else if (/^h\.c\.third\./.test(k)) out.push({ re: re(), third: true });
      else if ((m = k.match(/^h\.a\.(\w+)\.(\w+)\.\d+$/))) out.push({ re: re(), look: m[1], fact: m[1] === 'num' ? m[2] : null });
    }
    return out;
  }
  /** Konuşulanların anlamı: { look, n, fits, measure, a, b }. */
  function read(lex, claims) {
    const out = {};
    for (const c of claims) {
      const e = lex.find((x) => x.re.test(c.text));
      if (!e) throw new Error(`anlaşılmayan söz: ${c.text}`);
      if (e.fits) { out.fits = e.fits; out.a = c.id; }
      if (e.measure) { out.measure = e.measure; out.b = c.id; }
      if (e.look) { out.look = e.look; (out.speakers ??= []).push(c.id); if (e.fact) out.fact = e.fact; }
    }
    return out;
  }
  const winner = (rows, measure) => (rows[0].v === rows[1].v ? null : (measure === 'time' ? rows[0].v < rows[1].v : rows[0].v > rows[1].v) ? rows[0].id : rows[1].id);

  function solve(v, lex) {
    const { actors, ids } = v;
    const healthy = actors.filter((a) => !a.injured).map((a) => a.id);
    /** Panodaki “kim” istenen listeye getirilir: fazlası silinir, eksiği yazılır. */
    const gather = (want) => {
      const extra = actors.find((a) => a.selected && !want.includes(a.id)), missing = want.find((p) => !actors.find((a) => a.id === p).selected);
      return extra ? `sel-${extra.id}` : missing ? `sel-${missing}` : null;
    };
    if (ids.has('raced')) return 'raced';
    if (v.table) { // son hücum: boş yerin sütununda, oynayabilenlerin en iyisi
      const open = ZONES.find((z) => !v.defense.includes(z)), k = ZONES.indexOf(open);
      const best = v.table.filter((r) => healthy.includes(r.id)).reduce((m, r) => (r.counts[k] > m.counts[k] ? r : m));
      return gather([best.id]) || (v.zone === open ? 'run' : `spot-${open}`);
    }
    const said = read(lex, v.claims);
    if (ids.has('tie')) return winner(v.shooters.map((id) => ({ id, v: actors.find((a) => a.id === id).score })), v.counted) ? `line-${winner(v.shooters.map((id) => ({ id, v: actors.find((a) => a.id === id).score })), v.counted)}` : 'tie';
    if (said.look) {
      const by = {
        // “benden uzun yalnız bir kişi” = boyda ikinci; sayı özelliği kimin formasında tutuyorsa o
        tall: () => TALL.filter((p) => healthy.includes(p))[1], small: () => TALL.filter((p) => healthy.includes(p)).at(-2),
        num: () => said.fact,
        balls: () => actors.find((a) => a.name === v.duty.balls)?.id, water: () => actors.find((a) => a.name === v.duty.water)?.id,
      };
      const target = by[said.look]();
      if (!target) return 'open-list';
      // haklı olan iddiacılardan biri değilse önce “ikisi de yanılıyor” denir
      if (!said.speakers.includes(target) !== !!v.none) return 'none';
      return gather([target]) || 'coach';
    }
    // atış kavgası: savunmanın durmadığı, söze uyan yer; önce defterde hazır sayfa aranır
    const zone = said.fits.find((z) => !v.defense.includes(z)), who = [said.a, said.b];
    if (!v.pages) return 'open-book';
    const i = v.pages.findIndex((p) => p.zone === zone && p.measure === said.measure && p.rows.every((r) => who.includes(r.id)));
    if (i >= 0) return `note-${i}`;
    return gather(who) || (v.zone !== zone ? `spot-${zone}` : v.measure !== said.measure ? `m-${said.measure}` : 'run');
  }

  /** Kural durumundan ekranda görülenler (birim test ve tarif ölçümü için). */
  function viewOf(R, tr, S) {
    const H = R.season.hall, sc = H.scene(S), h = S.h, st = S.task.steps[0];
    const text = (o) => (tr[o.key] || o.key).replace(/\{(\w+)\}/g, (_, k) => String((o.vars || {})[k]));
    const pg = h.pin === null || h.pin === undefined ? null : st.pages[h.pin];
    const counted = pg ? pg.m : h.ran?.measure;
    return {
      actors: sc.players.map((p) => {
        const row = h.phase === 'read' && !pg && h.ran?.rows.find((r) => r.p === p.id), pv = h.phase === 'read' && pg?.rows.find((r) => r.p === p.id);
        // eski + yeni kartı varsa karar toplamdandır; sayılar atış başına karşılaştırılır
        const sum = h.phase === 'read' && h.sum?.rows.find((r) => r.p === p.id);
        return { ...p, name: R.nameOf(p.id), zone: h.plan[p.id] || null, selected: h.who.includes(p.id), score: sum ? sum.total / sum.n : pv ? pv.v / (pv.n || 10) : row ? H.value(row.shots, counted) / row.shots.length : undefined };
      }),
      claims: sc.claims.map((c) => ({ id: c.p, text: text(c) })),
      shooters: h.phase === 'read' ? Object.keys(h.plan) : [],
      none: h.none,
      counted,
      defense: sc.defense,
      duty: { balls: R.nameOf(sc.duty.balls), water: R.nameOf(sc.duty.water) },
      zone: h.zone,
      measure: h.measure,
      ids: new Set(R.actions(S).map((a) => a.id)),
      pages: sc.pages && st.kind !== 'match' ? sc.pages.map((p) => ({ zone: p.z, measure: p.m, rows: p.rows.map((r) => ({ id: r.p, v: r.v / (r.n || 10) })) })) : null,
      table: sc.table ? sc.table.map((r) => ({ id: r.p, counts: r.counts.map((n, i) => n / r.shots[i]) })) : null,
    };
  }

  if (typeof module !== 'undefined') module.exports = { solve, viewOf, lexicon, read, winner, FITS };
  else window.L05_BOT = { solve, lexicon, read };
})();
