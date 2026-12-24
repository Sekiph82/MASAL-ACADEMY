// tools/build-content.mjs üretir; elle değiştirme.
window.IDIOM_CONTENT = {
 "LEVELS": [
  {
   "id": "G06-03-04-L01",
   "phase": "model",
   "tasks": [
    "s001"
   ],
   "n": 1
  },
  {
   "id": "G06-03-04-L02",
   "phase": "guided",
   "tasks": [
    "s025"
   ],
   "n": 1
  },
  {
   "id": "G06-03-04-L03",
   "phase": "partial",
   "tasks": [
    "s027"
   ],
   "n": 1
  },
  {
   "id": "G06-03-04-L04",
   "phase": "independent",
   "tasks": [
    "s029",
    "s041",
    "s067"
   ],
   "n": 2
  },
  {
   "id": "G06-03-04-L05",
   "phase": "transfer",
   "tasks": [
    "s036",
    "s006",
    "s039"
   ],
   "n": 2
  }
 ],
 "TASKS": {
  "s001": {
   "key": "s001",
   "task": "001",
   "kind": "coz",
   "place": "Fesleğen Bahçesi",
   "who": "Ece",
   "reader": "Harfi okuyacak",
   "say": "Robot ilk damlayı bırakınca hepimizin etekleri zil çaldı!",
   "idiomText": "etekleri zil çaldı",
   "harfi": "Etekler ve ziller gördüm! Ama kimsenin üstünde etek yok ki…",
   "spots": [
    {
     "at": [
      34,
      37
     ],
     "tag": "damla düşüyor",
     "seen": "Robotun ucundan ilk damla toprağa düşüyor.",
     "stone": "Robot ilk damlayı bırakınca"
    },
    {
     "at": [
      68,
      56
     ],
     "tag": "takımın hepsi",
     "seen": "Takımdaki herkes burada. Gerçekte hiçbirinin üstünde etek yok.",
     "stone": "takımdaki herkes"
    },
    {
     "at": [
      69,
      25
     ],
     "tag": "sevinen yüzler",
     "seen": "Gülüyorlar, zıplıyorlar, birbirlerine sarılıyorlar!",
     "stone": "çok sevindi.",
     "proof": true
    }
   ],
   "decoys": [
    {
     "t": "zil çaldı.",
     "err": "E_STILLFIG",
     "why": "“Zil çaldı” dersen Harfi yine zil arar. Deyimden söz alma; takımın ne hissettiğini söyle."
    },
    {
     "t": "etek giydi.",
     "err": "E_LITERAL",
     "why": "Etekler yalnız Harfi’nin hayalinde vardı. Gerçek sahnede kimse etek giymedi."
    }
   ],
   "answer": [
    "Robot ilk damlayı bırakınca",
    "takımdaki herkes",
    "çok sevindi."
   ],
   "after": "Haa! Zil yokmuş, sevinç varmış. Şimdi anladım!",
   "hint": "Yüzlerine bak: takım o anda ne hissetti? Harfi’ye o duyguyu söyle.",
   "sourcePhase": "model",
   "idiom": "etekleri zil çalmak",
   "kernel": "Robot ilk damlayı bırakınca takım çok sevindi.",
   "need": "acik"
  },
  "s025": {
   "key": "s025",
   "task": "025",
   "kind": "kur",
   "place": "Eski Eşya Tezgâhı",
   "who": "Mert",
   "reader": "Fuar ziyaretçileri okuyacak",
   "live": "pabuc",
   "liveText": "Pabuca dokun: hop, hop, hop!",
   "spots": [
    {
     "at": [
      72,
      45
     ],
     "tag": "yeni tahta",
     "seen": "Bütün çocuklar yeni yazı tahtasının başında.",
     "stone": "Dokunmatik yazı tahtası gelince"
    },
    {
     "at": [
      13,
      44
     ],
     "tag": "unutulan daktilo",
     "seen": "Eski daktilo köşede tek başına. Örümcek bile ağ örmüş!",
     "stone": "eski daktilonun",
     "proof": true
    }
   ],
   "cards": [
    {
     "idiom": "pabucu dama atılmak",
     "ok": true
    },
    {
     "err": "E_MISUSE",
     "idiom": "çığır açmak",
     "why": "Bu kart yeni bir dönem başlatanı anlatır. Daktilo ise köşede unutuldu.",
     "cry": "Daktilo: “Ben yeni yol açmadım ki, köşede kaldım!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "iz bırakmak",
     "why": "Bu kart unutulmayan bir etkiyi anlatır. Daktiloya ise artık kimse bakmıyor.",
     "cry": "Daktilo: “Ayak izi mi? Benim ayağım bile yok!”"
    }
   ],
   "words": [
    "pabucu",
    "dama",
    "atıldı."
   ],
   "decoys": [
    {
     "t": "çatıya",
     "err": "E_FORM",
     "why": "Dam, çatı demektir; ama deyimin sözcükleri değiştirilmez. Kalıp “pabucu dama atılmak”."
    },
    {
     "t": "ayakkabısı",
     "err": "E_FORM",
     "why": "Pabuç da ayakkabıdır; ama deyimin sözcükleri değiştirilmez. Kalıp “pabucu dama atılmak”."
    },
    {
     "t": "önemi azaldı.",
     "err": "E_FLAT",
     "why": "Anlamı doğru ama cümle düz kaldı. Afişe deyimi kur."
    }
   ],
   "answer": [
    "Dokunmatik yazı tahtası gelince",
    "eski daktilonun",
    "pabucu",
    "dama",
    "atıldı."
   ],
   "after": "Pabuç damda değilmiş! Daktilo eski önemini yitirmiş.",
   "hint": "Kartların arkasını oku: hangisi “eski önemini yitirmek” diyor?",
   "sourcePhase": "model",
   "idiom": "pabucu dama atılmak",
   "kernel": "Dokunmatik yazı tahtası gelince eski daktilo eski önemini yitirdi.",
   "need": "ortuk"
  },
  "s027": {
   "key": "s027",
   "task": "027",
   "kind": "kur",
   "place": "Kapak Değirmeni",
   "who": "Okul gazetesi",
   "reader": "Gazete okurları okuyacak",
   "live": "damla",
   "liveText": "Damlalara dokun: şıp, şıp, şıp!",
   "spots": [
    {
     "at": [
      30,
      50
     ],
     "tag": "çalışan takım",
     "seen": "Kırmızı atkılılar taşıyor, yapıştırıyor, çakıyor.",
     "stone": "Kırmızı Takım",
     "proof": true
    },
    {
     "at": [
      57,
      42
     ],
     "tag": "dönen değirmen",
     "seen": "Kapaklardan yapılmış bir su değirmeni dönüyor.",
     "stone": "değirmeni yapmak için"
    },
    {
     "at": [
      81,
      44
     ],
     "tag": "alnını silen çocuk",
     "seen": "Biri alnını siliyor. Bu iş günlerce sürmüş.",
     "stone": "günlerce"
    }
   ],
   "cards": [
    {
     "idiom": "ter dökmek",
     "ok": true
    },
    {
     "err": "E_MISUSE",
     "idiom": "ipe un sermek",
     "why": "Bu kart işten kaçmak için bahane bulmayı anlatır. Kırmızı Takım ise çok emek verdi.",
     "cry": "Takım: “Bahane bulan yok! Hepimiz çalışıyoruz!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "havadan sudan konuşmak",
     "why": "Bu kart boş konuşmayı anlatır. İletide konuşma değil, emek var.",
     "cry": "Takım: “Sohbete vakit yok, elimiz yapıştırıcı!”"
    }
   ],
   "words": [
    "ter",
    "döktü."
   ],
   "decoys": [
    {
     "t": "su",
     "err": "E_FORM",
     "why": "“Su döktü” dersen gerçekten su dökülür. Deyimin kalıbı “ter dökmek”."
    },
    {
     "t": "akıttı.",
     "err": "E_FORM",
     "why": "“Dökmek” yerine “akıtmak” denmez. Deyimin sözcükleri değiştirilmez."
    },
    {
     "t": "çok çalıştı.",
     "err": "E_FLAT",
     "why": "Anlamı doğru ama cümle düz kaldı. Gazeteye deyimi kur."
    }
   ],
   "answer": [
    "Kırmızı Takım",
    "değirmeni yapmak için",
    "günlerce",
    "ter",
    "döktü."
   ],
   "accept": [
    [
     "Kırmızı Takım",
     "günlerce",
     "değirmeni yapmak için",
     "ter",
     "döktü."
    ]
   ],
   "after": "Kova kova ter yokmuş; takım çok emek vermiş.",
   "hint": "İletideki “çok emek harcadı” sözünü kartların arkasında ara.",
   "sourcePhase": "guided_faded",
   "idiom": "ter dökmek",
   "kernel": "Kırmızı Takım değirmeni yapmak için çok emek harcadı.",
   "need": "ortuk"
  },
  "s029": {
   "key": "s029",
   "task": "029",
   "kind": "kur",
   "place": "Buluş Bahçesi",
   "who": "Doğa standı",
   "reader": "Fuar ziyaretçileri okuyacak",
   "live": "eller",
   "liveText": "Ellere dokun, halkayı büyüt!",
   "spots": [
    {
     "at": [
      21,
      42
     ],
     "tag": "malzeme taşıyan çocuklar",
     "seen": "Biri tuğla, biri dal, biri kozalak getiriyor. Kimse tek başına çalışmıyor.",
     "stone": "Altıncı sınıflar",
     "proof": true
    },
    {
     "at": [
      47,
      40
     ],
     "tag": "böcek oteli",
     "seen": "Kozalak, dal ve tuğladan bir böcek oteli yükseliyor.",
     "stone": "böcek otelini kurmak için"
    },
    {
     "at": [
      36,
      21
     ],
     "tag": "uğur böcekleri",
     "seen": "Çatıya ilk konuklar konmuş: uğur böcekleri!",
     "stone": "Uğur böcekleri",
     "err": "E_KERNEL",
     "why": "Uğur böcekleri otelin konuğu. Oteli kuranlar altıncı sınıflar."
    }
   ],
   "cards": [
    {
     "idiom": "el ele vermek",
     "ok": true
    },
    {
     "err": "E_MISUSE",
     "idiom": "kulak asmamak",
     "why": "Bu kart söyleneni önemsememeyi anlatır. İletide birlikte çalışmak var.",
     "cry": "Çocuklar: “Biz birbirimizi dinliyoruz ki!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "yerinde saymak",
     "why": "Bu kart hiç ilerleyememeyi anlatır. Oysa otel kuruldu.",
     "cry": "Çocuklar: “Yerimizde saysak otel biter miydi?”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "ipe un sermek",
     "why": "Bu kart bahane bulmayı anlatır. Burada herkes yardım ediyor.",
     "cry": "Çocuklar: “Un değil, tuğla lazım bize!”"
    }
   ],
   "words": [
    "el",
    "ele",
    "verdi."
   ],
   "decoys": [
    {
     "t": "tutuştu.",
     "err": "E_FORM",
     "why": "“El ele tutuşmak” gerçekten el tutmaktır. Yardımlaşmayı “el ele vermek” anlatır."
    },
    {
     "t": "birlikte çalıştı.",
     "err": "E_FLAT",
     "why": "Anlamı doğru ama cümle düz kaldı. Afişe deyimi kur."
    }
   ],
   "answer": [
    "Altıncı sınıflar",
    "böcek otelini kurmak için",
    "el",
    "ele",
    "verdi."
   ],
   "after": "Halka olmamışlar; işi yardımlaşarak yapmışlar.",
   "sourcePhase": "independent",
   "idiom": "el ele vermek",
   "kernel": "Altıncı sınıflar böcek otelini birlikte, yardımlaşarak kurdu.",
   "need": "ortuk"
  },
  "s041": {
   "key": "s041",
   "task": "041",
   "kind": "kur",
   "place": "Buluş Bahçesi",
   "who": "Satranç standı",
   "reader": "Fuar ziyaretçileri okuyacak",
   "live": "kelebek",
   "liveText": "Kelebeğe dokun, bakalım nereye konacak!",
   "spots": [
    {
     "at": [
      42,
      38
     ],
     "tag": "robot kolun hamlesi",
     "seen": "Fil adlı robot kol, kimsenin beklemediği bir hamle yapıyor.",
     "stone": "Fil’in hamlelerini"
    },
    {
     "at": [
      70,
      48
     ],
     "tag": "elleri yanağında izleyenler",
     "seen": "Gözleri kocaman açılmış, hayran hayran bakıyorlar.",
     "stone": "izleyenlerin",
     "proof": true
    },
    {
     "at": [
      16,
      44
     ],
     "tag": "karşıda oturan rakip",
     "seen": "Rakibi sıradaki hamlesini düşünüyor.",
     "stone": "rakibinin",
     "err": "E_KERNEL",
     "why": "Rakip hamlesini düşünüyor. Şaşırıp hayran kalanlar izleyenler."
    }
   ],
   "cards": [
    {
     "idiom": "ağzı açık kalmak",
     "ok": true
    },
    {
     "err": "E_MISUSE",
     "idiom": "yerinde saymak",
     "why": "Bu kart hiç ilerleyememeyi anlatır. İletide şaşkınlık ve hayranlık var.",
     "cry": "İzleyenler: “Kim sayıyor? Biz sayı değil, hamle izliyoruz!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "kulak asmamak",
     "why": "Bu kart söyleneni önemsememeyi anlatır. İzleyenler ise hayran kaldı.",
     "cry": "İzleyenler: “Kulağımız yerinde, gözümüz Fil’de!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "havadan sudan konuşmak",
     "why": "Bu kart boş konuşmayı anlatır. Burada kimse konuşmuyor, herkes hayran.",
     "cry": "İzleyenler: “Şşş! Konuşmuyoruz, izliyoruz!”"
    }
   ],
   "words": [
    "ağzı",
    "açık",
    "kalıyor."
   ],
   "decoys": [
    {
     "t": "kapısı",
     "err": "E_FORM",
     "why": "Kapı açık kalınca içeri rüzgâr girer! Deyimin kalıbı “ağzı açık kalmak”."
    },
    {
     "t": "çok şaşırıyor.",
     "err": "E_FLAT",
     "why": "Anlamı doğru ama cümle düz kaldı. Afişe deyimi kur."
    }
   ],
   "answer": [
    "Fil’in hamlelerini",
    "izleyenlerin",
    "ağzı",
    "açık",
    "kalıyor."
   ],
   "after": "Ağızlara kelebek girmemiş; herkes hayran kalmış.",
   "sourcePhase": "case",
   "idiom": "ağzı açık kalmak",
   "kernel": "Fil’in hamlelerini izleyenler çok şaşırıp hayran kalıyor.",
   "need": "ortuk"
  },
  "s067": {
   "key": "s067",
   "task": "067",
   "kind": "kur",
   "place": "Buluş Bahçesi",
   "who": "Arda",
   "reader": "Fuar konukları dinleyecek",
   "live": "kil",
   "liveText": "Kıla dokun, incecik yar!",
   "spots": [
    {
     "at": [
      59,
      38
     ],
     "tag": "büyüteçli program",
     "seen": "Program, kabuğun en küçük çizgisine bile tek tek bakıyor.",
     "stone": "Bu program",
     "proof": true
    },
    {
     "at": [
      10,
      42
     ],
     "tag": "tezgâhtaki kabuklar",
     "seen": "Tezgâhta çeşit çeşit deniz kabuğu var. Program bunların fotoğraflarını inceliyor.",
     "stone": "deniz kabuğu fotoğraflarına bakarken"
    },
    {
     "at": [
      80,
      49
     ],
     "tag": "elinde resim olan konuklar",
     "seen": "Konuklar kendi yaptıkları deniz resmini getirmiş.",
     "stone": "Bu konuklar",
     "err": "E_KERNEL",
     "why": "Konuklar resim getirmiş. En küçük çizgiyi inceleyen, program."
    }
   ],
   "cards": [
    {
     "idiom": "kılı kırk yarmak",
     "ok": true
    },
    {
     "err": "E_MISUSE",
     "idiom": "yerinde saymak",
     "why": "Bu kart hiç ilerleyememeyi anlatır. İletide dikkatli inceleme var.",
     "cry": "Program: “Saymıyorum, inceliyorum!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "iz bırakmak",
     "why": "Bu kart unutulmayan bir etkiyi anlatır. İletide dikkatli inceleme var.",
     "cry": "Program: “Masada iz bırakmam, çok temizimdir!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "ipe un sermek",
     "why": "Bu kart bahane bulmayı anlatır. Program ise işini dikkatle yapıyor.",
     "cry": "Program: “Un mu? Kabuklar toz olur!”"
    }
   ],
   "words": [
    "kılı",
    "kırk",
    "yarıyor."
   ],
   "decoys": [
    {
     "t": "otuz",
     "err": "E_FORM",
     "why": "Sayıyı değiştirme! Deyimin kalıbı “kılı kırk yarmak”."
    },
    {
     "t": "kesiyor.",
     "err": "E_FORM",
     "why": "Berber değiliz! Deyimin kalıbı “kılı kırk yarmak”."
    },
    {
     "t": "çok titiz davranıyor.",
     "err": "E_FLAT",
     "why": "Anlamı doğru ama cümle düz kaldı. Konuşmaya deyimi kur."
    }
   ],
   "answer": [
    "Bu program",
    "deniz kabuğu fotoğraflarına bakarken",
    "kılı",
    "kırk",
    "yarıyor."
   ],
   "after": "Ortada kıl yokmuş; program çok titizmiş.",
   "sourcePhase": "case",
   "idiom": "kılı kırk yarmak",
   "kernel": "Program deniz kabuğu fotoğraflarındaki en küçük çizgiyi bile dikkatle inceliyor.",
   "need": "ortuk"
  },
  "s036": {
   "key": "s036",
   "task": "036",
   "kind": "kur",
   "place": "Gözlem Tepesi",
   "who": "Gözlem kulübü",
   "reader": "Aileler davetiyede okuyacak",
   "live": "goz",
   "liveText": "Gözlere dokun, birer birer aç!",
   "spots": [
    {
     "at": [
      25,
      43
     ],
     "tag": "teleskop ve Gözcü",
     "seen": "Robot Gözcü, kulüple birlikte teleskobu hazırlamış.",
     "stone": "Gözcü ve kulübümüz,"
    },
    {
     "at": [
      34,
      20
     ],
     "tag": "yanan fenerler",
     "seen": "Fenerler yandı: perşembe akşamki gözlem gecesi hazır.",
     "stone": "perşembe akşamki gözlem gecesinde"
    },
    {
     "at": [
      67,
      40
     ],
     "tag": "kapıya bakan çocuklar",
     "seen": "Öne eğilmiş, kapıya bakıyorlar. Aileler gelsin diye sabırsızlanıyorlar!",
     "stone": "sizi",
     "proof": true
    }
   ],
   "cards": [
    {
     "idiom": "dört gözle beklemek",
     "ok": true
    },
    {
     "err": "E_MISUSE",
     "idiom": "kulak asmamak",
     "why": "Bu kart söyleneni önemsememeyi anlatır. Kulüp ise konuklarını çok istiyor.",
     "cry": "Kulüp: “Kulaklarımız kapıda, sizi bekliyoruz!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "havadan sudan konuşmak",
     "why": "Bu kart boş konuşmayı anlatır. İletide büyük bir istekle beklemek var.",
     "cry": "Kulüp: “Konuşmuyoruz, kapıya bakıyoruz!”"
    },
    {
     "err": "E_MISUSE",
     "idiom": "ipe un sermek",
     "why": "Bu kart bahane bulmayı anlatır. Kulüp ise her şeyi hazırlamış.",
     "cry": "Kulüp: “Un bitti, kurabiye yaptık!”"
    }
   ],
   "words": [
    "dört",
    "gözle",
    "bekliyor."
   ],
   "decoys": [
    {
     "t": "gözlükle",
     "err": "E_FORM",
     "why": "Gözlük takmaya gerek yok! Deyimin kalıbı “dört gözle beklemek”."
    },
    {
     "t": "büyük bir istekle",
     "err": "E_FLAT",
     "why": "Anlamı doğru ama davetiye düz kaldı. Ailelere sıcak bir söz için deyimi kur."
    },
    {
     "t": "kurabiyeleri",
     "err": "E_KERNEL",
     "why": "Kulüp kurabiyeleri değil, aileleri bekliyor."
    }
   ],
   "answer": [
    "Gözcü ve kulübümüz,",
    "perşembe akşamki gözlem gecesinde",
    "sizi",
    "dört",
    "gözle",
    "bekliyor."
   ],
   "accept": [
    [
     "Gözcü ve kulübümüz,",
     "sizi",
     "perşembe akşamki gözlem gecesinde",
     "dört",
     "gözle",
     "bekliyor."
    ]
   ],
   "after": "Kimsenin dört gözü yokmuş; sizi çok istiyorlarmış.",
   "sourcePhase": "transfer",
   "idiom": "dört gözle beklemek",
   "kernel": "Kulüp, perşembe akşamki gözlem gecesinde aileleri büyük bir istekle bekliyor.",
   "need": "ortuk"
  },
  "s006": {
   "key": "s006",
   "task": "006",
   "kind": "coz",
   "place": "Gözlem Tepesi",
   "who": "Nehir",
   "reader": "Jüri raporda okuyacak",
   "say": "Arda ile bütün hafta bu kapak için kafa yorduk!",
   "idiomText": "kafa yorduk",
   "harfi": "Kafanız koşu bandında mı yoruldu? Havlu getireyim mi?",
   "spots": [
    {
     "at": [
      30,
      44
     ],
     "tag": "çenesini tutan iki arkadaş",
     "seen": "Arda ile Nehir çizimlerine bakıyor, uzun uzun düşünüyor.",
     "stone": "Arda ile Nehir",
     "proof": true
    },
    {
     "at": [
      58,
      15
     ],
     "tag": "yedi lamba",
     "seen": "Yedi günün yedi lambası da yanmış: koca bir hafta geçmiş.",
     "stone": "bütün hafta"
    },
    {
     "at": [
      51,
      26
     ],
     "tag": "makinenin kapağı",
     "seen": "Sorun kapakta: Kedi onu kolayca açıyor.",
     "stone": "kapak sorunu üzerinde"
    },
    {
     "at": [
      84,
      58
     ],
     "tag": "patisini uzatan kedi",
     "seen": "Kedi Pamuk patisini uzatmış, mamasını bekliyor.",
     "stone": "Kedi Pamuk",
     "err": "E_KERNEL",
     "why": "Pamuk yalnız mamasını bekliyor. Düşünenler Arda ile Nehir."
    }
   ],
   "words": [
    "uzun uzun düşündü."
   ],
   "decoys": [
    {
     "t": "kafa yordu.",
     "err": "E_CONTEXT",
     "why": "Rapor bilgi verir, bu yüzden açık yazılır. Jüriye deyimi değil, ne yaptıklarını söyle."
    },
    {
     "t": "koşuya çıktı.",
     "err": "E_LITERAL",
     "why": "Koşu bandı yalnız Harfi’nin hayalinde vardı. Gerçekte masada oturuyorlar."
    }
   ],
   "answer": [
    "Arda ile Nehir",
    "bütün hafta",
    "kapak sorunu üzerinde",
    "uzun uzun düşündü."
   ],
   "accept": [
    [
     "Arda ile Nehir",
     "kapak sorunu üzerinde",
     "bütün hafta",
     "uzun uzun düşündü."
    ]
   ],
   "after": "Koşu yokmuş; bir hafta düşünmüşler. Jüri de anladı!",
   "sourcePhase": "transfer",
   "idiom": "kafa yormak",
   "kernel": "Arda ile Nehir bütün hafta kapak sorununu uzun uzun düşündü.",
   "need": "acik"
  },
  "s039": {
   "key": "s039",
   "task": "039",
   "kind": "coz",
   "place": "Gözlem Tepesi",
   "who": "Yarış afişi",
   "reader": "Harfi okuyacak",
   "say": "Çizgi Takipçileri Yarışının eli kulağında!",
   "idiomText": "eli kulağında",
   "harfi": "Yarışın kulağı mı var? Eli neden orada, ağrıyor mu?",
   "spots": [
    {
     "at": [
      43,
      52
     ],
     "tag": "yan yana robotlar",
     "seen": "Siyah çizgiyi izleyen robotlar yan yana duruyor.",
     "stone": "Robotların yarışının"
    },
    {
     "at": [
      50,
      14
     ],
     "tag": "başlangıç kapısı",
     "seen": "Hepsi kapının altında, başlangıç yerinde. Yarış daha başlamamış.",
     "stone": "başlamasına"
    },
    {
     "at": [
      85,
      38
     ],
     "tag": "bayraklı çocuk",
     "seen": "Bayrak kalkmak üzere, herkes nefesini tutmuş.",
     "stone": "çok az",
     "proof": true
    }
   ],
   "words": [
    "kaldı."
   ],
   "decoys": [
    {
     "t": "eli kulağında.",
     "err": "E_STILLFIG",
     "why": "Bu söz kalırsa Harfi yine kulak çizer. Harfi’ye açık söyle."
    },
    {
     "t": "kulağı ağrıyor.",
     "err": "E_LITERAL",
     "why": "Kulak da el de yalnız Harfi’nin hayalinde vardı. Kimsenin kulağı ağrımıyor."
    },
    {
     "t": "bitmesine",
     "err": "E_KERNEL",
     "why": "Yarış bitmiyor, daha başlamadı bile."
    }
   ],
   "answer": [
    "Robotların yarışının",
    "başlamasına",
    "çok az",
    "kaldı."
   ],
   "after": "Kulak yokmuş; yarış başlamak üzereymiş. Koşun!",
   "sourcePhase": "case",
   "idiom": "eli kulağında olmak",
   "kernel": "Çizgi izleyen robotların yarışının başlamasına çok az kaldı.",
   "need": "acik"
  }
 },
 "KESE": {
  "etekleri zil çalmak": "çok sevindiği için yerinde duramamak",
  "pabucu dama atılmak": "yeni çıkan bir şey yüzünden eski önemini yitirmek",
  "çığır açmak": "bir alanda yeni bir yol, yeni bir dönem başlatmak",
  "iz bırakmak": "unutulmayacak bir etki yapmak",
  "ter dökmek": "bir iş için çok emek harcamak",
  "ipe un sermek": "istemediği bir işi yapmamak için bahaneler bulmak",
  "havadan sudan konuşmak": "önemsiz, gelişigüzel konulardan söz etmek",
  "el ele vermek": "bir işi birlikte, yardımlaşarak yapmak",
  "kulak asmamak": "söyleneni önemsememek, dikkate almamak",
  "yerinde saymak": "hiç ilerleme gösterememek",
  "ağzı açık kalmak": "çok şaşırıp hayran kalmak",
  "kılı kırk yarmak": "en küçük ayrıntıya kadar titiz davranmak",
  "dört gözle beklemek": "bir şeyi büyük bir istekle beklemek",
  "kafa yormak": "bir konu üzerinde uzun uzun düşünmek",
  "eli kulağında olmak": "olmasına çok az kalmış olmak"
 },
 "ERROR_TO_LEVEL": {
  "E_LITERAL": "G06-03-04-L01",
  "E_STILLFIG": "G06-03-04-L01",
  "E_KERNEL": "G06-03-04-L01",
  "E_MISUSE": "G06-03-04-L02",
  "E_FORM": "G06-03-04-L02",
  "E_FLAT": "G06-03-04-L02",
  "E_ORDER": "G06-03-04-L02",
  "E_CONTEXT": "G06-03-04-L03"
 }
};
