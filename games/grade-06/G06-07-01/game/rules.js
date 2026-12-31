// Buluş Atölyesi / Bilgisayar Toplama (G06-07-01) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Çocuk tezgâhta modülleri yuvalara takar; "dene" deyince cihaz kendi dünyasında, takıldığı gibi davranır.
// Sonuç metni ve sahne yalnız simulate() çıktısından üretilir: yazı, olmayan bir şeyi söyleyemez.
(() => {
  'use strict';
  const LID = 'G06-07-01-L01';
  const L02 = 'G06-07-01-L02', L03 = 'G06-07-01-L03', L04 = 'G06-07-01-L04';
  const LEVELS = [{ id: LID, phase: 'guided' }, { id: L02, phase: 'independent' }, { id: L03, phase: 'independent' }, { id: L04, phase: 'independent' }];
  const SLOTS = ['govde', 'algilayici', 'beyin', 'guc', 'baglanti', 'hafiza', 'cikti', 'cikti2'];
  const MODULES = {
    govde: ['kutu', 'bileklik', 'gozluk', 'baslik', 'tasma'],
    algilayici: ['nem', 'isi', 'isik', 'mesafe', 'hareket', 'ses', 'kamera', 'konum'],
    beyin: ['kural', 'yz'],
    guc: ['pilk', 'pilb', 'gunes', 'priz'],
    baglanti: ['yok', 'kisa', 'ag'],
    hafiza: ['hyok', 'kart', 'bulut'],
    cikti: ['pompa', 'lamba', 'hoparlor', 'mesaj', 'ekran', 'ar', 'vr'],
  };
  const SLOT_OF = Object.fromEntries(Object.entries(MODULES).flatMap(([s, l]) => l.map((m) => [m, s])));
  const AREAS = ['saglik', 'egitim', 'uretim', 'ulasim', 'iletisim', 'eglence'];
  // Her iş: olaylar (day: kaçıncı gün, want: cihazın bir şey yapması gerekiyor mu, away: sabit kutunun olmadığı yer)
  // ve algılayıcının o olayda ne verdiği: on = tetikler, vague = bir şey sezer ama ne olduğunu bilemez.
  // kural / yz ayrı yazılır; yz yazılmamışsa kural ile aynıdır.

  // Tekrar görevleri (sahip kuralı): aynı beceri, yeni eşya, yeni doğru parça, azalan yardım; asıl işin hemen ardından.
  // extra: yalnız zincirin son tekrarı ilk denemede yardımsız çözülmediyse gelen yedek benzer görev.
  const rep = (id, of, skill, phase, o) => ({ id, rep: of, skill, phase, ...o });
  const box = (more) => ({ govde: 'kutu', ...more });
  const SENSE = [
    rep('S1', 'T1', 'sense', 'independent', { scene: 'garden', who: 'hatice',
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'pilb', baglanti: 'yok' }),
      tray: { algilayici: ['isik', 'isi', 'ses'], cikti: ['lamba', 'hoparlor', 'mesaj'] },
      events: [{ id: 'noon', day: 1, want: false }, { id: 'coolnoon', day: 3, want: false }, { id: 'hotdusk', day: 5, want: true }, { id: 'cooldusk', day: 8, want: true }],
      sense: { isik: { kural: { on: ['hotdusk', 'cooldusk'] } }, isi: { kural: { on: ['coolnoon', 'cooldusk'] } }, ses: { kural: { on: ['noon'] } } },
      reach: { lamba: true } }),
    rep('S2', 'T1', 'sense', 'transfer', { scene: 'school', who: 'cemal',
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'priz', baglanti: 'yok' }),
      tray: { algilayici: ['ses', 'hareket', 'isik'], cikti: ['lamba', 'hoparlor', 'pompa'] },
      events: [{ id: 'read', day: 1, want: false }, { id: 'shout', day: 1, want: true }, { id: 'sunny', day: 2, want: false }, { id: 'chatter', day: 2, want: true }],
      sense: { ses: { kural: { on: ['shout', 'chatter'] } }, isik: { kural: { on: ['sunny'] } } },
      reach: { lamba: true }, socket: true }),
    rep('S3', 'T1', 'sense', 'transfer', { scene: 'field', who: 'hatice', extra: 1,
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'pilb', baglanti: 'ag' }),
      tray: { algilayici: ['isi', 'isik', 'ses'], cikti: ['mesaj', 'lamba', 'hoparlor'] },
      events: [{ id: 'sunnycool', day: 1, want: false }, { id: 'hotnoon', day: 3, want: true }, { id: 'hens', day: 6, want: false }, { id: 'hotcloud', day: 9, want: true }],
      sense: { isi: { kural: { on: ['hotnoon', 'hotcloud'] } }, isik: { kural: { on: ['sunnycool', 'hotnoon'] } }, ses: { kural: { on: ['hens'] } } },
      reach: { mesaj: true }, far: true }),
    // Yedek de yardımsız çözülmezse: önce beceri anlatılır (lesson), sonra bir benzer iş daha.
    rep('S4', 'T1', 'sense', 'independent', { scene: 'home', who: 'elif', extra: 2,
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'pilb', baglanti: 'ag' }),
      tray: { algilayici: ['ses', 'isik', 'isi'], cikti: ['lamba', 'mesaj', 'hoparlor'] },
      events: [{ id: 'quiet', day: 1, want: false }, { id: 'cry', day: 2, want: true }, { id: 'warm', day: 4, want: false }, { id: 'cry2', day: 6, want: true }],
      sense: { ses: { kural: { on: ['cry', 'cry2'] } }, isik: { kural: { on: ['quiet', 'cry', 'warm'] } }, isi: { kural: { on: ['warm'] } } },
      reach: { mesaj: true }, far: true }),
  ];
  const LINK = [
    rep('C1', 'T2', 'connection', 'independent', { scene: 'field', who: 'hatice',
      open: ['baglanti', 'cikti'], fixed: box({ algilayici: 'mesafe', beyin: 'kural', guc: 'pilb' }),
      tray: { baglanti: ['kisa', 'ag', 'yok'], cikti: ['mesaj', 'lamba', 'hoparlor'] },
      events: [{ id: 'shut', day: 1, want: false }, { id: 'open', day: 4, want: true }, { id: 'open2', day: 9, want: true }],
      sense: { mesafe: { kural: { on: ['open', 'open2'] } } },
      reach: { mesaj: true }, far: true }),
    rep('C2', 'T2', 'connection', 'transfer', { scene: 'home', who: 'elif',
      open: ['baglanti', 'cikti'], fixed: box({ algilayici: 'mesafe', beyin: 'kural', guc: 'pilb' }),
      tray: { baglanti: ['ag', 'yok', 'kisa'], cikti: ['lamba', 'mesaj', 'hoparlor'] },
      events: [{ id: 'nobody', day: 1, want: false }, { id: 'guest', day: 1, want: true }, { id: 'guest2', day: 3, want: true }],
      sense: { mesafe: { kural: { on: ['guest', 'guest2'] } } },
      reach: { mesaj: true }, noweb: true }),
    rep('C3', 'T2', 'connection', 'transfer', { scene: 'school', who: 'cemal', extra: 1,
      open: ['baglanti', 'cikti'], fixed: box({ algilayici: 'mesafe', beyin: 'kural', guc: 'pilb' }),
      tray: { baglanti: ['yok', 'kisa', 'ag'], cikti: ['hoparlor', 'mesaj', 'lamba'] },
      events: [{ id: 'shut', day: 1, want: false }, { id: 'open', day: 2, want: true }, { id: 'open2', day: 6, want: true }],
      sense: { mesafe: { kural: { on: ['open', 'open2'] } } },
      reach: { mesaj: true }, far: true }),
    rep('C4', 'T2', 'connection', 'independent', { scene: 'garden', who: 'cemal', extra: 2,
      open: ['baglanti', 'cikti'], fixed: box({ algilayici: 'mesafe', beyin: 'kural', guc: 'pilb' }),
      tray: { baglanti: ['ag', 'kisa', 'yok'], cikti: ['hoparlor', 'lamba', 'mesaj'] },
      events: [{ id: 'shut', day: 1, want: false }, { id: 'open', day: 3, want: true }, { id: 'open2', day: 8, want: true }],
      sense: { mesafe: { kural: { on: ['open', 'open2'] } } },
      reach: { mesaj: true }, noweb: true }),
  ];
  const DECIDE = [
    rep('D1', 'T3', 'decide', 'independent', { scene: 'garden', who: 'hatice',
      open: ['algilayici', 'beyin', 'cikti'], fixed: box({ guc: 'pilb', baglanti: 'ag' }),
      tray: { algilayici: ['kamera', 'mesafe', 'isik'], beyin: ['kural', 'yz'], cikti: ['mesaj', 'lamba', 'hoparlor'] },
      events: [{ id: 'cat', day: 1, want: false }, { id: 'cow', day: 2, want: true }, { id: 'wash', day: 3, want: false }, { id: 'cow2', day: 4, want: true }],
      sense: { kamera: { kural: { vague: ['cat', 'cow', 'wash', 'cow2'] }, yz: { on: ['cow', 'cow2'] } }, mesafe: { kural: { on: ['cat', 'cow', 'wash', 'cow2'] } } },
      reach: { mesaj: true }, far: true }),
    rep('D2', 'T3', 'decide', 'transfer', { scene: 'home', who: 'elif',
      open: ['algilayici', 'beyin', 'cikti'], fixed: box({ guc: 'pilk', baglanti: 'yok' }),
      tray: { algilayici: ['mesafe', 'isik', 'ses'], beyin: ['yz', 'kural'], cikti: ['lamba', 'hoparlor', 'mesaj'] },
      events: [{ id: 'nobody', day: 1, want: false }, { id: 'step', day: 2, want: true }, { id: 'radio', day: 4, want: false }, { id: 'step2', day: 5, want: true }],
      sense: { mesafe: { kural: { on: ['step', 'step2'] } }, isik: { kural: { on: ['nobody', 'step', 'radio', 'step2'] } }, ses: { kural: { on: ['radio'] } } },
      reach: { lamba: true } }),
    rep('D3', 'T3', 'decide', 'transfer', { scene: 'home', who: 'elif', extra: 1,
      open: ['algilayici', 'beyin', 'cikti'], fixed: box({ guc: 'pilb', baglanti: 'ag' }),
      tray: { algilayici: ['ses', 'mesafe', 'isik'], beyin: ['kural', 'yz'], cikti: ['mesaj', 'lamba', 'hoparlor'] },
      events: [{ id: 'show', day: 1, want: false }, { id: 'help', day: 2, want: true }, { id: 'song', day: 3, want: false }, { id: 'help2', day: 4, want: true }],
      sense: { ses: { kural: { on: ['show', 'help', 'song', 'help2'] }, yz: { on: ['help', 'help2'] } }, mesafe: { kural: { on: ['song'] } } },
      reach: { mesaj: true }, far: true }),
    rep('D4', 'T3', 'decide', 'independent', { scene: 'home', who: 'elif', extra: 2,
      open: ['algilayici', 'beyin', 'cikti'], fixed: box({ guc: 'pilk', baglanti: 'yok' }),
      tray: { algilayici: ['isi', 'nem', 'ses'], beyin: ['yz', 'kural'], cikti: ['mesaj', 'hoparlor', 'lamba'] },
      events: [{ id: 'dry', day: 1, want: false }, { id: 'flood', day: 2, want: true }, { id: 'steam', day: 4, want: false }, { id: 'flood2', day: 5, want: true }],
      sense: { nem: { kural: { on: ['flood', 'flood2'] } }, isi: { kural: { on: ['steam'] } }, ses: { kural: { on: ['dry'] } } },
      reach: { hoparlor: true } }),
  ];
  const ACT = [
    rep('A1', 'T4', 'act', 'independent', { scene: 'home', who: 'dede',
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'priz', baglanti: 'yok' }),
      tray: { algilayici: ['mesafe', 'isik', 'ses'], cikti: ['lamba', 'hoparlor', 'mesaj'] },
      events: [{ id: 'nobody', day: 1, want: false }, { id: 'guest', day: 1, want: true }, { id: 'rain', day: 3, want: false }, { id: 'guest2', day: 5, want: true }],
      sense: { mesafe: { kural: { on: ['guest', 'guest2'] } }, isik: { kural: { on: ['nobody', 'guest', 'guest2'] } }, ses: { kural: { on: ['rain'] } } },
      reach: { lamba: true }, socket: true }),
    rep('A2', 'T4', 'act', 'transfer', { scene: 'balcony', who: 'sevda',
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'pilb', baglanti: 'yok' }),
      tray: { algilayici: ['nem', 'isi', 'isik'], cikti: ['lamba', 'ekran', 'hoparlor'] },
      events: [{ id: 'hotwet', day: 1, want: false }, { id: 'cooldry', day: 3, want: true }, { id: 'rain', day: 6, want: false }, { id: 'hotdry', day: 9, want: true }],
      sense: { nem: { kural: { on: ['cooldry', 'hotdry'] } }, isi: { kural: { on: ['hotwet', 'hotdry'] } }, isik: { kural: { on: ['hotwet', 'cooldry', 'hotdry'] } } },
      reach: { hoparlor: true } }),
    rep('A3', 'T4', 'act', 'transfer', { scene: 'museum', who: 'efe', extra: 1,
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'priz', baglanti: 'yok' }),
      tray: { algilayici: ['mesafe', 'isi', 'ses'], cikti: ['hoparlor', 'ekran', 'lamba'] },
      events: [{ id: 'empty', day: 1, want: false }, { id: 'near', day: 1, want: true }, { id: 'cough', day: 2, want: false }, { id: 'near2', day: 2, want: true }],
      sense: { mesafe: { kural: { on: ['near', 'near2'] } }, ses: { kural: { on: ['cough'] } } },
      reach: { ekran: true }, socket: true }),
    rep('A4', 'T4', 'act', 'independent', { scene: 'home', who: 'sevda', extra: 2,
      open: ['algilayici', 'cikti'], fixed: box({ beyin: 'kural', guc: 'priz', baglanti: 'yok' }),
      tray: { algilayici: ['isik', 'mesafe', 'ses'], cikti: ['lamba', 'ekran', 'hoparlor'] },
      events: [{ id: 'nobody', day: 1, want: false }, { id: 'guest', day: 1, want: true }, { id: 'radio', day: 3, want: false }, { id: 'guest2', day: 4, want: true }],
      sense: { mesafe: { kural: { on: ['guest', 'guest2'] } }, isik: { kural: { on: ['nobody', 'guest', 'radio', 'guest2'] } }, ses: { kural: { on: ['radio'] } } },
      reach: { hoparlor: true }, socket: true }),
  ];
  const POWER = [
    rep('P1', 'T5', 'power', 'independent', { scene: 'field', who: 'hatice',
      open: ['algilayici', 'guc'], fixed: box({ beyin: 'kural', baglanti: 'ag', cikti: 'mesaj' }),
      tray: { algilayici: ['mesafe', 'isi', 'isik'], guc: ['pilk', 'pilb', 'gunes', 'priz'] },
      events: [{ id: 'full', day: 1, want: false }, { id: 'low', day: 10, want: true }, { id: 'full2', day: 20, want: false }, { id: 'low2', day: 30, want: true }],
      sense: { mesafe: { kural: { on: ['low', 'low2'] } }, isi: { kural: { on: ['full', 'low'] } }, isik: { kural: { on: ['full', 'low', 'full2', 'low2'] } } },
      reach: { mesaj: true }, far: true, sun: true }),
    rep('P2', 'T5', 'power', 'transfer', { scene: 'school', who: 'cemal',
      open: ['algilayici', 'guc'], fixed: box({ beyin: 'kural', baglanti: 'ag', cikti: 'mesaj' }),
      tray: { algilayici: ['isi', 'mesafe', 'ses'], guc: ['pilk', 'pilb', 'gunes', 'priz'] },
      events: [{ id: 'mild', day: 1, want: false }, { id: 'hot', day: 20, want: true }, { id: 'noisy', day: 40, want: false }, { id: 'hot2', day: 60, want: true }],
      sense: { isi: { kural: { on: ['hot', 'hot2'] } }, ses: { kural: { on: ['noisy'] } } },
      reach: { mesaj: true }, far: true, socket: true }),
    rep('P3', 'T5', 'power', 'transfer', { scene: 'stop', who: 'sevda', extra: 1,
      open: ['algilayici', 'guc'], fixed: box({ beyin: 'kural', baglanti: 'ag', cikti: 'mesaj' }),
      tray: { algilayici: ['mesafe', 'isik', 'isi'], guc: ['pilk', 'pilb', 'gunes', 'priz'] },
      events: [{ id: 'none', day: 1, want: false }, { id: 'letter', day: 4, want: true }, { id: 'none2', day: 7, want: false }, { id: 'letter2', day: 9, want: true }],
      sense: { mesafe: { kural: { on: ['letter', 'letter2'] } }, isik: { kural: { on: ['none', 'letter', 'none2', 'letter2'] } }, isi: { kural: { on: ['none2'] } } },
      reach: { mesaj: true }, far: true }),
    rep('P4', 'T5', 'power', 'independent', { scene: 'field', who: 'hatice', extra: 2,
      open: ['algilayici', 'guc'], fixed: box({ beyin: 'kural', baglanti: 'ag', cikti: 'mesaj' }),
      tray: { algilayici: ['isik', 'isi', 'mesafe'], guc: ['pilk', 'pilb', 'gunes', 'priz'] },
      events: [{ id: 'mild', day: 1, want: false }, { id: 'hot', day: 15, want: true }, { id: 'visit', day: 30, want: false }, { id: 'hot2', day: 45, want: true }],
      sense: { isi: { kural: { on: ['hot', 'hot2'] } }, isik: { kural: { on: ['mild', 'hot', 'hot2'] } }, mesafe: { kural: { on: ['visit'] } } },
      reach: { mesaj: true }, far: true, sun: true }),
  ];
  // Asıl işlerin standları: kabul edilen alan(lar) + en az bir akla yatkın yanlış. Ulaşım yalnız doğru olabildiği işlerde.
  const BASE = [
    { id: 'T1', phase: 'guided', scene: 'balcony', who: 'nermin', area: ['uretim'],
      stalls: ['uretim', 'saglik', 'eglence'],
      open: ['algilayici', 'cikti'], fixed: { govde: 'kutu', beyin: 'kural', guc: 'pilb', baglanti: 'yok' },
      tray: { algilayici: ['nem', 'isi', 'isik'], cikti: ['pompa', 'hoparlor', 'lamba'] },
      events: [
        { id: 'hotwet', day: 1, want: false }, { id: 'cooldry', day: 3, want: true },
        { id: 'rain', day: 6, want: false }, { id: 'hotdry', day: 9, want: true },
      ],
      sense: {
        nem: { kural: { on: ['cooldry', 'hotdry'] } },
        isi: { kural: { on: ['hotwet', 'hotdry'] } },
        isik: { kural: { on: ['hotwet', 'cooldry', 'hotdry'] } },
      },
      reach: { pompa: true } },
    { id: 'T2', phase: 'guided', scene: 'balcony', who: 'nermin', area: ['uretim'],
      stalls: ['iletisim', 'uretim', 'saglik'],
      open: ['baglanti', 'cikti'], fixed: { govde: 'kutu', algilayici: 'mesafe', beyin: 'kural', guc: 'pilb' },
      tray: { baglanti: ['yok', 'kisa', 'ag'], cikti: ['mesaj', 'hoparlor', 'lamba'] },
      events: [{ id: 'full', day: 1, want: false }, { id: 'low', day: 4, want: true }, { id: 'empty', day: 8, want: true }],
      sense: { mesafe: { kural: { on: ['low', 'empty'] } } },
      reach: { mesaj: true }, noweb: true },
    { id: 'T3', phase: 'guided', scene: 'home', who: 'dede', area: ['saglik'],
      stalls: ['saglik', 'iletisim', 'egitim'],
      open: ['govde', 'algilayici', 'beyin'], fixed: { guc: 'pilk', baglanti: 'ag', cikti: 'mesaj' },
      tray: { govde: ['bileklik', 'kutu'], algilayici: ['hareket', 'kamera', 'ses'], beyin: ['kural', 'yz'] },
      events: [{ id: 'sit', day: 1, want: false }, { id: 'cup', day: 1, want: false }, { id: 'fallhome', day: 1, want: true }, { id: 'fallyard', day: 1, want: true, away: true }],
      sense: {
        hareket: { kural: { on: ['sit', 'fallhome', 'fallyard'] }, yz: { on: ['fallhome', 'fallyard'] } },
        kamera: { kural: { on: ['sit', 'fallhome', 'fallyard'] }, yz: { on: ['fallhome', 'fallyard'] } },
        ses: { kural: { on: ['cup', 'fallhome'] }, yz: { on: ['fallhome'] } },
      },
      reach: { mesaj: true }, far: true, private: true, worn: true },
    { id: 'T4', phase: 'independent', scene: 'stop', who: 'sevda', area: ['ulasim'],
      stalls: ['ulasim', 'iletisim', 'eglence'],
      open: ['algilayici', 'beyin', 'cikti'], fixed: { govde: 'kutu', guc: 'gunes', baglanti: 'yok' },
      tray: { algilayici: ['kamera', 'mesafe', 'isik'], beyin: ['kural', 'yz'], cikti: ['hoparlor', 'lamba', 'ekran'] },
      events: [{ id: 'bus7', day: 1, want: true }, { id: 'truck', day: 1, want: false }, { id: 'bus12', day: 1, want: true }],
      sense: {
        kamera: { kural: { vague: ['bus7', 'bus12', 'truck'] }, yz: { on: ['bus7', 'bus12'] } },
        mesafe: { kural: { vague: ['bus7', 'bus12', 'truck'] } },
      },
      reach: { hoparlor: true }, sun: true },
    { id: 'T5', phase: 'independent', scene: 'school', who: 'cemal', area: ['ulasim'],
      stalls: ['uretim', 'ulasim', 'iletisim'],
      open: ['algilayici', 'beyin', 'guc', 'baglanti'], fixed: { govde: 'kutu', cikti: 'mesaj' },
      tray: { algilayici: ['mesafe', 'isi', 'kamera'], beyin: ['kural', 'yz'], guc: ['pilk', 'pilb', 'gunes', 'priz'], baglanti: ['yok', 'kisa', 'ag'] },
      events: [{ id: 'low', day: 1, want: false }, { id: 'half', day: 5, want: false }, { id: 'full', day: 9, want: true }, { id: 'again', day: 14, want: true }],
      sense: {
        mesafe: { kural: { on: ['full', 'again'] } },
        kamera: { kural: {}, yz: { on: ['full', 'again'] } },
      },
      reach: { mesaj: true }, far: true, private: true },
    { id: 'T6', phase: 'independent', scene: 'museum', who: 'efe', area: ['egitim', 'eglence'],
      stalls: ['egitim', 'saglik', 'eglence'],
      open: ['govde', 'algilayici', 'cikti'], fixed: { beyin: 'yz', guc: 'pilk', baglanti: 'yok' },
      tray: { govde: ['gozluk', 'baslik', 'kutu'], algilayici: ['kamera', 'hareket', 'isi'], cikti: ['ar', 'vr', 'hoparlor'] },
      events: [{ id: 'look', day: 1, want: true, away: true }, { id: 'window', day: 1, want: false, away: true }, { id: 'walk', day: 1, want: false, away: true, walk: true }, { id: 'lookagain', day: 1, want: true, away: true }],
      sense: {
        kamera: { kural: { vague: ['look', 'window', 'lookagain'] }, yz: { on: ['look', 'lookagain'] } },
        hareket: { kural: { vague: ['look', 'window', 'lookagain'] } },
      },
      reach: { ar: true, vr: true } },
    { id: 'T7', phase: 'transfer', scene: 'field', who: 'hatice', area: ['uretim'],
      stalls: ['uretim', 'iletisim', 'egitim'],
      open: ['govde', 'algilayici', 'guc', 'baglanti', 'hafiza'], fixed: { beyin: 'kural', cikti: 'mesaj' },
      tray: { govde: ['tasma', 'kutu'], algilayici: ['konum', 'mesafe', 'hareket'], guc: ['pilk', 'pilb', 'gunes', 'priz'], baglanti: ['kisa', 'ag', 'yok'], hafiza: ['kart', 'bulut', 'hyok'] },
      events: [{ id: 'near', day: 1, want: false, away: true }, { id: 'over', day: 8, want: true, away: true }, { id: 'far', day: 20, want: true, away: true }, { id: 'vet', day: 21, want: true, memory: 'bulut' }],
      sense: {
        konum: { kural: { on: ['over', 'far'] } },
        hareket: { kural: { on: ['near', 'over', 'far'] } },
      },
      reach: { mesaj: true }, far: true, sun: true },
    // Onarım: hazır kurulmuş cihaz yanlış çalışıyor; yalnız BİR parça değiştirilebilir.
    { id: 'T9', phase: 'transfer', scene: 'home', who: 'elif', area: ['saglik'],
      stalls: ['saglik', 'iletisim', 'eglence'],
      open: ['algilayici', 'beyin', 'cikti'], fixed: { govde: 'kutu', guc: 'pilb', baglanti: 'yok' },
      given: { algilayici: 'ses', beyin: 'kural', cikti: 'lamba' },
      tray: { algilayici: ['ses', 'mesafe', 'isik'], beyin: ['kural', 'yz'], cikti: ['lamba', 'hoparlor', 'mesaj'] },
      events: [{ id: 'tv', day: 1, want: false }, { id: 'empty', day: 2, want: false }, { id: 'walk1', day: 3, want: true }, { id: 'walk2', day: 9, want: true }],
      sense: {
        ses: { kural: { on: ['tv'] } },
        mesafe: { kural: { on: ['walk1', 'walk2'] } },
        isik: { kural: { on: ['empty', 'walk1', 'walk2'] } },
      },
      reach: { lamba: true } },
    // Buluş Fuarı: kurduğu cihazları ziyaretçinin ihtiyacına göre verir (kavram ve tür).
    { id: 'T8', phase: 'transfer', kind: 'fair', scene: 'museum', visitors: [
      { id: 'saglik', ok: ['T3'] }, { id: 'ar', ok: ['T6'] }, { id: 'bulut', ok: ['T7'] }, { id: 'ogrenen', ok: ['T3', 'T4', 'T6'] }, { id: 'giyilen', ok: ['T3', 'T6'] },
    ] },
  ];
  // L02 ve L03 (levels.js): hangi algılayıcının neyi sezdiği, olayda neyin değiştiğinden (q) türetilir.
  const LETTER = { nem: 'w', isi: 'h', isik: 'l', mesafe: 'n', hareket: 's', ses: 'c', konum: 'p' };
  function senses(events, learn) {
    const out = {};
    for (const [m, c] of [...Object.entries(LETTER), ['kamera', null]]) {
      const hit = events.filter((e) => !c || e.q.includes(c)), ids = hit.map((e) => e.id);
      if ((learn || '').split(' ').includes(m)) out[m] = { kural: m === 'kamera' ? { vague: ids } : { on: ids }, yz: { on: hit.filter((e) => e.want).map((e) => e.id) } };
      else out[m] = { kural: m === 'kamera' ? { vague: ids } : { on: ids } };
    }
    return out;
  }
  // Puan sınırlı işlerde her parçanın bedeli.
  const COST = { mesafe: 1, isik: 1, ses: 1, isi: 1, hareket: 1, nem: 1, konum: 2, kamera: 4, kural: 1, yz: 4, mesaj: 2, hoparlor: 2, lamba: 1 };
  const spent = (job, b) => job.open.reduce((n, k) => n + (COST[b[k]] || 0), 0);
  // İki müşterili işte kameraya tek kural "bir şey girdi" demektir: her şeyi aynı sayar.
  const plain = (sense, events) => ({ ...sense, kamera: { ...sense.kamera, kural: { on: events.map((e) => e.id) } } });
  const DATA = window.GAME_LEVEL_DATA.jobs.map((q) => (!q.events ? q : q.two
    ? { ...q, sense: plain(senses(q.events, q.learn), q.events), two: { ...q.two, sense: plain(senses(q.two.events, q.learn), q.two.events) } }
    : { ...q, sense: senses(q.events, q.learn) }));
  // Yeni işler sona eklenir: canlıdaki kayıtların iş numarası (ve karışım tohumu) değişmez.
  const AFTER = { T1: SENSE, T2: LINK, T3: DECIDE, T4: ACT, T5: POWER };
  const JOBS = [...BASE.flatMap((q) => [q, ...(AFTER[q.id] || [])]), ...DATA];
  const levelOf = (q) => q.level || LID;
  const PLANNED = JOBS.filter((q) => !q.extra);
  const marking = (q) => q.kind === 'smart' || q.kind === 'predict';
  // Eski kayıt: "yanlış stant" işi tahmin işine dönüştü; yarım kalan adım baştan açılır.
  const reshape = (s) => (JOBS[s.ti]?.kind === 'predict' && !['predict', 'lesson', 'done', 'two'].includes(s.step) ? { ...s, step: 'predict', marks: {}, back: [], bay: null, area: null, last: null } : s);
  const SITTING = 10; // bir oturumda en çok bu kadar iş; sonra durak
  // Fuarın iki turu: önce kullanım alanına göre standlar (BTY.6.1.1 c), sonra aynı örneklerin bir bölümü teknoloji türüne göre (a, b).
  // area / kind: kabul edilen standlar (ilki asıl).
  const KINDS = ['giyilebilir', 'artirilmis', 'sanal', 'yz', 'bulut'];
  const USES = ['saglik', 'egitim', 'uretim', 'eglence', 'iletisim'];
  const SAMPLES = [
    { id: 'saat', area: ['saglik'], kind: ['giyilebilir'] }, { id: 'tisort', area: ['saglik'] },
    { id: 'ameliyat', area: ['saglik', 'egitim'] }, { id: 'nefes', area: ['egitim'] }, { id: 'odev', area: ['egitim'] },
    { id: 'motor', area: ['uretim'] }, { id: 'elma', area: ['uretim'], kind: ['yz'] },
    { id: 'ay', area: ['eglence'], kind: ['sanal'] }, { id: 'ejderha', area: ['eglence'], kind: ['artirilmis'] },
    { id: 'yazan', area: ['iletisim'], kind: ['giyilebilir', 'yz'] }, { id: 'album', area: ['iletisim', 'eglence'], kind: ['bulut'] },
  ];
  const ROUNDS = { area: USES, kind: KINDS };
  const cards = (round) => SAMPLES.filter((x) => x[round]);
  const samples = (s) => shuffle(cards(s.round), s.seed, s.round === 'kind' ? 204 : 203);
  const wrongSamples = (s) => cards(s.round).filter((x) => s.sort[x.id] && !x[s.round].includes(s.sort[x.id]));
  const DEVICES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  // Günde harcanan enerji: akıllı beyin, kamera, konum ve internet daha çok harcar.
  const drain = (b) => (b.beyin === 'yz' ? 3 : 1) + (b.baglanti === 'ag' ? 1 : 0) + (b.algilayici === 'kamera' ? 2 : 0) + (b.algilayici === 'konum' ? 1 : 0);
  function capacity(job, b) {
    if (b.guc === 'pilk') return 6;
    if (b.guc === 'pilb') return 30;
    if (b.guc === 'gunes') return job.sun ? Infinity : 4;
    return job.socket ? Infinity : 0;
  }
  // Takılan parçalar bu gövdeye ya da bu yere uymuyorsa cihaz hiç denenmeden sorun çıkar.
  function misfit(job, b) {
    if ((b.cikti === 'ar' && b.govde !== 'gozluk') || (b.cikti === 'vr' && b.govde !== 'baslik')) return 'E_MERCEK';
    if (job.private && b.algilayici === 'kamera') return 'E_GIZLI';
    if (job.budget && spent(job, b) > job.budget) return 'E_BUTCE';
    return null;
  }
  const reading = (job, b, evId) => {
    const s = job.sense[b.algilayici];
    if (!s) return 'off';
    const r = (b.beyin === 'yz' && s.yz) || s.kural || {};
    return (r.on || []).includes(evId) ? 'on' : (r.vague || []).includes(evId) ? 'vague' : 'off';
  };
  // Aynı algılayıcı yapay zekâ ile bu olayı doğru ayırırdı: suç beyindedir, değilse algılayıcıdadır.
  const brainFault = (job, b, ev) => {
    const s = job.sense[b.algilayici];
    if (b.beyin !== 'kural' || !s || !s.yz) return false;
    return (s.yz.on || []).includes(ev.id) === ev.want && !(s.yz.vague || []).includes(ev.id);
  };
  // Tek cihaz modeli: her olay BÜTÜN kurulumdan hesaplanır (gövde nerede, enerji, algı, karar, çıktı, yol, kayıt).
  // ev.cut: o anda internet kesik.
  const online = (job, b, ev) => b.baglanti === 'ag' && !job.noweb && !ev?.cut;
  const outputs = (b) => [b.cikti, b.cikti2].filter(Boolean);
  // Uzak işlerde (remote) mesaj dışındaki çıktı da bağlantısız çalışmaz: pompa, lamba, hoparlör başka yerde.
  const needsLink = (job, b) => outputs(b).includes('mesaj') || !!job.remote;
  const linked = (job, b, ev) => !needsLink(job, b) || online(job, b, ev) || (b.baglanti === 'kisa' && !job.far);
  // İki kullanıcılı işte herkese takılan çıktılardan en az biri ulaşmalı.
  const reached = (job, b) => (job.users ? job.users.every((u) => outputs(b).some((o) => u.includes(o))) : !!job.reach[b.cikti]);
  function one(job, b, ev) {
    const out = (r, code = null) => ({ id: ev.id, day: ev.day, r, code });
    if (ev.day * drain(b) > capacity(job, b)) return out('dead', b.guc === 'priz' ? 'E_PRIZ' : 'E_PIL');
    if (ev.memory) {
      // Haftalık yol ancak ineğin üstünde gezen, yeri ölçen ve kaydı internetteki depoya yollayan cihazda olur.
      if (b.govde !== 'tasma') return out('noroute', 'E_YER');
      if (b.algilayici !== 'konum') return out('noroute', 'E_ALGI');
      return b.hafiza === ev.memory && online(job, b, ev) ? out('right') : out('nomemory', 'E_HAFIZA');
    }
    // Kapalı başlık, çıktısı ne olursa olsun gerçek salonu kapatır.
    if (b.govde === 'baslik') return out('covered', 'E_VR');
    // Üstte taşınmayan hareket algılayıcısı kimsenin düşüşünü sezemez.
    if (b.govde === 'kutu' && job.worn && b.algilayici === 'hareket') return ev.want ? out('away', 'E_YER') : out('quiet');
    if (b.govde === 'kutu' && ev.away) return ev.want ? out('away', 'E_YER') : out('quiet');
    const read = reading(job, b, ev.id), fault = () => (brainFault(job, b, ev) ? 'E_KARAR' : 'E_ALGI');
    if (read === 'vague') return out('vague', fault());
    if (read === 'off') return ev.want ? out('missed', fault()) : out('quiet');
    if (!ev.want) return out('false', fault());
    // Kayıt işi: kart cihazda kalır, internetteki depo ise internetsiz dolmaz.
    if (job.keeps) return job.keeps.includes(b.hafiza) && (b.hafiza !== 'bulut' || online(job, b, ev)) ? out('right') : out('nomemory', 'E_HAFIZA');
    if (needsLink(job, b) && (b.baglanti === 'yok' || (b.baglanti === 'ag' && (job.noweb || ev.cut)))) return out('nolink', 'E_BAG');
    if (!linked(job, b, ev)) return out('range', 'E_MENZIL');
    if (!reached(job, b)) return out('unheard', 'E_CIKTI');
    return out('right');
  }
  function simulate(job, b) {
    const fit = misfit(job, b);
    if (fit) return { ok: false, err: fit, events: [], fit: true };
    // arrived: cihazın yaptığı şey yerine ulaştı mı (ulaşmayan mesaj sahnede telefona düşmez).
    const events = job.events.map((ev) => { const e = one(job, b, ev); return { ...e, arrived: e.r === 'right' || (e.r === 'false' && linked(job, b, ev)) }; });
    const bad = events.find((e) => e.code);
    return { ok: !bad, err: bad ? bad.code : null, at: bad ? bad.id : null, events, fit: false };
  }
  // Olay satırı ve sahne aynı olay sonucundan türer.
  function lineKey(job, b, e) {
    if (e.id === 'vet' && e.r !== 'dead') {
      if (e.r === 'right') return 'r.vetok';
      if (e.r === 'noroute') return e.code === 'E_YER' ? 'r.vet.barn' : 'r.vet.sense';
      return b.hafiza === 'bulut' ? 'r.vet.nolink' : `r.vet.${b.hafiza}`;
    }
    if (job.keeps && e.r === 'right') return 'r.kept';
    if (e.r === 'nomemory' && job.keeps) return `r.nokeep.${b.hafiza}`;
    if (job.users && e.r === 'right') return 'r.both';
    if (job.users && e.r === 'unheard') return 'r.oneonly';
    if (e.r === 'false' && !e.arrived && b.cikti === 'mesaj') return 'r.falselost';
    // Uzaktaki çıktıda giden şey mesaj değil komuttur.
    if (job.remote && b.cikti !== 'mesaj') {
      if (e.r === 'false' && !e.arrived) return 'r.falsefar';
      if (e.r === 'nolink' || e.r === 'range') return `r.${e.r}far`;
    }
    return `r.${e.r}`;
  }
  const ACTED = ['right', 'false', 'unheard', 'nolink', 'range'];
  function picture(job, b, e) {
    const memory = !!e && e.id === 'vet';
    const lost = !!e && !!job.remote && (['nolink', 'range'].includes(e.r) || (e.r === 'false' && !e.arrived));
    const acted = !!e && !memory && ACTED.includes(e.r) && !lost;
    return {
      dead: !!e && e.r === 'dead',
      covered: e && e.r === 'covered' ? (b.cikti === 'vr' ? 'virtual' : 'dark') : null,
      does: acted ? b.cikti : null,
      stray: !!e && e.r === 'vague' && b.cikti === 'ar',
      message: lost ? 'stuck' : !e || memory || !outputs(b).includes('mesaj') ? null : e.arrived ? 'got' : ['nolink', 'range', 'false'].includes(e.r) ? 'stuck' : null,
      route: memory && e.r === 'right',
    };
  }
  function reasonKey(job, b, res) {
    const slot = { E_ALGI: 'algilayici', E_KARAR: 'algilayici', E_CIKTI: 'cikti', E_YER: 'algilayici', E_PIL: 'guc', E_HAFIZA: 'hafiza', E_MERCEK: 'cikti', E_VR: 'cikti', E_BAG: 'baglanti', E_MENZIL: null }[res.err];
    const key = `${job.id}.${res.err}`;
    return { key, long: slot ? `${key}.${b[slot]}` : null, general: res.err === 'E_PIL' && b.beyin === 'kural' ? 'why2.E_PIL.kural' : `why2.${res.err}` };
  }

  const CODES = ['E_MERCEK', 'E_GIZLI', 'E_PRIZ', 'E_PIL', 'E_YER', 'E_ALGI', 'E_KARAR', 'E_VR', 'E_CIKTI', 'E_BAG', 'E_MENZIL', 'E_HAFIZA', 'E_ALAN', 'E_KAVRAM', 'E_BUTCE'];
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, ['E_ALGI', 'E_BUTCE', 'E_BAG', 'E_MENZIL'].includes(c) ? L02 : c === 'E_KARAR' ? L03 : LID]));

  // Tohumlu karıştırma: tepsideki doğru parça hep aynı yerde durmasın.
  function shuffle(list, seed, salt) {
    const a = list.slice();
    let x = (Math.imul((seed >>> 0) + 1, 2654435761) ^ Math.imul(salt + 1, 1597334677)) >>> 0;
    for (let i = a.length - 1; i > 0; i--) {
      x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
      const j = (x >>> 7) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const salt = (q, slot) => JOBS.findIndex((x) => x.id === q.id) * 16 + SLOTS.indexOf(slot);
  const tray = (s, slot) => shuffle(JOBS[s.ti].tray[slot], s.seed, salt(JOBS[s.ti], slot));
  const shelf = (s) => shuffle(DEVICES, s.seed, 201 + (s.visit || 0) * 17 + (s.visitTries || 0) * 5);
  const visitors = (s) => shuffle(JOBS.find((q) => q.kind === 'fair').visitors, s.seed, 202);
  const job = (s) => JOBS[s.ti];
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: levelOf(job(s)), ...payload } });

  function begin(s) {
    const q = job(s);
    s.jid = q.id; s.reverted = false; s.areaMiss = false; s.whyMiss = false; s.area = null;
    s.step = 'build'; s.res = null; s.tries = 0; s.hint = 0; s.dirty = false;
    s.build = q.kind === 'fair' ? {} : { ...q.fixed };
    s.news = false;
    if (marking(q)) { s.step = q.kind; s.marks = {}; s.back = []; }
    s.bay = q.kind === 'fair' ? null : q.open[0] || null;
    s.visit = 0; s.last = null; s.visitTries = 0;
    if (q.kind === 'fair') { s.step = 'sort'; s.round = 'area'; s.sort = {}; s.pick = null; s.opens = 0; s.back = []; }
    // Onarım işi belirtiyle başlar: hazır cihaz önce izlenir.
    if (q.given) { s.build = { ...q.fixed, ...q.given }; s.step = 'result'; s.res = simulate(q, s.build); }
    // İki müşteri: önce aynı cihazın kime uyduğu ve öbürüne neden uymadığı bulunur, sonra cihaz denenir.
    if (q.two) { s.step = 'two'; s.res = null; }
    // Eski kayıttan taşınan yarım fuar kaldığı yerden sürer.
    if (q.extra === 2) s.step = 'lesson';
    if (q.kind === 'fair' && s.fairKeep) { Object.assign(s, s.fairKeep); delete s.fairKeep; }
  }
  // Sıradaki iş: kaydı olmayan ilk iş. Yedek benzer görev yalnız son tekrar yardımsız çözülmediyse gelir.
  function nextJob(s) {
    const done = new Map(s.records.map((r) => [r.id, r]));
    return JOBS.findIndex((q) => {
      if (done.has(q.id)) return false;
      if (!q.extra) return true;
      // 1. yedek: son planlı tekrar yardımlıysa; 2. yedek: 1. yedek de yardımlıysa.
      const chain = JOBS.filter((x) => x.rep === q.rep), prev = chain[chain.indexOf(q) - 1] || JOBS.find((x) => x.id === q.rep);
      return done.has(prev.id) && !done.get(prev.id).clean;
    });
  }
  function init(seed) {
    const s = { v: 1, seed: seed || 1, ti: 0, sat: 0, records: [], events: [], done: false };
    begin(s);
    s.step = 'intro';
    event(s, 'level_started', { phase: LEVELS[0].phase });
    return s;
  }
  const filled = (s) => job(s).open.every((k) => s.build[k]);
  // İpucu: rehberli işlerde hep, bağımsız işlerde iki başarısız denemeden sonra, transfer işinde hiç.
  const hintable = (s) => { const q = job(s); return !s.hint && q.kind !== 'fair' && (q.phase === 'guided' || (q.phase === 'independent' && s.tries >= 2)); };

  function actions(s) {
    const ids = [];
    if (s.done) return [];
    const q = job(s);
    if (s.step === 'intro') ids.push('start');
    else if (s.step === 'sort') {
      cards(s.round).forEach((x) => ids.push('pick-' + x.id));
      if (s.pick) ROUNDS[s.round].forEach((k) => ids.push('stand-' + k));
      if (cards(s.round).every((x) => s.sort[x.id])) ids.push('open');
    } else if (s.step === 'two') ids.push('fit-a', 'fit-b');
    else if (s.step === 'smart') { shown(s).forEach((x) => ids.push('mark-' + x.id)); if (q.items.some((x) => s.marks[x.id])) ids.push('check'); }
    else if (s.step === 'predict') { shown(s).forEach((x) => ids.push('yes-' + x.id, 'no-' + x.id)); if (q.items.every((x) => x.id in s.marks)) ids.push('check'); }
    else if (s.step === 'not') ['ok', 'x1', 'x2'].forEach((x) => ids.push('not-' + x));
    else if (s.step === 'build' && q.kind === 'fair') shelf(s).forEach((d) => ids.push('give-' + d));
    else if (s.step === 'build') {
      q.open.forEach((k) => ids.push('bay-' + k));
      tray(s, s.bay).forEach((m) => { if (s.build[s.bay] !== m) ids.push('put-' + m); });
      if (hintable(s)) ids.push('hint');
      if (filled(s) && s.dirty) ids.push('test');
    } else if (s.step === 'result') ids.push(s.res.ok ? 'deliver' : 'fix');
    else if (s.step === 'shelf') stalls(s).forEach((a) => ids.push('area-' + a));
    else if (s.step === 'why') reasons(s).forEach((w) => ids.push('why-' + w));
    else if (s.step === 'placed') ids.push('next');
    else if (s.step === 'rest') ids.push('resume');
    else if (s.step === 'lesson') ids.push('learn');
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  // Bölüm bitince o bölümün işleri sayılır.
  function levelDone(s, q) {
    const ids = new Set(JOBS.filter((x) => levelOf(x) === levelOf(q)).map((x) => x.id)), mine = s.records.filter((r) => ids.has(r.id));
    s.events.push({ type: 'level_completed', payload: { levelId: levelOf(q), phase: q.phase, tasksTotal: mine.length, tasksCorrect: mine.length, tasksIndependentCorrect: mine.filter((r) => r.clean && r.phase !== 'guided').length } });
  }
  function finishTask(s) {
    const q = job(s), i = nextJob(s);
    s.sat += 1;
    if (i >= 0) {
      const moved = levelOf(JOBS[i]) !== levelOf(q);
      if (moved) levelDone(s, q);
      s.ti = i; begin(s);
      if (moved) event(s, 'level_started', { phase: LEVELS.find((l) => l.id === levelOf(JOBS[i])).phase });
      if (s.sat >= SITTING) { s.resumeAt = s.step; s.step = 'rest'; }
      return;
    }
    s.step = 'done'; s.done = true;
    levelDone(s, q);
  }
  // Stantlar ve neden cümleleri tohumla karışır.
  const stalls = (s) => shuffle(job(s).stalls, s.seed, 205 + s.ti);
  // İkili karar işlerinde kartların sırası tohuma göre değişir.
  const shown = (s) => shuffle(job(s).items, s.seed, 206 + s.ti);
  const misses = (s) => job(s).items.filter((x) => !!s.marks[x.id] !== !!x.yes).map((x) => x.id);
  const reasons = (s) => shuffle(['ok', 'x1', 'x2'], s.seed, 260 + s.ti);
  const answer = (s) => job(s).open.map((k) => `${k}=${s.build[k]}`).join(',');

  function apply(s, a) {
    s.events = [];
    const id = a.id, cut = id.indexOf('-'), head = cut < 0 ? id : id.slice(0, cut), arg = cut < 0 ? '' : id.slice(cut + 1);
    if (id === 'listen' || s.done) return;
    const q = job(s);
    if (id === 'start') { s.step = 'build'; return; }
    if (head === 'bay') { s.bay = arg; return; }
    if (head === 'put') {
      // Açık tepsi hangi yuvanınsa parça oraya gider (iki çıktılı işte aynı parça iki yuvaya da uyar).
      const slot = s.bay;
      // Onarımda tek parça değişir: başka yuvaya dokunulunca öbürleri hazır hâline döner.
      if (q.given) {
        s.reverted = q.open.some((k) => k !== slot && s.build[k] !== q.given[k]);
        q.open.forEach((k) => { if (k !== slot) s.build[k] = q.given[k]; });
      }
      s.build[slot] = arg; s.dirty = true;
      // Sıradaki boş yuvanın tepsisi kendiliğinden açılır; hepsi doluysa aynı yerde kalır.
      s.bay = q.open.find((k) => !s.build[k]) || slot;
      return;
    }
    if (id === 'hint') { s.hint = 1; event(s, 'hint_used', { taskId: q.id, hintLevel: 1 }); return; }
    if (id === 'test') {
      s.res = simulate(q, s.build); s.step = 'result'; s.tries += 1; s.dirty = false;
      event(s, 'attempt', { taskId: q.id, stepId: 'test', correct: s.res.ok, errorCode: s.res.err, hintLevel: s.hint, response: answer(s) });
      return;
    }
    if (id === 'fix') { s.step = 'build'; s.bay = q.open[0]; s.last = s.res.err; s.res = null; return; }
    if (id === 'deliver') {
      s.last = null;
      // Tekrar işleri doğrudan teslim edilir; stant yalnız yeni buluşlarda.
      if (q.stalls) { s.step = 'shelf'; return; }
      // Tartışmalı işte teslimden önce "neden bu kurulum?" sorulur.
      if (q.argue) { s.area = 'ok'; s.step = 'why'; return; }
      s.records.push({ id: q.id, phase: q.phase, clean: s.tries === 1 && !s.hint && !s.areaMiss });
      finishTask(s); return;
    }
    if (head === 'fit' || head === 'not') {
      const ok = arg === (head === 'fit' ? 'a' : 'ok');
      event(s, 'attempt', { taskId: q.id, stepId: head, correct: ok, errorCode: ok ? null : q.skill === 'decide' ? 'E_KARAR' : 'E_ALGI', hintLevel: 0, response: arg });
      if (!ok) { s.last = `${head}-${arg}`; s.areaMiss = true; return; }
      s.last = null;
      if (head === 'fit') s.step = 'not';
      else { s.step = 'result'; s.res = simulate(q, s.build); }
      return;
    }
    if (id === 'learn') { s.step = marking(q) ? q.kind : 'build'; return; }
    if (head === 'mark') { s.marks[arg] = !s.marks[arg]; s.back = []; return; }
    if (s.step === 'predict' && (head === 'yes' || head === 'no')) { s.marks[arg] = head === 'yes'; s.back = []; return; }
    if (id === 'check') {
      const wrong = misses(s);
      s.tries += 1;
      event(s, 'attempt', { taskId: q.id, stepId: 'check', correct: !wrong.length, errorCode: wrong.length ? 'E_KAVRAM' : null, hintLevel: 0, response: q.items.filter((x) => s.marks[x.id]).map((x) => x.id).join(',') });
      if (wrong.length) { s.back = s.tries > 1 ? wrong : shown(s).map((x) => x.id).filter((x) => wrong.includes(x)).slice(0, 1); return; }
      s.records.push({ id: q.id, phase: q.phase, clean: s.tries === 1 });
      finishTask(s); return;
    }
    if (id === 'resume') { s.step = s.resumeAt; s.sat = 0; return; }
    if (head === 'why') {
      const ok = arg === 'ok';
      event(s, 'attempt', { taskId: q.id, stepId: 'why', correct: ok, errorCode: ok ? null : q.stalls ? 'E_ALAN' : 'E_KAVRAM', hintLevel: s.hint, response: arg });
      if (!ok) { s.last = arg; s.whyMiss = true; return; }
      const clean = s.tries === 1 && !s.hint && !s.areaMiss && !s.whyMiss;
      s.last = null;
      if (!q.stalls) { s.records.push({ id: q.id, phase: q.phase, clean }); finishTask(s); return; }
      s.records.push({ id: q.id, phase: q.phase, clean, area: s.area });
      s.step = 'placed';
      return;
    }
    if (head === 'area') {
      const ok = q.area.includes(arg);
      event(s, 'attempt', { taskId: q.id, stepId: 'area', correct: ok, errorCode: ok ? null : 'E_ALAN', hintLevel: s.hint, response: arg });
      if (!ok) { s.last = 'E_ALAN'; s.areaMiss = true; return; }
      s.area = arg; s.last = null; s.step = 'why';
      return;
    }
    if (id === 'next') { finishTask(s); return; }
    if (head === 'pick') { s.pick = arg; return; }
    if (head === 'stand') { s.sort[s.pick] = arg; s.back = s.back.filter((x) => x.id !== s.pick); s.pick = null; return; }
    if (id === 'open') {
      const wrong = wrongSamples(s);
      s.opens += 1;
      event(s, 'attempt', { taskId: q.id, stepId: `sort-${s.round}`, correct: !wrong.length, errorCode: wrong.length ? (s.round === 'area' ? 'E_ALAN' : 'E_KAVRAM') : null, hintLevel: 0, response: cards(s.round).map((x) => `${x.id}=${s.sort[x.id]}`).join(',') });
      // Yanlış dizilenler tepsiye döner; her kart kendi nedenini taşır.
      s.back = wrong.map((x) => ({ id: x.id, at: s.sort[x.id] }));
      wrong.forEach((x) => delete s.sort[x.id]);
      s.pick = null;
      if (wrong.length) return;
      if (s.round === 'area') { s.round = 'kind'; s.sort = {}; } else s.step = 'build';
      return;
    }
    if (head === 'give') {
      const v = visitors(s)[s.visit], ok = v.ok.includes(arg);
      event(s, 'attempt', { taskId: q.id, stepId: v.id, correct: ok, errorCode: ok ? null : 'E_KAVRAM', hintLevel: 0, response: arg });
      if (!ok) { s.last = { v: v.id, d: arg, ok: false }; s.visitTries += 1; return; }
      s.last = { v: v.id, d: arg, ok: true }; s.visit += 1;
      if (s.visit < q.visitors.length) return;
      s.records.push({ id: q.id, phase: q.phase, clean: !s.visitTries && s.opens === 2 });
      finishTask(s);
    }
  }

  // Doğrulama için: açık yuvaların bütün birleşimleri.
  function combos(q) {
    return q.open.reduce((list, k) => list.flatMap((b) => q.tray[k].map((m) => ({ ...b, [k]: m }))), [{ ...q.fixed }]);
  }
  const solutions = (q) => combos(q).filter((b) => simulate(q, b).ok && (!q.given || q.open.filter((k) => b[k] !== q.given[k]).length === 1));
  function goodList(s) {
    const q = job(s);
    if (s.done) return [];
    if (s.step === 'intro') return ['start'];
    if (s.step === 'result') return [s.res.ok ? 'deliver' : 'fix'];
    if (s.step === 'shelf') return q.area.map((a) => 'area-' + a);
    if (s.step === 'why') return ['why-ok'];
    if (s.step === 'two') return ['fit-a'];
    if (s.step === 'not') return ['not-ok'];
    if (s.step === 'rest') return ['resume'];
    if (s.step === 'lesson') return ['learn'];
    if (s.step === 'placed') return ['next'];
    if (s.step === 'sort') {
      const x = cards(s.round).find((y) => !y[s.round].includes(s.sort[y.id]));
      return !x ? ['open'] : s.pick === x.id ? ['stand-' + x[s.round][0]] : ['pick-' + x.id];
    }
    if (q.kind === 'fair') return visitors(s)[s.visit].ok.map((d) => 'give-' + d);
    if (s.step === 'smart') { const w = misses(s)[0]; return [w ? 'mark-' + w : 'check']; }
    if (s.step === 'predict') { const w = q.items.find((x) => s.marks[x.id] !== x.yes); return [w ? `${w.yes ? 'yes' : 'no'}-${w.id}` : 'check']; }
    const sol = solutions(q)[0];
    const wrong = q.open.find((k) => s.build[k] !== sol[k]);
    if (wrong) return s.bay === wrong ? ['put-' + sol[wrong]] : ['bay-' + wrong];
    if (s.dirty) return ['test'];
    // Doğru kurulu ama denenmemiş duruma ulaşılamaz; yine de çıkış yolu olsun.
    const other = q.tray[s.bay].find((m) => m !== s.build[s.bay]);
    return ['put-' + other];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 600) { const id = goodList(s)[0]; if (!actions(s).some((x) => x.id === id)) throw new Error(`${job(s).id} ${s.step}: ${id}`); route.push(id); apply(s, { id }); }
    return route;
  }
  // Eski ya da bozuk kayıt: oyun çökmesin, baştan başlasın.
  function validSave(s) {
    if (!s || s.v !== 1 || !Number.isInteger(s.ti) || !JOBS[s.ti] || s.jid !== JOBS[s.ti].id || !Array.isArray(s.records) || typeof s.build !== 'object') return false;
    if (!['intro', 'build', 'result', 'shelf', 'why', 'placed', 'sort', 'rest', 'lesson', 'done', 'two', 'not', 'predict', 'smart'].includes(s.step)) return false;
    const q = JOBS[s.ti];
    if (q.kind === 'fair') return ['done', 'rest'].includes(s.step) || (!!s.sort && !!ROUNDS[s.round] && Array.isArray(s.back) && s.visit >= 0 && s.visit <= q.visitors.length);
    if (marking(q)) return !!s.marks && Array.isArray(s.back);
    return q.open.includes(s.bay) && Object.entries(s.build).every(([k, m]) => SLOT_OF[m] === k.replace('cikti2', 'cikti')) && (s.step !== 'result' || !!s.res) && (s.step !== 'why' || !!s.area);
  }
  // Oyunu bitirmiş kayıt, sonradan eklenen işlerle kaldığı yerden açılır.
  function reopen(s) {
    const i = s.done ? nextJob(s) : -1;
    if (i < 0) return s;
    const next = { ...s, done: false, ti: i, events: [] };
    begin(next);
    // Bitirmiş oyuncuya ekranda söylenir: yeni müşteriler geldi.
    next.news = true;
    return next;
  }
  // Koşulu sıkılaşan işte eski kayıttaki kurulum artık geçmiyorsa deneme ekranına döner; düzeltip bitirir.
  function recheck(s) {
    const q = JOBS[s.ti];
    if (!q.events || q.kind === 'fair' || !['result', 'shelf', 'why'].includes(s.step)) return s;
    const res = simulate(q, s.build);
    return s.step === 'result' || !res.ok ? { ...s, step: 'result', res } : s;
  }
  // Önceki sürümlerin kaydı (iş numarasıyla; a54e0ef ve 2fb1428) yeni iş sırasına taşınır: biten işler biter kalır,
  // eksik kalan tekrarlar ve onarım sırayla gelir, hiçbir şey atlanmaz. Yeni kayıt olduğu gibi döner; bozuksa null.
  const OLD = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T9', 'T8'];
  function upgrade(snap) {
    if (!snap || snap.v !== 1) return null;
    if (snap.jid) {
      const s = reshape({ ...snap, sat: 0, step: snap.step === 'rest' ? snap.resumeAt : snap.step });
      return validSave(s) ? reopen(recheck(s)) : null;
    }
    const s = JSON.parse(JSON.stringify(snap));
    if (!Number.isInteger(s.ti) || !OLD[s.ti] || !Array.isArray(s.records) || typeof s.build !== 'object' || !s.records.every((r) => r && OLD.includes(r.id))) return null;
    if (!['intro', 'build', 'result', 'shelf', 'placed', 'sort', 'done'].includes(s.step)) return null;
    const jid = s.sort ? 'T8' : OLD[s.ti], at = (id) => JOBS.findIndex((q) => q.id === id);
    s.sat = 0;
    if (s.done) { Object.assign(s, { ti: at('T8'), jid: 'T8', step: 'done' }); return reopen(s); }
    const i = s.step === 'placed' ? at(jid) : nextJob(s), intro = s.step === 'intro';
    if (i < 0) return null;
    // Turlu fuar kaydı (s.round) saklanır; turu olmayan en eski fuar dizilimi baştan kurulur.
    if (jid === 'T8' && s.round) s.fairKeep = { step: s.step, round: s.round, sort: s.sort, back: s.back, opens: s.opens, visit: s.visit, visitTries: s.visitTries, pick: null, build: {}, last: s.last };
    delete s.sort;
    if (JOBS[i].id === jid && jid !== 'T8') { s.ti = i; s.jid = jid; }
    else { s.ti = i; begin(s); if (intro) s.step = 'intro'; }
    return validSave(s) ? s : null;
  }

  window.GAME_RULES = {
    COST, spent, levelOf, LEVELS, ERROR_TO_LEVEL, CODES, KINDS, USES, ROUNDS, SAMPLES, cards, samples, lineKey, picture, reasonKey, SLOTS, MODULES, SLOT_OF, AREAS, JOBS, DEVICES, drain, capacity, misfit, simulate, combos, solutions,
    tray, shelf, visitors, stalls, shown, reasons, job, filled, hintable, validSave, upgrade, nextJob, PLANNED, SITTING, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: (s) => levelOf(job(s)), step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(.99, (s.records.length + (s.step === 'shelf' || s.step === 'why' ? 0.6 : 0)) / PLANNED.length)),
    // Yalnız karar eylemleri etiketlenir.
    tags(s, a) {
      const q = job(s);
      if (a.id === 'test') return [`K1:${simulate(q, s.build).ok ? 'follow' : 'violate'}`];
      if (a.id.startsWith('area-')) return [`K2:${q.area.includes(a.id.slice(5)) ? 'follow' : 'violate'}`];
      if (a.id.startsWith('fit-') || a.id.startsWith('not-')) return [`K2:${['fit-a', 'not-ok'].includes(a.id) ? 'follow' : 'violate'}`];
      if (a.id === 'check') return [`K3:${misses(s).length ? 'violate' : 'follow'}`];
      if (a.id.startsWith('why-')) return [`K2:${a.id === 'why-ok' ? 'follow' : 'violate'}`];
      if (a.id.startsWith('give-')) return [`K3:${visitors(s)[s.visit].ok.includes(a.id.slice(5)) ? 'follow' : 'violate'}`];
      if (a.id === 'open') return [`${s.round === 'area' ? 'K2' : 'K3'}:${wrongSamples(s).length ? 'violate' : 'follow'}`];
      return [];
    },
  };
})();
