// My Daily Adventure v2 — SAF kurallar (DOM yok). İki oyun: sınıfın kedisi kaçtı, yemekhane tezgâhı.
(function (w) {
  'use strict';
  const C = w.MDA_CONTENT;
  // need: art arda yardımsız kaç doğru gerekir. mode: show (örnek) | together (birlikte) | alone (tek başına)
  const LEVELS = [
    { id: 'C1', game: 'cat', mode: 'show', need: 1, levelId: 'G06-04-01-V01', outcome: 'G6-ING-25' },
    { id: 'C2', game: 'cat', mode: 'together', need: 2, levelId: 'G06-04-01-V02', outcome: 'G6-ING-25' },
    { id: 'C3', game: 'cat', mode: 'alone', need: 2, levelId: 'G06-04-01-V03', outcome: 'G6-ING-34' },
    { id: 'K1', game: 'canteen', mode: 'show', need: 1, levelId: 'G06-04-01-V04', outcome: 'G6-ING-34' },
    { id: 'K2', game: 'canteen', mode: 'together', need: 1, levelId: 'G06-04-01-V05', outcome: 'G6-ING-34' },
    { id: 'K3', game: 'canteen', mode: 'alone', need: 2, levelId: 'G06-04-01-V06', outcome: 'G6-ING-34' },
  ];
  const keys = Object.keys;
  const shuffle = (arr, t) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = t.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Aynı şey üst üste gelmesin: kullanılanlar bitmeden tekrar yok.
  function fresh(S, key, all, t, ok) {
    let used = S.used[key] || (S.used[key] = []);
    let pool = all.filter((x) => !used.includes(x) && (!ok || ok(x)));
    if (!pool.length) { used = S.used[key] = used.slice(-1); pool = all.filter((x) => !used.includes(x) && (!ok || ok(x))); }
    const v = t.pick(pool); used.push(v); return v;
  }

  function catTask(S, L, t) {
    // İlk iki görev sınıfta/koridorda ve kolay; sonra her yer.
    const first = L.mode !== 'alone';
    const spot = fresh(S, 'spot', keys(C.SPOTS), t, (k) => !first || (L.mode === 'show' ? ['desk_under', 'bluebench_under'] : ['sofa_behind', 'redbox_in', 'greenbench_under', 'plant_behind', 'shelf_behind']).includes(k));
    const sp = C.SPOTS[spot];
    const tpl = fresh(S, 'tpl-' + L.mode, C.CAT[L.mode], t);
    // "değil / eskiden" denen yer: aynı eşya ya da eş eşya, ki cümlenin tamamı okunsun
    const near = keys(C.SPOTS).filter((k) => k !== spot && (C.SPOTS[k].furn === sp.furn || (sp.type && C.SPOTS[k].type === sp.type)));
    const other = near.length ? t.pick(near) : t.pick(keys(C.SPOTS).filter((k) => k !== spot && C.SPOTS[k].room === sp.room));
    const text = tpl.replace('{p}', sp.en).replace('{o}', C.SPOTS[other].en).replace('{r}', C.ROOMS[sp.room].en);
    return { game: 'cat', spot, other: tpl.includes('{o}') ? other : null, text, speaker: fresh(S, 'speaker', keys(C.FRIENDS), t), stage: 'search' };
  }

  function canteenTask(S, L, t) {
    const ids = keys(C.FRIENDS), acts = shuffle(keys(C.ACTS), t);
    const seats = {}; ids.forEach((id, i) => { seats[id] = acts[i]; });
    const who = fresh(S, 'who', ids, t), act = seats[who], f = C.FRIENDS[who];
    const food = fresh(S, 'food', keys(C.FOODS), t);
    const second = fresh(S, 'food2', keys(C.FOODS), t, (k) => k !== food && !(C.FOODS[k].drink && C.FOODS[food].drink));
    const n = L.mode === 'show' ? 1 : C.FOODS[food].drink || food === 'soup' ? 1 : L.mode === 'alone' ? t.int(2, 3) : 2;
    const order = { [food]: n, [second]: 1 };
    const say = (k, c) => (c > 1 ? C.NUM[c] + ' ' + C.FOODS[k].many : C.FOODS[k].one);
    const list = say(food, n) + ' and ' + say(second, 1);
    const desc = 'the ' + (f.girl ? 'girl' : 'boy') + ' who is ' + act;
    const she = f.girl ? 'she' : 'he';
    let text, usual = null;
    if (L.mode === 'alone') {
      usual = fresh(S, 'usual', keys(C.FOODS), t, (k) => k !== food && k !== second);
      text = fresh(S, 'ktpl', ['a', 'b'], t) === 'a'
        ? `${cap(desc)} usually has ${C.FOODS[usual].one}, but today ${she} wants ${list}.`
        : `Today ${desc} doesn’t want ${C.FOODS[usual].one}. Please take ${f.girl ? 'her' : 'him'} ${list}.`;
    } else text = `${cap(desc)} wants ${list}.`;
    return { game: 'canteen', who, seats, order, usual, text, speaker: 'gul', stage: 'counter', tray: {} };
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  const level = (S) => LEVELS[S.k] || null;
  function newTask(S, t) {
    const L = level(S);
    S.task = !L ? null : L.game === 'cat' ? catTask(S, L, t) : canteenTask(S, L, t);
    if (S.task) { S.task.n = ++S.serial; S.task.hint = false; }
  }

  function init(seed, t) {
    const S = { k: 0, streak: 0, serial: 0, used: {}, last: null, events: [], solved: 0, slips: 0, helped: {}, walk: false };
    newTask(S, t);
    return S;
  }

  /** Bakılan yer yanlışsa hata kodu. */
  function lookError(task, spot) {
    const a = C.SPOTS[task.spot], b = C.SPOTS[spot];
    if (a.furn === b.furn) return 'E_PREPOSITION';
    if (a.type && a.type === b.type) return 'E_COLOUR';
    return 'E_PLACE';
  }
  function giveError(task, who, tray) {
    if (who !== task.who) return 'E_PERSON';
    const want = task.order;
    if (task.usual && tray[task.usual]) return 'E_USUAL';
    if (keys(tray).some((k) => tray[k] && !want[k]) || keys(want).some((k) => !tray[k])) return 'E_FOOD';
    if (keys(want).some((k) => tray[k] !== want[k])) return 'E_NUMBER';
    return null;
  }

  /** Doğru cevabı açıklayan tek Türkçe cümle. Yalnız ekrandaki cümlede geçen sözleri alıntılar. */
  function reason(task, code, arg) {
    if (code === 'E_STOP') return 'Arkadaşın “Stop!” dedi, yani “Dur!”; yürümeyi sürdürünce Pamuk ürküp kaçtı.';
    if (task.game === 'cat') {
      const a = C.SPOTS[task.spot], b = C.SPOTS[arg];
      if (code === 'E_PREPOSITION') return `“${a.rel}” ${C.REL[a.rel]} demek; sen eşyanın ${b.rel === 'under' ? 'altına' : b.rel === 'in' ? 'içine' : 'arkasına'} baktın, Pamuk ${a.tr} tarafındaydı.`;
      if (code === 'E_COLOUR') return `Cümlede “${a.en.split(' ').slice(-2).join(' ')}” deniyordu; sen öteki renge, ${b.tr} tarafına baktın.`;
      return `Cümlede “${a.en}” deniyordu, yani ${a.tr}; sen ${b.tr} tarafına baktın.`;
    }
    const f = C.FRIENDS[task.who];
    const want = keys(task.order).map((k) => `${task.order[k]} ${C.FOODS[k].tr}`).join(' ve ');
    if (code === 'E_PERSON') return `Sipariş “who is ${task.seats[task.who]}” olan, yani şu an ${C.ACTS_WHO[task.seats[task.who]]} ${f.girl ? 'kızındı' : 'çocuğundu'}; ${C.FRIENDS[arg].name} ${C.ACTS[task.seats[arg]]}.`;
    if (code === 'E_USUAL') return `“usually” genelde, “today” bugün demek: ${C.FOODS[task.usual].tr} her günkü isteği, bugün istenen ${want}.`;
    if (code === 'E_NUMBER') return `Sayıyı kaçırdın: bugün istenen ${want}.`;
    return `Tepside istenmeyen ya da eksik yiyecek vardı: istenen ${want}.`;
  }

  /** İpucu: yalnız cümlede geçen sözler + Türkçe karşılığı. */
  function hintFor(task) {
    const out = [];
    if (task.game === 'cat') {
      const a = C.SPOTS[task.spot];
      out.push({ en: a.rel, tr: C.REL[a.rel] });
      const words = { desk: ['desk', 'masa'], sofa: ['sofa', 'koltuk'], redbox: ['red box', 'kırmızı kutu'], bluebox: ['blue box', 'mavi kutu'], shelf: ['bookcase', 'kitaplık'], bluebench: ['blue bench', 'mavi bank'], greenbench: ['green bench', 'yeşil bank'], plant: ['big plant', 'büyük saksı bitkisi'], locker: ['locker', 'kilitli dolap'], counter: ['counter', 'tezgâh'], crate: ['fruit box', 'meyve sandığı'], table: ['round table', 'yuvarlak masa'], fridge: ['fridge', 'buzdolabı'] }[a.furn];
      out.push({ en: words[0], tr: words[1] });
    } else {
      const act = task.seats[task.who];
      out.push({ en: 'who is ' + act, tr: C.ACTS_WHO[act] });
      for (const k of keys(task.order)) { const f = C.FOODS[k]; const en = task.order[k] > 1 ? f.many : f.one; out.push({ en, tr: f.tr }); }
    }
    return out;
  }

  function actions(S) {
    const task = S.task, out = [{ id: 'idle', idle: true }];
    if (S.walk) return [{ id: 'arrive' }, ...out];
    if (!task) return out;
    const L = level(S);
    if (L.mode === 'show' && task.stage !== 'sneak') return [{ id: 'watched' }, ...out];
    if (task.game === 'cat') {
      if (task.stage === 'search') for (const k of keys(C.SPOTS)) out.push({ id: 'look:' + k });
      else out.push({ id: 'catch' }, { id: 'scare' });
    } else if (task.stage === 'counter') {
      for (const k of keys(C.FOODS)) { if ((task.tray[k] || 0) < 3) out.push({ id: 'put:' + k }); if (task.tray[k]) out.push({ id: 'take:' + k }); }
      if (keys(task.tray).some((k) => task.tray[k])) out.push({ id: 'lift' });
    } else {
      for (const id of keys(C.FRIENDS)) out.push({ id: 'give:' + id });
      out.push({ id: 'back' });
    }
    if (L.mode !== 'show' && !task.hint) out.push({ id: 'hint' });
    return out;
  }

  function pass(S, t) {
    const L = level(S), task = S.task;
    const helped = task.hint;
    S.solved++;
    if (!helped) S.streak++; else S.streak = 0;
    S.last = { ok: true, n: task.n };
    S.events.push({ type: 'attempt', levelId: L.levelId, taskId: L.id + '-' + task.n, correct: true, errorCode: null, hintLevel: helped ? 1 : L.mode === 'together' ? 1 : 0 });
    // yardım isteyen tek başına bölümde bir benzerini daha çözer
    // örnekten sonraki 'birlikte' bölümünde ipucu geçişi engellemez; 'tek başına' bölümünde yardımsız olmalı
    if (L.mode !== 'alone' && helped) S.streak++;
    if (S.streak >= L.need) {
      S.events.push({ type: 'level_completed', levelId: L.levelId });
      const prev = L.game;
      S.k++; S.streak = 0;
      if (level(S) && level(S).game !== prev) { S.walk = true; S.task = null; return; }
    }
    newTask(S, t);
  }
  function fail(S, t, code, arg) {
    const L = level(S), task = S.task;
    S.slips++; S.streak = 0;
    S.last = { ok: false, n: task.n, code, why: reason(task, code, arg), game: task.game, arg, task: JSON.parse(JSON.stringify(task)) };
    S.events.push({ type: 'attempt', levelId: L.levelId, taskId: L.id + '-' + task.n, correct: false, errorCode: code, hintLevel: task.hint ? 1 : 0 });
    newTask(S, t);
  }

  function apply(S, a, t) {
    const [verb, arg] = a.id.split(':');
    const task = S.task;
    if (S.events.length > 40) S.events.splice(0, S.events.length - 40);
    if (verb === 'arrive') { S.walk = false; S.last = null; newTask(S, t); }
    else if (verb === 'hint') { task.hint = true; S.helped[level(S).id] = true; }
    else if (verb === 'watched') {
      if (task.game === 'cat') task.stage = 'sneak'; // örnekte yakalamayı çocuk yapar
      else { S.k++; S.streak = 0; S.last = null; newTask(S, t); }
    } else if (verb === 'look') {
      if (arg === task.spot) { task.stage = 'sneak'; S.last = null; }
      else fail(S, t, lookError(task, arg), arg);
    } else if (verb === 'catch') pass(S, t);
    else if (verb === 'scare') { if (level(S).mode !== 'show') fail(S, t, 'E_STOP'); }
    else if (verb === 'put') task.tray[arg] = (task.tray[arg] || 0) + 1;
    else if (verb === 'take') { task.tray[arg]--; if (!task.tray[arg]) delete task.tray[arg]; }
    else if (verb === 'lift') { task.stage = 'carry'; S.last = null; }
    else if (verb === 'back') task.stage = 'counter';
    else if (verb === 'give') {
      const code = giveError(task, arg, task.tray);
      if (code) fail(S, t, code, arg); else pass(S, t);
    }
  }

  w.GAME_RULES = {
    LEVELS, init, actions, apply, hintFor, reason, lookError, giveError,
    status: (S) => (S.k >= LEVELS.length ? 'won' : 'playing'),
    progress: (S) => S.k / LEVELS.length,
    phase: (S) => { const L = level(S); return !L ? 'transfer' : L.mode === 'show' ? 'model' : L.mode === 'together' ? 'guided' : 'independent'; },
    tags: (S, a) => (a.id.startsWith('look:') && S.task ? [a.id === 'look:' + S.task.spot ? 'K1:follow' : 'K1:violate'] : []),
  };
})(typeof window !== 'undefined' ? window : globalThis);
