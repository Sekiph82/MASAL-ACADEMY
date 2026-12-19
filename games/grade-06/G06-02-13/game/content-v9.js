window.PALACE_TASKS = [
  {
    "phase": "model",
    "name": "Uyuyan kapı",
    "goal": "Lâl içeride kaldı. Fenerden aynaya gelen ışık nereye seker? Kapıdaki elmasa ulaşan yolu bul.",
    "kind": "ray",
    "src": -50,
    "gate": 50,
    "start": 0,
    "lock": true,
    "hint": "Aynanın ortasından elmasa çiz. Sonra yüzeye dik bir çizgiyle iki ışının arasını böl.",
    "id": "AS-01",
    "levelId": "G06-02-13-L01",
    "outcome": "G6-FEN-18"
  },
  {
    "phase": "guided",
    "name": "Dönen kanat",
    "goal": "Kapı yer değiştirdi. Aynanın altın kanadını sürükle. Işığı sağdaki elmasa nasıl çevirirsin?",
    "kind": "ray",
    "src": -55,
    "gate": 35,
    "start": 10,
    "hint": "Aynaya dik çizgiye normal deriz. Onu fenerle elmasın tam arasına yönelt.",
    "id": "AS-02",
    "levelId": "G06-02-13-L02",
    "outcome": "G6-FEN-18"
  },
  {
    "phase": "guided_faded",
    "name": "Üçlü kilit",
    "goal": "Tek fener, üç elmas! Folyoyu elinle buruştur. Paralel gelen ışınların ne kadar yayılacağını çiz.",
    "kind": "foil",
    "src": -50,
    "gate": 50,
    "start": 0,
    "spread": 20,
    "hint": "İnişli çıkışlı yüzeyde küçük parçalar farklı yönlere bakar. Dış ışınları iki yan kilide uzat.",
    "id": "AS-03",
    "levelId": "G06-02-13-L03",
    "outcome": "G6-FEN-17"
  },
  {
    "phase": "diagnostic",
    "name": "Ters iz",
    "goal": "Lâl “Işık hep fenere döner” dedi. Onun pembe izini kendi çiziminle karşılaştır. Elmaslı kapıyı aç.",
    "kind": "ray",
    "src": 45,
    "gate": -35,
    "start": 0,
    "hint": "Geldiği yoldan dönmesi için ışık aynaya dik gelmeli. Burada iki yolun arasına normal çiz.",
    "id": "AS-04",
    "levelId": "G06-02-13-L04",
    "outcome": "G6-FEN-18"
  },
  {
    "phase": "independent",
    "name": "İkiz geçit",
    "goal": "İki geçidi yardımsız aç. Fenerin ve kilidin yerlerine bakıp aynayı, ışık yolunu ve dayanağını kur.",
    "kind": "ray",
    "pairs": [
      [
        -35,
        65
      ],
      [
        65,
        -45
      ],
      [
        -60,
        40
      ],
      [
        40,
        -70
      ],
      [
        -45,
        55
      ],
      [
        50,
        -40
      ]
    ],
    "hint": "Kilit yönü ile fener yönünün arasını iki eş parçaya bölen çizgiyi düşün.",
    "id": "AS-05",
    "levelId": "G06-02-13-L05",
    "outcome": "G6-FEN-18"
  },
  {
    "phase": "transfer",
    "name": "Sokağa açılan ayna",
    "kind": "lens",
    "goal": "Aynayı biçimlendir. Lâl’in görüntüsünün düz aynaya göre boyunu mor çerçeveyle tahmin et.",
    "uses": [
      "Kavşakta iki yan sokağı da görebilmelisin.",
      "Diş hekimi yakındaki ayrıntıyı büyük ve düz görmeli.",
      "Boy aynasında görüntü gerçek boyuyla aynı olmalı.",
      "Servis aracında geniş bir alanı görmen gerek.",
      "Yakındaki küçük deseni düz ve büyük incele.",
      "Dansçı duruşunu boyu değişmeden görmeli."
    ],
    "forms": [
      2,
      -2,
      0,
      2,
      -2,
      0
    ],
    "hint": "Dışa bombeli ayna daha geniş alan gösterir. İçe kavisli ayna yakındaki ayrıntıyı büyütebilir.",
    "id": "AS-06",
    "levelId": "G06-02-13-L06",
    "outcome": "G6-FEN-19"
  },
  {
    "phase": "exam",
    "kind": "paper",
    "name": "Sessiz çalışma",
    "goal": "Yansıma açısını derece olarak yaz. Ardından hangi çizgiye göre ölçtüğünü belirt.",
    "data": [
      40,
      65,
      25,
      35,
      55,
      20
    ],
    "hint": "",
    "id": "AS-07",
    "levelId": "G06-02-13-L07",
    "outcome": "G6-FEN-18"
  }
];
