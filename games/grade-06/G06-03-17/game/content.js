// Baş Editör (G06-03-17) — sayfa 1 içeriği. Her çift aynı harflerden oluşur; doğru yazımı fotoğraf belirler.
// Kural kaynağı: TDK Yazım Kılavuzu (design/KAYNAK.md).
(() => {
  const PAIRS = [
    { id: 'araba', ek: 'Arabada uyudu.', bag: 'Araba da uyudu.', da: 'da',
      ekClue: 'Fotoğrafta uyuyan yalnız biri mi, yoksa araba da mı uyuyor?', bagClue: 'Fotoğrafta uyuyan yalnız dede mi, arabaya da bak.',
      ekOk: 'Dede nerede uyudu? Arabada. Yer bildiren -da ektir, kelimeye bitişik yazılır.', bagOk: 'Dede uyudu, araba da uyudu. “Da” burada bağlaçtır, ayrı yazılır.',
      ekMeans: 'biri arabanın içinde uyudu', bagMeans: 'araba da uyudu' },
    { id: 'kedi', ek: 'Kedide uyudu.', bag: 'Kedi de uyudu.', da: 'de',
      ekClue: 'Uyuyan kim, neyin üstünde uyuyor?', bagClue: 'Fotoğrafta kaç hayvan uyuyor?',
      ekOk: 'Fare nerede uyudu? Kedide, kedinin üstünde. Yer bildiren -de bitişik yazılır.', bagOk: 'Köpek uyudu, kedi de uyudu. “De” bağlaçtır, ayrı yazılır.',
      ekMeans: 'biri kedinin üstünde uyudu', bagMeans: 'kedi de uyudu' },
    { id: 'balon', ek: 'Balonda uçtu.', bag: 'Balon da uçtu.', da: 'da',
      ekClue: 'Uçan kız mı? Nerede duruyor?', bagClue: 'Gökyüzünde kaç şey uçuyor? Kız nerede?',
      ekOk: 'Kız nerede uçtu? Balonda, balonun sepetinde. Yer bildiren -da bitişik yazılır.', bagOk: 'Uçurtma uçtu, balon da uçtu. “Da” bağlaçtır, ayrı yazılır.',
      ekMeans: 'biri balonun içinde uçtu', bagMeans: 'balon da uçtu' },
    { id: 'vapur', ek: 'Vapurda dans etti.', bag: 'Vapur da dans etti.', da: 'da',
      ekClue: 'Vapur kımıldıyor mu? Nine nerede dans ediyor?', bagClue: 'Fotoğrafta dans eden yalnız nine mi?',
      ekOk: 'Nine nerede dans etti? Vapurda. Yer bildiren -da bitişik yazılır.', bagOk: 'Nine dans etti, vapur da dans etti. “Da” bağlaçtır, ayrı yazılır.',
      ekMeans: 'biri vapurun üstünde dans etti', bagMeans: 'vapur da dans etti' },
  ];
  const ITEMS = {};
  for (const p of PAIRS) for (const kind of ['ek', 'bag']) {
    const good = p[kind], other = p[kind === 'ek' ? 'bag' : 'ek'];
    ITEMS[`${p.id}-${kind}`] = {
      key: `${p.id}-${kind}`, pair: p.id, kind, good, other, da: p.da,
      daAt: Array.from(p.ek.slice(0, p.ek.indexOf(' '))).length - 2,
      photo: `p-${p.id}-${kind}`, otherPhoto: `p-${p.id}-${kind === 'ek' ? 'bag' : 'ek'}`,
      clue: p[`${kind}Clue`], ok: p[`${kind}Ok`], means: p[`${kind}Means`], otherMeans: p[kind === 'ek' ? 'bagMeans' : 'ekMeans'],
    };
  }
  // Harfler (boşluksuz) ve boşluk yerleri: k = “k. harften sonra boşluk var”.
  const split = (s) => {
    const letters = [], spaces = [];
    for (const c of Array.from(s)) if (c === ' ') spaces.push(letters.length); else letters.push(c);
    return { letters, spaces };
  };
  const join = (letters, spaces) => letters.map((c, i) => (spaces.includes(i) ? ` ${c}` : c)).join('');
  window.BE_CONTENT = { PAIRS, ITEMS, split, join, GUIDED: 'araba-ek' };
})();
