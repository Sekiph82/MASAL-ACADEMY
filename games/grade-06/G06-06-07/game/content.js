// İyilik Şehri (G06-06-07) — 20 işin içeriği (saf veri). Cevap yazı ya da tabela değil, adada yapılan iştir.
// Konumlar işin merkezine göre [dx, dz]; kamera +z yönünden bakar. Kavram tanımı alıntıları TDK (design/KAYNAK.md).
// “ours” cümleleri oyunun kendi cümlesidir. Ayet, hadis, dua yoktur.
(() => {
  // ---- kısa kurucular
  const Q = (id, q, a, note) => ({ id, q, a, note });
  /** Bakılan yer ya da kişi. o.who: komşu; o.y: etiket yüksekliği; o.from/until: görünme koşulu. */
  const L = (id, at, label, note, asks, o) => ({ id, at, label, note, asks: asks || [], ...o });
  /** Elle alınan nesne. model: sets.js biçimi; person: arkandan gelen komşu. */
  const T = (id, label, at, o) => ({ id, label, at, ...o });
  /** Dünyada yapılan iş. */
  const D = (id, label, o) => ({ id, label, ...o });
  /** Duruma göre görünen nesne. */
  const P = (model, at, o) => ({ model, at, ...o });
  const B = (code, text, why) => ({ code, text, why });
  const W = (need, text, why) => ({ need, text, why });
  const G = (text, why, poses) => ({ text, why, poses: poses || {} });
  const who = (id, at, ry, pose) => ({ id, at, ry: ry || 0, pose });

  const TASKS = {};
  const task = (id, o) => { TASKS[id] = { id, actors: [], ...o }; };

  // ================= 3 — Yağmurlu köşe: taşı, koy, geri çekil ve bekle
  const sefkat = { word: 'Şefkat', def: 'Sevecenlik.', ours: 'Küçük ve savunmasız olana korkutmadan, koruyarak, yumuşak davranmaktır.' };
  const geri = (after, early) => D('geri', 'Geri çekil ve bekle', { hand: 'hold', at: [0.2, 2.9], stay: 2.5, verb: 'bekle', after, early });
  task('yagmur', {
    title: 'Yağmurlu köşe', place: 'Pazar köşesi', phase: 'independent', card: sefkat, actors: [who('nermin', [4.8, -0.2], -0.8)],
    variants: [
      {
        intro: 'Yağmurda ince bir miyavlama. Bak, sor; sonra yavrunun işine yarayanı yap.',
        looks: [
          L('yavru', [-1.2, -0.6], 'Yavru', 'Yavru titriyor; tüyleri sırılsıklam.', [], { y: 1.1 }),
          L('anne', [-3.6, 0.6], 'Anne kedi', 'Anne kedi varilin yanından bakıyor, yaklaşmaya çekiniyor.', [], { y: 1.2 }),
          L('sacak', [2.8, -2.8], 'Saçağın altı', 'Saçağın altı kupkuru, yağmur almıyor.', [], { y: 1.9 }),
          L('nermin', null, 'Nermin Abla', 'Nermin Abla şemsiyesinin altında bekliyor.', [Q('nasil', 'Yavruya nasıl yardım edebilirim?', 'Sabahtan beri ağlıyor. Annesi insan eline alışkın değil.', 'Nermin Abla: “Annesi insan eline alışkın değil.”')], { who: 'nermin' }),
        ],
        things: [T('kutu', 'Havlulu kutu', [3.8, 1.5], { model: 'kutu' })],
        deeds: [
          D('sacak', 'Kutuyu saçağın altına koy', { hand: 'balance', at: [2.4, -1.9], with: 'kutu', group: 'yer', verb: 'tasi', hide: true }),
          D('yagmura', 'Kutuyu yavrunun yanına, açığa koy', { hand: 'balance', at: [-1.2, 0.5], with: 'kutu', verb: 'koy', bad: B('E_IHTIYAC', 'Kutu yağmurda doldu; havlu sırılsıklam oldu.', 'Yavruya kuru bir yer gerekiyordu.') }),
          D('kucak', 'Yavruyu kucağına al', { hand: 'lift', at: [-1.9, -0.2], verb: 'kucak', bad: B('E_ONUR', 'Yavru korkup çırpındı; anne kedi tısladı ve uzaklaştı.', 'Elle alınınca yavru da annesi de korktu.') }),
          D('cagir', 'Nermin Abla’yı saçağa çağır', { hand: 'shake', who: 'nermin', group: 'yer', verb: 'cagir', say: '' }),
          D('dibinde', 'Yavrunun başında dikilip bekle', { hand: 'hold', at: [-0.4, -0.5], stay: 2, verb: 'bekle', bad: B('E_BEKLE', 'Sen yavrunun dibinde dururken anne kedi yaklaşamadı.', 'Annesinin gelebilmesi için aranızda boşluk gerekiyordu.') }),
          geri([['sacak', 'cagir']], B('E_IHTIYAC', 'Uzaktan bekledin ama yavru hâlâ yağmurun altında.', 'Beklemek yetmedi: önce kuru bir yer gerekiyordu.')),
        ],
        ways: [
          W(['sacak', 'geri'], 'Kutuyu kuru yere koydun ve geri çekildin. Anne kedi geldi, yavrusunu kuru havluya taşıdı.', 'Yavrunun ihtiyacı kuru bir yerdi; annesinin de yaklaşabileceği bir boşluk.'),
          W(['cagir', 'geri'], 'Nermin Abla şemsiyesini yavrunun üstüne açtı. Sen geri çekilince anne kedi geldi, yavrusunu saçağa götürdü.', 'Her işi tek başına yapman gerekmez; büyüğünü çağırmak da koruyup kollamaktır.'),
        ],
        need: ['yavru', 'nasil'],
        props: [P('yavru-islak', [-1.2, -0.6], { until: 'geri' }), P('anne', [-3.6, 0.6], { until: 'geri' }), P('kutu', [-1.2, -0.6], { from: 'cagir', s: 0.01 }),
          P('semsiye', [-1.2, -0.9], { from: 'cagir' }), P('kutu', [2.4, -1.9], { from: ['sacak'] }), P('yavru', [2.4, -1.75], { from: 'geri', y: 0.35 }), P('anne', [1.4, -1.6], { from: 'geri' }), P('varil', [-4.4, 0.2]), P('sacak', [2.6, -2.8]), P('yagmur', [-1.2, -0.6])],
        good: G('Yavru artık kuru.', 'Önce halini gördün, sonra korkutmadan yardım ettin.'),
        hints: ['Yavruya bak; sonra Nermin Abla’ya sor.', 'Kuru yer hazır olunca yavruya ve annesine yer bırak.'],
      },
      {
        intro: 'Bugün yağmur yok. Yavru yalnız, annesi uzakta. Ne gerekiyor?',
        looks: [
          L('yavru', [1.6, -1.6], 'Yavru', 'Yavru kuru ve tok görünüyor; başını annesine doğru uzatıyor.', [], { y: 1.1 }),
          L('anne', [-4.4, -2.4], 'Anne kedi', 'Anne kedi gelmek istiyor ama yolun ortasında duraklıyor.', [], { y: 1.2 }),
          L('teneke', [-1.6, -1.4], 'Teneke', 'Boş teneke rüzgârda tangırdıyor.', [], { y: 1 }),
          L('nermin', null, 'Nermin Abla', 'Nermin Abla yavaş konuşuyor.', [Q('nasil', 'Anne kedi neden gelmiyor?', 'Sabah bir kamyon geçti; o günden beri her tıkırtıda irkiliyor.', 'Nermin Abla: “Her tıkırtıda irkiliyor.”')], { who: 'nermin' }),
        ],
        things: [T('teneke', 'Teneke', [-1.6, -1.4], { model: 'teneke' })],
        deeds: [
          D('kaldirT', 'Tenekeyi kuytuya kaldır', { hand: 'balance', at: [4.4, -2.6], with: 'teneke', verb: 'tasi', say: 'Tangırtı da kesildi.' }),
          D('cal', 'Tenekeyi anne kediye doğru yuvarla', { hand: 'pull', at: [-3, -1.6], with: 'teneke', verb: 'koy', bad: B('E_ONUR', 'Anne kedi sıçrayıp kaçtı.', 'Ses onu daha çok korkuttu.') }),
          D('gotur', 'Yavruyu alıp annesine götür', { hand: 'lift', at: [1.6, -0.9], verb: 'kucak', bad: B('E_ONUR', 'Yavru bağırdı; anne kedi ürküp kaçtı.', 'Anne kendi gelebilirdi; ona yalnız yol gerekiyordu.') }),
          D('dibinde', 'Yavrunun yanında çömelip bekle', { hand: 'hold', at: [2.6, -1.2], stay: 2, verb: 'bekle', bad: B('E_BEKLE', 'Sen yavrunun yanındayken anne kedi yaklaşamadı.', 'Çekindiği şey yakınındaki insandı.') }),
          D('arada', 'Annenin yolunda bekle', { hand: 'hold', at: [-1.4, -0.2], stay: 2, verb: 'bekle', bad: B('E_BEKLE', 'Anne kedi senden geçemedi, geri döndü.', 'Yolun boş kalması gerekiyordu.') }),
          geri(),
        ],
        ways: [W(['geri'], 'Geri çekildin ve bekledin. Anne kedi ağır ağır gelip yavrusunu aldı.', 'Burada gereken bir nesne değil, boşluk ve sabırdı.')],
        need: ['yavru', 'anne'],
        props: [P('yavru', [1.6, -1.6], { until: 'geri' }), P('anne', [-4.4, -2.4], { until: 'geri' }), P('anne', [0.9, -1.6], { from: 'geri' }), P('yavru', [1.6, -1.6], { from: 'geri' }), P('varil', [-4.9, -2.9])],
        good: G('Anne ile yavru buluştu.', 'Yardım etmek bazen hiç dokunmamaktır.'),
        hints: ['Anne kediye bak: neyden çekiniyor?', 'Ondan uzaklaş ve orada kal.'],
      },
      {
        intro: 'Devrilen sandığın arkasından miyavlama geliyor. Oluktan su yaklaşıyor.',
        looks: [
          L('sandik', [-0.6, -1.4], 'Sandık', 'Yavru sandığın arkasında sıkışmış; sandık boş ve hafif.', [], { y: 1.3 }),
          L('oluk', [-3.6, -0.6], 'Oluk', 'Oluktan akan su sandığa doğru yayılıyor.', [], { y: 1 }),
          L('anne', [-4.4, -2.8], 'Anne kedi', 'Anne kedi uzaktan sesleniyor.', [], { y: 1.2 }),
          L('nermin', null, 'Nermin Abla', 'Nermin Abla eğilip bakıyor.', [Q('nasil', 'Onu nasıl çıkaralım?', 'Dün bir çocuk kuyruğundan tutmuştu; o günden beri ele yaklaşmıyor.', 'Nermin Abla: “Dün kuyruğundan tutulmuş.”')], { who: 'nermin' }),
        ],
        things: [],
        deeds: [
          D('kaldir', 'Sandığı yavaşça kaldır', { hand: 'lift', at: [-0.6, -0.9], reps: 3, group: 'ac', verb: 'kaldir' }),
          D('cagir', 'Nermin Abla’yı yardıma çağır', { hand: 'shake', who: 'nermin', group: 'ac', verb: 'cagir' }),
          D('cek', 'Yavruyu kuyruğundan çek', { hand: 'pull', at: [0.4, -1.2], verb: 'kucak', bad: B('E_ONUR', 'Yavru acıyla bağırdı, daha geriye kaçtı.', 'Çekiştirmek onu incitti.') }),
          D('ust', 'Sandığın üstüne çıkıp bak', { hand: 'lift', unless: ['kaldir', 'cagir'], at: [-1.6, -1], verb: 'koy', bad: B('E_IHTIYAC', 'Sandık çatırdadı; yavru korkup köşeye büzüldü.', 'Yavrunun üstündeki yük artmamalıydı.') }),
          D('dibinde', 'Sandığın dibinde dikilip bekle', { hand: 'hold', at: [0.6, -0.6], stay: 2, verb: 'bekle', bad: B('E_BEKLE', 'Sen sandığın dibinde dururken yavru dışarı çıkmaya çekindi.', 'Yavrunun önünde boşluk gerekiyordu.') }),
          geri([['kaldir', 'cagir']], B('E_IHTIYAC', 'Uzaktan bekledin; su yaklaştı, yavru çıkamadı.', 'Önce sandığın kalkması gerekiyordu.')),
        ],
        ways: [
          W(['kaldir', 'geri'], 'Sandığı kaldırdın ve geri çekildin. Yavru koşup annesine gitti.', 'Zorda olanın yolunu açtın, sonra ona yer bıraktın.'),
          W(['cagir', 'geri'], 'Nermin Abla sandığı kaldırdı. Sen geri çekilince yavru annesine koştu.', 'Gücünün yetmeyeceğini düşününce yardım istemek de merhametlidir.'),
        ],
        need: ['sandik', 'nasil'],
        props: [P('sandik', [-0.6, -1.4], { until: ['kaldir', 'cagir'] }), P('yavru', [-0.2, -1.5], { until: 'geri' }), P('sandik', [-2.2, -2.6], { from: ['kaldir', 'cagir'] }), P('su-birikinti', [-2.6, -0.8], {}), P('anne', [-4.4, -2.8], { until: 'geri' }), P('anne', [-2.8, -2], { from: 'geri' }), P('yavru', [-2.2, -1.8], { from: 'geri' })],
        good: G('Yavru kurtuldu.', 'Halini görüp yolunu açtın.'),
        hints: ['Sandığa ve oluğa bak.', 'Yavrunun yolu açılmalı; çekiştirilmeden.'],
      },
    ],
  });

  // ================= 7 — Kimse görmedi: adımlar nesnelerle yapılır, yanlış sıranın sonucu görünür
  const vicdan = { word: 'Vicdan', ours: 'Kimse görmese de yaptığın zararı bilmek ve onu gidermek istemektir.' };
  const anlat = (o) => D('soyle', 'Sevim Hanım’a olanı anlat', { hand: 'knock', word: 'Anlat', who: 'sevim', verb: 'anlat', ...o });
  task('saksi', {
    title: 'Kimse görmedi', place: 'Çınar Sokağı', phase: 'independent', card: vicdan, actors: [who('sevim', [5, -2], -0.7)],
    variants: [
      {
        intro: 'Topun Sevim Hanım’ın saksısını devirdi. Kimse görmedi. Sen ne yapacaksın?',
        looks: [
          L('parca', [-1.4, -1.4], 'Kırık saksı', 'Parçalar keskin; yoldan küçük çocuklar da geçiyor.', [], { y: 0.9 }),
          L('cicek', [0, -0.3], 'Çiçek', 'Çiçeğin kökü sağlam ama açıkta.', [], { y: 1 }),
          L('sevim', null, 'Sevim Hanım', 'Sevim Hanım kapısında; saksıyı henüz görmedi.', [Q('onem', 'Bu çiçek sizin için önemli mi?', 'Onu annemin bahçesinden getirmiştim.', 'Sevim Hanım: “Onu annemin bahçesinden getirmiştim.”')], { who: 'sevim' }),
        ],
        things: [T('supurge', 'Süpürge', [-4.4, 1], { model: 'supurge' }), T('saksi', 'Boş saksı', [4.4, 1], { model: 'saksi-bos' }), T('cicek', 'Çiçek', [0, -0.3], { model: 'cicek' }), T('toprak', 'Toprak', null, { model: 'toprak', given: true })],
        deeds: [
          D('supur', 'Parçaları süpürüp topla', { hand: 'sweep', unless: ['gizle'], at: [-1.4, -1.2], with: 'supurge', keep: true, reps: 3, verb: 'supur' }),
          D('cikar', 'Parçaları çalının ardından süpürüp al', { hand: 'sweep', word: 'Süpürüp al', if: ['gizle'], at: [-4.4, -2], with: 'supurge', keep: true, reps: 3, verb: 'supur' }),
          D('gizle', 'Parçaları çalının ardına it', { hand: 'sweep', word: 'Ardına it', unless: ['supur'], at: [-4.4, -2], with: 'supurge', keep: true, verb: 'sakla', stays: true, soft: B('E_ONUR', 'Parçalar çalının ardında kaldı; oraya giren yavru kedi patisini çekip miyavladı.', 'Saklamak tehlikeyi yok etmedi, yerini değiştirdi.') }),
          D('koy', 'Saksıyı eski yerine koy', { hand: 'drag', word: 'Saksıyı koy', at: [1.6, -1.5], with: 'saksi', verb: 'tasi', after: [['supur', 'cikar']], early: B('E_SIRA', 'Saksıyı parçalar kalkmadan koydun; yalpalayıp devrildi.', 'Önce keskin parçalar kalkmalıydı.') }),
          D('kaz', 'Bahçeden toprak kaz', { hand: 'dig', word: 'Toprak kaz', at: [3.6, -3], gives: 'toprak', reps: 2, verb: 'kaz' }),
          D('doldur', 'Saksıya toprak doldur', { hand: 'pour', word: 'Toprak dök', at: [1.6, -1.5], with: 'toprak', if: ['koy'], verb: 'doldur', hide: true }),
          D('dik', 'Çiçeği saksıya dik', { hand: 'dig', word: 'Çiçek dik', at: [1.6, -1.5], with: 'cicek', if: ['koy'], verb: 'dik', hide: true, after: ['doldur'], early: B('E_SIRA', 'Çiçek boş saksıda yan yattı, kökü açıkta kaldı.', 'Dikmeden önce toprak gerekiyordu.') }),
          anlat(),
        ],
        ways: [W([['supur', 'cikar'], 'koy', 'kaz', 'doldur', 'dik', 'soyle'], 'Yol temiz, çiçek yeni saksısında, Sevim Hanım olanı senden duydu: “Doğrusunu söylemen iyi oldu.”', 'Zararı kendin giderdin ve sahibinden saklamadın.')],
        need: ['parca', 'cicek'],
        props: [P('parcalar', [-1.4, -1.4], { until: ['supur', 'gizle'] }), P('parcalar', [-3.8, -2], { from: 'gizle', until: 'cikar' }), P('yavru', [-3.2, -1.4], { from: 'gizle', until: 'cikar' }), P('cali', [-4.8, -2.6]), P('toprak-yigini', [3.6, -3.2]), P('top', [-2.8, -0.4]), P('toprak-dolu', [1.6, -1.5], { from: 'doldur', y: 0.38 }), P('cicek', [1.6, -1.5], { from: 'dik', y: 0.3 }), ],
        good: G('Saksı yerinde.', 'Kimse görmese de sen biliyordun.', { sevim: 'cheer' }),
        hints: ['Önce tehlikeli olan ne, ona bak.', 'Süpür, saksıyı koy, toprağını doldur, çiçeği dik; sahibi de öğrensin.'],
      },
      {
        intro: 'Koşarken Sevim Hanım’ın çamaşır sepetini devirdin; temiz çamaşırlar çamurda. Kimse görmedi.',
        looks: [
          L('camasir', [-1.4, -1], 'Çamaşırlar', 'Temiz çamaşırlar çamura değmiş; bekledikçe leke işliyor.', [], { y: 0.9 }),
          L('ip', [-3.6, -3], 'Çamaşır ipi', 'İp boş; güneş var.', [], { y: 1.7 }),
          L('sevim', null, 'Sevim Hanım', 'Sevim Hanım içeride; olanı görmedi.', [Q('lazim', 'Bu çamaşırlar bugün lazım mı?', 'Akşama kızımın gömleği lazım.', 'Sevim Hanım: “Akşama gömlek lazım.”')], { who: 'sevim' }),
        ],
        things: [T('sepet', 'Çamaşır sepeti', [0.2, -0.4], { model: 'sepet' })],
        deeds: [
          anlat(),
          D('topla', 'Çamaşırları sepete topla', { hand: 'lift', word: 'Topla', at: [-1.4, -0.9], with: 'sepet', keep: true, reps: 3, verb: 'topla' }),
          D('yika', 'Teknede çalkala', { hand: 'circle', word: 'Çalkala', at: [3.4, -0.8], with: 'sepet', keep: true, reps: 3, if: ['topla'], verb: 'yika' }),
          D('as', 'İpe as', { hand: 'lift', word: 'İpe as', at: [-3.6, -2.2], with: 'sepet', if: ['topla'], verb: 'as', hide: true, after: ['yika', 'soyle'], early: { yika: B('E_SIRA', 'Çamur ipte kurudu; gömlek leke içinde kaldı.', 'Asmadan önce yıkanmalıydı.'), soyle: B('E_ONUR', 'Sevim Hanım sepeti yerinde bulamayınca telaşlandı.', 'Sahibi olanı bilmeliydi.') } }),
          D('gizle', 'Sepeti çalının ardına sakla', { hand: 'sweep', word: 'Ardına sakla', at: [4.6, 1.2], with: 'sepet', verb: 'sakla', bad: B('E_ONUR', 'Akşam gömlek çamurun içinde bulundu; Sevim Hanım çok üzüldü.', 'Saklamak zararı gidermez.') }),
        ],
        ways: [W(['soyle', 'topla', 'yika', 'as'], 'Anlattın, topladın, çalkaladın, astın. Gömlek akşama hazır.', 'Vicdanın seni yalnız özür dilemeye değil, zararı gidermeye de götürdü.')],
        need: ['camasir', 'lazim'],
        props: [P('camasir-yer', [-1.4, -1], { until: 'topla' }), P('tekne', [3.4, -1.2]), P('ip-direk', [-3.6, -2.8]), P('camasir-ip', [-3.6, -2.8], { from: 'as' }), P('cali', [5, 0.8])],
        good: G('İpte temiz çamaşırlar sallanıyor.', 'Onarmak emek ister; sen o emeği verdin.', { sevim: 'cheer' }),
        hints: ['Akşama ne lazım? Sevim Hanım’a sor.', 'Topla, çalkala, as; sahibi de bilsin.'],
      },
      {
        intro: 'Bisikletinle Nermin Abla’nın meyve sandığına çarptın. Meyveler yerde, etrafta kimse yok.',
        looks: [
          L('meyve', [-1.4, -1.2], 'Meyveler', 'Meyveler sağlam ama tozlanmış; yoldan arabalar geçiyor.', [], { y: 0.9 }),
          L('tezgah', [3.6, -2.4], 'Tezgâh', 'Tezgâhta sandığın yeri boş.', [], { y: 1.6 }),
          L('sevim', null, 'Sevim Hanım', 'Sevim Hanım penceresini yeni açtı.', [Q('kimin', 'Bu sandık kimin?', 'Nermin Abla’nın; akşam pazarı için ayırmıştı.', 'Sandık Nermin Abla’nın; akşam satılacak.')], { who: 'sevim' }),
        ],
        things: [T('kasa', 'Boş sandık', [0.4, -0.3], { model: 'kasa' })],
        deeds: [
          D('topla', 'Meyveleri sandığa topla', { hand: 'lift', word: 'Topla', at: [-1.4, -1], with: 'kasa', keep: true, reps: 3, verb: 'topla' }),
          D('yika', 'Meyveleri suya tut', { hand: 'circle', word: 'Yıka', at: [-4, -1.4], with: 'kasa', keep: true, reps: 3, if: ['topla'], verb: 'yika' }),
          D('diz', 'Sandığı tezgâha yerleştir', { hand: 'lift', word: 'Tezgâha koy', at: [3.6, -1.6], with: 'kasa', if: ['topla'], verb: 'diz', hide: true, after: ['yika'], early: B('E_SIRA', 'Tozlu meyveyi tezgâha koydun; Nermin Abla satamadı.', 'Tezgâha koymadan önce yıkanmalıydı.') }),
          D('haber', 'Nermin Abla’yı bulup anlat', { hand: 'knock', word: 'Anlat', who: 'nermin', verb: 'anlat' }),
          D('sakla', 'Ezilenleri sandığın altına sakla', { hand: 'sweep', word: 'Altına sakla', at: [-3, 1.4], with: 'kasa', verb: 'sakla', bad: B('E_ONUR', 'Akşam alıcı ezik meyveyi buldu; Nermin Abla zor durumda kaldı.', 'Sakladığın zarar başkasının üstüne kaldı.') }),
        ],
        ways: [W(['topla', 'yika', 'diz', 'haber'], 'Meyveler yıkandı, tezgâhta. Nermin Abla olanı senden öğrendi: “Ellerine sağlık.”', 'Zararı giderdin ve sahibine haber verdin.')],
        need: ['meyve', 'kimin'],
        actors: [who('nermin', [-5, 2.4], 1.6)],
        props: [P('meyve-yer', [-1.4, -1.2], { until: 'topla' }), P('tekne', [-4, -1.9]), P('tezgah', [3.6, -2.4]), P('kasa-dolu', [3.6, -2.2], { from: 'diz', y: 0.9 }), P('bisiklet', [-2.8, 0])],
        good: G('Tezgâh yine dolu.', 'Kimse görmese de yapılması gerekeni yaptın.', { nermin: 'cheer' }),
        hints: ['Sandığın sahibini öğren.', 'Topla, yıka, yerine koy; sahibine de haber ver.'],
      },
    ],
  });

  // ================= 8 — Beş kapı: tek başına mı, mahalleyi çağırarak mı (bireysel / toplumsal)
  const birlikte = { word: 'Birlikte iyilik', ours: 'Bazı iyilikleri tek başına, bazılarını birlikte yaparsın; merhamet ikisinde de görünür.' };
  const BITTI = { 'duvar-kirli': 'duvar-temiz', 'bisiklet-yatik': 'bisiklet', cop: 'torba-sirasi', fide: 'fide', kitap: 'kitap', top: 'top', dal: 'dal-kenar', odun: 'odun-istif', tente: 'tente' };
  const AT = [[-5.2, -1], [-2.7, -3], [0, -1.4], [2.7, -3], [5.2, -1]];
  /** iş: [kimlik, etiket, gördüğü, tek başına mı (true) / birlikte mi, kendin yapınca, birlikte yapınca, model, kişi] */
  const five = (list, extra) => ({
    looks: [...list.map(([id, label, note, , , , , person], i) => L(id, AT[i], label, note, [], person ? { who: person, y: 2.6 } : { y: 1.7 })), ...extra.looks],
    things: [T('zil', 'Mahalle zili', [0, 2], { model: 'zil' })],
    deeds: list.flatMap(([id, , , solo, selfText, zilText, model, person, other], i) => {
      const at = person ? { who: person } : { at: [AT[i][0], AT[i][1] + 0.5] };
      const self = D(`${id}-el`, solo ? selfText : other, { ...at, hand: 'strokes', word: 'Kendin yap', verb: 'tek', ...(solo ? { reps: 2 } : { soft: B('E_IHTIYAC', selfText, 'Bu iş tek kişinin gücünü aşıyordu; mahalle birlikte yapabilir.') }) });
      const ring = D(`${id}-zil`, solo ? other : zilText, { ...at, hand: 'beat', word: 'Zili çal', with: 'zil', keep: true, verb: 'zil', ...(solo ? { soft: B('E_ONUR', zilText, 'Bunu tek kişi sessizce yapabilirdi.') } : {}) });
      return [self, ring];
    }),
    ways: [W(list.map(([id, , , solo]) => `${id}-${solo ? 'el' : 'zil'}`), extra.done, 'Tek kişinin yapabildiği bireysel, herkesin gücünü isteyen toplumsal bir iyiliktir.')],
    need: [list[0][0], list[1][0]],
    props: [P('zil-diregi', [0, 2.4]), ...list.flatMap(([id, , , solo, , , model, person], i) => (model && !person ? [P(model, AT[i], { until: `${id}-${solo ? 'el' : 'zil'}` }), P(BITTI[model] || 'tamam', AT[i], { once: true, from: `${id}-${solo ? 'el' : 'zil'}` })] : []))],
  });
  const dedeQ = (note, self, ring) => ['mektup', 'Rafet Dede', note, true, self, 'Kalabalık toplandı; Rafet Dede herkesin önünde yardım istemiyordu.', null, 'dede', ring];
  task('pano', {
    title: 'Tek başına mı, birlikte mi?', place: 'Şehir meydanı', phase: 'independent', card: birlikte, actors: [who('dede', AT[0], 0.5)],
    variants: [
      {
        intro: 'Beş yerde beş ihtiyaç. Her birine git, bak: hangisini kendin yaparsın, hangisi için mahalleyi çağırırsın?',
        ...five([
          dedeQ('“Gözlüğüm yanımda değil, torunumun mektubunu okuyamıyorum,” diyor.', 'Mektubu ona kendin oku', 'Zili çal: mektubu birlikte okuyun'),
          ['duvar', 'Okul duvarı', 'Duvar yirmi adım boyunca karalı. Bir fırçayla bir saatte bir adımlık yer boyanıyor; okul yarın açılıyor.', false, 'Bir saat boyadın; duvarın küçücük bir köşesi bitti.', 'Zili çal: duvarı birlikte boyayın', 'duvar-kirli', null, 'Fırçayı alıp duvarı kendin boya'],
          ['bisiklet', 'Devrik bisiklet', 'Küçük bir bisiklet yaya yoluna devrilmiş; tek elle kıpırdıyor.', true, 'Bisikleti kaldırıp kenara daya', 'Herkes koştu, bir bisikletin başında birikip baktı.', 'bisiklet-yatik', null, 'Zili çal: bisikleti birlikte kaldırın'],
          ['dere', 'Dere kıyısı', 'Kıyıda yirmiden çok dolu torba var; her biri senin kadar ağır. Güneş batmak üzere.', false, 'İki torba doldurdun; kıyı hâlâ çöp içinde.', 'Zili çal: kıyıyı birlikte temizleyin', 'cop', null, 'Torbaları alıp kıyıyı kendin temizle'],
          ['fidan', 'Susuz fidan', 'Bir saksı fidanın toprağı çatlamış; yanında dolu bir kova duruyor.', true, 'Kovayla fidanı sula', 'On kişi tek kova suyun başında bekledi.', 'fide', null, 'Zili çal: fidanı birlikte sulayın'],
        ], { looks: [], done: 'Beş ihtiyaç karşılandı: kimini sessizce tek başına, kimini mahalleyle.' }),
        good: G('Meydan derlendi toparlandı.', 'Her ihtiyaca yetecek kadar el götürdün.'),
        hints: ['Her yere bak: iş ne kadar büyük?', 'Bir kişi bitirebiliyorsa zile gerek yok.'],
      },
      {
        intro: 'Yeni bir gün, beş yeni ihtiyaç. Yine her birine git ve karar ver.',
        ...five([
          dedeQ('“İpliği iğneye geçiremiyorum,” diyor Rafet Dede.', 'İpliği iğneye kendin geçir', 'Zili çal: ipliği birlikte geçirin'),
          ['agac', 'Devrilen dal', 'Dal senden üç kat uzun ve belin kalınlığında; yolu baştan başa kapatmış.', false, 'Dalın ucunu çektin; yerinden bile oynamadı.', 'Zili çal: dalı birlikte kaldırın', 'dal', null, 'Dalın ucundan tutup kendin çek'],
          ['yuk', 'Kışlık odun', 'Kapıda yüzden çok odun var; bir seferde üç tane taşınıyor, bulutlar toplanıyor.', false, 'Akşama kadar taşıdın; yığının çoğu yağmurda kaldı.', 'Zili çal: odunu el ele taşıyın', 'odun', null, 'Odunları alıp kapıdan kendin taşı'],
          ['kitap', 'Düşen kitaplar', 'Bir çocuğun kitapları yere saçılmış.', true, 'Kitapları toplayıp ver', 'Kalabalık yığıldı; çocuk utanıp kızardı.', 'kitap', null, 'Zili çal: kitapları birlikte toplayın'],
          ['top', 'Ağlayan küçük', 'Küçük bir çocuğun topu çalıya kaçmış.', true, 'Topu çalıdan çıkarıp ver', 'Herkes koşunca küçük daha çok ağladı.', 'top', null, 'Zili çal: topu birlikte arayın'],
        ], { looks: [], done: 'Beş ihtiyaç karşılandı; iki büyük işi mahalle birlikte başardı.' }),
        good: G('Mahalle akşamı rahat karşılıyor.', 'Kimi iyilik tek elden, kimi el birliğiyle olur.'),
        hints: ['Yük ne kadar ağır, iş ne kadar geniş?', 'Üçü küçük iş değil; iyi bak.'],
      },
      {
        intro: 'Fırtınadan sonra mahalle. Beş yere git; her biri için doğru eli çağır.',
        ...five([
          ['tente', 'Çöken tente', 'Tentenin dört köşesi ayrı ayrı tutulup aynı anda kaldırılmalı.', false, 'Bir ucunu kaldırdın, öbür ucu yine düştü.', 'Zili çal: tenteyi birlikte dikin', 'tente', null, 'Direği tutup tenteyi kendin dik'],
          dedeQ('“Bastonumu içeride unuttum,” diyor Rafet Dede.', 'Bastonunu kendin getir', 'Zili çal: bastonu birlikte arayın'),
          ['camur', 'Çamurlu yokuş', 'Yokuş elli adım boyunca çamur; akşama insanlar buradan geçecek.', false, 'Bir kürek attın; yokuş hâlâ kayıyor.', 'Zili çal: yokuşu birlikte kürekleyin', 'camur', null, 'Küreği alıp yokuşu kendin temizle'],
          ['saksi', 'Devrik saksı', 'Rüzgâr küçük bir saksıyı devirmiş.', true, 'Saksıyı doğrult', 'Herkes toplandı; saksıyı zaten biri kaldıracaktı.', 'saksi-yatik', null, 'Zille saksıyı doğrultun'],
          ['cit', 'Büyük çit', 'Çitin on iki direği yatmış; biri doğrulurken yanındakinin tutulması gerekiyor.', false, 'Bir direği diktin; kalanlar yerde.', 'Zili çal: çiti birlikte dikin', 'cit-yatik', null, 'Direkleri alıp çiti kendin dik'],
        ], { looks: [], done: 'Fırtınanın izi silindi: küçük işi sen, büyükleri mahalle yaptı.' }),
        good: G('Mahalle yine ayakta.', 'İhtiyacın büyüklüğüne göre davrandın.'),
        hints: ['Her yeri gör, sonra karar ver.', 'Kaç kişilik iş olduğuna bak.'],
      },
    ],
  });

  // ================= 20 — Öneri: sözü, daha önce el verdiğin şeyleri getirerek destekle
  const YER = [['guzel', [-5.2, -1.8], 'güzelleşir'], ['koru', [-1.6, -3.2], 'ortak olan korunur'], ['gozet', [2.4, -2.2], 'birbirimizi gözetiriz']];
  const THING_AT = [[-4.6, 1.4], [-2.3, 2.2], [0, 2.6], [2.3, 2.2], [4.6, 1.4]];
  /** nesne: [kimlik, ad, model, {yer: sonuç cümlesi}, uymadığında neden] */
  const KISA = { fide: 'Fidan', vana: 'Vana', corba: 'Çorba', oyuncak: 'Oyuncak', rampa: 'Rampa tahtası', boya: 'Boya', kitap: 'Kitaplar', uyku: 'Yastık', ekmek: 'Ekmek', supurge: 'Süpürge', sepet: 'Sepet', cicek: 'Çiçek', seker: 'Şeker', kutu: 'Kutu', zil: 'Zil' };
  /** Kaidedeki cümle: çocuk örneği getirince “çünkü”nün ardı kendi emeğiyle dolar. */
  const CUNKU = {
    'fide-guzel': 'diktiğimiz fidan yerimizi güzelleştirdi', 'fide-koru': 'fidanın kökleri ortak toprağı koruyor',
    'vana-guzel': 'onardığımız çeşme meydanı güzelleştirdi', 'vana-koru': 'ortak çeşmeyi onarıp koruduk',
    'corba-gozet': 'komşumuza çorba götürdük', 'rampa-gozet': 'komşumuzun yolunu açtık',
    'boya-guzel': 'boyadığımız duvar sokağı güzelleştirdi', 'kitap-koru': 'ortak kitaplığı onarıp koruduk', 'ekmek-gozet': 'sofrada herkesin payını gözettik',
    'supurge-guzel': 'süpürdüğümüz kıyı güzelleşti', 'supurge-koru': 'ortak kıyıyı temiz tuttuk',
    'sepet-koru': 'ustalığı unutulmaktan koruduk', 'cicek-guzel': 'onardığım saksı sokağı güzelleştirdi',
    'kutu-gozet': 'yavru kediyi birlikte gözettik', 'zil-gozet': 'ihtiyaç olunca birbirimize koştuk', 'zil-koru': 'ortak olana birlikte sahip çıktık',
  };
  const present = (list) => ({
    signs: YER.map(([y, at, word]) => ({
      at: [at[0], at[1] - 0.5], y: 1.15,
      base: [word, 'Vatan sevgisi önemlidir, çünkü …'],
      done: Object.fromEntries(list.filter((x) => x[3][y]).map((x) => [`${x[0]}-${y}`, [word, `Vatan sevgisi önemlidir, çünkü ${CUNKU[`${x[0]}-${y}`]}.`]])),
    })),
    things: list.map(([id, label, model], i) => T(id, label, THING_AT[i], { model })),
    deeds: list.flatMap(([id, label, , fits, no]) => YER.map(([y, at, word]) => D(`${id}-${y}`, `${KISA[id]}: “${word}”`, {
      at: [at[0] + 1.65, at[1] + 0.3], with: id, group: y, y: 0.05, verb: 'sun',
      ...(fits[y] ? { say: fits[y] } : { soft: B('E_IHTIYAC', `Nermin Abla başını salladı: “${label} bu sözü göstermiyor.”`, no) }),
    }))),
    ways: [W(YER.map(([y]) => list.filter((x) => x[3][y]).map((x) => `${x[0]}-${y}`)), 'Üç kaide de örneğini buldu. Meydandakiler sözünü gördü.', 'Bir düşünceyi “çünkü” ile söyleyip yaşadığın örnekle destekledin.')],
    need: ['olcut'],
  });
  const kursuScene = [P('kaide-guzel', [-5.2, -1.8]), P('kaide-koru', [-1.6, -3.2]), P('kaide-gozet', [2.4, -2.2])];
  const kursuLooks = (a) => [
    L('nermin', null, 'Nermin Abla', 'Nermin Abla kürsünün yanında.', [Q('olcut', 'İyi bir örnek nasıl olur?', a, `Nermin Abla: “${a}”`)], { who: 'nermin' }),
    L('kaide', [-1.6, -3.2], 'Üç kaide', '“Vatan sevgisi önemlidir, çünkü…” yerimiz güzelleşir; ortak olan korunur; birbirimizi gözetiriz.', [], { y: 2 }),
  ];
  task('kursu', {
    title: 'Meydanda öneri', place: 'Şehir meydanı', phase: 'assessment', actors: [who('nermin', [6, 0.4], -0.8)],
    card: { word: 'Çıkarım', ours: 'Bir düşünceyi “çünkü” ile söyleyip gördüğün örnekle sınarsın.' },
    variants: [
      {
        intro: '“Vatan sevgisi önemlidir, çünkü…” Üç kaidenin her birine, emek verdiğin şeylerden birini getir.',
        looks: kursuLooks('Yaptığın iş o sözü gözle görünür kılıyorsa olur.'),
        ...present([
          ['fide', 'Diktiğimiz fidan', 'fide', { guzel: 'Fidan, yamacı yeşerten emeği gösterdi.', koru: 'Fidan, herkesin toprağını tutan köklerle korumayı gösterdi.' }, 'Fidan güzelleştirir ve toprağı korur.'],
          ['vana', 'Onardığımız çeşmenin vanası', 'vana', { guzel: 'Vana, suyu yeniden akan meydanı gösterdi.', koru: 'Vana, ortak çeşmenin onarılıp korunduğunu gösterdi.' }, 'Çeşme meydanı güzelleştirir, ortak maldır.'],
          ['corba', 'Komşuya götürülen çorba', 'corba', { gozet: 'Çorba, komşunun yalnız bırakılmadığını gösterdi.' }, 'Çorba bir komşuyu gözetmeyi anlatır.'],
          ['oyuncak', 'Kendime aldığım oyuncak', 'oyuncak', {}, 'O yalnız seni ilgilendiriyor.'],
          ['rampa', 'Rampanın tahtası', 'tahta', { gozet: 'Rampa, herkesin geçebildiği bir yol kurmayı gösterdi.' }, 'Rampa bir komşunun yolunu açtı.'],
        ]),
        quiet: true, props: kursuScene,
        good: { ...G('Üç gerekçen de örneğiyle ayakta.', 'Başka örnekler ve gerekçeler de kurulabilir.', { nermin: 'cheer' }), view: { at: [-1.4, -2.6], h: 3.2, d: 6.4, y: -0.2 } },
        hints: ['Her nesne neye yaramıştı?', 'Biri hiçbir kaideye ait değil.'],
      },
      {
        intro: 'İkinci tur: aynı söz, başka emekler. Üç kaideye üç örnek getir.',
        looks: kursuLooks('Yalnız beni ilgilendiren şey bu söze örnek olmaz.'),
        ...present([
          ['boya', 'Duvar boyamızın kovası', 'kova', { guzel: 'Boya, birlikte güzelleşen duvarı gösterdi.' }, 'Boya duvarı güzelleştirdi.'],
          ['kitap', 'Onardığımız kitaplığın kitapları', 'kitap', { koru: 'Kitaplar, herkesin kitaplığının korunduğunu gösterdi.' }, 'Kitaplık ortak maldır.'],
          ['uyku', 'Uyku yastığım', 'yastik', {}, 'O yalnız senin dinlenmen.'],
          ['ekmek', 'Sofradaki ekmek sepeti', 'ekmek', { gozet: 'Ekmek sepeti, herkesin doyabildiği sofrayı gösterdi.' }, 'Sofrada herkesin payı gözetildi.'],
          ['supurge', 'Temizlik süpürgesi', 'supurge', { guzel: 'Süpürge, temizlenip güzelleşen kıyıyı gösterdi.', koru: 'Süpürge, ortak kıyının temiz tutulduğunu gösterdi.' }, 'Temizlik ortak yeri güzelleştirir ve korur.'],
        ]),
        quiet: true, props: kursuScene,
        good: { ...G('Yeni örneklerin de sözünü taşıdı.', 'Aynı çıkarımı yeni örneklerle destekledin.', { nermin: 'cheer' }), view: { at: [-1.4, -2.6], h: 3.2, d: 6.4, y: -0.2 } },
        hints: ['Güzelleştiren, koruyan, gözeten: hangisi hangisi?', 'Yalnız kendinle ilgili olanı bırak.'],
      },
      {
        intro: 'Son tur: komşulara yeni örneklerle anlat.',
        looks: kursuLooks('Örneğin kime yaradığını düşün.'),
        ...present([
          ['sepet', 'Ustadan öğrendiğimiz sepet', 'sepet', { koru: 'Sepet, unutulmasın diye yaşatılan ustalığı gösterdi.' }, 'Sepet ortak bir ustalığı yaşatır.'],
          ['cicek', 'Onardığım saksının çiçeği', 'cicek', { guzel: 'Çiçek, yeniden güzelleşen sokağı gösterdi.' }, 'Çiçek sokağı güzelleştirir.'],
          ['seker', 'Kendime sakladığım şeker', 'seker', {}, 'O yalnız seni ilgilendiriyor.'],
          ['kutu', 'Yavruya koyduğumuz kutu', 'kutu', { gozet: 'Kutu, savunmasız bir canlının gözetildiğini gösterdi.' }, 'Kutu bir canlıyı korudu.'],
          ['zil', 'Mahalle zili', 'zil', { gozet: 'Zil, ihtiyaç olunca birbirine koşmayı gösterdi.', koru: 'Zil, ortak olana birlikte sahip çıkmayı gösterdi.' }, 'Zil mahalleyi bir araya getirir.'],
        ]),
        quiet: true, props: kursuScene,
        good: { ...G('Meydan seni dinledi ve gördü.', 'Gerekçe + örnek: çıkarımın böyle güçlenir.', { nermin: 'cheer' }), view: { at: [-1.4, -2.6], h: 3.2, d: 6.4, y: -0.2 } },
        hints: ['Her kaidenin sözünü yeniden oku.', 'Bir nesne dışarıda kalacak.'],
      },
    ],
  });

  // ---- ortak: dünyadaki yanlışlar
  const soft = (why, text, code) => B(code || 'E_IHTIYAC', text, why);
  const sor = (who0, id, q, a, note, label, sees) => L(who0, null, label, sees, [Q(id, q, a, note)], { who: who0 });
  const bak = (id, at, label, note, y) => L(id, at, label, note, [], { y: y || 1.2 });
  const NAME = { dede: 'Rafet Dede', sevim: 'Sevim Hanım', deniz: 'Deniz', nermin: 'Nermin Abla', leyla: 'Leyla Abla', hasan: 'Hasan Usta', kemal: 'Kemal Amca' };

  // ================= 1 — Merdivenin önünde (kılavuzlu): taşı ve eline ver
  task('merdiven', {
    title: 'Merdivenin önünde', place: 'Çınar Sokağı', phase: 'guided', actors: [who('dede', [-1.6, -0.6], 0.5)],
    card: { word: 'Saygı', def: 'Değeri, üstünlüğü, yaşlılığı, yararlılığı, kutsallığı dolayısıyla bir kimseye, bir şeye karşı dikkatli, özenli, ölçülü davranmaya sebep olan sevgi duygusu; hürmet, ihtiram.', ours: 'Karşındakini küçük düşürmeden, onun yapabildiğine yer bırakarak davranmak da saygıdır.' },
    variants: [{
      intro: 'Rafet Dede pazardan dönmüş, evinin önünde duruyor. Dokunup bak, sor; sonra eksik olanı götür.',
      looks: [
        bak('yer', [0, -0.3], 'Yerdekiler', 'Elmalar yerde. Rafet Dede ikisini avucuna almış, üçüncüye eğiliyor ama eli dolu.', 0.9),
        sor('dede', 'nasil', 'Size nasıl yardımcı olabilirim?', 'Filemin sapı koptu evlat. Pazardan buraya kadar taşıdım, yoruldum sayılmaz.', 'Dede: “Filemin sapı koptu; buraya kadar ben taşıdım.”', 'Rafet Dede', 'Rafet Dede eğilip elmalara bakıyor.'),
        bak('basamak', [-2.6, -2.2], 'Ev basamağı', 'Evin kapısı iki adım ötede; Dede kapıya yakın.', 0.9),
        bak('file', [0.9, -0.5], 'File', 'Filenin bir sapı kopmuş; ağzı açık, boş duruyor.', 0.7),
      ],
      things: [T('torba', 'Bez torba', [3.8, 0.8], { model: 'torba' }), T('araba', 'El arabası', [-4.4, 1.2], { model: 'elarabasi' })],
      deeds: [
        D('ver', 'Torbayı Rafet Dede’ye ver', { hand: 'drag', who: 'dede', with: 'torba', verb: 'ver', hide: true }),
        D('doldur', 'Elmaları sen topla', { hand: 'drag', at: [0, -0.3], with: 'torba', verb: 'topla', bad: B('E_ONUR', 'Torbayı sen doldurdun; Rafet Dede “Ben toplardım ki…” dedi.', 'Dede toplayabiliyordu; eksik olan yalnız bir kaptı.') }),
        D('tasi', 'Elmaları evine götür', { hand: 'drag', at: [-0.9, -0.4], verb: 'tasi', bad: B('E_ONUR', 'Rafet Dede “Nereye götürüyorsun?” dedi; sormadan elmalarıyla gittin.', 'Dede kapısının önündeydi; yürüyebiliyordu.') }),
        D('arabayla', 'Dede’yi arabaya bindir', { hand: 'drag', who: 'dede', with: 'araba', verb: 'it', bad: B('E_ONUR', 'Rafet Dede kaşlarını kaldırdı: “Yürüyebiliyorum evlat.”', 'Dede’nin yürümekte bir zorluğu yoktu.') }),
      ],
      ways: [W(['ver'], 'Rafet Dede elmaları torbaya kendi doldurdu: “Sağ ol evlat, tam da bu eksikti.”', 'Torbayı Dede’nin eline verdin; yapabildiği işi ona bıraktın.')],
      need: ['nasil'],
      props: [P('elma-yer', [0, -0.3], { until: 'ver' }), P('torba-dolu', [-0.6, -0.3], { from: 'ver' }), P('basamak', [-2.6, -2.2])],
      good: G('Elmalar torbada.', 'Önce sordun, sonra yalnız eksik olanı götürdün.', { dede: 'cheer' }),
      hints: ['Yerdekilere bak; sonra Dede’ye dokunup sor.', 'Dede yapabildiğini gösteriyor; eksik olan ne?'],
    }],
  });

  // ================= 2 — Teneffüste: yanına otur, sonra ver
  // DKAB.6.3.2 b: yalnız genel bilgi, aynen alıntı (design/KAYNAK.md). Öğretmen kontrolü bekler; puanlanmaz.
  const ISLAM = { soz: 'Dert, sıkıntı ve ihtiyaç sahiplerine merhamet ve yardım İslami erdemlerin başında gelir', kaynak: 'Prof. Dr. Hayati Hökelekli, diyanet.gov.tr' };
  const teneffus = (intro, yer, yuz, deniz, note, need, good, why) => ({
    intro,
    looks: [bak('yer', [-0.6, -0.4], 'Bankın dibi', yer, 0.8), sor('deniz', 'otur', 'Bir şey mi oldu?', deniz, note, 'Deniz', yuz), bak('saha', [3.4, -2.8], 'Oyun alanı', 'Çocuklar iki takım olmuş top oynuyor; bir takımda bir kişi eksik.', 1.2), bak('cesme', [-4.2, -2.4], 'Su çeşmesi', 'Çocuklar sırayla su içiyor; kimse Deniz’e bakmıyor.', 1.4)],
    things: [T('simit', 'Simidinin yarısı', [4, 1.2], { model: 'simit' }), T('top', 'Top', [-4.4, 1.4], { model: 'top' }), T('hirka', 'Yedek hırkan', [4.4, -1.6], { model: 'hirka' })],
    deeds: [
      D('otur', 'Deniz’in yanına otur', { hand: 'hold', at: [-0.6, -1], stay: 2, verb: 'otur' }),
      ...['simit', 'top', 'hirka'].map((t) => D(`ver-${t}`, `${{ simit: 'Simidi', top: 'Topu', hirka: 'Hırkayı' }[t]} Deniz’e uzat`, { hand: 'offer', who: 'deniz', with: t, verb: 'ver', hide: true, ...(t === need ? { after: ['otur'], early: B('E_BEKLE', 'Ayaküstü uzattın; Deniz başını çevirdi.', 'Önce yanında durup onu dinlemeye hazır olman gerekiyordu.') } : { soft: soft(why, 'Deniz baktı, “Sağ ol, o değil,” dedi.') }) })),
      D('seslen', 'Herkese “Deniz’e yardım edin” de', { hand: 'shake', at: [2.4, -1.2], verb: 'cagir', bad: B('E_ONUR', 'Herkes dönüp baktı; Deniz kızarıp uzaklaştı.', 'Deniz herkesin gözü önünde kalmak istemiyordu.') }),
    ],
    ways: [W(['otur', `ver-${need}`], good, 'Yanında durup dinledin, gerekeni ona yakışır biçimde verdin.')],
    need: ['otur'],
    props: [P('bank', [-0.6, -1.6]), P('simit', [-0.6, -0.4], { from: 'ver-simit' }), P('top', [0.4, -0.4], { from: 'ver-top' }), ...(need === 'simit' ? [P('kap', [-0.6, -0.4], { until: 'ver-simit' })] : [])],
    good: G('Deniz gülümsüyor.', 'Halini görüp sözünü dinledin.', { deniz: 'cheer' }),
    hints: ['Bankın dibine ve Deniz’in yüzüne bak; sonra sor.', 'Önce yanına otur; sonra Deniz’in anlattığına uyanı götür.'],
  });
  task('teneffus', {
    title: 'Teneffüste', place: 'Okul bahçesi', phase: 'partial', actors: [who('deniz', [-1.4, -1.6], 0.6, 'sit')],
    card: { word: 'Merhamet', islam: ISLAM, def: 'Bir kimsenin veya bir başka canlının karşılaştığı kötü durumdan dolayı duyulan üzüntü, acıma.', ours: 'Birinin zor durumunu fark edip ona uyan bir şey yapmaya yönelmektir.' },
    variants: [
      teneffus('Sınıf arkadaşın Deniz teneffüste tek başına oturuyor.', 'Ters dönmüş beslenme kabı ve toza bulanmış bir sandviç.', 'Deniz eliyle karnını tutuyor.', 'Beslenmem döküldü. Herkes duysun istemiyorum.', 'Deniz: “Beslenmem döküldü; duyulsun istemiyorum.”', 'simit', 'Deniz simidi aldı: “Yarın da benim elmalarım senin.”', 'Deniz’in derdi açlıktı.'),
      teneffus('Deniz bu hafta yeni; teneffüste yine tek başına.', 'Yerde dökülen bir şey yok; beslenme kabı dolu.', 'Deniz’in gözü hep oyun alanında.', 'Oyunu biliyorum ama kimseyi tanımıyorum.', 'Deniz: “Kimseyi tanımıyorum.”', 'top', 'Topu uzattın: “Takımda bir yer boş.” Deniz ayağa kalktı.', 'Deniz’in eksiği bir oyun arkadaşıydı.'),
      teneffus('Hava birden soğudu; Deniz bankta büzülmüş.', 'Deniz’in montu ıslak, bankın ucunda duruyor.', 'Deniz kollarını kavuşturmuş titriyor.', 'Montum ıslandı. Kimse fark etmese iyi olur.', 'Deniz: “Montum ıslandı, üşüyorum.”', 'hirka', 'Hırkayı omzuna koydun; Deniz ısındı.', 'Deniz üşüyordu.'),
    ],
  });

  // ================= 4 — Meydandaki fidan: doldur, sula, çak, bağla
  const fidanCard = { word: 'Sevgi', def: 'İnsanı bir şeye veya bir kimseye karşı yakın ilgi ve bağlılık göstermeye yönelten duygu; muhabbet.', ours: 'Sevdiğin şeyle ilgilenir, derdini anlamak için yakından bakarsın.' };
  task('fidan', {
    title: 'Meydandaki fidan', place: 'Şehir meydanı', phase: 'transfer', card: fidanCard,
    variants: [
      {
        intro: 'Meydandaki fidanın boynu bükülmüş. Yakından bak; derdi ne?',
        looks: [bak('toprak', [0, -0.6], 'Toprak', 'Toprak çatlamış, kupkuru.', 0.5), bak('govde', [0.4, -1.6], 'Gövde', 'Gövde dik ve sağlam.', 2), bak('yaprak', [-1.6, -1.2], 'Yapraklar', 'Yapraklar pörsümüş, aşağı sarkmış.', 1.4)],
        things: [T('kova', 'Boş kova', [4, 1], { model: 'kova' }), T('kazik', 'Kazık', [-4.2, 1], { model: 'kazik' })],
        deeds: [
          D('doldur', 'Kovayı çeşmeden doldur', { hand: 'fill', at: [4.2, -2.4], with: 'kova', keep: true, reps: 2, verb: 'doldur' }),
          D('sula', 'Fidanı yavaşça sula', { hand: 'circle', at: [0, -0.8], with: 'kova', if: ['doldur'], reps: 3, verb: 'sula', hide: true }),
          D('cak', 'Kazığı dibine çak', { hand: 'beat', at: [0, -1], with: 'kazik', verb: 'cak', bad: B('E_IHTIYAC', 'Kazık köklere girdi; fidan yine susuz.', 'Gövde sağlamdı; eksik olan suydu.') }),
          D('salla', 'Fidanı sallayıp uyandır', { hand: 'shake', at: [-1, -0.6], verb: 'it', bad: B('E_IHTIYAC', 'Kuru dallar döküldü.', 'Fidanın suya ihtiyacı vardı.') }),
        ],
        ways: [W(['doldur', 'sula'], 'Toprak suyu içti; yapraklar doğruldu.', 'Toprağa baktın ve gereken bakımı verdin.')],
        need: ['toprak'], props: [P('fidan-kuru', [0, -1.6], { until: 'sula' }), P('fidan-iyi', [0, -1.6], { from: 'sula' }), P('cesme', [4.2, -3])],
        good: G('Fidan canlandı.', 'İlgi, derdi görmekle başladı.'), hints: ['Toprağa ve gövdeye bak.', 'Kovayı doldur, sonra sula.'],
      },
      {
        intro: 'Gece sert rüzgâr esti; fidan yana yatmış.',
        looks: [bak('toprak', [0, -0.6], 'Toprak', 'Toprak nemli, kökler yerinde.', 0.5), bak('govde', [0.4, -1.6], 'Gövde', 'Gövde yana yatmış; rüzgâr sürüyor.', 2), bak('yaprak', [-1.6, -1.2], 'Yapraklar', 'Yapraklar taze ve yeşil.', 1.4)],
        things: [T('kazik', 'Kazık', [-4.2, 1], { model: 'kazik' }), T('ip', 'Yumuşak ip', [4, 1], { model: 'ip' }), T('kova', 'Dolu kova', [4.4, -2], { model: 'kova-su' })],
        deeds: [
          D('cak', 'Kazığı dibine çak', { hand: 'beat', at: [0.9, -1.4], with: 'kazik', reps: 3, verb: 'cak', hide: true }),
          D('bagla', 'Gövdeyi kazığa gevşekçe bağla', { hand: 'circle', at: [0.2, -1.2], with: 'ip', verb: 'bagla', hide: true, after: ['cak'], early: B('E_SIRA', 'İpi gövdeye doladın ama tutunacak yer yok; fidan yine yattı.', 'Önce kazık çakılmalıydı.') }),
          D('sula', 'Fidanı sula', { hand: 'circle', at: [0, -0.8], with: 'kova', verb: 'sula', bad: B('E_IHTIYAC', 'Toprak çamur oldu, fidan daha çok yattı.', 'Toprak zaten nemliydi; eksik olan destekti.') }),
          D('cek', 'Fidanı elinle çekip doğrult, bırak', { hand: 'lift', at: [-1, -0.8], verb: 'it', bad: B('E_IHTIYAC', 'Bırakır bırakmaz yine yattı.', 'Rüzgâr sürdüğü için kalıcı bir destek gerekiyordu.') }),
        ],
        ways: [W(['cak', 'bagla'], 'Fidan dik duruyor; ip gövdeyi sıkmıyor.', 'Zorluğu görüp ona uyan desteği kurdun.')],
        need: ['govde'], props: [P('fidan-yatik', [0, -1.6], { until: 'bagla' }), P('fidan-iyi', [0, -1.6], { from: 'bagla' }), P('kazik', [0.7, -1.6], { from: 'cak' }), P('ruzgar', [-3, -1])],
        good: G('Fidan rüzgâra dayanıyor.', 'Koruyup kollamak bazen destek olmaktır.'), hints: ['Gövde neden yatmış?', 'Önce kazık, sonra bağ.'],
      },
      {
        intro: 'Fidanın yapraklarında ezikler var; çevresi ayak iziyle dolu.',
        looks: [bak('toprak', [0, -0.6], 'Toprak', 'Toprak basıla basıla taş gibi olmuş.', 0.5), bak('iz', [2.2, -0.2], 'Ayak izleri', 'Yol fidanın dibinden geçiyor; herkes üstüne basıyor.', 0.5), bak('yaprak', [-1.6, -1.2], 'Yapraklar', 'Alttaki yapraklar ezik.', 1.4)],
        things: [T('cit', 'Küçük çit', [-4.2, 1], { model: 'cit' }), T('kova', 'Dolu kova', [4.4, -2], { model: 'kova-su' })],
        deeds: [
          D('capala', 'Sıkışan toprağı çapala', { hand: 'strokes', at: [-0.8, -1], reps: 3, verb: 'kaz' }),
          D('citle', 'Çiti yol tarafına kur', { hand: 'drag', at: [0.2, -0.4], with: 'cit', verb: 'koy', hide: true }),
          D('sula', 'Taşlaşan toprağa su dök', { hand: 'circle', unless: ['capala'], at: [0, -0.8], with: 'kova', verb: 'sula', bad: B('E_IHTIYAC', 'Su toprağa işlemedi, aktı gitti.', 'Önce sıkışmış toprak gevşetilmeliydi.') }),
          D('bagir', 'Geçenlere bağır', { hand: 'shake', at: [2.4, 0.6], verb: 'cagir', bad: B('E_ONUR', 'İnsanlar kırıldı; izler yine çoğaldı.', 'Sorun yolun yeriydi; kimseyi azarlamak gerekmiyordu.') }),
        ],
        ways: [W(['capala', 'citle'], 'Toprak gevşedi, yol çitin yanından geçiyor.', 'Zararın nedenini bulup kimseyi kırmadan önledin.')],
        need: ['toprak', 'iz'], props: [P('fidan-kuru', [0, -1.6], { until: 'capala' }), P('fidan-iyi', [0, -1.6], { from: 'capala' }), P('izler', [2, -0.2]), P('cit', [0.2, -0.4], { from: 'citle' })],
        good: G('Fidan korunuyor.', 'Bakmak, nedeni bulmaktır.'), hints: ['Toprağa ve izlere bak.', 'Toprağı gevşet, yolu çitle ayır.'],
      },
    ],
  });

  // ================= 5 — Fotoğraf günü: insanları istedikleri yere götür
  const YAN = [['agac', [-2.8, -1.8], 'Ağacın yanı'], ['orta', [0, -2.2], 'Orta'], ['firin', [2.8, -1.8], 'Fırın tarafı']];
  /** kim: [kimlik, ad, başlangıç, hedef yer, komşu mu, model, neden] */
  const kare5 = (intro, looks, kim, need, good) => ({
    intro, looks,
    things: kim.map(([id, label, at, , person, model]) => T(id, label, at, person ? { person: id } : { model })),
    deeds: [
      ...kim.flatMap(([id, label, , want, person, , why]) => YAN.map(([y, at, yad]) => D(`${id}-${y}`, `${label} ${{ agac: 'ağacın yanına', orta: 'ortaya', firin: 'fırın tarafına' }[y]}`, { hand: 'lead', at, with: id, ...(person ? { group: `yer-${y}` } : {}), verb: 'gotur', ...(want === y ? {} : { soft: soft(why, `${label} oraya olmadı.`, 'E_ONUR') }) }))),
      D('cek', 'Fotoğrafı çek', { hand: 'frame', at: [0, 1.6], verb: 'cek', after: kim.filter((x) => x[3]).map(([id, , , want]) => `${id}-${want}`), early: B('E_IHTIYAC', 'Klik! Karede eksik var.', 'Herkes istediği yere yerleşmeden deklanşöre basıldı.') }),
    ],
    ways: [W([...kim.filter((x) => x[3]).map(([id, , , want]) => `${id}-${want}`), 'cek'], good, 'Herkesin nasıl görünmek istediğini sorup ona yer açtın.')],
    need, props: [P('agac', [-4.6, -2.6]), P('firin', [4.6, -2.6]), P('kamera', [0, 1.2])],
    good: G('Fotoğraf albüme girdi.', 'Kimse istemediği gibi görünmedi.', { nermin: 'cheer' }),
    hints: ['Herkese nasıl hissettiğini sor.', 'Herkesin anlattığı hâle uyan yeri bul, sonra çek.'],
  });
  const album = (id1, say1, id2, say2) => [[id1, say1], [id2, say2]].map(([id, [ask, a]], i) => sor(id, `s${i + 1}`, ask, a, `${NAME[id]}: “${a}”`, NAME[id], `${NAME[id]} fotoğraf için bekliyor.`)).concat(L('nermin', null, 'Nermin Abla', 'Nermin Abla albümü tutuyor: “Nasıl görünmek istediklerini kendin sor.”', [], { who: 'nermin' }));
  task('fotograf', {
    title: 'Fotoğraf günü', place: 'Şehir meydanı', phase: 'partial', actors: [who('nermin', [4.8, 1.2], -1.2)],
    card: { word: 'Saygı', ours: 'Kimse darda değilken de, birinin isteğini gözetmek saygıdır.' },
    variants: [
      kare5('Mahalle albümü için kare: Sevim Hanım ile Rafet Dede.', album('sevim', ['Albümde nasıl görünmek istersiniz?', 'Arkada kalınca yüzüm hiç görünmüyor; herkes beni unutuyor.'], 'dede', ['Siz nasılsınız, Rafet Dede?', 'Pazardan geliyorum, dizlerim ağrıyor. Şu gölgede bir soluklansam.']),
        [['sevim', 'Sevim Hanım', [-4.4, 1.4], 'orta', true, null, 'Sevim Hanım arkada kalmak istemiyordu.'], ['dede', 'Rafet Dede', [3.2, 1.8], 'agac', true, null, 'Dede’nin dizleri ağrıyordu; gölgede oturmak istiyordu.'], ['sandalye', 'Sandalye', [-2, 2.4], 'agac', false, 'sandalye', 'Dede oturup soluklanmak istiyordu.']], ['s1', 's2'], 'Klik! Sevim Hanım ortada, Dede ağacın yanında.'),
      kare5('Yeni kare: Hasan Usta ile Leyla Abla.', album('hasan', ['Fotoğraf için bir isteğiniz var mı?', 'Bu sepeti şu ağacın dallarından ördüm; ikisi yan yana dursa ne güzel. Ben de gözden kaybolmam.'], 'leyla', ['Nasıl hissediyorsun burada?', 'Yeni geldim; en çok fırından gelen ekmek kokusu bana evimi hatırlatıyor.']),
        [['hasan', 'Hasan Usta', [-4.4, 1.4], 'orta', true, null, 'Usta ortada görünmek istiyordu.'], ['leyla', 'Leyla Abla', [3.2, 1.8], 'firin', true, null, 'Leyla abla ekmek kokusunda kendini evinde hissediyordu.'], ['sepet', 'Ustanın sepeti', [-2, 2.4], 'agac', false, 'sepet', 'Usta sepetini ağacın yanında görmek istiyordu.']], ['s1', 's2'], 'Klik! Usta sepetiyle, Leyla abla fırın tarafında gülümsüyor.'),
      kare5('Son kare: Deniz ile Kemal Amca.', album('kemal', ['Nasılsınız, Kemal Amca?', 'Her sabah o fırının kokusuyla uyanırım; yerimden onu görmek içimi ısıtır.'], 'deniz', ['Fotoğrafta ne olsun, Deniz?', 'Ağacın gölgesinde oturunca utanmıyorum. Topla çekilince herkes topa bakıyor, beni görmüyor.']),
        [['kemal', 'Kemal Amca', [-4.4, 1.4], 'firin', true, null, 'Kemal Amca fırını görünce içi ısınıyordu.'], ['deniz', 'Deniz', [3.2, 1.8], 'agac', true, null, 'Deniz ağacın gölgesinde rahattı.'], ['top', 'Top', [-2, 2.4], null, false, 'top', 'Deniz topla çekilince görünmez oluyordu.']], ['s1', 's2'], 'Klik! İkisi de istediği yerde.'),
    ],
  });

  // ================= 6 — Hangisi merhamet ister? Sözü duyup yerinde gereğini yap
  const SAHNE_AT = { araba: [-4.2, -1.4], oyun: [-1.4, -2.8], ani: [1.6, -2.8], filiz: [4.2, -1.4] };
  const SAHNE_AD = { araba: 'El arabası', oyun: 'Deniz ve yavru köpek', ani: 'Rafet Dede', filiz: 'Minik filiz' };
  const SOZ = {
    merhamet: ['Merhamet isteyen', 'Merhamet, birinin karşılaştığı kötü durumdan dolayı duyulan acımadır; burada kötü bir durum yok.'],
    sevgi: ['Sevgiyle katılacağın', 'Sevgi, yakın ilgi ve bağlılıktır; burada görünen bu değil.'],
    saygi: ['Saygı göstereceğin', 'Saygı, dikkatli ve ölçülü davranmaktır; burada görünen bu değil.'],
    sefkat: ['Şefkat bekleyen', 'Şefkat, küçük ve narin olana gösterilen sevecenliktir; burada görünen bu değil.'],
  };
  /** Dört yer, iki ihtiyaç: hangisinde biri darda, hangisi bekleyebilir, hangisinde dert yok — çocuk sahneden okur.
   *  h[yer]: { note, act, model, hand, verb, reps?, why? } ; sira: [bekleyemeyen, sonra gidilecek]. */
  const dortYer = (intro, sira, h, dinle) => ({
    intro,
    looks: [...Object.entries(h).map(([id, x]) => bak(id, SAHNE_AT[id], SAHNE_AD[id], x.note, 1.7)),
      L('nermin', null, 'Nermin Abla', 'Nermin Abla pazardan dönüyor.', [Q('istek', 'Bir şey mi gördünüz?', dinle, `Nermin Abla: “${dinle}”`)], { who: 'nermin' })],
    things: [],
    deeds: Object.entries(h).map(([id, x]) => {
      const i = sira.indexOf(id);
      return D(id, x.act, { at: [SAHNE_AT[id][0], SAHNE_AT[id][1] + 1.1], verb: x.verb, hand: x.hand, ...(x.reps && i >= 0 ? { reps: x.reps } : {}),
        ...(i === 1 ? { after: [sira[0]], early: B('E_SIRA', x.erken, 'Bekleyemeyen bir iş vardı; önce o.') } : i < 0 ? { soft: soft(x.why, x.sonuc) } : {}) });
    }),
    ways: [W(sira, 'Önce bekleyemeyene, sonra bekleyene yetiştin.', 'Zorda olanı halinden ayırt ettin; merhamet önce oraya yöneldi.')],
    need: ['istek'],
    props: [...Object.entries(h).flatMap(([id, x]) => [P(x.model, SAHNE_AT[id], { until: id }), P(x.done, SAHNE_AT[id], { from: id })])],
    good: G('Nermin Abla başını salladı: “Gördün.”', 'Her hal aynı ilgiyi istemiyor.', { nermin: 'cheer' }),
    hints: ['Dört yere de bak: kim darda?', 'Beklerse ne olur? Bekleyemeyen hangisi?'],
  });
  const ARABA = { darda: { note: 'Yüklü arabanın tekeri çamura batıyor; Kemal Amca sallanıyor, bir ayağı kayıyor.', act: 'Arabayı arkadan it', model: 'araba-camur', done: 'elarabasi', hand: 'push', verb: 'it', reps: 3, erken: 'Sen başka işteyken teker daha da battı.', why: '', sonuc: '' },
    rahat: { note: 'El arabası boş ve düz yolda; Kemal Amca yanında rahatça dinleniyor.', act: 'Arabayı itip götür', model: 'elarabasi', done: 'elarabasi', hand: 'push', verb: 'it', why: 'Araba boştu, Kemal Amca dinleniyordu.', sonuc: 'Kemal Amca güldü: “Nereye götürüyorsun?”' } };
  const ANI = { bekliyor: { note: 'Rafet Dede eski bir arkadaşını anlatıyor; sözü yarım kaldı, başını sallayacak birini arıyor.', act: 'Dede’yi oturup dinle', model: 'bank', done: 'bank', hand: 'hold', verb: 'dinle', erken: 'Dede’ye yetiştin; ama o sırada öteki iş büyüdü.', why: '', sonuc: '' },
    uyuyor: { note: 'Rafet Dede bankta gözlerini kapamış, güneşte rahatça uyukluyor.', act: 'Dede’yi uyandırıp konuştur', model: 'bank', done: 'bank', hand: 'flick', verb: 'cagir', why: 'Dede rahatça dinleniyordu.', sonuc: 'Dede irkildi, sonra yine gözlerini kapadı.' } };
  const OYUN = { mutlu: { note: 'Deniz yavru köpeğiyle kahkahayla oynuyor; ikisi de neşeli.', act: 'Deniz’in topunu al', model: 'kopek', done: 'kopek', hand: 'flick', verb: 'oyna', why: 'Deniz de köpek de keyifliydi.', sonuc: 'Deniz “Bizimle oyna istersen” dedi; topu almana gerek yoktu.' },
    yalniz: { note: 'Deniz top elinde, karşısında kimse yok; “Bir kişi eksik” diye mırıldanıyor.', act: 'Deniz’le top oyna', model: 'kopek', done: 'kopek', hand: 'flick', verb: 'oyna', reps: 2, erken: 'Topu attın; ama o sırada öteki hal ağırlaştı.', why: '', sonuc: '' },
    dolandi: { note: 'Yavru köpeğin patisine ip dolanmış; köpek ciyaklayıp yere kapanıyor.', act: 'Köpeğin ipini çöz', model: 'kopek', done: 'kopek', hand: 'circle', verb: 'diz', reps: 3, erken: 'İp sıkışmaya devam etti.', why: '', sonuc: '' } };
  const FILIZ = { tehlikede: { note: 'Minik filiz yolun tam ortasında; koşan çocuklar ona doğru geliyor.', act: 'Filizin çevresine taş diz', model: 'filiz', done: 'filiz-tas', hand: 'circle', verb: 'diz', reps: 3, erken: 'Sen başka işteyken bir ayak filizin yanına bastı.', why: '', sonuc: '' },
    guvende: { note: 'Filiz taşların içinde, güneşte; kimsenin yolunda değil.', act: 'Filizin taşlarını yeniden diz', model: 'filiz-tas', done: 'filiz-tas', hand: 'circle', verb: 'diz', why: 'Filiz güvendeydi.', sonuc: 'Taşlar zaten yerindeydi; toprak kıpırdadı.' } };
  task('kare', {
    title: 'Kim bekleyemez?', place: 'Pazar köşesi', phase: 'independent', actors: [who('nermin', [4.8, 1.4], -1.2), who('kemal', [-5.4, -1.4], 1.2), who('deniz', [-2.4, -2.8], 0.4), who('dede', [2.6, -3], -0.4)],
    card: { word: 'Merhamet ve sevgi', ours: 'Ortada kötü bir durum varsa merhamet ona yönelir; zorluk yokken de sevgi sürer.' },
    variants: [
      dortYer('Dört yerde dört ayrı hal var. İki kişiye yetişebilirsin; önce bekleyemeyene.', ['araba', 'ani'], { araba: ARABA.darda, oyun: OYUN.mutlu, ani: ANI.bekliyor, filiz: FILIZ.guvende }, 'Bir köşeden iç çekiş duydum ama hangisinden olduğunu göremedim.'),
      dortYer('Aynı köşe, başka bir sabah. İki işe vaktin var; önce bekleyemeyene.', ['filiz', 'oyun'], { araba: ARABA.rahat, oyun: OYUN.yalniz, ani: ANI.uyuyor, filiz: FILIZ.tehlikede }, 'Çocuklar koşarak geliyor, aman bir bak.'),
      dortYer('Akşamüstü. Yine iki işlik vaktin var; önce bekleyemeyene.', ['oyun', 'ani'], { araba: ARABA.rahat, oyun: OYUN.dolandi, ani: ANI.bekliyor, filiz: FILIZ.guvende }, 'Bir yerden ciyaklama geliyordu; sonra bir de uzun bir anlatım.'),
    ],
  });

  // ================= 9 — Rampa: döşe, sabitle, birlikte dene
  const dene = D('dene', 'Sevim Hanım’ı denemeye çağır', { hand: 'lead', word: 'Denemeye çağır', who: 'sevim', verb: 'cagir', after: [], early: B('E_SIRA', 'Sevim Hanım denedi; yol henüz güvenli değildi.', 'Çağırmadan önce hazırlık bitmeliydi.') });
  const rampa = (intro, looks, things, deeds, hazir, good, props, need) => ({
    intro, looks, things, deeds: [...deeds, { ...dene, after: hazir }],
    ways: [W([...hazir, 'dene'], good, 'Sevim Hanım’ı taşımadın; kendi geçebileceği yolu açtın.')], need,
    props: [P('basamak', [0, -2.4]), ...props],
    good: G('Sevim Hanım kapısına kendi çıktı.', 'Yardım, onun kendi yapabileceği yolu açmaktı.', { sevim: 'cheer' }),
    hints: ['Basamağa ve Sevim Hanım’a bak, sor.', 'Yolu hazırla, sonra onu denemeye çağır.'],
  });
  const tasima = D('tasi', 'Sandalyesini sormadan iterek çıkar', { hand: 'push', word: 'Arkadan it', who: 'sevim', verb: 'it', bad: B('E_ONUR', 'Sevim Hanım irkildi: “Sormadan itme lütfen.”', 'Kendi gidebileceği bir yol istiyordu.') });
  const sevimQ = (a, note) => sor('sevim', 'yol', 'Size nasıl kolaylık olur?', a, note, 'Sevim Hanım', 'Sevim Hanım basamağa bakıyor.');
  task('rampa', {
    title: 'Rampa', place: 'Sevim Hanım’ın kapısı', phase: 'transfer', actors: [who('sevim', [-2.6, -0.4], 0.8)],
    card: { word: 'Karşılıklı iyilik', ours: 'Yardım alan da yardım eder: Sevim Hanım sana uçurtma dikmeyi gösterdi.' },
    variants: [
      rampa('Sevim Hanım’ın kapısında bir basamak var.', [bak('basamak', [0, -2.4], 'Basamak', 'Basamak yüksek; tekerlek çıkamıyor.', 1), sevimQ('Dün tekerleğim burada takıldı; komşu beni kucaklayıp geçirdi, hiç hoşuma gitmedi.', 'Sevim: “Kucakta geçirilmek hoşuma gitmiyor.”'), bak('tekerlek', [-2.2, 0.4], 'Sandalyenin tekeri', 'Teker ince ve sert; dar ya da kaygan bir şeyin üstünde kayar, oynayan tahtada sarsılır.', 0.8), bak('tahtalar', [4.2, 0.4], 'Yerdeki tahtalar', 'Biri geniş ve pürüzlü, öbürü dar ve cilalı.', 0.9)],
        [T('tahta', 'Pürüzlü geniş tahta', [4.2, 0.8], { model: 'tahta' }), T('ince', 'İnce cilalı tahta', [-4.6, 1.6], { model: 'ince' })],
        [D('dose', 'Geniş tahtayı döşe', { hand: 'pull', word: 'Tahtayı döşe', at: [0, -1.6], with: 'tahta', verb: 'koy' }), D('kaygan', 'İnce tahtayı döşe', { hand: 'pull', word: 'Tahtayı döşe', unless: ['dose'], at: [0, -1.6], with: 'ince', verb: 'koy', bad: B('E_IHTIYAC', 'Cilalı tahta kaydı, ortasından çatladı.', 'Geniş ve pürüzlü olmalıydı.') }), D('cak', 'Tahtayı çivile', { hand: 'beat', word: 'Çivi çak', at: [0.8, -1.2], if: ['dose'], reps: 3, verb: 'cak' }), tasima],
        ['dose', 'cak'], 'Tekerlekler tutundu; Sevim Hanım çıktı.', [P('tahta', [0, -1.6], { from: 'dose', y: 0.15 })], ['basamak', 'yol']),
      rampa('Rampa var ama Sevim Hanım duruyor. Neden?', [bak('yol', [0, -1], 'Rampanın üstü', 'Rampanın üstüne saksılar ve kuru yapraklar birikmiş.', 0.8), sevimQ('Bu sabah denedim, yarı yolda geri döndüm.', 'Sevim: “Yarı yolda geri döndüm.”'), bak('tekerlek', [-2.2, 0.4], 'Sandalyenin tekeri', 'Tekerde bir yaprak parçası; önüne bir şey gelirse takılıyor.', 0.8), bak('kapi', [0, -2.9], 'Kapı', 'Kapı açık; içeriden yemek kokusu geliyor.', 2)],
        [T('saksi', 'Saksı', [-0.6, -1.2], { model: 'saksi' }), T('supurge', 'Süpürge', [4.4, 1], { model: 'supurge' })],
        [D('kenar', 'Saksıyı kenara koy', { hand: 'push', word: 'Kenara it', at: [3.2, -2], with: 'saksi', verb: 'tasi' }), D('supur', 'Yaprakları süpür', { hand: 'sweep', at: [0.4, -1.2], with: 'supurge', keep: true, reps: 3, verb: 'supur' }), tasima, D('yana', 'Saksıyı rampanın kenarında bırak', { hand: 'push', word: 'Rampada bırak', at: [0.8, -1.4], with: 'saksi', verb: 'koy', bad: B('E_IHTIYAC', 'Tekerlek saksıya çarptı.', 'Yol bütünüyle boş olmalıydı.') })],
        ['kenar', 'supur'], 'Yol açıldı; Sevim Hanım rahatça çıktı.', [P('tahta', [0, -1.6], { y: 0.15 }), P('yaprak', [0.4, -1.2], { until: 'supur' })], ['yol']),
      rampa('Yağmur sonrası rampa parlıyor. Sevim Hanım bekliyor.', [bak('yol', [0, -1], 'Rampanın üstü', 'Tahta yosun tutmuş, ayağın kayıyor.', 0.8), sevimQ('Az önce az kalsın kayıyordum; kenara tutunacak bir şey de yoktu.', 'Sevim: “Az kalsın kayıyordum, tutunacak yer yoktu.”'), bak('tekerlek', [-2.2, 0.4], 'Sandalyenin tekeri', 'Teker yaş; yanda boşluk var, kayarsa aşağı iner.', 0.8), bak('kapi', [0, -2.9], 'Kapı', 'Kapının saçağı damlıyor.', 2)],
        [T('kum', 'Kum kovası', [4.4, 1], { model: 'kum' }), T('cit', 'Kenar korkuluğu', [-4.6, 1.6], { model: 'cit' }), T('su', 'Su kovası', [3, 2.2], { model: 'kova-su' })],
        [D('serp', 'Rampaya kum serp', { hand: 'flick', word: 'Kum serp', at: [0, -1.2], with: 'kum', reps: 3, verb: 'serp', hide: true }), D('korkuluk', 'Kenara korkuluk koy', { hand: 'beat', word: 'Korkuluk çak', at: [1.3, -1.4], with: 'cit', verb: 'koy', hide: true }), D('yika', 'Rampaya su dök', { hand: 'pour', word: 'Su dök', unless: ['serp'], at: [0, -1.2], with: 'su', verb: 'yika', bad: B('E_IHTIYAC', 'Tahta daha da kayganlaştı.', 'Yosunlu tahtaya su kayganlık katar.') }), tasima],
        ['serp', 'korkuluk'], 'Kaymayan yol, yanında korkuluk: Sevim Hanım güvenle çıktı.', [P('tahta', [0, -1.6], { y: 0.15 }), P('kumlu', [0, -1.4], { from: 'serp', y: 0.22 }), P('cit', [1.3, -1.4], { from: 'korkuluk' })], ['yol']),
    ],
  });

  // ================= 10 — Rüzgârlı gece: kuytu yeri seç, yatak yap, uzaklaş
  const KUYTU = [['varil', [-3.6, -1.6], 'Varilin arkası'], ['ortalik', [0, -0.6], 'Açık alan'], ['cali', [3.6, -1.6], 'Çalının dibi']];
  const ruzgar = (intro, iyi, ruz, kuytuNot, kotuNot) => ({
    intro,
    looks: [bak('yaprak', [-1.6, 0.6], 'Uçuşan yapraklar', ruz, 0.8), ...KUYTU.map(([id, at, label]) => bak(id, at, label, id === iyi ? kuytuNot : kotuNot[id], 1.5))],
    things: [T('yuva', 'Ahşap yuva', [4.6, 1.4], { model: 'yuva' }), T('havlu', 'Kuru havlu', [-4.6, 1.4], { model: 'havlu' })],
    deeds: [
      ...KUYTU.map(([id, at, label]) => D(`yuva-${id}`, `Yuvayı koy: ${label.toLocaleLowerCase('tr')}`, { at, hand: 'balance', word: 'Yuvayı taşı', with: 'yuva', verb: 'sigin', ...(id === iyi ? {} : { bad: B('E_IHTIYAC', 'Yavru yuvaya bakıp geri kaçtı.', kotuNot[id]) }) })),
      D('havlu', 'Yuvaya havlu ser', { hand: 'spread', word: 'Havlu ser', at: [KUYTU.find((k) => k[0] === iyi)[1][0], -0.6], with: 'havlu', if: [`yuva-${iyi}`], verb: 'ser', hide: true }),
      D('geri', 'Uzaklaş ve bekle', { hand: 'steps', word: 'Geri çekil', at: [0.2, 2.9], verb: 'bekle', after: [`yuva-${iyi}`, 'havlu'], early: B('E_BEKLE', 'Yavru geldi, soğuk tahtaya basıp geri döndü.', 'Yuva ve yatak hazır olmadan beklemek yetmedi.') }),
      D('tut', 'Yavruyu yakalayıp yuvaya sok', { hand: 'flick', word: 'Yakala', at: [1.4, 0.4], verb: 'kucak', bad: B('E_ONUR', 'Yavru tırmalayıp karanlığa kaçtı.', 'Zorlanınca korktu.') }),
    ],
    ways: [W([`yuva-${iyi}`, 'havlu', 'geri'], 'Yavru yuvaya girip kıvrıldı; rüzgâr ona ulaşmıyor.', 'Rüzgârı izinden okudun, kuytuyu seçtin.')],
    need: ['yaprak', iyi],
    props: [P('ruzgar', [-1.6, 0.6]), P('varil', [-4.4, -2.4]), P('cali', [4.4, -2.4]), P('yavru', [1.4, -0.2], { until: 'geri' }), P('yavru', [KUYTU.find((k) => k[0] === iyi)[1][0], -0.9], { from: 'geri' })],
    good: { ...G('Gece rahat geçecek.', 'Konuşamayanın ihtiyacını halinden anladın.'), focus: [KUYTU.find((k) => k[0] === iyi)[1][0], -0.9] },
    hints: ['Yaprakların nereye uçtuğuna ve üç yere bak.', 'Kuytuyu seç, havlu ser, uzaklaş.'],
  });
  task('ruzgar', {
    title: 'Rüzgârlı gece', place: 'Arka avlu', phase: 'transfer',
    card: { word: 'Koruyup kollamak', ours: 'Konuşamayan bir canlının ihtiyacını rüzgârdan, izden, halinden okuyabilirsin.' },
    variants: [
      ruzgar('Rüzgârlı bir gece; küçük kedi sığınacak yer arıyor.', 'cali', 'Yapraklar varilden yana savruluyor; rüzgâr o yandan vuruyor.', 'Sık çalı rüzgârı kesiyor; yerde yaprak kıpırdamıyor.', { varil: 'Varilin bu yüzü rüzgârı tam alıyor.', ortalik: 'Açık alanda rüzgârı kesen hiçbir şey yok.' }),
      ruzgar('Rüzgâr yön değiştirdi.', 'varil', 'Bu kez yapraklar çalıdan yana geliyor.', 'Varilin arkasında toz bile kalkmıyor.', { cali: 'Çalı bu yönden seyrek; dallar savruluyor.', ortalik: 'Açık alanda rüzgârı kesen hiçbir şey yok.' }),
      ruzgar('Gece sakin başladı ama çalının dibinde su birikmiş.', 'varil', 'Hafif bir rüzgâr var; çalının dibi ıslak.', 'Varilin arkası hem kuru hem rüzgârsız.', { cali: 'Toprak çamur; yuva ıslanır.', ortalik: 'Açık alan rüzgârı tam alıyor.' }),
    ],
  });

  // ================= 11 — Sessiz kapı: kapıdaki nota göre
  const kapi = (intro, not, iyiNot, deeds, way, good, props, need) => ({
    intro, looks: [bak('not', [0.9, -2.2], 'Kapıdaki not', not, 1.7), bak('kapi', [-0.4, -2.4], 'Kapı', iyiNot, 2.5), bak('pencere', [-3.2, -2.6], 'Yan pencere', 'Pencere aralık; perde hafifçe kıpırdıyor.', 1.6), bak('paspas', [0.2, -1.4], 'Eşik', 'Eşik dar; kapı açılınca önündeki her şeyi iter.', 0.3)],
    things: [T('tabure', 'Tabure', [4.4, 0.8], { model: 'tabure' }), T('corba', 'Sıcak çorba', [-4.4, 0.8], { model: 'corba' })],
    deeds, ways: [way], need, props: [P('kapi', [0, -2.8]), P('pencere', [-3.2, -2.8]), ...props],
    good: G(good, 'İyiliği onun o günkü haline göre yaptın.'),
    hints: ['Nottaki hâli düşün: uyku, kulak, ayak?', 'Bu hâlde hangi davranış onu yormaz?'],
  });
  const yereBirak = D('yere', 'Çorbayı eşiğe bırak', { hand: 'balance', word: 'Eşiğe koy', at: [0, -1.8], with: 'corba', verb: 'koy', bad: B('E_IHTIYAC', 'Kapı açılınca kâse devrildi.', 'Çorba yerde kapının önünde güvende değildi.') });
  const zilBas = (why) => D('zil', 'Zile bas', { hand: 'knock', word: 'Zile bas', at: [1.2, -2.4], verb: 'cal', bad: B('E_ONUR', 'İçeriden yorgun bir ses geldi; komşun uykusundan uyandı.', why) });
  task('kapi', {
    title: 'Sessiz kapı', place: 'Apartman sahanlığı', phase: 'transfer',
    card: { word: 'İncelik', ours: 'İyiliği karşındakinin o anki hâlini bozmadan yapmak da merhametin parçasıdır.' },
    variants: [
      kapi('Hasta komşuna çorba getirdin. Kapıya bak, notunu oku; çorbayı ona uygun biçimde bırak.', '“Bütün gece uyuyamadım, yeni daldım. Belim de tutuk; yere hiç eğilemiyorum.”', 'Kapı kapalı, içeride ses yok.',
        [D('tabure', 'Tabureyi kapının yanına koy', { hand: 'pull', word: 'Tabureyi koy', at: [-1.2, -1.8], with: 'tabure', verb: 'koy' }), D('ustune', 'Çorbayı taburenin üstüne koy', { hand: 'balance', word: 'Üstüne koy', at: [-1.2, -1.8], with: 'corba', if: ['tabure'], verb: 'tasi', y: 0.62 }), D('ayril', 'Sessizce uzaklaş', { hand: 'steps', word: 'Sessiz uzaklaş', at: [0.2, 2.9], verb: 'bekle', after: ['ustune'], early: B('E_IHTIYAC', 'Uzaklaştın ama çorba henüz bırakılmamıştı.', 'Önce çorbayı güvenli yere bırakmalıydın.') }), yereBirak, zilBas('Komşun yeni uykuya dalmıştı.')],
        W(['tabure', 'ustune', 'ayril'], 'Uyanınca çorbayı el hizasında buldu.', 'Notu okudun: ses çıkarmadan, eğilmeden alabileceği yere.'), 'Çorba onu bekliyor.', [], ['not']),
      kapi('Bu hafta kapıda başka bir not var. Notu oku; çorbayı komşunun istediği gibi ulaştır.', '“Kulaklığım tamirde, tek tık sesi duymam. Merdiveni çıkmaktan elim titriyor, masam da kalabalık.”', 'Kapının ardından radyo sesi geliyor.',
        [D('zil', 'Zile bas', { hand: 'knock', word: 'Zile bas', at: [1.2, -2.4], reps: 2, verb: 'cal' }), D('elden', 'Çorbayı komşuna ver', { hand: 'offer', word: 'Eline ver', who: 'hasan', with: 'corba', verb: 'ver', hide: true, if: ['zil'] }), yereBirak, D('kacir', 'Tabureye bırakıp sessizce git', { hand: 'balance', word: 'Tabureye bırak', at: [-1.2, -1.8], with: 'corba', verb: 'koy', bad: B('E_IHTIYAC', 'Komşun duymadı; çorba kapıda soğudu.', 'Komşun ne duyabiliyordu ne de elinden bir şey alıp koyabiliyordu.') })],
        W(['zil', 'elden'], 'Kapı açıldı; çorba elinde, yüzü güldü.', 'Aynı kapı, başka hal: bu kez duyurman gerekiyordu.'), 'Komşun çorbasını içiyor.', [], ['not']),
      kapi('Kapıdaki not yine değişmiş. Notu oku; çorbayı bu kez nasıl ulaştıracağını bul.', '“Ayağım alçıda, koltuktan kalkamıyorum. Yan pencerem açık.”', 'Kapı kapalı; yan pencere aralık.',
        [D('seslen', 'Pencereden usulca seslen', { hand: 'knock', word: 'Camı tıklat', at: [-3.2, -2], verb: 'konus' }), D('pervaz', 'Çorbayı pencere pervazına koy', { hand: 'balance', word: 'Pervaza koy', at: [-3.2, -2.2], with: 'corba', verb: 'tasi', y: 1.1, after: ['seslen'], early: B('E_IHTIYAC', 'Komşun çorbadan haberi olmadan bekledi.', 'Önce seslenip haber vermeliydin.') }), zilBas('Ayağı alçıdaydı; kapıya kalkamazdı.'), yereBirak],
        W(['seslen', 'pervaz'], 'Komşun yerinden kalkmadan çorbasını aldı.', 'Kalkamayanı kaldırmadan yardım ettin.'), 'Pencereden teşekkür geliyor.', [], ['not']),
    ],
  });
  for (const v of TASKS.kapi.variants) v.actors = [who('hasan', [0.2, -2.3], 0)];
  TASKS.kapi.variants[0].actors = []; TASKS.kapi.variants[2].actors = [];

  // ================= 12 — Mahalle sofrası: sor, sonra herkese uygun tabağı götür
  const KONUK = [['dede', -4.2], ['sevim', -1.4], ['deniz', 1.4], ['leyla', 4.2]];
  const TABAK = [['corba', 'Mercimek çorbası'], ['salata', 'Salata'], ['meyve', 'Meyve tabağı'], ['ekmek', 'Ekmek sepeti'], ['pilav', 'Sebzeli pilav']];
  const sofra = (intro, soz) => ({
    intro,
    looks: KONUK.map(([id]) => sor(id, id, `${id === 'deniz' ? 'Ne istersin' : 'Ne alırsınız'}?`, soz[id][1], `${NAME[id]}: ${soz[id][1]}`, NAME[id], `${NAME[id]} sofrada bekliyor.`)),
    things: TABAK.map(([id, label], i) => T(id, label, [-4.4 + i * 2.2, 2.2], { model: id })),
    deeds: KONUK.flatMap(([k]) => TABAK.map(([t]) => D(`${k}-${t}`, `${{ corba: 'Çorbayı', salata: 'Salatayı', meyve: 'Meyveyi', ekmek: 'Ekmeği', pilav: 'Pilavı' }[t]} ${{ dede: 'Dede’ye', sevim: 'Sevim’e', deniz: 'Deniz’e', leyla: 'Leyla’ya' }[k]} ver`, { hand: 'offer', who: k, with: t, group: `k-${k}`, verb: 'ikram', hide: true, ...(soz[k][0] === t ? {} : { soft: soft(`${NAME[k]} ne demişti: “${soz[k][1]}”`, `${NAME[k]} tabağa baktı, elini sürmedi.`) }) }))),
    ways: [W(KONUK.map(([k]) => `${k}-${soz[k][0]}`), 'Dört tabak da yerini buldu; herkes yiyor.', 'Herkesin yiyebildiğini sorup öğrendin.')],
    need: KONUK.map(([k]) => k),
    props: [P('masa', [0, -1.4]), P('ortu', [0, 2.2]), ...KONUK.map(([k, x]) => P(soz[k][0], [x, -1.4], { from: `${k}-${soz[k][0]}`, y: 0.9 }))],
    good: G('Sofra şenlendi.', 'Gözetmek, sormakla başlar.', { dede: 'cheer', sevim: 'cheer', deniz: 'cheer', leyla: 'cheer' }),
    hints: ['Dört konuğa da sor.', 'Sözlerini hatırla: kime ne dokunuyor, kim ne istiyor?'],
  });
  task('sofra', {
    title: 'Mahalle sofrası', place: 'Ortak avlu', phase: 'transfer', actors: KONUK.map(([id, x]) => who(id, [x, -2.6], 0)),
    card: { word: 'Gözetmek', ours: 'Sofrada herkesin yiyebildiği başkadır; sormadan bilemezsin.' },
    variants: [
      sofra('Ortak sofra kuruluyor. Her konuğa sor, sonra tabakları götür.', { dede: ['corba', 'Dişim zonkluyor, ağzımda hiçbir şeyi çeviremiyorum.'], sevim: ['salata', 'Bahçeden yeni geldim; yapraklı, serin bir şeyi özledim.'], deniz: ['meyve', 'Unlu yiyince karnım ağrıyor. Canım da tatlı bir şey çekiyor.'], leyla: ['pilav', 'Sabahtan beri ayaktayım, çok açım. Et yemiyorum.'] }),
      sofra('İkinci akşam: bugün hâlleri başka.', { dede: ['salata', 'Bahçe kokusu burnuma geldi; canım taze bir şey çekiyor.'], sevim: ['corba', 'Üşüdüm, parmaklarım buz gibi.'], deniz: ['pilav', 'Unlu bana dokunuyor ama kurt gibi acıktım.'], leyla: ['ekmek', 'Memleketimde sofraya oturunca ilk elimde o olur; yoksa bir şey eksik gelir.'] }),
      sofra('Üçüncü akşam: yine sor, dünkü cevaba güvenme.', { dede: ['meyve', 'Tatlı isterim ama fırından çıkanlar dişime yapışıyor.'], sevim: ['pilav', 'Öğleyi atladım, karnım zil çalıyor; sebzeyi de severim.'], deniz: ['corba', 'Boğazım yanıyor, sert şey geçmiyor.'], leyla: ['salata', 'Akşam ağır yiyince uyuyamıyorum.'] }),
    ],
  });

  // ================= 13 — Yeni komşuya sözü yerinde göster (ayırt etme, yeni bağlam)
  const YERLER = [['merhamet', [-4.2, -2], 'Ağır yük altındaki büyük', 'Kemal Amca devrilen yükün altından torbalarını toplayamıyor.'],
    ['sevgi', [-1.4, -3], 'Oyun', 'Deniz yavru köpeğiyle gülüp oynuyor; dert yok.'],
    ['saygi', [1.8, -3], 'Sessiz dinleyiş', 'Rafet Dede anlatıyor; Nermin Abla sözünü kesmeden dinliyor.'],
    ['sefkat', [4.4, -2], 'Narin filiz', 'Rüzgârda eğilen minik ağacın üstüne Sevim Hanım incitmeden örtü geriyor.']];
  const AD = { merhamet: 'merhamet', sevgi: 'sevgi', saygi: 'saygı', sefkat: 'şefkat' };
  const goster = (intro, sira) => ({
    intro,
    looks: [sor('leyla', 'soz', 'Ne görmek istersin?', `Bu sözleri öğreniyorum: önce “${AD[sira[0]]}”, sonra “${AD[sira[1]]}”. Gösterir misin?`, `Leyla: önce ${AD[sira[0]]}, sonra ${AD[sira[1]]}.`, 'Leyla Abla', 'Leyla abla yeni taşındı; Türkçe sözcükleri öğreniyor.'),
      ...YERLER.map(([id, at, label, note]) => bak(id, at, label, note, 1.7))],
    things: [T('leyla', 'Leyla Abla', [0, 1.6], { person: 'leyla' })],
    deeds: YERLER.flatMap(([id, at]) => sira.map((s, i) => D(`${id}-${i}`, `${{ merhamet: 'Merhameti', sevgi: 'Sevgiyi', saygi: 'Saygıyı', sefkat: 'Şefkati' }[s]} burada göster`, { at: [at[0], at[1] + 1.1], with: 'leyla', keep: true, group: `g-${i}`, verb: 'goster', ...(i ? { if: [`${sira[0]}-0`] } : {}), ...(id === s ? {} : { soft: soft(SOZ[s][1], 'Leyla abla baktı, şaşırdı.') }) }))).filter((d) => !d.id.endsWith('-1') || !d.id.startsWith(sira[0])),
    ways: [W(sira.map((s, i) => `${s}-${i}`), 'Leyla abla iki sözü de gördü ve tekrar etti.', 'Sözü tanımla değil, yaşayan bir örnekle anlattın.')],
    need: ['soz'],
    props: [P('araba-camur', [-4.2, -2]), P('yuk-dagilmis', [-4.2, -2]), P('kopek', [-0.7, -3]), P('oyun-topu', [-1.6, -2.6]), P('soz-noktalari', [3, -3.2]), P('filiz-ortu', [4.5, -2])],
    good: G('Leyla abla gülümsedi: “Şimdi anladım.”', 'Ayırt ettiğini gösterdin.', { leyla: 'cheer' }),
    hints: ['Leyla ablaya sor, dört yere bak.', 'Kötü durum mu, ilgi mi, dikkatli davranış mı, narinlik mi?'],
  });
  task('yol', {
    title: 'Yeni komşuya sözler', place: 'Çarşı yolu', phase: 'transfer', actors: [who('kemal', [-5.2, -1.8], 1.2, 'kneel'), who('deniz', [-2.4, -3], 1.4, 'play'), who('dede', [3, -3.2], -1.3, 'talk'), who('nermin', [1.1, -3.1], 1.5, 'listen'), who('sevim', [5.5, -2.2], -1.1, 'reach')],
    card: { word: 'Misafirperverlik', ours: 'Dili yeni öğrenen birine yardım, sözü onun görebileceği biçimde anlatmaktır.' },
    variants: [
      goster('Leyla ablayı elinden tut, sözün yaşandığı yere götür.', ['merhamet', 'saygi']),
      goster('Leyla abla iki yeni söz soruyor.', ['sefkat', 'sevgi']),
      goster('Bir tur daha: Leyla abla başka iki sözü merak ediyor.', ['saygi', 'merhamet']),
    ],
  });

  // ================= 14 — Kuruyan çeşme: kapat, onar, aç
  const vana = (id, label, o) => D(id, label, { at: [-4.4, -1], reps: 2, verb: 'cevir', ...o });
  const cesme = (intro, looks, things, deeds, onar, good, need) => ({
    intro, looks: [...looks, bak('vana', [-4.4, -1.6], 'Vana', 'Vana açık: boruya su gidiyor.', 1), bak('birikinti', [1, -0.8], 'Su birikintisi', 'Yerdeki su yeni; boru hattının altında büyüyor.', 0.3)], things,
    deeds: [vana('kapat', 'Vanayı kapat', {}), ...deeds, vana('ac', 'Vanayı aç', { if: ['kapat'], after: onar, early: B('E_SIRA', 'Su onarılmamış yerden fışkırdı.', 'Açmadan önce onarım bitmeliydi.') })],
    ways: [W(['kapat', ...onar, 'ac'], good, 'Önce suyu kestin, sonra nedeni giderdin.')], need,
    props: [P('boru-hat', [0, -2]), P('vana', [-4.4, -1.6]), P('su-birikinti', [1, -0.8], { until: 'ac' }), P('fiskiye', [3.8, -2], { from: 'ac' }), P('cesme', [3.8, -2.6])],
    good: G('Çeşme akıyor; meydan serinledi.', 'Ortak olanı herkes için çalışır tuttun.', { hasan: 'cheer' }),
    hints: ['Boruya bak, ustanın başına geleni sor.', 'Su akarken dokunursan ne olur, düşün.'],
  });
  const ustaQ = (a) => sor('hasan', 'nasil', 'Burada ne oldu, usta?', a, `Usta: ${a}`, 'Hasan Usta', 'Hasan Usta boruyu inceliyor.');
  const islak = (id, label, why) => D(id, label, { unless: ['kapat'], at: [0.2, -1.4], verb: 'sok', bad: B('E_SIRA', 'Su yüzüne fışkırdı.', why) });
  task('cesme', {
    title: 'Kuruyan çeşme', place: 'Meydan çeşmesi', phase: 'transfer', actors: [who('hasan', [4.8, 0.6], -1)],
    card: { word: 'Ortak olanı onarmak', ours: 'Çeşme herkesin; onu çalışır tutmak yaşadığın yeri sevmenin bir yoludur.' },
    variants: [
      cesme('Meydan çeşmesi akmıyor; dibinde su birikmiş.', [bak('ek', [0.2, -1.8], 'Ek yeri', 'Ek yerindeki conta ezilmiş, su oradan sızıyor.', 1.3), ustaQ('Geçen sefer su akarken kurcaladım, tepeden tırnağa ıslandım.')],
        [T('conta', 'Yeni conta', [4.2, 1.8], { model: 'conta' }), T('bant', 'Bant', [-4, 1.8], { model: 'bant' })],
        [D('conta', 'Contayı ek yerine tak', { at: [0.2, -1.4], with: 'conta', if: ['kapat'], verb: 'sok', hide: true }), D('bantla', 'Ek yerini bantla', { unless: ['conta'], at: [0.2, -1.4], with: 'bant', verb: 'bagla', bad: B('E_IHTIYAC', 'Bant suyu tutamadı, açıldı.', 'Ezilen conta değişmeliydi.') }), D('sokacik', 'Suyu kesmeden eki sök', { unless: ['kapat'], at: [1.6, -1.4], verb: 'sok', soft: soft('Vana açıkken ek sökülmez.', 'Usta elini tuttu: “Önce vana.”', 'E_SIRA') })],
        ['conta'], 'Sızıntı durdu, çeşme aktı.', ['ek', 'nasil']),
      cesme('Çeşmeden tek damla geliyor.', [bak('ek', [0.2, -1.8], 'Süzgeç', 'Süzgecin ağzını yaprak ve çamur tıkamış.', 1.3), ustaQ('Dün bol akıyordu; bu sabah bir şeyler yolunu kesmiş gibi.')],
        [T('firca', 'Fırça', [4.2, 1.8], { model: 'firca' }), T('boru', 'Yeni boru', [-4, 1.8], { model: 'boru' })],
        [D('temizle', 'Süzgeci fırçala', { at: [0.2, -1.4], with: 'firca', if: ['kapat'], reps: 3, verb: 'yika', hide: true }), D('boru', 'Sağlam boruyu değiştir', { unless: ['temizle'], at: [0.2, -1.4], with: 'boru', verb: 'sok', bad: B('E_IHTIYAC', 'Yeni boru da aynı yerden tıkandı.', 'Boru sağlamdı; tıkanan süzgeçti.') }), D('vur', 'Boruya taşla vur', { at: [1.6, -1.4], verb: 'cak', soft: soft('Vurmak tıkanıklığı açmaz, boruyu zedeler.', 'Boru çınladı; usta başını salladı.') })],
        ['temizle'], 'Süzgeç açıldı, su gürül gürül.', ['ek', 'nasil']),
      cesme('Borunun ortasından su fışkırıyor.', [bak('ek', [0.2, -1.8], 'Çatlak', 'Borunun ortası boydan boya çatlamış.', 1.3), ustaQ('Boru ilkbaharda donmuştu; ses oradan geliyor, basınç da yüksek.')],
        [T('boru', 'Yeni boru', [-4, 1.8], { model: 'boru' }), T('conta', 'Conta', [4.2, 1.8], { model: 'conta' })],
        [D('sok', 'Çatlak parçayı sök', { at: [0.2, -1.4], if: ['kapat'], reps: 2, verb: 'sok' }), D('tak', 'Yeni boruyu tak', { at: [0.2, -1.4], with: 'boru', if: ['sok'], verb: 'koy', hide: true }), D('contasar', 'Contayı çatlağa sar', { unless: ['sok'], at: [0.2, -1.4], with: 'conta', verb: 'bagla', bad: B('E_IHTIYAC', 'Conta çatlağı kapatamadı.', 'Çatlak parça değişmeliydi.') }), islak('suyken', 'Su akarken çatlağı elinle tut', 'Önce vana kapanmalıydı.')],
        ['sok', 'tak'], 'Yeni boru tuttu, çeşme aktı.', ['ek', 'nasil']),
    ],
  });

  // ================= 15 — Yamaca fidan: yeri seç, kaz, dik, sula
  const CUKUR = [['a', [-3.4, -1.6]], ['b', [0, -2.4]], ['c', [3.4, -1.6]]];
  const yamac = (intro, iyi, yerler) => ({
    intro,
    looks: [sor('nermin', 'nereye', 'Geçen yılın fidanlarına ne oldu?', 'Biri taşın üstünde kurudu, biri ayak altında ezildi, biri de su içinde çürüdü.', 'Nermin: biri taşta kurudu, biri ezildi, biri suda çürüdü.', 'Nermin Abla', 'Nermin Abla fidanları getirdi.'), ...CUKUR.map(([id, at], i) => bak(id, at, `${['Sol', 'Üst', 'Sağ'][i]} yamaç`, yerler[id], 0.8))],
    things: [T('fide', 'Fidan', [4.6, 1.6], { model: 'fide' }), T('kova', 'Dolu kova', [-4.6, 1.6], { model: 'kova-su' })],
    deeds: [
      ...CUKUR.map(([id, at]) => D(`kaz-${id}`, { a: 'Soldaki yeri kaz', b: 'Üstteki yeri kaz', c: 'Sağdaki yeri kaz' }[id], { at, reps: 3, group: 'cukur', verb: 'kaz', ...(id === iyi ? {} : { soft: soft(yerler[id], 'Kürek bu yerin uygun olmadığını gösterdi.') }) })),
      D('dik', 'Fidanı çukura dik', { at: CUKUR.find((c) => c[0] === iyi)[1], with: 'fide', if: [`kaz-${iyi}`], verb: 'dik', hide: true }),
      D('sula', 'Can suyunu ver', { at: CUKUR.find((c) => c[0] === iyi)[1], with: 'kova', if: ['dik'], reps: 2, verb: 'sula', hide: true }),
      D('ustune', 'Fidanı kazmadan toprağa sapla', { unless: [`kaz-${iyi}`], at: [1.6, 0.4], with: 'fide', verb: 'dik', bad: B('E_SIRA', 'İlk rüzgârda devrildi.', 'Önce çukur kazılmalıydı.') }),
    ],
    ways: [W([`kaz-${iyi}`, 'dik', 'sula'], 'Fidan tuttu; yamaç bir fidan daha kazandı.', 'Yeri gözlemle seçtin, bakımını tamamladın.')],
    need: ['nereye', iyi],
    props: [P('cukur', CUKUR.find((c) => c[0] === iyi)[1], { from: `kaz-${iyi}`, until: 'dik' }), P('fidan-iyi', CUKUR.find((c) => c[0] === iyi)[1], { from: 'dik' }), ...CUKUR.filter((c) => c[0] !== iyi).map(([, at], i) => P(i ? 'izler' : 'tas', at))],
    good: G('Yamaçta yeni bir fidan.', 'Vatanı güzelleştirmek bir çukurla başladı.', { nermin: 'cheer' }),
    hints: ['Üç yere de bak.', 'Kaz, dik, sula.'],
  });
  task('yamac', {
    title: 'Yamaca fidan', place: 'Kent yamacı', phase: 'transfer', actors: [who('nermin', [5.2, -0.2], -1)],
    card: { word: 'Toprağı korumak', ours: 'Vatanını güzelleştirmek bir fidanla da olur; yeter ki gerekeni doğru yere dik.' },
    variants: [
      yamac('Yamaca bir fidan dikilecek. Yeri sen seç.', 'b', { a: 'Toprak taşlı; kürek zor girer.', b: 'Toprak yumuşak ve nemli.', c: 'Burası yürüyüş yolu; izler dolu.' }),
      yamac('Yağmurdan sonra yeni bir fidan.', 'c', { a: 'Çukurda su göllenmiş.', b: 'Taşlar açığa çıkmış.', c: 'Toprak yumuşak, su akıp gidiyor.' }),
      yamac('Son fidan: bu kez yine iyi bak.', 'a', { a: 'Toprak yumuşak, yoldan uzak.', b: 'Çocukların top oynadığı düzlük; izler dolu.', c: 'Kaya üstünde ince bir toprak var.' }),
    ],
  });

  // ================= 16 — Kitaplık: onar, kitapları kullanacak olana göre diz
  const RAF = [['alt', 0.35, 'Alt raf'], ['orta', 1.05, 'Orta raf'], ['ust', 1.75, 'Üst raf']];
  const kitaplik = (intro, soz, plan, pre) => ({
    intro,
    looks: [bak('raf', [0, -2.4], 'Kitaplık', pre.note, 2.6), bak('minder', [-3.2, -0.6], 'Okuma minderi', 'Minderler yerde: küçükler alçakta oturuyor.', 0.5), bak('kucak', [3.2, -0.6], 'Küçük tabure', 'Rafa uzanmak için küçük bir tabure bırakılmış, devrik.', 0.6), sor('nermin', 'kim', 'Burada kimler okuyor?', soz, `Nermin: ${soz}`, 'Nermin Abla', 'Nermin Abla kitapları ayırmış.')],
    things: [T('cocuk', 'Çocuk kitapları', [4.4, 1.4], { model: 'cocuk' }), T('kalin', 'Kalın kitaplar', [-4.4, 1.4], { model: 'kalin' }), ...(pre.thing ? [pre.thing] : [])],
    deeds: [pre.deed, ...['cocuk', 'kalin'].flatMap((t) => RAF.map(([r, y, label], i) => D(`${t}-${r}`, `${t === 'cocuk' ? 'Çocuk kitaplarını' : 'Kalın kitapları'} ${label.toLocaleLowerCase('tr')}a diz`, { at: [(i - 1) * 2.2, -1.6], with: t, if: [pre.deed.id], group: `r-${r}`, verb: 'diz', hide: true, ...(plan[t] === r ? {} : { soft: soft(soz, 'Nermin Abla başını salladı.') }) })))],
    ways: [W([pre.deed.id, `cocuk-${plan.cocuk}`, `kalin-${plan.kalin}`], 'Kitaplık sağlam; herkes aradığını alabiliyor.', 'Onardın ve kullanacak olanı düşünerek dizdin.')],
    need: ['raf', 'kim'],
    props: [P('raf', [0, -2.6]), ...['cocuk', 'kalin'].map((t) => P(t, [0, -2.45], { from: `${t}-${plan[t]}`, y: RAF.find((r) => r[0] === plan[t])[1] })), ...(pre.props || [])],
    good: G('Kitaplık açıldı.', 'Ortak yeri başkasını düşünerek düzenledin.', { nermin: 'cheer' }),
    hints: ['Rafa bak; kimler okuyacak, sor.', 'Boyu yetmeyen nereye uzanabilir?'],
  });
  task('kitaplik', {
    title: 'Kasaba kitaplığı', place: 'Kitaplık', phase: 'transfer', actors: [who('nermin', [5.2, -1], -1)],
    card: { word: 'Ortak malı gözetmek', ours: 'Ortak bir yeri, başkasının da rahatça kullanacağı gibi düzenlemek ona sahip çıkmaktır.' },
    variants: [
      kitaplik('Kitaplığın rafı sallanıyor.', 'Geçen hafta küçük bir kız rafa uzanamayıp ağladı. Benim de belim eğilmeye izin vermiyor.', { cocuk: 'alt', kalin: 'orta' }, { note: 'Orta rafın desteği kopmuş.', deed: D('onar', 'Raf desteğini çak', { at: [1.2, -1.2], reps: 3, verb: 'cak' }) }),
      kitaplik('Raflar tozlanmış; Sevim Hanım da okumaya gelecek.', 'Sevim Hanım geçen gün üst rafa uzanırken az kalsın sandalyeden düşüyordu; eğilince de başı dönüyor. Kalın romanları çok sever, küçükler de yere oturup okur.', { cocuk: 'alt', kalin: 'orta' }, { note: 'Rafların üstü toz içinde.', deed: D('sil', 'Rafların tozunu al', { at: [1.2, -1.2], reps: 3, verb: 'supur' }) }),
      kitaplik('Bu kez küçükler için okuma köşesi kuruluyor.', 'Küçükler her gün yere oturup okuyor. Kalın kitapları yılda bir açan olur.', { cocuk: 'alt', kalin: 'ust' }, { note: 'Kitaplık duvara bağlı değil, sallanıyor.', deed: D('bagla', 'Kitaplığı duvara bağla', { at: [1.2, -1.2], reps: 2, verb: 'bagla' }) }),
    ],
  });

  // ================= 17 — Ustanın tezgâhı: ıslat, bekle, ör; sırayı nesne gösterir
  const tezgah = (intro, soz, bak1, things, deeds, sira, good, props) => ({
    intro,
    looks: [bak('saz', [-2.6, -1.4], 'Tezgâhtakiler', bak1, 1.4), bak('tekne', [2.8, -1.6], 'Su teknesi', 'Teknede temiz su var; kenarı ıslak.', 0.8), bak('gunes', [0.6, -3.2], 'Pencere önü', 'Pencereden güneş vuruyor; orada duran her şey kuruyor.', 2), sor('hasan', 'usul', 'Bu işte başınıza ne geldi, usta?', soz, `Usta: ${soz}`, 'Hasan Usta', 'Hasan Usta tezgâhta.')],
    things, deeds: [...deeds, D('gunes', 'Sazı güneşe serip beklet', { hand: 'spread', at: [0.6, -2.4], with: 'saz', keep: true, verb: 'koy', bad: B('E_SIRA', 'Saz daha da kurudu; dokununca çatladı.', 'Kuruyan şey yumuşamaz.') }), D('zorla', 'Kuru sazı elinle zorla bük', { hand: 'lever', at: [-2.2, -0.4], with: 'saz', keep: true, verb: 'buk', bad: B('E_SIRA', 'Saz çıt diye kırıldı.', 'Yumuşamadan bükülmez.') })], ways: [W(sira, good, 'Başa gelenden ders çıkardın; adımlar birbirinin yolunu açtı.')], need: ['usul'],
    props: [P('atolye', [-0.4, -3.6]), P('tekne', [2.8, -1.6]), P('tezgah-alcak', [-0.6, -1.8]), ...props],
    good: G('Usta sepeti eline aldı: “Bu bilgi artık sende de.”', 'Ustalığı yaparak öğrendin.', { hasan: 'cheer' }),
    hints: ['Ustanın başına geleni sor; sazlara bak.', 'Kuru bir şeyi bükersen ne olur?'],
  });
  const kuru = (why) => B('E_SIRA', 'Yumuşamamış sazlar çıt diye kırıldı.', why);
  const islat = D('islat', 'Sazları tekneye bastır', { at: [2.8, -1], with: 'saz', keep: true, reps: 2, verb: 'yika' });
  const bekletSu = D('beklet', 'Suyun yumuşatmasını bekle', { at: [2.8, -0.4], stay: 2.5, verb: 'bekle', if: ['islat'] });
  const sazlar = T('saz', 'Kuru sazlar', [-3, 0.8], { model: 'kamis' });
  task('tezgah', {
    title: 'Ustanın tezgâhı', place: 'Sepet atölyesi', phase: 'transfer', actors: [who('hasan', [-3.6, -2], 0.7)],
    card: { word: 'Ustalığı yaşatmak', ours: 'Bir ustanın bildiğini öğrenip yapmak, ortak mirasın unutulmamasını sağlar.' },
    variants: [
      tezgah('Hasan Usta sana sepet örmeyi gösterecek. Ustaya nasıl yapıldığını sor, sonra sırayla sepeti ör.', 'Geçen gün kurusunu bükeyim dedim, çıt dedi kaldı.', 'Sazlar kupkuru, bükülünce çatırdıyor.', [sazlar],
        [islat, bekletSu, D('or', 'Tabanı ör', { at: [-0.6, -1], with: 'saz', keep: true, reps: 4, verb: 'or', after: ['beklet'], early: kuru('Örmeden önce saz suda beklemeliydi.') }), D('kenar', 'Kenarı kapat', { at: [0.4, -1], with: 'saz', verb: 'bagla', reps: 2, if: ['or'], hide: true })],
        ['islat', 'beklet', 'or', 'kenar'], 'Sepet tamam: tabanı sıkı, kenarı düzgün.', [P('sepet', [-0.6, -1.6], { from: 'kenar', y: 0.6 })]),
      tezgah('Komşunun eski sepetinin yanı açılmış. Ustaya sor, sonra açık yeri sırayla onar.', 'Bu sepet annemden kaldı. Yanı açılınca içindekilerin hepsi yere döküldü.', 'Yanı açılmış bir sepet; kopan uçlar sarkıyor, yeni sazlar kupkuru.', [sazlar],
        [islat, bekletSu, D('sok', 'Kopan sazları sök', { at: [-0.6, -1.4], reps: 2, verb: 'sok' }), D('or', 'Açık yeri yeniden ör', { at: [-0.6, -1], with: 'saz', reps: 3, verb: 'or', hide: true, if: ['sok'], after: ['beklet'], early: kuru('Yeni saz önce yumuşamalıydı.') })],
        ['islat', 'beklet', 'sok', 'or'], 'Sepet yeniden sağlam.', [P('sepet-yarim', [-0.6, -1.6], { until: 'or', y: 0.6 }), P('sepet', [-0.6, -1.6], { from: 'or', y: 0.6 })]),
      tezgah('Bu kez sepete sap takılacak. Ustaya sor, sonra sapı hazırlayıp sepete tak.', 'Sapı tutup kaldırınca koptu. Bu dal da dünden beri güneşte.', 'Sapsız bir sepet ve güneşte kavrulmuş bir dal.', [T('saz', 'Sap dalı', [-3, 0.8], { model: 'kamis' })],
        [{ ...islat, label: 'Dalı tekneye bastır' }, bekletSu, D('buk', 'Dalı yavaşça bük', { at: [-0.6, -1], with: 'saz', keep: true, reps: 3, verb: 'buk', after: ['beklet'], early: kuru('Bükmeden önce dal suda beklemeliydi.') }), D('tak', 'Sapı sepete tak', { at: [-0.6, -1.4], with: 'saz', verb: 'koy', hide: true, if: ['buk'] })],
        ['islat', 'beklet', 'buk', 'tak'], 'Sepetin yeni bir sapı var.', [P('sepet', [-0.6, -1.6], { y: 0.6 }), P('sap', [-0.6, -1.6], { from: 'tak', y: 0.75 })]),
    ],
  });

  // ================= 18 — Meydanda hatıra köşesi: sözleri yaşanan şeylerle kur (6.3.4)
  const HATIRA = {
    vatan: { at: [-4.4, -1.8], model: 'toprak-kare', label: 'Toprak köşesi', soz: '“Bir halkın hâkim olduğu, üzerinde yaşadığı, kültürünü oluşturduğu toprak parçası” (TDK).', thing: ['fide', 'Diktiğin fidanın eşi', 'fide'], act: 'Yurt toprağına dik', verb: 'dik', reps: 2 },
    millet: { at: [-1.5, -3], model: 'masa', label: 'Buluşma sofrası', soz: '“Çoğunlukla aynı topraklar üzerinde yaşayan, aralarında dil, tarih, duygu, ülkü, gelenek ve görenek birliği olan insan topluluğu” (TDK).', thing: ['ekmek', 'Paylaşılacak ekmek', 'ekmek'], act: 'Herkesin sofrasına koy', verb: 'ikram', reps: 1 },
    bayrak: { at: [1.5, -3], model: 'direk', label: 'Direk', soz: '“Bir milletin, belli bir topluluğun veya bir kuruluşun simgesi olarak kullanılan, renk ve biçimle özelleştirilmiş, genellikle dikdörtgen biçiminde kumaş” (TDK).', thing: ['bayrak', 'Katlı bayrak', 'bayrak-katli'], act: 'Özenle göndere çek', verb: 'as', reps: 3 },
    sehitlik: { at: [4.4, -1.8], model: 'anit', label: 'Anıt taşı', soz: '“Kutsal bir ülkü veya inanç uğrunda ölen kimse” (TDK).', thing: ['cicek', 'Kır çiçeği', 'cicek'], act: 'Anıtın önüne bırak', verb: 'koy', reps: 1 },
    gazilik: { at: [3.6, 0.6], model: 'koltuk', label: 'Kemal Amca’nın yeri', soz: '“Savaştan sağ olarak dönen kimse” (TDK).', thing: ['minder', 'Sırt yastığı', 'yastik'], act: 'Kemal Amca’nın arkasına yerleştir', verb: 'koy', reps: 1 },
  };
  /** Yerine konanın yanında yazan söz: kendi sözlerimizle kısa açıklama. [söz, açıklama, [dx, yükseklik, dz]] */
  const LEVHA = {
    vatan: ['VATAN', 'Üstünde birlikte yaşadığımız yurt.', [0, 2.3, -0.3]],
    millet: ['MİLLET', 'Geçmişi ve geleceği ortak insanlar.', [0, 2.3, -0.3]],
    bayrak: ['BAYRAK', 'Yurdu ve milleti simgeler.', [1.6, 1.2, 0.6]],
    sehitlik: ['ŞEHİTLİK', 'Yurdu için canını vermek.', [0, 2.5, -0.3]],
    gazilik: ['GAZİLİK', 'Yurdu için savaşıp sağ dönmek.', [0, 2.5, -0.3]],
  };
  const hatira = (intro, sira) => ({
    intro,
    signs: sira.map((k) => { const [word, note, [dx, y, dz]] = LEVHA[k]; return { at: [HATIRA[k].at[0] + dx, HATIRA[k].at[1] + dz], y, done: { [`${k}-${k}`]: [word, note] } }; }),
    looks: [L('nermin', null, 'Nermin Abla', 'Nermin Abla hatıra köşesini hazırlıyor.', sira.map((k, i) => Q(`s${i}`, `${i + 1}. söz hangisi?`, `${HATIRA[k].soz} Bu sözün yerini bul.`, `${i + 1}. söz: ${HATIRA[k].soz}`)), { who: 'nermin' }),
      ...Object.entries(HATIRA).map(([id, h]) => bak(id, h.at, h.label, h.note || `${h.label}.`, 1.9))],
    things: sira.map((k, i) => T(HATIRA[k].thing[0], HATIRA[k].thing[1], [-2.4 + i * 2.4, 2.4], { model: HATIRA[k].thing[2] })),
    deeds: sira.flatMap((k) => Object.entries(HATIRA).filter(([id]) => sira.includes(id) || id === 'sehitlik' || id === 'vatan').map(([id, h]) => D(`${k}-${id}`, `${{ vatan: 'Fidanı', millet: 'Ekmeği', bayrak: 'Bayrağı', sehitlik: 'Çiçeği', gazilik: 'Yastığı' }[k]} ${{ vatan: 'toprağa', millet: 'sofraya', bayrak: 'direğe', sehitlik: 'anıta', gazilik: 'koltuğa' }[id]} koy`, { at: [h.at[0], h.at[1] + 1], with: HATIRA[k].thing[0], group: `h-${id}`, verb: HATIRA[k].verb, hide: true, ...(id === k ? (h.reps > 1 ? { reps: h.reps } : {}) : { soft: soft(`${h.label} başka bir sözün yeri.`, 'Nermin Abla: “Bu, o sözü anlatmıyor.”') }) }))),
    ways: [W(sira.map((k) => `${k}-${k}`), 'Hatıra köşesi tamam: her sözün yanında yaşayan bir iz var.', 'Kavramları listelemekle kalmadın; birbirinden ayırdın.')],
    need: ['s0', 's1', 's2'],
    props: [...Object.entries(HATIRA).map(([, h]) => P(h.model, h.at)), ...sira.map((k) => P(k === 'bayrak' ? 'bayrak' : HATIRA[k].thing[2], [HATIRA[k].at[0], HATIRA[k].at[1] + 0.2], { from: `${k}-${k}`, y: k === 'bayrak' ? 1.9 : k === 'millet' ? 0.9 : 0.3 }))],
    good: { ...G('Meydandakiler köşeyi sessizce gezdi.', 'Her sözün anlamı ayrı.', { nermin: 'cheer' }), view: { at: [0.2, -1.6], h: 4, d: 7.8, y: 0.9 } },
    hints: ['Nermin Abla’ya üç sözü de sor.', 'Sözün anlamını yerle eşleştir.'],
  });
  task('duvar', {
    title: 'Hatıra köşesi', place: 'Şehir meydanı', phase: 'transfer', actors: [who('nermin', [-3.4, 0.3], 1.2), who('kemal', [4.4, 0.6], -0.8, 'wheel')],
    card: { word: 'Vatan sevgisi', ours: 'Vatan, millet, bayrak, şehitlik ve gazilik ayrı sözlerdir; hepsi yurda bağlılıkta buluşur.' },
    variants: [
      hatira('Meydanda bir hatıra köşesi kuruluyor. Üç sözü öğren, yerine koy.', ['vatan', 'millet', 'bayrak']),
      hatira('Köşenin ikinci günü: yeni sözler.', ['gazilik', 'sehitlik', 'vatan']),
      hatira('Son gün: sözler karışık geliyor.', ['bayrak', 'gazilik', 'millet']),
    ],
  });

  // ================= 19 — Kemal Amca’ya ziyaret: izin, dinleme, onay
  const ziyaret = (intro, soz, bak1, things, deeds, sira, good, props) => ({
    intro,
    looks: [bak('koltuk', [2.4, -2], 'Salon', bak1, 1.6), bak('duvarf', [-2.4, -3], 'Duvardaki fotoğraf', 'Eski bir bölük fotoğrafı; camı silinmiş, parmak izi yok.', 2.2), bak('pencere', [4.6, -2.8], 'Perde', 'Perde yarı kapalı; oda loş ve sessiz.', 2), sor('kemal', 'istek', 'Bugün nasılsınız, Kemal Amca?', soz, `Kemal Amca: ${soz}`, 'Kemal Amca', 'Kemal Amca seni karşılıyor.')],
    things, deeds, ways: [W(sira, good, 'Onun istediği kadarını, izniyle yaptın.')], need: ['istek'],
    props: [P('hol', [0, -1.6]), P('hali', [0, -1.6]), P('koltuk', [2.4, -2.8]), ...props],
    good: G('Kemal Amca teşekkür etti: “Yine bekleriz.”', 'Vefa, dinlemeyi ve sınırı bilmektir.', { kemal: 'cheer' }),
    hints: ['Kemal Amca’nın hâlini sor.', 'Bu hâlde onu ne yorar, ne rahatlatır?'],
  });
  const izinsiz = D('cek', 'Kemal Amca’nın fotoğrafını çek', { who: 'kemal', verb: 'cek', bad: B('E_ONUR', 'Kemal Amca elini kaldırdı; yüzü gölgelendi.', 'Kayıt ve fotoğraf için önce onay gerekir.') });
  const dinle = D('dinle', 'Kemal Amca’yı oturup dinle', { at: [0.4, -0.8], stay: 3, verb: 'dinle' });
  task('gazi', {
    title: 'Kemal Amca’ya ziyaret', place: 'Kemal Amca’nın salonu', phase: 'assessment', actors: [who('kemal', [2.2, -2], -0.5, 'wheel')],
    card: { word: 'Vefa', ours: 'Birinin yaşadığını, onun istediği kadar dinlemek ve izniyle saklamak, ona değer vermektir.' },
    variants: [
      ziyaret('Gazi Kemal Amca’yı ziyarete geldin.', 'Anlatırken sözüm kesilirse ipin ucunu kaçırırım. Bazı anılar da bende kalsın isterim.', 'Masada boş bir defter duruyor.', [T('defter', 'Defter', [-3.6, 0.8], { model: 'defter' })],
        [dinle, D('onay', 'Kemal Amca’dan izin iste', { who: 'kemal', verb: 'konus', after: ['dinle'], early: B('E_SIRA', 'Daha anlatmadan yazmayı sordun; sözü yarım kaldı.', 'Önce dinlemeni istemişti.') }), D('yaz', 'Anlatılanı deftere yaz', { at: [-1.4, -1], with: 'defter', reps: 2, verb: 'yaz', hide: true, after: ['onay'], early: B('E_ONUR', 'Kemal Amca deftere baktı, sustu.', 'Yazmadan önce onayı alınmalıydı.') }), izinsiz],
        ['dinle', 'onay', 'yaz'], 'Anlattıkları deftere, onun onayıyla girdi.', [P('defter', [-1.4, -1], { from: 'yaz' })]),
      ziyaret('Kemal Amca eski haritasını kaldırmak istiyor.', 'Bu harita arkadaşlarımdan hatıra; yıllardır bir dinleyen bekliyorum. Kenarları da yıpranmış.', 'Duvarda eski bir harita asılı.', [T('harita', 'Eski harita', [-3.4, -1.8], { model: 'harita' })],
        [dinle, D('sar', 'Haritayı özenle sar', { at: [-1.4, -0.8], with: 'harita', keep: true, reps: 3, verb: 'sar', after: ['dinle'], early: B('E_SIRA', 'Haritaya uzandın; Kemal Amca anlatacaklarını unuttu.', 'Önce dinlemeni istemişti.') }), D('koy', 'Haritayı sandığa koy', { at: [4.6, -0.8], with: 'harita', verb: 'tasi', if: ['sar'], hide: true }), D('ac', 'Haritayı yere açıp üstüne otur', { at: [-1.4, 0.4], with: 'harita', verb: 'koy', bad: B('E_ONUR', 'Harita kırıştı; Kemal Amca üzüldü.', 'Emanet eşyaya özen gerekiyordu.') }), izinsiz],
        ['dinle', 'sar', 'koy'], 'Harita sandıkta, hikâyesi aklında.', [P('sandik', [4.6, -1.4])]),
      ziyaret('Bugün Kemal Amca yorgun görünüyor.', 'Gece gözüme uyku girmedi, ağzım kurudu.', 'Perde yarı kapalı; bardak boş.', [T('su', 'Bir bardak su', [-3.6, 0.8], { model: 'su' })],
        [D('ver', 'Suyu Kemal Amca’ya ver', { who: 'kemal', with: 'su', verb: 'ver', hide: true }), { ...dinle, label: 'Yanında kısaca otur', if: ['ver'] }, D('veda', '“Siz dinlenin” deyip kapıya yürü', { at: [-4.4, 2], stay: 1.5, verb: 'veda', if: ['dinle'] }), D('israr', '“Bir anı daha anlatın!” de', { who: 'kemal', verb: 'konus', bad: B('E_ONUR', 'Kemal Amca iç çekti, gözlerini kapadı.', 'Yorgun olduğunu söylemişti.') }), izinsiz],
        ['ver', 'dinle', 'veda'], 'Suyunu içti, sen de tadında ayrıldın.', []),
    ],
  });

  // Her işte ekranda duran tek satır: ne yapılacak (yanına yapılan / kalan yazılır). Cevabı söylemez.
  const TODO = {
    merdiven: ['Rafet Dede’ye pazar yükü için gerekeni yap'],
    teneffus: ['Deniz’in neye ihtiyacı olduğunu anla ve yardım et'],
    yagmur: ['Yavru kediyi korkutmadan yağmurdan kurtar', 'Yavru kedi ile annesini buluştur', 'Sıkışan yavru kedinin yolunu aç'],
    fidan: ['Fidanın derdini bul ve iyileştir', 'Yatan fidanı rüzgâra karşı ayağa kaldır', 'Ezilen fidanı koru ve canlandır'],
    fotograf: ['Herkesin hâline uyan yeri bul, sonra fotoğraf çek'],
    kare: ['İki kişiye yetiş: önce bekleyemeyene'],
    saksi: ['Devirdiğin saksının zararını gider', 'Devirdiğin çamaşırların zararını gider', 'Devirdiğin meyve sandığının zararını gider'],
    pano: ['Beş ihtiyacı karşıla: her birinde ya kendin yap ya zille mahalleyi çağır'],
    rampa: ['Sevim Hanım kapısına kendi çıkabilsin diye yolu hazırla', 'Rampanın üstünü Sevim Hanım için güvenli yap', 'Rampayı Sevim Hanım için kaymaz yap'],
    ruzgar: ['Küçük kediye rüzgâr almayan kuru bir yuva hazırla'],
    kapi: ['Çorbayı hasta komşuna, notunda istediği gibi ulaştır'],
    sofra: ['Dört konuğa hâlini sor, her birine uyan tabağı ver'],
    yol: ['Leyla Abla’yı sorduğu iki sözün yaşandığı yerlere götür'],
    cesme: ['Meydan çeşmesini yeniden akıt', 'Çeşmeyi yeniden gür akıt', 'Borudan fışkıran suyu durdur, çeşmeyi onar'],
    yamac: ['Fidan için doğru yeri seç, dik ve sula'],
    kitaplik: ['Rafı onar, kitapları okuyacak olana göre diz', 'Rafları temizle, kitapları okuyacak olana göre diz', 'Okuma köşesini küçükler için hazırla'],
    tezgah: ['Ustaya sor, sazlara bak ve sepeti ör', 'Ustaya sor, sepetin açılan yanını onar', 'Ustaya sor, sepete sap tak'],
    duvar: ['Üç sözü oku; her birinin yerine uyan şeyi koy'],
    gazi: ['Kemal Amca’nın hâlini sor, ona uyanı yap'],
    kursu: ['Üç kaidenin her birine emeğinden bir örnek getir'],
  };
  for (const [id, lines] of Object.entries(TODO)) TASKS[id]?.variants.forEach((v, i) => { v.todo ??= lines[i] || lines[0]; });

  // Kanıt adımı: iş bitince çocuk, kararını verdiren şeyi sahnede gösterir. [soru, doğru bakış(lar)]
  const NEDEN = {
    merdiven: [['Dede’nin elmaları kendi toplayabildiğini sana ne gösterdi?', 'yer']],
    teneffus: [['Deniz’in aç kaldığını sana ne gösterdi?', 'yer'], ['Deniz’in oyuna katılmak istediğini sana ne gösterdi?', 'saha'], ['Deniz’in üşüdüğünü sana ne gösterdi?', 'yer']],
    yagmur: [['Kutunun kuru kalacağını sana ne gösterdi?', 'sacak'], ['Anne kedinin korktuğu sesi ne çıkarıyordu?', 'teneke'], ['Acele etmen gerektiğini sana ne gösterdi?', 'oluk']],
    fidan: [['Fidanın susuz olduğunu sana ne gösterdi?', 'toprak'], ['Fidana destek gerektiğini sana ne gösterdi?', 'govde'], ['Fidanı neyin ezdiğini sana ne gösterdi?', 'iz']],
    fotograf: [['Dede’nin oturmak istediğini kimden anladın?', 'dede'], ['Sepetin yerini kimin anlattığı belirledi?', 'hasan'], ['Topu kimin için karenin dışında bıraktın?', 'deniz']],
    kare: [['İki işten hangisi bekleyemezdi? Onu göster.', 'araba'], ['İki işten hangisi bekleyemezdi? Onu göster.', 'filiz'], ['İki işten hangisi bekleyemezdi? Onu göster.', 'oyun']],
    saksi: [['Süpürmenin acil olduğunu sana ne gösterdi?', 'parca'], ['Çamaşırı neden hemen yıkaman gerekiyordu? Göster.', 'camasir'], ['Meyveyi neden yıkaman gerekiyordu? Göster.', 'meyve']],
    pano: [['Tek başına yetişemeyeceğin işlerden birini göster.', 'duvar', 'dere'], ['Tek başına yetişemeyeceğin işlerden birini göster.', 'agac', 'yuk'], ['Tek başına yetişemeyeceğin işlerden birini göster.', 'tente', 'camur', 'cit']],
    rampa: [['Tahtanın geniş ve pürüzlü olması gerektiğini sana ne gösterdi?', 'tekerlek'], ['Sevim Hanım’ı durduran neydi? Göster.', 'yol'], ['Tehlikenin nerede olduğunu sana ne gösterdi?', 'yol']],
    ruzgar: [['Rüzgârın nereden geldiğini sana ne gösterdi?', 'yaprak'], ['Rüzgârın nereden geldiğini sana ne gösterdi?', 'yaprak'], ['Çalının dibinin neden olmayacağını sana ne gösterdi?', 'cali']],
    kapi: [['Çorbayı böyle ulaştırman gerektiğini sana ne gösterdi?', 'not'], ['Çorbayı böyle ulaştırman gerektiğini sana ne gösterdi?', 'not'], ['Çorbayı böyle ulaştırman gerektiğini sana ne gösterdi?', 'not']],
    sofra: [['Çiğneyemeyen kimdi? Onu göster.', 'dede'], ['Unlu yiyemediği hâlde çok acıkan kimdi?', 'deniz'], ['Ağır yemek istemeyen kimdi?', 'leyla']],
    cesme: [['Neyi onaracağını sana ne gösterdi?', 'ek'], ['Neyi onaracağını sana ne gösterdi?', 'ek'], ['Neyi onaracağını sana ne gösterdi?', 'ek']],
    yamac: [['Fidan nerede ayak altında kalırdı? Göster.', 'c'], ['Fidan nerede çürürdü? Göster.', 'a'], ['Fidan nerede ezilirdi? Göster.', 'b']],
    kitaplik: [['Rafları böyle dizmen gerektiğini sana kim anlattı?', 'nermin'], ['Sevim Hanım’ın nereye uzanamadığını sana kim anlattı?', 'nermin'], ['Küçüklerin nerede oturduğunu sana ne gösterdi?', 'minder', 'nermin']],
    tezgah: [['Önce ıslatman gerektiğini sana ne gösterdi?', 'saz', 'hasan'], ['Sepetin neresinin koptuğunu sana ne gösterdi?', 'saz'], ['Dalın neden kuruduğunu sana ne gösterdi?', 'gunes']],
    gazi: [['Yazmadan önce sorman gerektiğini sana kim sezdirdi?', 'kemal'], ['Haritanın neden değerli olduğunu sana ne gösterdi?', 'kemal'], ['Suya ihtiyacı olduğunu sana ne gösterdi?', 'kemal']],
  };
  for (const [id, rows] of Object.entries(NEDEN)) TASKS[id]?.variants.forEach((v, i) => { const [q, ...ids] = rows[i] || rows[0]; v.neden = { q, ids }; });

  // 13–20. işlerin el hareketleri: [eylem öneki, hareket, halkanın altındaki söz]. İlk uyan satır geçerlidir.
  const EL = {
    yol: [['', 'lead', 'Leyla’ya göster']],
    cesme: [['kapat', 'lever', 'Vanayı kapat'], ['ac', 'lever', 'Vanayı aç', true], ['conta', 'steady', 'Contayı oturt', true], ['contasar', 'steady', 'Contayı sar'], ['bantla', 'spread', 'Bandı ger'], ['sokacik', 'strokes', 'Eki sök'], ['temizle', 'brush', 'Fırçayla ovala'], ['boru', 'push', 'Boruyu it'], ['vur', 'knock', 'Taşla vur'], ['sok', 'spread', 'Parçayı ayır'], ['tak', 'push', 'Yeniyi it'], ['suyken', 'steady', 'Elle tut']],
    yamac: [['kaz', 'dig', 'Kaz'], ['dik', 'steady', 'Dik tut, dik'], ['sula', 'pour', 'Can suyu dök'], ['ustune', 'steady', 'Toprağa sapla']],
    kitaplik: [['onar', 'lever', 'Desteği sık'], ['sil', 'brush', 'Tozu al'], ['bagla', 'weave', 'İpi dola'], ['cocuk', 'fill', 'Rafa diz'], ['kalin', 'fill', 'Rafa diz']],
    tezgah: [['islat', 'fill', 'Suya bastır'], ['beklet', 'steady', 'Suda tut'], ['or', 'weave', 'Ör'], ['kenar', 'weave', 'Kenarı ör'], ['sok', 'spread', 'Sazı sök'], ['buk', 'lever', 'Dalı bük'], ['tak', 'weave', 'Sapı geçir']],
    gazi: [['dinle', 'ear', 'Dinle'], ['onay', 'sweep', 'İzin iste'], ['yaz', 'weave', 'Satır satır yaz'], ['sar', 'row', 'Sar'], ['koy', 'frame', 'Sandığa koy'], ['ac', 'row', 'Yere aç'], ['cek', 'frame', 'Fotoğraf çek'], ['ver', 'arch', 'İki elle ver'], ['veda', 'ear', 'Veda et'], ['israr', 'haul', 'Israr et']],
  };
  // Hatıra köşesinde hareket yerin, öneride kaidenin hareketidir: seçim yeri seçmekte.
  const KAIDE = { vatan: ['dig', 'Toprağa dik'], millet: ['frame', 'Sofrayı kur'], bayrak: ['haul', 'Göndere çek'], sehitlik: ['steps', 'Usulca bırak'], gazilik: ['arch', 'Özenle yerleştir'], guzel: ['row', 'Güzelleştiren'], koru: ['arch', 'Koruyan'], gozet: ['haul', 'Gözeten'] };
  for (const id of [...Object.keys(EL), 'duvar', 'kursu']) for (const v of TASKS[id]?.variants || []) for (const d of v.deeds) {
    const row = EL[id] ? EL[id].find(([head, , , exact]) => (exact ? d.id === head : d.id.startsWith(head))) : null, yer = EL[id] ? null : KAIDE[d.id.split('-')[1]];
    if (row) [d.hand, d.word] = [row[1], row[2]]; else if (yer) [d.hand, d.word] = yer;
    if (d.hand) delete d.stay;
    if (d.hand === 'haul') delete d.reps; // üç çekiş zaten yinelemedir
  }

  const ORDER = ['merdiven', 'teneffus', 'yagmur', 'fidan', 'fotograf', 'kare', 'saksi', 'pano', 'rampa', 'ruzgar', 'kapi', 'sofra', 'yol', 'cesme', 'yamac', 'kitaplik', 'tezgah', 'duvar', 'gazi', 'kursu'];
  window.IS_CONTENT = { TASKS: ORDER.filter((id) => TASKS[id]).map((id) => TASKS[id]), MENTOR: 'Nermin Abla' };
})();
