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
    },
    {
      "id": "G06-02-01-L13",
      "phase": "partial",
      "title": "Sapanla kur",
      "n": 13,
      "kind": "sling",
      "draft": true,
      "outcomeIds": [
        "G6-FEN-2"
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
    "E_PLAN": 12,
    "E_SLING": 9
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
      "id": "US-1301",
      "levelId": "G06-02-01-L13",
      "kind": "sling",
      "source": "original_design",
      "title": "Eksik üç gezegen",
      "goal": "Üç gezegenin adı ve yeri silindi. Her birini sapanla kendi boş yörüngesine yerleştir.",
      "missing": [
        3,
        4,
        6
      ],
      "layouts": [
        {
          "tray": [
            6,
            3,
            4
          ],
          "angles": [
            136,
            58,
            225,
            null,
            null,
            169,
            null,
            313
          ]
        },
        {
          "tray": [
            4,
            6,
            3
          ],
          "angles": [
            132,
            217,
            47,
            null,
            null,
            288,
            null,
            211
          ]
        },
        {
          "tray": [
            3,
            4,
            6
          ],
          "angles": [
            135,
            217,
            48,
            null,
            null,
            145,
            null,
            46
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-2"
      ]
    },
    {
      "id": "UK-1201",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "İlk sefer",
      "goal": "İki sandığı ihtiyacına uyan gezegene ulaştır.",
      "twist": null,
      "crates": [
        {
          "art": "rover",
          "title": "Gezgin",
          "need": "Tekerlekli araç: sert zemin ister.",
          "rules": [
            "solid"
          ]
        },
        {
          "art": "probe",
          "title": "Halka sondası",
          "need": "Halkaların arasından geçip ölçecek.",
          "rules": [
            "ring"
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          135,
          52,
          308,
          252,
          131,
          5,
          283,
          206
        ],
        [
          138,
          43,
          340,
          259,
          147,
          339,
          195,
          238
        ],
        [
          133,
          43,
          225,
          135,
          360,
          311,
          266,
          208
        ]
      ],
      "budget": [
        37,
        44,
        44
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
      "crates": [
        {
          "art": "rover",
          "title": "Gezgin",
          "need": "Tekerlekli araç: sert zemin ister.",
          "rules": [
            "solid"
          ]
        },
        {
          "art": "camera",
          "title": "Ay gözlemcisi",
          "need": "Sert zeminden bir doğal uyduyu izleyecek.",
          "rules": [
            "solid",
            "moon"
          ]
        },
        {
          "art": "balloon",
          "title": "Ölçüm balonu",
          "need": "Yere inmez, gazın içinde süzülür.",
          "rules": [
            "gas"
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          138,
          323,
          74,
          24,
          179,
          232,
          136,
          318
        ],
        [
          135,
          341,
          209,
          30,
          93,
          283,
          337,
          228
        ],
        [
          138,
          324,
          48,
          101,
          235,
          188,
          6,
          224
        ]
      ],
      "budget": [
        74,
        68,
        65
      ]
    },
    {
      "id": "UK-1203",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Az yakıt",
      "goal": "Yakıt ancak iyi bir sıraya yeter.",
      "twist": null,
      "crates": [
        {
          "art": "balloon",
          "title": "Ölçüm balonu",
          "need": "Yere inmez, gazın içinde süzülür.",
          "rules": [
            "gas"
          ]
        },
        {
          "art": "panel",
          "title": "Güneş paneli",
          "need": "En güçlü güneş ışığını ister.",
          "rules": [
            "sunniest"
          ]
        },
        {
          "art": "camera",
          "title": "Ay kamerası",
          "need": "Bir doğal uyduya konacak.",
          "rules": [
            "moon"
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          139,
          10,
          219,
          109,
          4,
          277,
          246,
          224
        ],
        [
          135,
          53,
          315,
          237,
          4,
          131,
          310,
          204
        ],
        [
          133,
          34,
          231,
          279,
          111,
          218,
          301,
          323
        ]
      ],
      "budget": [
        48,
        69,
        52
      ]
    },
    {
      "id": "UK-1204",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Tek kalkan",
      "goal": "Kalkan asteroit kuşağını yalnız bir kez geçer.",
      "twist": "shield",
      "crates": [
        {
          "art": "rover",
          "title": "Gezgin",
          "need": "Tekerlekli araç: sert zemin ister.",
          "rules": [
            "solid"
          ]
        },
        {
          "art": "probe",
          "title": "Halka sondası",
          "need": "Halkaların arasından geçip ölçecek.",
          "rules": [
            "ring"
          ]
        },
        {
          "art": "panel",
          "title": "Güneş paneli",
          "need": "En güçlü güneş ışığını ister.",
          "rules": [
            "sunniest"
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          139,
          358,
          220,
          57,
          89,
          326,
          269,
          235
        ],
        [
          133,
          347,
          55,
          154,
          329,
          179,
          239,
          334
        ],
        [
          133,
          214,
          9,
          143,
          69,
          336,
          188,
          297
        ]
      ],
      "budget": [
        76,
        76,
        97
      ]
    },
    {
      "id": "UK-1205",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Eriyen buz",
      "goal": "Buz, Dünya yörüngesinin içine girerse erir.",
      "twist": "melt",
      "crates": [
        {
          "art": "panel",
          "title": "Güneş paneli",
          "need": "En güçlü güneş ışığını ister.",
          "rules": [
            "sunniest"
          ]
        },
        {
          "art": "rover",
          "title": "Gezgin",
          "need": "Tekerlekli araç: sert zemin ister.",
          "rules": [
            "solid"
          ]
        },
        {
          "art": "ice",
          "title": "Buz deneyi",
          "need": "Güneş’ten en uzak gezegene gidecek.",
          "rules": [
            "farthest"
          ],
          "ice": true
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          134,
          26,
          197,
          82,
          265,
          192,
          328,
          232
        ],
        [
          135,
          335,
          50,
          207,
          286,
          125,
          239,
          328
        ],
        [
          133,
          329,
          231,
          36,
          199,
          293,
          169,
          229
        ]
      ],
      "budget": [
        85,
        111,
        98
      ]
    },
    {
      "id": "UK-1206",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Önce numune",
      "goal": "Numuneyi önce topla, sonra laboratuvara götür.",
      "twist": null,
      "crates": [
        {
          "art": "sample",
          "title": "Buz numunesi",
          "need": "Halkadan alınır, sert zeminde incelenir.",
          "rules": [
            "solid"
          ],
          "pick": "ring"
        },
        {
          "art": "balloon",
          "title": "Ölçüm balonu",
          "need": "Yere inmez, gazın içinde süzülür.",
          "rules": [
            "gas"
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          134,
          327,
          232,
          61,
          278,
          106,
          232,
          301
        ],
        [
          135,
          22,
          315,
          68,
          177,
          105,
          355,
          237
        ],
        [
          139,
          21,
          214,
          267,
          112,
          58,
          325,
          243
        ]
      ],
      "budget": [
        52,
        72,
        50
      ]
    },
    {
      "id": "UK-1207",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Gidiş dönüş",
      "goal": "Dünya’ya dönecek yakıtı da sakla.",
      "twist": "return",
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
          "art": "probe",
          "title": "Minik sonda",
          "need": "En küçük gezegene inecek.",
          "rules": [
            "smallest"
          ]
        },
        {
          "art": "camera",
          "title": "Ay kamerası",
          "need": "Bir doğal uyduya konacak.",
          "rules": [
            "moon"
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          135,
          25,
          272,
          189,
          236,
          310,
          203,
          132
        ],
        [
          135,
          354,
          200,
          292,
          43,
          196,
          308,
          144
        ],
        [
          139,
          357,
          209,
          313,
          96,
          191,
          0,
          307
        ]
      ],
      "budget": [
        71,
        108,
        88
      ]
    },
    {
      "id": "UK-1208",
      "levelId": "G06-02-01-L12",
      "kind": "route",
      "source": "original_design",
      "title": "Yol üstü",
      "goal": "Kamera için yakıtı yetiren uyduyu seç.",
      "twist": null,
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
          "art": "panel",
          "title": "Güneş paneli",
          "need": "En güçlü güneş ışığını ister.",
          "rules": [
            "sunniest"
          ]
        },
        {
          "art": "camera",
          "title": "Ay kamerası",
          "need": "Bir doğal uyduya konacak.",
          "rules": [
            "moon"
          ]
        }
      ],
      "outcomeIds": [
        "G6-FEN-1"
      ],
      "layouts": [
        [
          134,
          25,
          322,
          179,
          114,
          57,
          216,
          321
        ],
        [
          137,
          326,
          69,
          117,
          251,
          142,
          193,
          227
        ],
        [
          134,
          332,
          30,
          178,
          350,
          63,
          203,
          302
        ]
      ],
      "budget": [
        60,
        50,
        69
      ]
    }
  ]
};
