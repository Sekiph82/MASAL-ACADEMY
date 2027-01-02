// My Daily Adventure v2: cümleler, saklanma yerleri, yiyecekler. Bütün cümleler özgün (MEB metni değil). DOM yok.
(function (w) {
  'use strict';
  // furn: aynı eşya türü (renk karışırsa E_COLOR); rel: under | behind | in
  const SPOTS = {
    desk_under: { room: 'classroom', furn: 'desk', rel: 'under', en: 'under the teacher’s desk', tr: 'öğretmen masasının altı' },
    desk_behind: { room: 'classroom', furn: 'desk', rel: 'behind', en: 'behind the teacher’s desk', tr: 'öğretmen masasının arkası' },
    sofa_under: { room: 'classroom', furn: 'sofa', rel: 'under', en: 'under the red sofa', tr: 'kırmızı koltuğun altı' },
    sofa_behind: { room: 'classroom', furn: 'sofa', rel: 'behind', en: 'behind the red sofa', tr: 'kırmızı koltuğun arkası' },
    redbox_in: { room: 'classroom', furn: 'redbox', type: 'box', rel: 'in', en: 'in the red box', tr: 'kırmızı kutunun içi' },
    redbox_behind: { room: 'classroom', furn: 'redbox', type: 'box', rel: 'behind', en: 'behind the red box', tr: 'kırmızı kutunun arkası' },
    bluebox_in: { room: 'classroom', furn: 'bluebox', type: 'box', rel: 'in', en: 'in the blue box', tr: 'mavi kutunun içi' },
    bluebox_behind: { room: 'classroom', furn: 'bluebox', type: 'box', rel: 'behind', en: 'behind the blue box', tr: 'mavi kutunun arkası' },
    shelf_behind: { room: 'classroom', furn: 'shelf', rel: 'behind', en: 'behind the bookcase', tr: 'kitaplığın arkası' },
    bluebench_under: { room: 'corridor', furn: 'bluebench', type: 'bench', rel: 'under', en: 'under the blue bench', tr: 'mavi bankın altı' },
    greenbench_under: { room: 'corridor', furn: 'greenbench', type: 'bench', rel: 'under', en: 'under the green bench', tr: 'yeşil bankın altı' },
    plant_behind: { room: 'corridor', furn: 'plant', rel: 'behind', en: 'behind the big plant', tr: 'büyük saksının arkası' },
    locker_in: { room: 'corridor', furn: 'locker', rel: 'in', en: 'in the yellow locker', tr: 'sarı dolabın içi' },
    counter_behind: { room: 'canteen', furn: 'counter', rel: 'behind', en: 'behind the counter', tr: 'tezgâhın arkası' },
    crate_in: { room: 'canteen', furn: 'crate', rel: 'in', en: 'in the fruit box', tr: 'meyve sandığının içi' },
    crate_behind: { room: 'canteen', furn: 'crate', rel: 'behind', en: 'behind the fruit box', tr: 'meyve sandığının arkası' },
    table_under: { room: 'canteen', furn: 'table', rel: 'under', en: 'under the round table', tr: 'yuvarlak masanın altı' },
    fridge_behind: { room: 'canteen', furn: 'fridge', rel: 'behind', en: 'behind the fridge', tr: 'buzdolabının arkası' },
  };
  const ROOMS = { classroom: { en: 'the classroom', tr: 'sınıf' }, corridor: { en: 'the corridor', tr: 'koridor' }, canteen: { en: 'the canteen', tr: 'yemekhane' } };
  const REL = { under: 'altında', behind: 'arkasında', in: 'içinde' };
  const FRIENDS = { ece: { name: 'Ece', girl: true }, nora: { name: 'Nora', girl: true }, leo: { name: 'Leo', girl: false }, sam: { name: 'Sam', girl: false } };

  // Kedi cümleleri. {p} = yer ("under the red sofa"), {r} = oda, {o} = başka bir yer.
  const CAT = {
    show: ['Look! She is {p}.', 'I can see her tail! She is {p}.'],
    together: ['I think she is {p}.', 'Quick! She is hiding {p}.', 'Listen! I can hear her {p}.'],
    alone: ['She isn’t {o} now. She is {p}.', 'Go to {r}. She is hiding {p}.', 'Don’t look {o}. Look {p}!', 'She was {o}, but now she is {p}.', 'There is something {p}. I think it is Pamuk!'],
  };

  const FOODS = {
    sandwich: { one: 'a sandwich', many: 'sandwiches', tr: 'sandviç' },
    apple: { one: 'an apple', many: 'apples', tr: 'elma' },
    banana: { one: 'a banana', many: 'bananas', tr: 'muz' },
    juice: { one: 'orange juice', many: 'glasses of orange juice', tr: 'portakal suyu', drink: true },
    milk: { one: 'milk', many: 'cartons of milk', tr: 'süt', drink: true },
    water: { one: 'water', many: 'bottles of water', tr: 'su', drink: true },
    soup: { one: 'soup', many: 'bowls of soup', tr: 'çorba' },
    cake: { one: 'a piece of cake', many: 'pieces of cake', tr: 'kek' },
  };
  const ACTS = { reading: 'okuyor', drawing: 'resim yapıyor', drinking: 'bir şey içiyor', waving: 'el sallıyor' };
  const ACTS_WHO = { reading: 'okuyan', drawing: 'resim yapan', drinking: 'bir şey içen', waving: 'el sallayan' };
  const NUM = { 2: 'two', 3: 'three' };
  w.MDA_CONTENT = { SPOTS, ROOMS, REL, FRIENDS, CAT, FOODS, ACTS, ACTS_WHO, NUM };
})(typeof window !== 'undefined' ? window : globalThis);
