// Coğrafya Kâşifi — 5.–12. bölümlerin işleri (saf veri, DOM yok). Metinler i18n/tr.json içinde (j.<id>.*).
// Üç temel eylem: put (kartı bir yere koy), path (yerleri sırayla seç), on (doğru kartları işaretle).
// Yerler land.js'teki ölçülebilir noktalardır; test her cevabı araziden bağımsız olarak denetler.
(() => {
  'use strict';
  const words = (s) => (s ? s.split(' ') : []);
  // p: yerler; put: { kart: 'izinli yerler' }; tok: seçilebilir kartlar; on: işaretlenecekler; start: başta konmuş kartlar (yanlış harita)
  const J = (id, job, w, p, o) => ({ id, job, w, pins: words(p), ...o });
  const put = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, words(v)]));

  // 5 · Yolu sen döşe: iki uç sabit; ara duraklar seçilir. ok: hafif eğimli parçalar (test araziden doğrular).
  const R = (id, w, ends, p, ok, build) => J(id, 'rota', w, p, { ends: words(ends), ok: words(ok), build, tok: [] });
  // Her yol en az iki ara durak ister: tek dokunuşla tahmin edilemez.
  const ROTA = [
    R('r1', 0, 'koy vadi', 'koy vadi kiyi1 ova dsirt yamac', 'koy-kiyi1 vadi-ova kiyi1-ova', 'karayolu'),
    R('r2', 0, 'kiyi2 kuzey', 'kiyi2 kuzey kiyi1 gecit dsirt kiyi', 'kiyi2-kiyi1 kuzey-gecit kiyi1-gecit', 'rayli'),
    R('r3', 0, 'bvadi3 vadi', 'bvadi3 vadi bvadi2 acik plato2 plato', 'bvadi3-bvadi2 bvadi2-acik vadi-acik plato2-plato', 'karayolu'),
    R('r4', 1, 'bati ic', 'bati ic kiyib agiz vadi bdag', 'bati-kiyib ic-agiz kiyib-agiz agiz-vadi', 'karayolu'),
    R('r5', 1, 'bati koy', 'bati koy kiyib kiyid dag ddag', 'bati-kiyib koy-kiyid kiyib-kiyid', 'rayli'),
  ];

  // 6 · Yanlış harita: her karttan bir tane; başta yanlış yerlerde durur.
  const M = (id, w, p, from) => J(id, 'onar', w, p, { tok: words(p).map((s) => 'f.' + s), put: put(Object.fromEntries(words(p).map((s) => ['f.' + s, s]))), start: Object.fromEntries(words(p).map((s, i) => ['f.' + s, words(from)[i]])), build: 'tabela' });
  const ONAR = [
    M('o1', 0, 'vadi plato ova', 'plato ova vadi'),
    M('o2', 0, 'delta koy ova2', 'koy ova2 delta'),
    M('o3', 0, 'yamac dag plato', 'plato dag yamac'),
    M('o4', 0, 'delta ova vadi2 plato2', 'ova delta plato2 vadi2'),
    M('o5', 1, 'vadi delta koy yamac', 'delta koy yamac vadi'),
    M('o6', 1, 'dag yamac plato delta vadi', 'yamac plato dag vadi delta'),
  ];

  // 7 · Gezginin defteri: dört cümleden biri yanlıştır ve yalnız ölçerek anlaşılır. Her cümle [tür, yer, yer|sayı, sayı]:
  // higher a b (a, b'den yüksek) · diff a b v (fark v m'den çok) · over a v · flat a · steep a · coast a (deniz kıyısı) · wet a (akarsu yanı)
  const D = (id, w, p, bad, claims) => J(id, 'defter', w, p, { tok: claims.split(';').map((_, i) => 'c' + (i + 1)), on: [bad], claims: Object.fromEntries(claims.split(';').map((c, i) => ['c' + (i + 1), words(c.trim())])) });
  const DEFTER = [
    D('d1', 0, 'ova plato vadi dag', 'c4', 'higher plato vadi; flat ova; over dag 2000; over vadi 1000'),
    D('d2', 0, 'delta koy ova2 plato2', 'c2', 'coast koy; higher delta ova2; flat plato2; over plato2 1000'),
    D('d3', 0, 'yamac ova dag sirtk', 'c3', 'steep yamac; flat ova; higher sirtk yamac; over dag 2500'),
    D('d4', 0, 'plato plato2 dsirt ova2', 'c2', 'flat plato2; diff plato plato2 300; higher dsirt plato; flat ova2'),
    D('d5', 0, 'vadi vadi2 bvadi2 ova', 'c2', 'higher vadi2 vadi; higher bvadi2 vadi; wet vadi2; higher vadi ova'),
    D('d6', 1, 'delta koy vadi dag', 'c3', 'over dag 2000; flat delta; coast vadi; higher vadi koy'),
    D('d7', 1, 'plato ic yamac kiyib', 'c1', 'higher ic yamac; flat plato; coast kiyib; over plato 1000'),
    D('d8', 1, 'kiyid ddag bdag agiz', 'c4', 'steep ddag; higher bdag ddag; coast kiyid; flat agiz'),
    D('d9', 0, 'gecit kuzey ova2 dag', 'c4', 'wet gecit; higher kuzey gecit; over dag 2500; flat kuzey'),
    D('d10', 0, 'koy delta vadi plato2', 'c2', 'coast delta; over plato2 1500; flat koy; higher vadi delta'),
    D('d11', 1, 'ic vadi agiz yamac', 'c3', 'wet agiz; steep yamac; higher vadi ic; over ic 500'),
    D('d12', 1, 'delta koy dag plato', 'c1', 'coast plato; higher plato delta; diff dag plato 1000; flat delta'),
  ];

  // 8 · Akarsuyun izinde: yerleri suyun sırasıyla seç.
  const A = (id, w, p, seq) => J(id, 'akarsu', w, p, { seq: words(seq), tok: [], build: 'bayrak' });
  const AKARSU = [
    A('a1', 0, 'kuzey vadi ova2 delta yamac', 'kuzey vadi ova2 delta'),
    A('a2', 1, 'delta agiz vadi ic dag', 'delta agiz vadi ic'),
    A('a3', 0, 'bvadi4 bvadi2 birlesim delta vadi plato', 'bvadi4 bvadi2 birlesim delta'),
    A('a4', 0, 'vadi2 vadi birlesim delta', 'delta'),
    A('a5', 0, 'vadi2 ova2 delta birlesim', 'vadi2'),
    A('a6', 0, 'vadi2 vadi gecit ova2 delta', 'gecit'),
    A('a7', 1, 'vadi delta ic dag', 'vadi'),
  ];

  // 9 · Nüfus haritası: kalabalık ve seyrek yerler, göç.
  const N = (id, w, p, m) => J(id, 'nufus', w, p, { tok: Object.keys(m), put: put(m), build: 'evler' });
  const NUFUS = [
    N('n1', 0, 'ova yamac dag', { 'p.buyuk': 'ova', 'p.orta': 'yamac', 'p.kucuk': 'dag' }),
    N('n2', 0, 'delta ova2 plato2 dag', { 'p.buyuk': 'delta ova2', 'p.buyuk2': 'delta ova2' }),
    N('n3', 0, 'ova vadi delta dag koy', { 'p.saglik': 'dag' }),
    N('n4', 0, 'ova dag plato vadi2', { 'p.okul': 'ova' }),
    N('n5', 1, 'delta dag vadi yamac', { 'p.buyuk': 'delta', 'p.kucuk': 'dag' }),
    N('n6', 0, 'ova plato delta ova2', { 'p.seyrek': 'plato' }),
    N('n7', 1, 'delta dag ddag kiyib ic', { 'p.seyrek': 'dag ddag', 'p.seyrek2': 'dag ddag' }),
    N('n8', 0, 'ova2 dsirt bsirt plato2', { 'p.goc': 'ova2' }),
    N('n9', 0, 'ova delta dag sirtk', { 'p.yogun': 'ova delta', 'p.yogun2': 'ova delta', 'p.seyrek': 'dag sirtk', 'p.seyrek2': 'dag sirtk' }),
  ];

  // 10 · Kanıtlı yerleşme: yeri seç ve seçimini yalnız doğru kanıt kartlarıyla savun.
  const K = (id, w, p, site, ev, yes, build) => J(id, 'koyk', w, p, { tok: ['yer', ...words(ev)], put: put({ yer: site }), on: words(yes), build });
  const KOYK = [
    K('k1', 0, 'ova2 dag yamac plato2', 'ova2', 'e.duz e.akarsu e.kar e.dik', 'e.duz e.akarsu', 'sehir'),
    K('k2', 0, 'koy delta vadi2 plato', 'koy', 'e.deniz e.korunak e.yuksek e.agiz', 'e.deniz e.korunak', 'balikci'),
    K('k3', 0, 'plato ova2 sirtk delta', 'plato', 'e.serin e.duz e.deniz e.agiz', 'e.serin e.duz', 'suru'),
    K('k4', 0, 'dag ova vadi koy', 'dag', 'e.kar e.dik e.duz e.deniz', 'e.kar e.dik', 'kayak'),
    K('k5', 0, 'yamac delta ova dag', 'yamac', 'e.dik e.karsiz e.duz e.deniz', 'e.dik e.karsiz', 'findik'),
    K('k6', 1, 'delta vadi plato dag', 'delta', 'e.duz e.agiz e.yuksek e.dik', 'e.duz e.agiz', 'pirinc'),
    K('k7', 1, 'vadi dag yamac koy', 'vadi', 'e.gecit e.akarsu e.kar e.deniz', 'e.gecit e.akarsu', 'kasaba'),
    K('k8', 0, 'delta koy ova2 plato', 'delta', 'e.duz e.deniz e.korunak e.yuksek e.taskin', 'e.duz e.deniz e.taskin', 'kasaba'),
  ];

  // 11 · Yaşamı uyarla: doğru aracı doğru yere koy.
  const U = (id, w, p, tools, m) => J(id, 'uyum', w, p, { tok: words(tools), put: put(m), build: 'arac' });
  const UYUM = [
    U('u1', 0, 'yamac ova delta koy', 't.taraca t.kopru t.dalgakiran', { 't.taraca': 'yamac' }),
    U('u2', 0, 'delta yamac plato dag', 't.sedde t.taraca t.tunel', { 't.sedde': 'delta' }),
    U('u3', 0, 'birlesim ova plato2 dsirt', 't.kopru t.sedde t.dalgakiran', { 't.kopru': 'birlesim' }),
    U('u4', 0, 'bsirt ova2 delta koy', 't.tunel t.kopru t.taraca', { 't.tunel': 'bsirt' }),
    U('u5', 0, 'koy delta ova2 acik', 't.dalgakiran t.tunel t.sedde', { 't.dalgakiran': 'acik' }),
    U('u6', 1, 'yamac agiz plato koy', 't.taraca t.kopru t.sedde t.tunel', { 't.taraca': 'yamac', 't.kopru': 'agiz' }),
    U('u7', 1, 'dag delta vadi kiyib', 't.teleferik t.sedde t.dalgakiran', { 't.teleferik': 'dag' }),
    U('u8', 1, 'delta bdag kiyid ic', 't.sedde t.tunel t.kopru t.teleferik', { 't.sedde': 'delta', 't.tunel': 'bdag' }),
  ];

  // 12 · Ne değişir?: bir yapı kurulacak; etkisini önceden doğru yere işaretle, sonra gör.
  const E = (id, w, p, m, build, site) => J(id, 'etki', w, p, { tok: Object.keys(m), put: put(m), build, site });
  const ETKI = [
    E('e1', 0, 'vadi vadi2 delta plato koy', { 'x.gol': 'vadi2', 'x.azalan': 'delta' }, 'baraj', 'vadi'),
    E('e2', 0, 'ova delta plato2 ova2', { 'x.fabrika': 'plato2' }, 'sanayi'),
    E('e3', 0, 'yamac ova plato koy', { 'x.heyelan': 'yamac', 'x.camur': 'ova' }, 'kesim'),
    E('e4', 0, 'bsirt plato2 vadi2 delta koy', { 'x.ulasim': 'plato2 vadi2', 'x.ulasim2': 'plato2 vadi2' }, 'tunel', 'bsirt'),
    E('e5', 0, 'ova delta vadi2 plato yamac', { 'x.azalan': 'delta' }, 'kanal', 'ova'),
    E('e6', 1, 'plato dag delta vadi', { 'x.yaz': 'plato' }, 'yaylayolu'),
    E('e7', 1, 'vadi ic delta plato koy', { 'x.gol': 'ic', 'x.azalan': 'delta' }, 'baraj', 'vadi'),
    E('e8', 0, 'ova kuzey vadi gecit dsirt', { 'x.ulasim': 'ova kuzey', 'x.ulasim2': 'ova kuzey' }, 'karayolu', 'vadi'),
  ];
  // Kervan (L14): ürünü yetiştiren yeri bul, yükü al, pazara giden hattı kendin çiz. ends: [kaynak, pazar].
  const KV = (id, w, p, src, dst) => J(id, 'kervan', w, p, { ends: [src, dst], tok: [], put: {} });
  const KERVAN = [
    KV('v1', 0, 'delta yamac gecit sirtk kiyi1', 'delta', 'sirtk'),
    KV('v2', 0, 'vadi plato dag koy ova kiyi1', 'vadi', 'koy'),
    KV('v3', 0, 'koy ova plato2 vadi kiyi1', 'koy', 'vadi'),
    KV('v4', 0, 'ova plato yamac kuzey gecit', 'ova', 'kuzey'),
    KV('v5', 1, 'koy plato dag vadi delta', 'koy', 'vadi'),
    KV('v6', 1, 'vadi yamac dag koy delta', 'vadi', 'koy'),
    KV('v7', 0, 'ova yamac dag kiyi3 acik', 'ova', 'kiyi3'),
    KV('v8', 0, 'delta plato dag kiyi3 acik', 'delta', 'kiyi3'),
  ];
  // Bulut nereye yağar? (L15): denizden gelen bulutun yağışını yer şekline göre kestir, iki ihtiyacı doğru yere koy.
  // [bol yağmur isteyen yer, az yağışlı düz yer]; ikinci kart harman yeri ya da sulama isteyen tarla.
  const B = (id, w, p, wet, dry, need, wind = 'deniz') => J(id, 'bulut', w, p, { wind, tok: ['u.bahce', need], put: put({ 'u.bahce': wet, [need]: dry }) });
  const BULUT = [
    B('c1', 0, 'k1 k4 k2 k5 k3', 'k1', 'k2', 'u.harman', 'deniz'),
    B('c2', 0, 'k7 k10 k8 k6 k9', 'k6', 'k7', 'u.kanal', 'bati'),
    B('c3', 1, 'k3 k1 k4 k2 k5', 'k1', 'k2', 'u.harman', 'deniz'),
    B('c4', 0, 'k14 k12 k15 k13 k11', 'k11', 'k12', 'u.kanal', 'deniz'),
    B('c5', 0, 'k20 k18 k16 k19 k17', 'k16', 'k17', 'u.harman', 'bati'),
    B('c6', 1, 'k6 k9 k7 k10 k8', 'k6', 'k7', 'u.kanal', 'deniz'),
    B('c7', 0, 'k22 k25 k23 k21 k24', 'k21', 'k22', 'u.harman', 'deniz'),
    B('c8', 1, 'k13 k11 k14 k12 k15', 'k11', 'k12', 'u.kanal', 'deniz'),
    B('c9', 0, 'k29 k27 k30 k28 k26', 'k26', 'k27', 'u.harman', 'bati'),
    B('c10', 0, 'k35 k33 k31 k34 k32', 'k31', 'k32', 'u.kanal', 'deniz'),
  ];
  // Oynanmış örnekler: her işin başında Ela'nın adım adım gösterdiği, puanlanmayan ayrı görev.
  const DEMO = [
    R('xrota', 0, 'vadi2 ova', 'vadi2 ova vadi dsirt', 'vadi-vadi2 ova-vadi', 'karayolu'),
    M('xonar', 0, 'vadi dag', 'dag vadi'),
    D('xdefter', 0, 'ova plato', 'c1', 'higher ova plato; flat ova'),
    A('xakarsu', 0, 'vadi ova2 dsirt', 'vadi ova2'),
    N('xnufus', 0, 'vadi dsirt delta', { 'p.orta': 'vadi' }),
    K('xkoyk', 0, 'ova dag yamac', 'ova', 'e.duz e.dik', 'e.duz', 'kasaba'),
    U('xuyum', 0, 'ova2 dsirt koy', 't.sedde t.taraca', { 't.sedde': 'ova2' }),
    E('xetki', 0, 'koy plato ova', { 'x.liman': 'koy' }, 'balikci'),
    KV('xkervan', 0, 'delta dag sirtk gecit', 'delta', 'sirtk'),
    B('xbulut', 0, 'k36 k37 k38', 'k36', 'k37', 'u.harman'),
  ];
  window.GAME_JOBS = { ROTA, ONAR, DEFTER, AKARSU, NUFUS, KOYK, UYUM, ETKI, KERVAN, BULUT, DEMO };
})();
