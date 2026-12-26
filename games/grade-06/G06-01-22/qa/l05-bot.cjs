// L05 “yalnız ekranda görünen” çözücü: bir çocuğun yaptığı gibi cümleyi anlar, salona bakar, kartı ve
// defteri okur. Oyun durumuna bakmaz; girdi ekrandaki yazılar ve nesnelerdir (tarayıcıda DOM'dan, birim
// testte sahne modelinden kurulur). Girdi: { worry, actors:[{id,name,injured,ball,bottle,number,zone,selected}],
// defense:[bölge], duty:{balls,water} (ad), measure, ids:Set(şu an dokunulabilen), rows:[{id,zone,value}],
// counted:'basket'|'rim'|'time', notes:[yazı], cards:{i:yazı}, hung, table:[{id,counts}] }
(() => {
  const ZONES = ['far', 'line', 'near'];
  const TALL = ['sirik', 'komur', 'diken', 'zipir'];
  const measureOf = (text) => (/çembere/.test(text) ? 'rim'
    : /fileden|puan|sayı yapar|sayı getir/.test(text) ? 'basket'
      : /oyalanmadan|hızlı|çabuk|saniyede/.test(text) ? 'time' : null);
  const zoneOfText = (text) => (/Uzaktan/i.test(text) ? 'far' : /Faul|Çizgiden/.test(text) ? 'line' : /pota dib/i.test(text) ? 'near' : null);
  const openOf = (v) => ZONES.find((z) => !v.defense.includes(z));

  function solve(v) {
    const { worry, actors, ids } = v;
    const healthy = actors.filter((a) => !a.injured).map((a) => a.id);
    const coach = (who) => (actors.find((a) => a.id === who).selected ? 'coach' : `sel-${who}`);
    const open = openOf(v);
    if (ids.has('note-0')) {
      const zone = v.rows[0].zone, one = v.rows.length === 1 ? actors.find((a) => a.id === v.rows[0].id).name : null;
      return `note-${v.notes.findIndex((n) => measureOf(n) === v.counted && zoneOfText(n) === zone && (one ? n.includes(one) : !actors.some((a) => n.includes(a.name))))}`;
    }
    if ([...ids].some((i) => i.startsWith('num-'))) return `num-${v.rows[0].value}`;
    if ([...ids].some((i) => i.startsWith('line-'))) {
      const best = v.rows.reduce((m, r) => ((v.counted === 'time' ? r.value < m.value : r.value > m.value) ? r : m), v.rows[0]);
      return `line-${best.id}`;
    }
    if (v.table) { // son hücum: boş yerin sütununda, oynayabilenlerin en iyisi
      const k = ZONES.indexOf(open);
      const best = v.table.filter((r) => healthy.includes(r.id)).reduce((m, r) => (r.counts[k] > m.counts[k] ? r : m));
      const a = actors.find((x) => x.id === best.id);
      if (a.zone === open) return 'run';
      return a.selected ? `spot-${open}` : `sel-${best.id}`;
    }
    if (/en uzunu/.test(worry)) return coach(TALL.find((p) => healthy.includes(p)));
    if (/en ufağı/.test(worry)) return coach(TALL.filter((p) => healthy.includes(p)).at(-1));
    if (/top tutan/.test(worry)) return coach(actors.find((a) => a.ball).id);
    if (/su şişesi/.test(worry)) return coach(actors.find((a) => a.bottle).id);
    const number = worry.match(/(\d+) numaralı/);
    if (number) return coach(actors.find((a) => a.number === Number(number[1])).id);
    if (/topları kim/.test(worry)) return coach(actors.find((a) => a.name === v.duty.balls).id);
    if (/suyu kim/.test(worry)) return coach(actors.find((a) => a.name === v.duty.water).id);
    // geriye antrenman isteyen dertler kalır
    const holder = /Topu tutan arkadaş/.test(worry) ? actors.find((a) => a.ball) : null;
    const who = holder ? [holder.id] : healthy, measure = measureOf(worry);
    const rightCard = () => {
      const i = Object.keys(v.cards).find((k) => { const c = v.cards[k]; return /10 atış|10’ar/.test(c) && zoneOfText(c) === open && measureOf(c) === measure && (!holder || c.includes(holder.name)); });
      return i === undefined ? null : `q-${i}`;
    };
    const off = actors.find((a) => a.zone && (!who.includes(a.id) || a.zone !== open));
    const missing = actors.find((a) => who.includes(a.id) && !a.zone);
    if (ids.has('stop')) { // yardımcının antrenmanı: salona uyuyorsa sürsün, uymuyorsa dursun
      if (off || missing || v.measure !== measure) return 'stop';
      return v.hung ? 'letrun' : rightCard();
    }
    if (off) return `sel-${off.id}`;
    if (missing) return missing.selected ? `spot-${open}` : `sel-${missing.id}`;
    if (v.measure !== measure) return `m-${measure}`;
    return v.hung ? 'run' : rightCard();
  }

  /** Kural durumundan ekranda görülenler (birim test ve tarif ölçümü için). */
  function viewOf(R, tr, S) {
    const H = R.season.hall, sc = H.scene(S), h = S.h;
    const text = (o) => { const out = (tr[o.key] || o.key).replace(/\{(\w+)\}/g, (_, k) => { const x = (o.vars || {})[k]; return String(x).startsWith('s.') ? tr[x] : x; }); return out; };
    const book = sc.book;
    return {
      worry: text(sc.worry),
      actors: sc.players.map((p) => ({ ...p, name: R.nameOf(p.id), zone: S.task.steps[0].kind === 'book' ? null : h.plan[p.id] || null, selected: h.sel === p.id })),
      defense: sc.defense,
      duty: { balls: R.nameOf(sc.duty.balls), water: R.nameOf(sc.duty.water) },
      measure: h.measure,
      ids: new Set(R.actions(S).map((a) => a.id)),
      rows: book ? book.rows.map((r) => ({ id: r.p, zone: r.zone, value: H.value(r.shots, book.measure) })) : [],
      counted: book?.measure,
      notes: sc.notes ? sc.notes.map(text) : [],
      cards: sc.cards ? Object.fromEntries(R.actions(S).filter((a) => a.id.startsWith('q-')).map((a) => [a.id.slice(2), text(sc.cards[a.id.slice(2)])])) : {},
      hung: S.h.hung !== false,
      table: sc.table ? sc.table.map((r) => ({ id: r.p, counts: r.counts })) : null,
    };
  }

  if (typeof module !== 'undefined') module.exports = { solve, viewOf, measureOf, zoneOfText };
  else window.L05_BOT = { solve, measureOf, zoneOfText };
})();
