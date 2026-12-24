// Yeşil Dünya: kartlar, yaşam alanları ve saha verisi kalıpları. Saf veri; metinler tr.json içinde.
// Bilim gerekçeleri: design/GDD.md, "Tehdit ve önlem tablosu". Sayılar oyun için hazırlanmış örnek verilerdir.
(function () {
  'use strict';
  const HAB = {
    orman: { prey: 'mese', pred: 'sincap' }, gol: { prey: 'sazan', pred: 'balikcil' }, bozkir: { prey: 'gelengi', pred: 'kartal' },
    kumsal: { prey: 'yengec', pred: 'marti' }, cayir: { prey: 'denizcayiri', pred: 'kaplumbaga' }, kayalik: { prey: 'papaz', pred: 'orfoz' },
  };
  const CARDS = {};
  for (const [hab, h] of Object.entries(HAB)) { CARDS[h.prey] = { type: 'species', hab, slot: 'front', cost: 1, hp: 2 }; CARDS[h.pred] = { type: 'species', hab, slot: 'back', cost: 2 }; }
  // cure: nedene göre kaç güç azaltır. Listede olmayan nedende etkisi yoktur.
  Object.assign(CARDS, {
    aritma: { type: 'measure', cost: 2, cure: { kirli: 9 } },
    koruma: { type: 'measure', cost: 3, cure: { alan: 9, av: 1 } },
    denetim: { type: 'measure', cost: 2, cure: { av: 9 } },
    topla: { type: 'measure', cost: 2, cure: { istila: 9 } },
    damla: { type: 'measure', cost: 1, cure: { kurak: 1 } },
    enerji: { type: 'measure', cost: 2, cure: { kurak: 1 } },
    perde: { type: 'measure', cost: 2, cure: { isik: 9 } },
    fidan: { type: 'restore', cost: 1 },
  });
  // down: sonuç satırı, up: neden satırı, flat: aynı kalabilen satırlar [anahtar, en az, en çok, geç artış katı]
  const T = {
    atik: { hab: 'gol', cause: 'kirli', cure: 'aritma', down: ['sazan', 700, 950], up: ['atiksu', 10, 18], flat: [['ag', 10, 16], ['havuz', 20, 40], ['yagissiz', 60, 70]] },
    ag: { hab: 'gol', cause: 'av', cure: 'denetim', down: ['sazan', 700, 950], up: ['ag', 10, 18], flat: [['atiksu', 8, 14], ['havuz', 20, 40], ['yagissiz', 60, 70]] },
    havuz: { hab: 'gol', cause: 'istila', cure: 'topla', down: ['sazan', 700, 950], up: ['havuz', 60, 110], flat: [['ag', 10, 16], ['atiksu', 8, 14], ['yagissiz', 60, 70]] },
    kurak: { hab: 'gol', cause: 'kurak', cure: 'damla', down: ['derinlik', 80, 98], up: ['yagissiz', 48, 60], flat: [['ag', 10, 16], ['atiksu', 8, 14], ['havuz', 20, 40]], step: [1.25, 1.55] },
    kesim: { hab: 'orman', cause: 'alan', cure: 'koruma', down: ['sincap', 300, 460], up: ['kesilen', 200, 400], flat: [['kokar', 12, 25], ['sicaklik', 22, 25], ['tuzak', 2, 5]] },
    kokar: { hab: 'orman', cause: 'istila', cure: 'topla', down: ['fidansayi', 500, 800], up: ['kokar', 40, 80], flat: [['kesilen', 20, 40], ['sicaklik', 22, 25], ['tuzak', 2, 5]] },
    tarla: { hab: 'bozkir', cause: 'alan', cure: 'koruma', down: ['gelengi', 400, 650], up: ['surulen', 100, 200], flat: [['tuzak', 2, 5], ['sicaklik', 22, 25], ['yagissiz', 60, 70]] },
    tuzak: { hab: 'bozkir', cause: 'av', cure: 'denetim', down: ['gelengi', 400, 650], up: ['tuzak', 8, 14], flat: [['surulen', 60, 90], ['sicaklik', 22, 25], ['yagissiz', 60, 70]] },
    isik: { hab: 'kumsal', cause: 'isik', cure: 'perde', down: ['yavru', 84, 94], up: ['lamba', 12, 20], flat: [['ag', 4, 8], ['kumsalen', 35, 50], ['sicaklik', 27, 29]] },
    demir: { hab: 'cayir', cause: 'alan', cure: 'koruma', down: ['cayiralan', 700, 900], up: ['demirleyen', 15, 25], flat: [['ag', 4, 8], ['aslan', 3, 6], ['denizatik', 5, 9]] },
    bulanik: { hab: 'cayir', cause: 'kirli', cure: 'aritma', down: ['cayiralan', 700, 900], up: ['denizatik', 10, 18], flat: [['demirleyen', 6, 10], ['ag', 4, 8], ['aslan', 3, 6]] },
    aslan: { hab: 'kayalik', cause: 'istila', cure: 'topla', down: ['papazsayi', 500, 800], up: ['aslan', 10, 18], flat: [['ag', 4, 8], ['denizatik', 5, 9], ['demirleyen', 6, 10]] },
    orfozavi: { hab: 'kayalik', cause: 'av', cure: 'denetim', down: ['orfozsayi', 60, 95], up: ['avtekne', 6, 11], flat: [['aslan', 3, 6], ['denizatik', 5, 9], ['demirleyen', 6, 10]] },
  };
  window.YD_CONTENT = { HAB, CARDS, T };
})();
