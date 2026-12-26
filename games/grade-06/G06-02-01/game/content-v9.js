window.ORBIT_DATA = {
  "gameId": "G06-02-01",
  "version": "slice-2",
  "levels": [
    {
      "id": "G06-02-01-L01",
      "phase": "model",
      "title": "İlk uçuş",
      "n": 1
    },
    {
      "id": "G06-02-01-L02",
      "phase": "guided",
      "title": "Sessiz duraklar",
      "n": 2
    },
    {
      "id": "G06-02-01-L03",
      "phase": "partial",
      "title": "İnce halkalar",
      "n": 3
    },
    {
      "id": "G06-02-01-L04",
      "phase": "diagnostic",
      "title": "Bozuk harita",
      "n": 4
    },
    {
      "id": "G06-02-01-L05",
      "phase": "independent",
      "title": "Dönüş hattı",
      "n": 5
    },
    {
      "id": "G06-02-01-L06",
      "phase": "transfer",
      "title": "Bilim müzesi",
      "n": 6
    },
    {
      "id": "G06-02-01-L07",
      "phase": "exam",
      "title": "Bağımsız ölçüm",
      "n": 7
    },
    {
      "id": "G06-02-01-L08",
      "phase": "partial",
      "title": "Kural avı",
      "n": 8,
      "kind": "refute",
      "outcomeIds": [
        "G6-FEN-1"
      ]
    },
    {
      "id": "G06-02-01-L09",
      "phase": "diagnostic",
      "title": "Model atölyesi",
      "n": 9,
      "kind": "model",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "G06-02-01-L10",
      "phase": "partial",
      "title": "İki alan",
      "n": 10,
      "kind": "venn",
      "outcomeIds": [
        "G6-FEN-1"
      ]
    },
    {
      "id": "G06-02-01-L11",
      "phase": "diagnostic",
      "title": "Kayıp sonda",
      "n": 11,
      "kind": "mystery",
      "outcomeIds": [
        "G6-FEN-1"
      ]
    },
    {
      "id": "G06-02-01-L12",
      "phase": "partial",
      "title": "Kargo seferi",
      "n": 12,
      "kind": "route",
      "outcomeIds": [
        "G6-FEN-1"
      ]
    }
  ],
  "planets": [
    {
      "name": "Merkür",
      "model": "mercury",
      "distance": 1,
      "size": 1,
      "surface": "Karasal",
      "moon": "Uydusuz",
      "ring": "Halkasız",
      "light": 3,
      "diameter": 4900,
      "fact": "Güneş gören yüzü 430 °C’a ısınır, gecesi −180 °C’a düşer. Isıyı tutacak kalın bir atmosferi yok."
    },
    {
      "name": "Venüs",
      "model": "venus",
      "distance": 2,
      "size": 3,
      "surface": "Karasal",
      "moon": "Uydusuz",
      "ring": "Halkasız",
      "light": 6,
      "diameter": 12100,
      "fact": "Güneş’e Merkür’den uzak olduğu hâlde ondan sıcaktır. Kalın atmosferi ısıyı tutar."
    },
    {
      "name": "Dünya",
      "model": "earth",
      "distance": 3,
      "size": 4,
      "surface": "Karasal",
      "moon": "Uydulu",
      "ring": "Halkasız",
      "light": 8,
      "diameter": 12800,
      "fact": "Yüzeyinde sıvı su denizleri olduğunu bildiğimiz tek gezegen."
    },
    {
      "name": "Mars",
      "model": "mars",
      "distance": 4,
      "size": 2,
      "surface": "Karasal",
      "moon": "Uydulu",
      "ring": "Halkasız",
      "light": 13,
      "diameter": 6800,
      "fact": "Kırmızı rengi toprağındaki demir pasından gelir."
    },
    {
      "name": "Jüpiter",
      "model": "jupiter",
      "distance": 5,
      "size": 8,
      "surface": "Gazsal",
      "moon": "Uydulu",
      "ring": "Halkalı",
      "light": 43,
      "diameter": 143000,
      "fact": "Büyük Kırmızı Leke, Dünya’dan daha geniş bir fırtınadır."
    },
    {
      "name": "Satürn",
      "model": "saturn",
      "distance": 6,
      "size": 7,
      "surface": "Gazsal",
      "moon": "Uydulu",
      "ring": "Halkalı",
      "light": 80,
      "diameter": 120500,
      "fact": "Halkaları tek parça değildir. Sayısız buz ve kaya parçasından oluşur."
    },
    {
      "name": "Uranüs",
      "model": "uranus",
      "distance": 7,
      "size": 6,
      "surface": "Gazsal",
      "moon": "Uydulu",
      "ring": "Halkalı",
      "light": 160,
      "diameter": 51100,
      "fact": "Neredeyse yan yatmış durumda döner. Bu yüzden ince halkaları da dik görünür."
    },
    {
      "name": "Neptün",
      "model": "neptune",
      "distance": 8,
      "size": 5,
      "surface": "Gazsal",
      "moon": "Uydulu",
      "ring": "Halkalı",
      "light": 250,
      "diameter": 49500,
      "fact": "Güneş ışığı buraya yaklaşık dört saatte ulaşır. Gezegenlerdeki en hızlı rüzgârlardan bazıları buradadır."
    }
  ],
  "repairs": {
    "E_SURFACE": 1,
    "E_MOON": 2,
    "E_RING": 3,
    "E_DISTANCE": 4,
    "E_SIZE": 4,
    "E_METHOD": 1,
    "E_RULE": 8,
    "E_MODEL": 9,
    "E_GROUP": 10,
    "E_CLUE": 11,
    "E_ROUTE": 12,
    "E_PLAN": 12
  },
  "tasks": [
    {
      "id": "UK-11A",
      "levelId": "G06-02-01-L01",
      "phase": "model",
      "slot": 0,
      "variant": 0,
      "title": "Nereye inebiliriz?",
      "metric": "surface",
      "group": "Karasal",
      "goal": "Hangi gezegenlerde inebileceğimiz katı bir zemin var? Ada, Dünya ile Mars’ı seçti. Seçimi doğru mu, birlikte ölçelim.",
      "planets": [
        2,
        3,
        4
      ],
      "answer": [
        2,
        3
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-21A",
      "levelId": "G06-02-01-L02",
      "phase": "guided",
      "slot": 0,
      "variant": 0,
      "title": "Uydusu olmayanlar",
      "metric": "moon",
      "group": "Uydusuz",
      "goal": "Hangi gezegenlerin çevresinde dolanan bir doğal uydu YOK? Hepsini seç.",
      "planets": [
        0,
        1,
        3
      ],
      "answer": [
        0,
        1
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-21B",
      "levelId": "G06-02-01-L02",
      "phase": "guided",
      "slot": 0,
      "variant": 1,
      "title": "Uydusu olmayanlar",
      "metric": "moon",
      "group": "Uydusuz",
      "goal": "Hangi gezegenlerin çevresinde dolanan bir doğal uydu YOK? Hepsini seç.",
      "planets": [
        0,
        2,
        4
      ],
      "answer": [
        0
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-21C",
      "levelId": "G06-02-01-L02",
      "phase": "guided",
      "slot": 0,
      "variant": 2,
      "title": "Uydusu olmayanlar",
      "metric": "moon",
      "group": "Uydusuz",
      "goal": "Hangi gezegenlerin çevresinde dolanan bir doğal uydu YOK? Hepsini seç.",
      "planets": [
        1,
        2,
        6
      ],
      "answer": [
        1
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-31A",
      "levelId": "G06-02-01-L03",
      "phase": "guided_faded",
      "slot": 0,
      "variant": 0,
      "title": "Gizli halkalar",
      "metric": "ring",
      "group": "Halkalı",
      "goal": "Hangi gezegenlerin halkası VAR? Hepsini seç. Dikkat, bazı halkalar uzaktan görünmez.",
      "planets": [
        2,
        4,
        7
      ],
      "answer": [
        4,
        7
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-31B",
      "levelId": "G06-02-01-L03",
      "phase": "guided_faded",
      "slot": 0,
      "variant": 1,
      "title": "Gizli halkalar",
      "metric": "ring",
      "group": "Halkalı",
      "goal": "Hangi gezegenlerin halkası VAR? Hepsini seç. Dikkat, bazı halkalar uzaktan görünmez.",
      "planets": [
        3,
        5,
        6
      ],
      "answer": [
        5,
        6
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-31C",
      "levelId": "G06-02-01-L03",
      "phase": "guided_faded",
      "slot": 0,
      "variant": 2,
      "title": "Gizli halkalar",
      "metric": "ring",
      "group": "Halkalı",
      "goal": "Hangi gezegenlerin halkası VAR? Hepsini seç. Dikkat, bazı halkalar uzaktan görünmez.",
      "planets": [
        1,
        4,
        5
      ],
      "answer": [
        4,
        5
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-41A",
      "levelId": "G06-02-01-L04",
      "phase": "diagnostic",
      "slot": 0,
      "variant": 0,
      "title": "Karışmış sıra",
      "metric": "distance",
      "group": null,
      "goal": "Bilgisayar gezegenleri yanlış sıraya koymuş. Güneş’e en yakın olandan en uzak olana doğru sırala.",
      "planets": [
        3,
        2,
        4
      ],
      "answer": [
        2,
        3,
        4
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-41B",
      "levelId": "G06-02-01-L04",
      "phase": "diagnostic",
      "slot": 0,
      "variant": 1,
      "title": "Karışmış sıra",
      "metric": "distance",
      "group": null,
      "goal": "Bilgisayar gezegenleri yanlış sıraya koymuş. Güneş’e en yakın olandan en uzak olana doğru sırala.",
      "planets": [
        0,
        5,
        4
      ],
      "answer": [
        0,
        4,
        5
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-41C",
      "levelId": "G06-02-01-L04",
      "phase": "diagnostic",
      "slot": 0,
      "variant": 2,
      "title": "Karışmış sıra",
      "metric": "distance",
      "group": null,
      "goal": "Bilgisayar gezegenleri yanlış sıraya koymuş. Güneş’e en yakın olandan en uzak olana doğru sırala.",
      "planets": [
        2,
        7,
        6
      ],
      "answer": [
        2,
        6,
        7
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-51A",
      "levelId": "G06-02-01-L05",
      "phase": "independent",
      "slot": 0,
      "variant": 0,
      "title": "Uzay gemisi nereye inebilir?",
      "metric": "surface",
      "group": "Karasal",
      "goal": "Gemi yalnız katı zemine inebilir. Hangi gezegenlere inebilir? Hepsini seç.",
      "planets": [
        1,
        3,
        7
      ],
      "answer": [
        1,
        3
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-51B",
      "levelId": "G06-02-01-L05",
      "phase": "independent",
      "slot": 0,
      "variant": 1,
      "title": "Uzay gemisi nereye inebilir?",
      "metric": "surface",
      "group": "Karasal",
      "goal": "Gemi yalnız katı zemine inebilir. Hangi gezegenlere inebilir? Hepsini seç.",
      "planets": [
        0,
        4,
        6
      ],
      "answer": [
        0
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-51C",
      "levelId": "G06-02-01-L05",
      "phase": "independent",
      "slot": 0,
      "variant": 2,
      "title": "Uzay gemisi nereye inebilir?",
      "metric": "surface",
      "group": "Karasal",
      "goal": "Gemi yalnız katı zemine inebilir. Hangi gezegenlere inebilir? Hepsini seç.",
      "planets": [
        2,
        3,
        5
      ],
      "answer": [
        2,
        3
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-52A",
      "levelId": "G06-02-01-L05",
      "phase": "independent",
      "slot": 1,
      "variant": 0,
      "title": "Güneş’e yakınlık sırası",
      "metric": "distance",
      "group": null,
      "goal": "Gezegenleri Güneş’e en yakın olandan en uzak olana doğru sırala.",
      "planets": [
        7,
        4,
        1
      ],
      "answer": [
        1,
        4,
        7
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-52B",
      "levelId": "G06-02-01-L05",
      "phase": "independent",
      "slot": 1,
      "variant": 1,
      "title": "Güneş’e yakınlık sırası",
      "metric": "distance",
      "group": null,
      "goal": "Gezegenleri Güneş’e en yakın olandan en uzak olana doğru sırala.",
      "planets": [
        5,
        2,
        3
      ],
      "answer": [
        2,
        3,
        5
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-52C",
      "levelId": "G06-02-01-L05",
      "phase": "independent",
      "slot": 1,
      "variant": 2,
      "title": "Güneş’e yakınlık sırası",
      "metric": "distance",
      "group": null,
      "goal": "Gezegenleri Güneş’e en yakın olandan en uzak olana doğru sırala.",
      "planets": [
        6,
        3,
        0
      ],
      "answer": [
        0,
        3,
        6
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-61A",
      "levelId": "G06-02-01-L06",
      "phase": "transfer",
      "slot": 0,
      "variant": 0,
      "title": "Bilim müzesi",
      "metric": "size",
      "group": null,
      "goal": "Müzede gezegenleri soldan sağa, en küçükten en büyüğe doğru sırala.",
      "planets": [
        4,
        6,
        3
      ],
      "answer": [
        3,
        6,
        4
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-61B",
      "levelId": "G06-02-01-L06",
      "phase": "transfer",
      "slot": 0,
      "variant": 1,
      "title": "Bilim müzesi",
      "metric": "size",
      "group": null,
      "goal": "Müzede gezegenleri soldan sağa, en küçükten en büyüğe doğru sırala.",
      "planets": [
        5,
        2,
        7
      ],
      "answer": [
        2,
        7,
        5
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-61C",
      "levelId": "G06-02-01-L06",
      "phase": "transfer",
      "slot": 0,
      "variant": 2,
      "title": "Bilim müzesi",
      "metric": "size",
      "group": null,
      "goal": "Müzede gezegenleri soldan sağa, en küçükten en büyüğe doğru sırala.",
      "planets": [
        6,
        4,
        2
      ],
      "answer": [
        2,
        6,
        4
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-62A",
      "levelId": "G06-02-01-L06",
      "phase": "transfer",
      "slot": 1,
      "variant": 0,
      "title": "Gözlemevi",
      "metric": "moon",
      "group": "Uydulu",
      "goal": "Gözlemevi doğal uyduları inceleyecek. Hangi gezegenlerin çevresinde en az bir doğal uydu dolanır? Hepsini seç.",
      "planets": [
        0,
        2,
        5
      ],
      "answer": [
        2,
        5
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-62B",
      "levelId": "G06-02-01-L06",
      "phase": "transfer",
      "slot": 1,
      "variant": 1,
      "title": "Gözlemevi",
      "metric": "moon",
      "group": "Uydulu",
      "goal": "Gözlemevi doğal uyduları inceleyecek. Hangi gezegenlerin çevresinde en az bir doğal uydu dolanır? Hepsini seç.",
      "planets": [
        1,
        3,
        6
      ],
      "answer": [
        3,
        6
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-62C",
      "levelId": "G06-02-01-L06",
      "phase": "transfer",
      "slot": 1,
      "variant": 2,
      "title": "Gözlemevi",
      "metric": "moon",
      "group": "Uydulu",
      "goal": "Gözlemevi doğal uyduları inceleyecek. Hangi gezegenlerin çevresinde en az bir doğal uydu dolanır? Hepsini seç.",
      "planets": [
        0,
        1,
        7
      ],
      "answer": [
        7
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-71A",
      "levelId": "G06-02-01-L07",
      "phase": "exam",
      "slot": 0,
      "variant": 0,
      "title": "Halkası olmayanlar",
      "metric": "ring",
      "group": "Halkasız",
      "goal": "Tabloya bak. Hangi gezegenlerin halkası yok? Hepsini işaretle. Sonra tablonun hangi sütununa baktığını seç.",
      "planets": [
        1,
        4,
        6
      ],
      "answer": [
        1
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-71B",
      "levelId": "G06-02-01-L07",
      "phase": "exam",
      "slot": 0,
      "variant": 1,
      "title": "Halkası olmayanlar",
      "metric": "ring",
      "group": "Halkasız",
      "goal": "Tabloya bak. Hangi gezegenlerin halkası yok? Hepsini işaretle. Sonra tablonun hangi sütununa baktığını seç.",
      "planets": [
        2,
        3,
        7
      ],
      "answer": [
        2,
        3
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-71C",
      "levelId": "G06-02-01-L07",
      "phase": "exam",
      "slot": 0,
      "variant": 2,
      "title": "Halkası olmayanlar",
      "metric": "ring",
      "group": "Halkasız",
      "goal": "Tabloya bak. Hangi gezegenlerin halkası yok? Hepsini işaretle. Sonra tablonun hangi sütununa baktığını seç.",
      "planets": [
        0,
        4,
        5
      ],
      "answer": [
        0
      ],
      "act": "route",
      "obj": "planet",
      "does": "connect-contrast",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-72A",
      "levelId": "G06-02-01-L07",
      "phase": "exam",
      "slot": 1,
      "variant": 0,
      "title": "Güneş’e uzaklık sırası",
      "metric": "distance",
      "group": null,
      "goal": "Gezegenleri Güneş’e en yakın olandan en uzak olana doğru sırala. Sonra tablonun hangi sütununa baktığını seç.",
      "planets": [
        6,
        1,
        3
      ],
      "answer": [
        1,
        3,
        6
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-72B",
      "levelId": "G06-02-01-L07",
      "phase": "exam",
      "slot": 1,
      "variant": 1,
      "title": "Güneş’e uzaklık sırası",
      "metric": "distance",
      "group": null,
      "goal": "Gezegenleri Güneş’e en yakın olandan en uzak olana doğru sırala. Sonra tablonun hangi sütununa baktığını seç.",
      "planets": [
        4,
        7,
        2
      ],
      "answer": [
        2,
        4,
        7
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    },
    {
      "id": "UK-72C",
      "levelId": "G06-02-01-L07",
      "phase": "exam",
      "slot": 1,
      "variant": 2,
      "title": "Güneş’e uzaklık sırası",
      "metric": "distance",
      "group": null,
      "goal": "Gezegenleri Güneş’e en yakın olandan en uzak olana doğru sırala. Sonra tablonun hangi sütununa baktığını seç.",
      "planets": [
        5,
        2,
        1
      ],
      "answer": [
        1,
        2,
        5
      ],
      "act": "swap",
      "obj": "planet",
      "does": "order-extremes",
      "outcomeIds": [
        "G6-FEN-1",
        "G6-FEN-2"
      ],
      "source": "original_design"
    }
  ],
  "order": [
    1,
    2,
    3,
    8,
    4,
    9,
    10,
    12,
    5,
    11,
    6,
    7
  ],
  "missions": [
    {
      "id": "UK-801",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "moon",
      "must": "gas",
      "claim": "Doğal uydusu olan her gezegen gazsaldır.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-802",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "ring",
      "must": "gas",
      "claim": "Halkası olan her gezegen gazsaldır.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-803",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "far",
      "must": "big",
      "claim": "Güneş’e Dünya’dan uzak olan her gezegen Dünya’dan büyüktür.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-804",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "gas",
      "must": "big",
      "claim": "Gazsal gezegenlerin hepsi Dünya’dan büyüktür.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-805",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "rocky",
      "must": "moon",
      "claim": "Karasal gezegenlerin hepsinin doğal uydusu vardır.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-806",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "nomoon",
      "must": "rocky",
      "claim": "Doğal uydusu olmayan her gezegen karasaldır.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-807",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "all",
      "must": "innerSmaller",
      "claim": "Her gezegen, Güneş tarafındaki komşusundan büyüktür.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-808",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "near",
      "must": "nomoon",
      "claim": "Güneş’e Dünya’dan yakın gezegenlerin doğal uydusu yoktur.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-809",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "rockyNotMars",
      "must": "bigMars",
      "claim": "Mars dışındaki karasal gezegenlerin hepsi Mars’tan büyüktür.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-810",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "gas",
      "must": "moon",
      "claim": "Her gazsal gezegenin en az bir doğal uydusu vardır.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-811",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "nearMars",
      "must": "smallMars",
      "claim": "Güneş’e Mars’tan yakın her gezegen Mars’tan küçüktür.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-812",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "far",
      "must": "gas",
      "claim": "Güneş’e Dünya’dan uzak gezegenlerin hepsi gazsaldır.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-813",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "gasNotSaturn",
      "must": "smallSaturn",
      "claim": "Satürn dışındaki gazsal gezegenlerin hepsi Satürn’den küçüktür.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-814",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "small",
      "must": "nomoon",
      "claim": "Dünya’dan küçük hiçbir gezegenin doğal uydusu yoktur.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-815",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "rocky",
      "must": "nomoon",
      "claim": "Karasal gezegenlerin hiçbirinin doğal uydusu yoktur.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-816",
      "levelId": "G06-02-01-L08",
      "kind": "refute",
      "source": "original_design",
      "title": "Kuralı boz",
      "who": "gas",
      "must": "shrinks",
      "claim": "Gazsal gezegenlerde Güneş’ten uzaklaştıkça çap küçülür.",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Kuralı bozan gezegeni bul ve ateş et. Bozan yoksa “Kural sağlam” de."
    },
    {
      "id": "UK-901",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Müze modeli",
      "flaw": "neighbors",
      "start": {
        "center": "sun",
        "slots": [
          "venus",
          "mercury",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "s0",
          "s1"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-902",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Sınıf modeli",
      "flaw": "acrossBelt",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "jupiter",
          "mars",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "s3",
          "s4"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-903",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Koridor modeli",
      "flaw": "outer",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "neptune",
          "uranus"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "s6",
          "s7"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-904",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Kulüp modeli",
      "flaw": "center",
      "start": {
        "center": "earth",
        "slots": [
          "mercury",
          "venus",
          "sun",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "center",
          "s2"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-905",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Kütüphane modeli",
      "flaw": "beltInner",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 2,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "belt",
          "gap3"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-906",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Sergi modeli",
      "flaw": "beltOuter",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 4,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "belt",
          "gap3"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-907",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Poster modeli",
      "flaw": "extra",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune",
          "pluto"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "remove",
          "s8"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-908",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Masa modeli",
      "flaw": "missing",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": [
          "pluto",
          "mars"
        ]
      },
      "fix": [
        [
          "swap",
          "t-mars",
          "s3"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-909",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Tavan modeli",
      "flaw": "missingTwo",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": [
          "uranus",
          "venus"
        ]
      },
      "fix": [
        [
          "swap",
          "t-venus",
          "s1"
        ],
        [
          "swap",
          "t-uranus",
          "s6"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-910",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Bahçe modeli",
      "flaw": "moonSun",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": "own",
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "moon",
          "s2"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-911",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Atölye modeli",
      "flaw": "moonWrong",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 1,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "swap",
          "moon",
          "s2"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-912",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Kamp modeli",
      "flaw": "ringWrong",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          3
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [
        [
          "ring",
          "s3",
          "s5"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-913",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Panayır modeli",
      "flaw": "sizes",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {
          "venus": "jupiter",
          "jupiter": "venus"
        },
        "tray": []
      },
      "fix": [
        [
          "size",
          "s1",
          "s4"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-914",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Sahne modeli",
      "flaw": "sunSize",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {
          "sun": "jupiter",
          "jupiter": "sun"
        },
        "tray": []
      },
      "fix": [
        [
          "size",
          "center",
          "s4"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-915",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Gözlemevi modeli",
      "flaw": "none",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": []
      },
      "fix": [],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-916",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Vitrin modeli",
      "flaw": "noSun",
      "start": {
        "center": "",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "neptune"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": [
          "moonball",
          "sun"
        ]
      },
      "fix": [
        [
          "swap",
          "t-sun",
          "center"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-917",
      "levelId": "G06-02-01-L09",
      "kind": "model",
      "source": "original_design",
      "title": "Ekran modeli",
      "flaw": "impostor",
      "start": {
        "center": "sun",
        "slots": [
          "mercury",
          "venus",
          "earth",
          "mars",
          "jupiter",
          "saturn",
          "uranus",
          "pluto"
        ],
        "belt": 3,
        "moon": 2,
        "ring": [
          5
        ],
        "sizes": {},
        "tray": [
          "neptune"
        ]
      },
      "fix": [
        [
          "swap",
          "t-neptune",
          "s7"
        ]
      ],
      "goal": "Ada’nın Güneş sistemi modelini denetle. Yanlış varsa doğru işlemi seçip parçalara dokun. Her şey yerindeyse “Model doğru” de.",
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-1001",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "İki alan",
      "a": "rocky",
      "b": "moon",
      "planets": [
        0,
        1,
        2,
        3,
        4
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "place",
      "goal": "Her gezegeni ait olduğu yere koy. İki alana birden uyan ortaya, hiçbirine uymayan dışarıya gider. Bitince alanları kilitle."
    },
    {
      "id": "UK-1002",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "İki alan",
      "a": "far",
      "b": "rocky",
      "planets": [
        0,
        1,
        3,
        4,
        7
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "place",
      "goal": "Her gezegeni ait olduğu yere koy. İki alana birden uyan ortaya, hiçbirine uymayan dışarıya gider. Bitince alanları kilitle."
    },
    {
      "id": "UK-1003",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "Silinmiş etiketler",
      "a": "moon",
      "b": "near",
      "planets": [
        0,
        1,
        4,
        3,
        5
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "label",
      "options": [
        "moon",
        "near",
        "rocky",
        "big",
        "ring"
      ],
      "goal": "Gezegenler yerleşmiş ama alanların adı silinmiş. İki alana da doğru adı takıp kilitle."
    },
    {
      "id": "UK-1004",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "İki alan",
      "a": "ring",
      "b": "big",
      "planets": [
        3,
        1,
        4,
        6,
        5
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "place",
      "goal": "Her gezegeni ait olduğu yere koy. İki alana birden uyan ortaya, hiçbirine uymayan dışarıya gider. Bitince alanları kilitle."
    },
    {
      "id": "UK-1005",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "Silinmiş etiketler",
      "a": "rocky",
      "b": "far",
      "planets": [
        0,
        1,
        3,
        5,
        7
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "label",
      "options": [
        "rocky",
        "far",
        "big",
        "ring",
        "nomoon"
      ],
      "goal": "Gezegenler yerleşmiş ama alanların adı silinmiş. İki alana da doğru adı takıp kilitle."
    },
    {
      "id": "UK-1006",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "İki alan",
      "a": "rocky",
      "b": "ring",
      "planets": [
        0,
        3,
        5,
        7,
        1
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "place",
      "goal": "Her gezegeni ait olduğu yere koy. İki alana birden uyan ortaya, hiçbirine uymayan dışarıya gider. Bitince alanları kilitle."
    },
    {
      "id": "UK-1007",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "İki alan",
      "a": "nomoon",
      "b": "small",
      "planets": [
        0,
        1,
        3,
        5,
        4
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "place",
      "goal": "Her gezegeni ait olduğu yere koy. İki alana birden uyan ortaya, hiçbirine uymayan dışarıya gider. Bitince alanları kilitle."
    },
    {
      "id": "UK-1008",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "Silinmiş etiketler",
      "a": "small",
      "b": "near",
      "planets": [
        0,
        1,
        4,
        3,
        6
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "label",
      "options": [
        "small",
        "near",
        "moon",
        "big",
        "ring"
      ],
      "goal": "Gezegenler yerleşmiş ama alanların adı silinmiş. İki alana da doğru adı takıp kilitle."
    },
    {
      "id": "UK-1009",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "İki alan",
      "a": "moon",
      "b": "near",
      "planets": [
        0,
        4,
        3,
        6,
        1
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "place",
      "goal": "Her gezegeni ait olduğu yere koy. İki alana birden uyan ortaya, hiçbirine uymayan dışarıya gider. Bitince alanları kilitle."
    },
    {
      "id": "UK-1010",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "Silinmiş etiketler",
      "a": "small",
      "b": "moon",
      "planets": [
        0,
        3,
        4,
        5,
        1
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "label",
      "options": [
        "small",
        "moon",
        "big",
        "ring",
        "nomoon"
      ],
      "goal": "Gezegenler yerleşmiş ama alanların adı silinmiş. İki alana da doğru adı takıp kilitle."
    },
    {
      "id": "UK-1011",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "İki alan",
      "a": "gas",
      "b": "moon",
      "planets": [
        1,
        3,
        5,
        7,
        0
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "place",
      "goal": "Her gezegeni ait olduğu yere koy. İki alana birden uyan ortaya, hiçbirine uymayan dışarıya gider. Bitince alanları kilitle."
    },
    {
      "id": "UK-1012",
      "levelId": "G06-02-01-L10",
      "kind": "venn",
      "source": "original_design",
      "title": "Silinmiş etiketler",
      "a": "big",
      "b": "far",
      "planets": [
        0,
        1,
        3,
        4,
        6
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "mode": "label",
      "options": [
        "big",
        "far",
        "near",
        "nomoon",
        "rocky"
      ],
      "goal": "Gezegenler yerleşmiş ama alanların adı silinmiş. İki alana da doğru adı takıp kilitle."
    },
    {
      "id": "UK-1101",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 5,
      "off": [],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1102",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 1,
      "off": [
        "surface"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1103",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 3,
      "off": [
        "distance"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1104",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 0,
      "off": [
        "size"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1105",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 6,
      "off": [
        "moon"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1106",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 2,
      "off": [
        "ring",
        "surface"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1107",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 4,
      "off": [
        "size",
        "ring"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1108",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 7,
      "off": [
        "moon",
        "surface"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1109",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 1,
      "off": [
        "distance",
        "ring"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1110",
      "levelId": "G06-02-01-L11",
      "kind": "mystery",
      "source": "original_design",
      "title": "Kayıp sonda",
      "target": 3,
      "off": [
        "moon",
        "ring"
      ],
      "scans": 4,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "goal": "Sondamız bilinmeyen bir gezegenin yanından sinyal veriyor. En çok 4 ölçüm yap, uymayan gezegenleri ele, tek şüpheli kalınca sondayı geri çağır."
    },
    {
      "id": "UK-1201",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "İlk sefer",
      "goal": "Her sandığın işine yarayacağı gezegeni bul, rotanı kur.",
      "twist": null,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "variants": [
        {
          "crates": [
            {
              "art": "rover",
              "title": "Gezgin",
              "need": "Tekerlekli araç: basacak sert zemin ister.",
              "rules": [
                "solid"
              ]
            },
            {
              "art": "ringprobe",
              "title": "Halka sondası",
              "need": "Halkaların arasından geçip ölçecek.",
              "rules": [
                "ring"
              ]
            }
          ],
          "angles": [
            135,
            217,
            40,
            307,
            96,
            260,
            212,
            318
          ],
          "budget": 39
        },
        {
          "crates": [
            {
              "art": "diver",
              "title": "Gaz sondası",
              "need": "Sert zemini olmayan bir gezegenin içine dalacak.",
              "rules": [
                "gas"
              ]
            },
            {
              "art": "telescope",
              "title": "Gece teleskobu",
              "need": "Sert zemin ve uydusuz bir gökyüzü ister.",
              "rules": [
                "solid",
                "nomoon"
              ]
            }
          ],
          "angles": [
            133,
            23,
            183,
            225,
            90,
            68,
            3,
            321
          ],
          "budget": 33
        },
        {
          "crates": [
            {
              "art": "camera",
              "title": "Ay kamerası",
              "need": "Bir gezegenin doğal uydusuna konacak.",
              "rules": [
                "moon"
              ]
            },
            {
              "art": "panel",
              "title": "Güneş paneli",
              "need": "Güneş’e en yakın gezegende çalışacak.",
              "rules": [
                "sunniest"
              ]
            }
          ],
          "angles": [
            138,
            19,
            198,
            247,
            62,
            180,
            289,
            306
          ],
          "budget": 33
        }
      ]
    },
    {
      "id": "UK-1202",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Tek iskele",
      "goal": "Her gezegende yalnız bir sandıklık iskele var.",
      "twist": null,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "variants": [
        {
          "crates": [
            {
              "art": "rover",
              "title": "Gezgin",
              "need": "Tekerlekli araç: basacak sert zemin ister.",
              "rules": [
                "solid"
              ]
            },
            {
              "art": "telescope",
              "title": "Ay gözlemcisi",
              "need": "Sert zeminde durup bir doğal uyduyu izleyecek.",
              "rules": [
                "solid",
                "moon"
              ]
            },
            {
              "art": "diver",
              "title": "Gaz sondası",
              "need": "Sert zemini olmayan bir gezegenin içine dalacak.",
              "rules": [
                "gas"
              ]
            }
          ],
          "angles": [
            132,
            46,
            5,
            319,
            220,
            74,
            345,
            208
          ],
          "budget": 46
        },
        {
          "crates": [
            {
              "art": "station",
              "title": "Kuşak istasyonu",
              "need": "Asteroit kuşağının hemen dışındaki gezegende duracak.",
              "rules": [
                "beltnext"
              ]
            },
            {
              "art": "station",
              "title": "İkinci dev istasyonu",
              "need": "Büyüklükte ikinci sıradaki gezegene gidecek.",
              "rules": [
                "second"
              ]
            },
            {
              "art": "ringprobe",
              "title": "Halka sondası",
              "need": "Halkaların arasından geçip ölçecek.",
              "rules": [
                "ring"
              ]
            }
          ],
          "angles": [
            133,
            219,
            338,
            24,
            161,
            71,
            242,
            330
          ],
          "budget": 111
        },
        {
          "crates": [
            {
              "art": "rover",
              "title": "Gezgin",
              "need": "Tekerlekli araç: basacak sert zemin ister.",
              "rules": [
                "solid"
              ]
            },
            {
              "art": "panel",
              "title": "Güneş paneli",
              "need": "Güneş’e en yakın gezegende çalışacak.",
              "rules": [
                "sunniest"
              ]
            },
            {
              "art": "telescope",
              "title": "Gece teleskobu",
              "need": "Sert zemin ve uydusuz bir gökyüzü ister.",
              "rules": [
                "solid",
                "nomoon"
              ]
            }
          ],
          "angles": [
            133,
            40,
            358,
            180,
            296,
            341,
            264,
            235
          ],
          "budget": 58
        }
      ]
    },
    {
      "id": "UK-1204",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Tek geçiş izni",
      "goal": "Asteroit kuşağının öbür yanına yalnız bir kez geçme iznin var.",
      "twist": "permit",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "variants": [
        {
          "crates": [
            {
              "art": "rover",
              "title": "Gezgin",
              "need": "Tekerlekli araç: basacak sert zemin ister.",
              "rules": [
                "solid"
              ]
            },
            {
              "art": "ringprobe",
              "title": "Halka sondası",
              "need": "Halkaların arasından geçip ölçecek.",
              "rules": [
                "ring"
              ]
            },
            {
              "art": "lander",
              "title": "Minik iniş aracı",
              "need": "Ayakları en küçük gezegene göre yapıldı.",
              "rules": [
                "smallest"
              ]
            }
          ],
          "angles": [
            135,
            333,
            218,
            4,
            288,
            68,
            23,
            132
          ],
          "budget": 72
        },
        {
          "crates": [
            {
              "art": "diver",
              "title": "Gaz sondası",
              "need": "Sert zemini olmayan bir gezegenin içine dalacak.",
              "rules": [
                "gas"
              ]
            },
            {
              "art": "thermometer",
              "title": "Isı ölçer",
              "need": "En sıcak gezegeni ölçecek.",
              "rules": [
                "hottest"
              ]
            },
            {
              "art": "camera",
              "title": "Ay kamerası",
              "need": "Bir gezegenin doğal uydusuna konacak.",
              "rules": [
                "moon"
              ]
            }
          ],
          "angles": [
            138,
            49,
            216,
            259,
            140,
            64,
            235,
            315
          ],
          "budget": 76
        },
        {
          "crates": [
            {
              "art": "telescope",
              "title": "Gece teleskobu",
              "need": "Sert zemin ve uydusuz bir gökyüzü ister.",
              "rules": [
                "solid",
                "nomoon"
              ]
            },
            {
              "art": "antenna",
              "title": "Sınır feneri",
              "need": "Güneş’e en uzak gezegende yanacak.",
              "rules": [
                "farthest"
              ]
            },
            {
              "art": "station",
              "title": "İkinci dev istasyonu",
              "need": "Büyüklükte ikinci sıradaki gezegene gidecek.",
              "rules": [
                "second"
              ]
            }
          ],
          "angles": [
            137,
            345,
            230,
            47,
            12,
            328,
            263,
            226
          ],
          "budget": 169
        }
      ]
    },
    {
      "id": "UK-1205",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Soğuk yük",
      "goal": "Buz varken soğutucu, Dünya yörüngesinin içine yetmez.",
      "twist": "melt",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "variants": [
        {
          "crates": [
            {
              "art": "icebox",
              "title": "Buz deneyi",
              "need": "Güneş’e en uzak gezegende incelenecek.",
              "rules": [
                "farthest"
              ],
              "ice": true
            },
            {
              "art": "thermometer",
              "title": "Isı ölçer",
              "need": "En sıcak gezegeni ölçecek.",
              "rules": [
                "hottest"
              ]
            },
            {
              "art": "rover",
              "title": "Gezgin",
              "need": "Tekerlekli araç: basacak sert zemin ister.",
              "rules": [
                "solid"
              ]
            }
          ],
          "angles": [
            134,
            35,
            331,
            107,
            267,
            228,
            194,
            324
          ],
          "budget": 97
        },
        {
          "crates": [
            {
              "art": "icebox",
              "title": "Buz deneyi",
              "need": "Büyüklükte ikinci gezegende incelenecek.",
              "rules": [
                "second"
              ],
              "ice": true
            },
            {
              "art": "telescope",
              "title": "Gece teleskobu",
              "need": "Sert zemin ve uydusuz bir gökyüzü ister.",
              "rules": [
                "solid",
                "nomoon"
              ]
            },
            {
              "art": "camera",
              "title": "Ay kamerası",
              "need": "Bir gezegenin doğal uydusuna konacak.",
              "rules": [
                "moon"
              ]
            }
          ],
          "angles": [
            133,
            325,
            44,
            157,
            202,
            4,
            248,
            335
          ],
          "budget": 88
        },
        {
          "crates": [
            {
              "art": "icebox",
              "title": "Buz deneyi",
              "need": "En büyük gezegenin yanında incelenecek.",
              "rules": [
                "biggest"
              ],
              "ice": true
            },
            {
              "art": "panel",
              "title": "Güneş paneli",
              "need": "Güneş’e en yakın gezegende çalışacak.",
              "rules": [
                "sunniest"
              ]
            },
            {
              "art": "ringprobe",
              "title": "Halka sondası",
              "need": "Halkaların arasından geçip ölçecek.",
              "rules": [
                "ring"
              ]
            }
          ],
          "angles": [
            135,
            43,
            195,
            14,
            145,
            252,
            208,
            330
          ],
          "budget": 71
        }
      ]
    },
    {
      "id": "UK-1206",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Önce numune",
      "goal": "Numuneyi önce al, sonra teslim yerine götür.",
      "twist": null,
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "variants": [
        {
          "crates": [
            {
              "art": "sampler",
              "title": "Halka numunesi",
              "need": "Buz ve kaya parçalarından oluşan parlak halkadan alınır; sert zeminde incelenir.",
              "rules": [
                "solid"
              ],
              "pick": "icering"
            },
            {
              "art": "diver",
              "title": "Gaz sondası",
              "need": "Sert zemini olmayan bir gezegenin içine dalacak.",
              "rules": [
                "gas"
              ]
            }
          ],
          "angles": [
            135,
            49,
            6,
            118,
            207,
            145,
            343,
            315
          ],
          "budget": 98
        },
        {
          "crates": [
            {
              "art": "sampler",
              "title": "Toprak numunesi",
              "need": "Uydusu olan karasal gezegenden alınır; en büyük gezegenin yanında incelenir.",
              "rules": [
                "biggest"
              ],
              "pick": "observer"
            },
            {
              "art": "telescope",
              "title": "Gece teleskobu",
              "need": "Sert zemin ve uydusuz bir gökyüzü ister.",
              "rules": [
                "solid",
                "nomoon"
              ]
            }
          ],
          "angles": [
            133,
            2,
            66,
            231,
            167,
            273,
            349,
            226
          ],
          "budget": 60
        },
        {
          "crates": [
            {
              "art": "sampler",
              "title": "Gaz numunesi",
              "need": "Bir gaz devinden alınır; Güneş’e en yakın gezegende incelenir.",
              "rules": [
                "sunniest"
              ],
              "pick": "gas"
            },
            {
              "art": "telescope",
              "title": "Ay gözlemcisi",
              "need": "Sert zeminde durup bir doğal uyduyu izleyecek.",
              "rules": [
                "solid",
                "moon"
              ]
            }
          ],
          "angles": [
            135,
            49,
            235,
            269,
            101,
            155,
            189,
            236
          ],
          "budget": 62
        }
      ]
    },
    {
      "id": "UK-1207",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Gidiş dönüş",
      "goal": "Teslimattan sonra Dünya’ya dönecek yakıtı da sakla.",
      "twist": "return",
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "variants": [
        {
          "crates": [
            {
              "art": "antenna",
              "title": "Dev anten",
              "need": "En büyük gezegenin yanında çalışacak.",
              "rules": [
                "biggest"
              ]
            },
            {
              "art": "lander",
              "title": "Minik iniş aracı",
              "need": "Ayakları en küçük gezegene göre yapıldı.",
              "rules": [
                "smallest"
              ]
            },
            {
              "art": "camera",
              "title": "Ay kamerası",
              "need": "Bir gezegenin doğal uydusuna konacak.",
              "rules": [
                "moon"
              ]
            }
          ],
          "angles": [
            134,
            17,
            306,
            91,
            62,
            10,
            256,
            309
          ],
          "budget": 75
        },
        {
          "crates": [
            {
              "art": "diver",
              "title": "Gaz sondası",
              "need": "Sert zemini olmayan bir gezegenin içine dalacak.",
              "rules": [
                "gas"
              ]
            },
            {
              "art": "thermometer",
              "title": "Isı ölçer",
              "need": "En sıcak gezegeni ölçecek.",
              "rules": [
                "hottest"
              ]
            },
            {
              "art": "telescope",
              "title": "Gece teleskobu",
              "need": "Sert zemin ve uydusuz bir gökyüzü ister.",
              "rules": [
                "solid",
                "nomoon"
              ]
            }
          ],
          "angles": [
            137,
            349,
            206,
            76,
            348,
            280,
            190,
            240
          ],
          "budget": 88
        },
        {
          "crates": [
            {
              "art": "station",
              "title": "İkinci dev istasyonu",
              "need": "Büyüklükte ikinci sıradaki gezegene gidecek.",
              "rules": [
                "second"
              ]
            },
            {
              "art": "telescope",
              "title": "Gece teleskobu",
              "need": "Sert zemin ve uydusuz bir gökyüzü ister.",
              "rules": [
                "solid",
                "nomoon"
              ]
            },
            {
              "art": "antenna",
              "title": "Sınır feneri",
              "need": "Güneş’e en uzak gezegende yanacak.",
              "rules": [
                "farthest"
              ]
            }
          ],
          "angles": [
            134,
            1,
            72,
            217,
            108,
            311,
            268,
            238
          ],
          "budget": 130
        }
      ]
    }
  ]
};
