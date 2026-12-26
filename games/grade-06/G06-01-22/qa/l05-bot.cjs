// L05 “yalnız ekranda görünen” çözücü: bir çocuğun yaptığı gibi cümleyi anlar, salona bakar, defteri okur.
// Oyun durumuna bakmaz; girdi ekrandaki yazılar ve nesnelerdir (tarayıcıda DOM'dan, birim testte sahne
// modelinden kurulur). Girdi: { worry, actors:[{id,name,injured,ball,bottle,number,zone,selected}],
// defense:[bölge], duty:{balls,water} (ad), measure, ids:Set(şu an dokunulabilen), rows:[{id,zone,value}],
// counted:'basket'|'rim'|'time', notes:[yazı] }
(() => {
  const ZONES = ['far', 'line', 'near'];
  const TALL = ['sirik', 'komur', 'diken', 'zipir'];
  const measureOf = (text) => (/sayıyı kim getirir|içeri sok|sayı getirir/.test(text) ? 'basket'
    : /havayı|potaya uğr|Potayı en sık|potaya en çok/.test(text) ? 'rim'
      : /bekletmeyen|çabuk/.test(text) ? 'time' : null);
  const zoneOfNote = (text) => (/^Uzaktan/.test(text) ? 'far' : /^Faul/.test(text) ? 'line' : 'near');

  function solve(v) {
    const { worry, actors, ids } = v;
    const healthy = actors.filter((a) => !a.injured).map((a) => a.id);
    const coach = (who) => (actors.find((a) => a.id === who).selected ? 'coach' : `sel-${who}`);
    if (ids.has('stop')) return 'stop';
    if (ids.has('note-0')) {
      const zone = v.rows[0].zone, inBook = v.rows.map((r) => r.id);
      const i = v.notes.findIndex((n) => measureOf(n) === v.counted && zoneOfNote(n) === zone && !actors.some((a) => n.includes(a.name) && !inBook.includes(a.id)));
      return `note-${i}`;
    }
    if ([...ids].some((i) => i.startsWith('num-'))) return `num-${v.rows[0].value}`;
    if ([...ids].some((i) => i.startsWith('line-'))) {
      const best = v.rows.reduce((m, r) => ((v.counted === 'time' ? r.value < m.value : r.value > m.value) ? r : m), v.rows[0]);
      return `line-${best.id}`;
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
    const who = /Topu tutan arkadaş/.test(worry) ? [actors.find((a) => a.ball).id] : healthy;
    const zone = ZONES.find((z) => !v.defense.includes(z)), measure = measureOf(worry);
    const off = actors.find((a) => a.zone && (!who.includes(a.id) || a.zone !== zone));
    if (off) return `sel-${off.id}`;
    const missing = actors.find((a) => who.includes(a.id) && !a.zone);
    if (missing) return missing.selected ? `spot-${zone}` : `sel-${missing.id}`;
    if (v.measure !== measure) return `m-${measure}`;
    return ids.has('hang') ? 'hang' : 'run';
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
    };
  }

  if (typeof module !== 'undefined') module.exports = { solve, viewOf, measureOf };
  else window.L05_BOT = { solve, measureOf };
})();
