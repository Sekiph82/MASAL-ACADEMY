window.ORBIT_DATA = {
  "gameId": "G06-02-01",
  "version": "slice-1",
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
    "E_METHOD": 1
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
  ]
};
