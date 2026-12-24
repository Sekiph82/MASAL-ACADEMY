window.PALACE_TASKS = [
  {
    "id": "AS-01",
    "levelId": "G06-02-13-L01",
    "phase": "model",
    "kind": "catch",
    "outcome": "G6-FEN-18",
    "name": "Uyuyan kapı",
    "goal": "Işık aynaya çarpınca nereye gider? Kristali rayda oraya götür, kapı uyansın.",
    "hint": "Turkuaz çizgi aynaya diktir, adı normaldir. Fener normalin bir yanında kaç çizgi uzaktaysa kristal öbür yanda o kadar uzakta olmalı.",
    "items": [
      {
        "normal": true,
        "pool": [
          [
            -40,
            0
          ],
          [
            -50,
            0
          ],
          [
            40,
            0
          ],
          [
            50,
            0
          ]
        ]
      },
      {
        "pool": [
          [
            -25,
            0
          ],
          [
            30,
            0
          ],
          [
            -35,
            0
          ],
          [
            20,
            0
          ]
        ]
      }
    ]
  },
  {
    "id": "AS-02",
    "levelId": "G06-02-13-L02",
    "phase": "guided",
    "kind": "catch",
    "outcome": "G6-FEN-18",
    "name": "Kanıt defteri",
    "goal": "Bu kez ayna dönük duruyor. Önce normali çiz. Sonra gelen ışının açısını ölç ve kristali doğru yere götür.",
    "hint": "Aynanın altın çerçevesine bak. Normal o çerçeveye dik çıkar. Kristal, normalin öbür yanında aynı uzaklıkta durur.",
    "measure": true,
    "items": [
      {
        "pool": [
          [
            -50,
            -10
          ],
          [
            55,
            15
          ],
          [
            -30,
            15
          ],
          [
            45,
            5
          ]
        ]
      },
      {
        "pool": [
          [
            60,
            10
          ],
          [
            -65,
            -20
          ],
          [
            35,
            -10
          ],
          [
            -55,
            -15
          ]
        ]
      }
    ],
    "explain": {
      "title": "Defterindeki kuralı yaz",
      "note": "Basralı bilgin İbn-i Heysem yansımayı yaklaşık bin yıl önce böyle deneylerle inceledi.",
      "slots": [
        {
          "label": "Yansıma açısı, gelme açısına",
          "options": [
            "eşittir",
            "göre büyüktür",
            "göre küçüktür"
          ],
          "good": 0,
          "error": "E_RULE"
        },
        {
          "label": "Açılar şuradan ölçülür:",
          "options": [
            "ayna yüzeyi",
            "normal",
            "zemin"
          ],
          "good": 1,
          "error": "E_SURFACE"
        },
        {
          "label": "Yansıyan ışın nereye gider?",
          "options": [
            "fenere geri",
            "yüzey boyunca",
            "öbür yana"
          ],
          "good": 2,
          "error": "E_RETURN"
        }
      ]
    }
  },
  {
    "id": "AS-03",
    "levelId": "G06-02-13-L03",
    "phase": "partial",
    "kind": "route",
    "outcome": "G6-FEN-18",
    "name": "Dönen kanat",
    "goal": "Kristal artık sabit. Aynayı parmağınla çevir, ışığı kristale sen gönder.",
    "hint": "Aynanın altın kolu normali gösterir. Kolu, fener yönü ile kristal yönünün tam ortasına getir.",
    "items": [
      {
        "goal": "Kristal artık sabit. Aynayı parmağınla çevir, ışığı kristale sen gönder.",
        "pool": [
          {
            "first": [
              0,
              -2.4
            ],
            "lamp": [
              -50,
              5.2
            ],
            "legs": [
              [
                30,
                5.2
              ]
            ]
          },
          {
            "first": [
              0,
              -2.4
            ],
            "lamp": [
              20,
              5.2
            ],
            "legs": [
              [
                -60,
                5.2
              ]
            ]
          },
          {
            "first": [
              0,
              -2.4
            ],
            "lamp": [
              -65,
              5
            ],
            "legs": [
              [
                15,
                5.2
              ]
            ]
          }
        ]
      },
      {
        "goal": "Tek aynan, iki yuvan var. Sütun ışığı keser! Yuvayı ve feneri seç, sonra aynayı çevir.",
        "pool": [
          {
            "first": [
              -0.4,
              -1.8
            ],
            "lamp": [
              -40,
              4.4
            ],
            "legs": [
              [
                60,
                5.6
              ]
            ],
            "decoys": [
              [
                -3.2,
                -3
              ]
            ],
            "pillars": [
              [
                -3.2,
                0
              ]
            ]
          },
          {
            "first": [
              -2,
              -1.8
            ],
            "lamp": [
              -40,
              4.4
            ],
            "legs": [
              [
                0,
                4.4
              ]
            ],
            "decoys": [
              [
                3.6,
                -1.8
              ]
            ],
            "pillars": [
              [
                2.2,
                -0.8
              ]
            ]
          },
          {
            "first": [
              -2,
              -1.4
            ],
            "lamp": [
              -10,
              4.4
            ],
            "legs": [
              [
                50,
                5.6
              ]
            ],
            "decoys": [
              [
                1.8,
                -2.6
              ]
            ],
            "pillars": [
              [
                2,
                0.2
              ]
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "AS-04",
    "levelId": "G06-02-13-L04",
    "phase": "partial",
    "kind": "foil",
    "outcome": "G6-FEN-17",
    "name": "Buruşan ayna",
    "goal": "",
    "hint": "Düz yüzeyde komşu ışınlar aynı yöne gider. Buruşuk yüzeyde her küçük parça başka yöne bakar.",
    "items": [
      {
        "want": 0,
        "pool": [
          "Lâl yüzünü net görmek istiyor. Folyoyu nasıl hazırlarsın?",
          "Kapı bekçisi Lâl’in yüzünü folyoda seçebilmeli. Folyoyu hazırla."
        ]
      },
      {
        "want": 2,
        "pool": [
          "Salonun her köşesi karanlık. Tek feneri folyoyla bütün köşelere yay.",
          "Beş küçük fener uyuyor. Tek ışığı folyoyla hepsine dağıt."
        ]
      }
    ],
    "explain": {
      "title": "Folyoyu açıkla",
      "slots": [
        {
          "label": "Buruşuk folyo ışığı",
          "options": [
            "yansıtmaz",
            "yansıtır",
            "yutup söndürür"
          ],
          "good": 1,
          "error": "E_NO_REFLECTION"
        },
        {
          "label": "Işınlar dağılır, çünkü parçalar",
          "options": [
            "ayrı yönlere bakar",
            "ışığı yavaşlatır",
            "kurala uymaz"
          ],
          "good": 0,
          "error": "E_SCATTER"
        },
        {
          "label": "Net görüntü şunda oluşur:",
          "options": [
            "mat duvar",
            "buruşuk folyo",
            "pürüzsüz yüzey"
          ],
          "good": 2,
          "error": "E_IMAGE"
        }
      ]
    }
  },
  {
    "id": "AS-05",
    "levelId": "G06-02-13-L05",
    "phase": "diagnostic",
    "kind": "catch",
    "outcome": "G6-FEN-18",
    "name": "Lâl’in hatası",
    "goal": "",
    "hint": "Işık yalnız aynaya dik gelirse geldiği yoldan döner. Normalin iki yanındaki açıları karşılaştır.",
    "items": [
      {
        "claim": true,
        "goal": "Lâl “Işık hep fenere geri döner” diyor. Pembe iz onun iddiası. Kristali senin beklediğin yere götür.",
        "pool": [
          [
            45,
            5
          ],
          [
            -35,
            10
          ],
          [
            -60,
            -5
          ],
          [
            30,
            -15
          ]
        ]
      },
      {
        "kind": "fix",
        "goal": "Lâl’in düzeni kristali kaçırıyor. Yalnız bir aynayı çevirme hakkın var. Hangisi yanlış?",
        "pool": [
          {
            "first": [
              -3.2,
              -3
            ],
            "lamp": [
              -20,
              4.8
            ],
            "legs": [
              [
                90,
                4.8
              ],
              [
                30,
                6
              ]
            ],
            "wrong": [
              1,
              -20
            ]
          },
          {
            "first": [
              4,
              -3
            ],
            "lamp": [
              -20,
              4.8
            ],
            "legs": [
              [
                -90,
                4.8
              ],
              [
                -10,
                6
              ]
            ],
            "wrong": [
              0,
              20
            ]
          },
          {
            "first": [
              3.2,
              -2.2
            ],
            "lamp": [
              0,
              4.4
            ],
            "legs": [
              [
                -90,
                4.4
              ],
              [
                -30,
                6
              ]
            ],
            "wrong": [
              1,
              20
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "AS-06",
    "levelId": "G06-02-13-L06",
    "phase": "independent",
    "kind": "route",
    "outcome": "G6-FEN-18",
    "name": "Sütunlu dehliz",
    "goal": "",
    "hint": "Kristalden geriye doğru düşün. Son ayna kristali görmeli, ilk ayna feneri. Her kol kendi iki yolunun ortasını gösterir.",
    "items": [
      {
        "goal": "Işık iki kez sekmeli. Aynaları çevir, yolu fenerden kristale tamamla.",
        "pool": [
          {
            "first": [
              -3.6,
              -2.2
            ],
            "lamp": [
              0,
              5.2
            ],
            "legs": [
              [
                80,
                5.4
              ],
              [
                30,
                4.4
              ]
            ],
            "pillars": [
              [
                0,
                -0.1
              ]
            ]
          },
          {
            "first": [
              2.4,
              -1.4
            ],
            "lamp": [
              -30,
              3.6
            ],
            "legs": [
              [
                -100,
                4.4
              ],
              [
                -30,
                5
              ]
            ],
            "pillars": [
              [
                -0.4,
                0.6
              ]
            ]
          },
          {
            "first": [
              -3.2,
              -3
            ],
            "lamp": [
              40,
              5.2
            ],
            "legs": [
              [
                90,
                5.2
              ],
              [
                10,
                6
              ]
            ],
            "pillars": [
              [
                1.2,
                -1
              ]
            ]
          }
        ]
      },
      {
        "goal": "Üç yuva var, aynan iki. Sütunlardan kaçan yolu bul ve aynaları yerleştir.",
        "pool": [
          {
            "first": [
              -0.8,
              -2.6
            ],
            "lamp": [
              -40,
              5.2
            ],
            "legs": [
              [
                70,
                4
              ],
              [
                -20,
                4.8
              ]
            ],
            "decoys": [
              [
                -4.2,
                -2.2
              ]
            ],
            "pillars": [
              [
                0.6,
                1.6
              ],
              [
                -1,
                0.6
              ]
            ]
          },
          {
            "first": [
              3.6,
              -3
            ],
            "lamp": [
              10,
              4
            ],
            "legs": [
              [
                -90,
                5.2
              ],
              [
                0,
                5.2
              ]
            ],
            "decoys": [
              [
                1.4,
                -1
              ]
            ],
            "pillars": [
              [
                2.6,
                0
              ],
              [
                0.6,
                0.4
              ]
            ]
          },
          {
            "first": [
              -0.4,
              -3
            ],
            "lamp": [
              0,
              5.2
            ],
            "legs": [
              [
                70,
                3.6
              ],
              [
                20,
                3.6
              ]
            ],
            "decoys": [
              [
                -4.2,
                -2.6
              ]
            ],
            "pillars": [
              [
                1.2,
                0
              ],
              [
                -2.2,
                -0.4
              ]
            ]
          }
        ]
      },
      {
        "goal": "Usta kapısı: üç ayna, üç sekme. Işığı sütunun arkasından dolaştır.",
        "pool": [
          {
            "first": [
              -4,
              -1
            ],
            "lamp": [
              0,
              4
            ],
            "legs": [
              [
                120,
                4.6
              ],
              [
                60,
                4.6
              ],
              [
                -20,
                4.2
              ]
            ],
            "pillars": [
              [
                -1.2,
                2
              ],
              [
                -1.8,
                -0.1
              ],
              [
                0.6,
                -0.7
              ]
            ]
          },
          {
            "first": [
              -4.2,
              -1.4
            ],
            "lamp": [
              10,
              4.4
            ],
            "legs": [
              [
                110,
                4.6
              ],
              [
                70,
                4.6
              ],
              [
                -10,
                4.4
              ]
            ],
            "pillars": [
              [
                -0.3,
                -1
              ],
              [
                -1.8,
                -0.1
              ],
              [
                1.8,
                0.2
              ]
            ]
          },
          {
            "first": [
              -4,
              -1.6
            ],
            "lamp": [
              0,
              4.4
            ],
            "legs": [
              [
                100,
                4
              ],
              [
                60,
                4.4
              ],
              [
                -10,
                3.2
              ]
            ],
            "pillars": [
              [
                -1.5,
                -1
              ],
              [
                1.5,
                1.1
              ]
            ]
          }
        ]
      }
    ],
    "explain": {
      "title": "Yolunu Lâl’e anlat",
      "slots": [
        {
          "label": "Önce şu yolu seçerim:",
          "options": [
            "en kısa olanı",
            "önü açık olanı",
            "fenere döneni"
          ],
          "good": 1,
          "error": "E_BLOCK"
        },
        {
          "label": "Aynanın normalini çeviririm:",
          "options": [
            "fenere doğru",
            "kristale doğru",
            "iki yolun ortasına"
          ],
          "good": 2,
          "error": "E_PATH"
        },
        {
          "label": "Çünkü normalin iki yanında",
          "options": [
            "açılar eşittir",
            "ışık hızlanır",
            "yüzey büyür"
          ],
          "good": 0,
          "error": "E_RULE"
        }
      ]
    }
  },
  {
    "id": "AS-07",
    "levelId": "G06-02-13-L07",
    "phase": "guided",
    "kind": "lab",
    "outcome": "G6-FEN-19",
    "name": "Ayna atölyesi",
    "goal": "Kesikli çizgiler Lâl’in gerçek boyu. Onu yürüt, gördüğünü deftere yaz.",
    "hint": "Görüntünün başı ve ayağı kesikli çizgilere göre nerede? Baş yukarıda mı, aşağıda mı?",
    "items": [
      {
        "pool": [
          0
        ],
        "facts": "Düz ayna: görüntü düz ve Lâl’le aynı boyda. Uzaklaşınca boyu değişmez. Sağ ile sol yer değiştirir. Ambulansın önündeki yazı bu yüzden ters basılır, öndeki sürücü onu aynasında düz okur."
      },
      {
        "pool": [
          1
        ],
        "facts": "Tümsek ayna: görüntü hep düz ve küçük. Karşılığında çok geniş bir alan aynaya sığar."
      },
      {
        "pool": [
          -1
        ],
        "facts": "Çukur ayna: yakındayken görüntü büyük ve düz. Yeterince uzaklaşınca ters döner, bu uzaklıkta küçük."
      }
    ]
  },
  {
    "id": "AS-08",
    "levelId": "G06-02-13-L08",
    "phase": "transfer",
    "kind": "lens",
    "outcome": "G6-FEN-19",
    "name": "Şehrin aynaları",
    "goal": "",
    "hint": "Atölye defterini hatırla. Geniş alan mı, büyük ayrıntı mı, değişmeyen boy mu gerekiyor?",
    "items": [
      {
        "form": 1,
        "far": true,
        "pool": [
          [
            "Kavşak aynası",
            "Köşede binalar var. Sürücü yan sokaklardan gelen araçları göremiyor."
          ],
          [
            "Mağaza aynası",
            "Kasadaki görevli, yerinden kalkmadan rafların arasını izlemek istiyor."
          ],
          [
            "Otopark aynası",
            "Rampanın iki yanı duvar. Çıkan sürücü yaya gelip gelmediğini bilmek istiyor."
          ]
        ]
      },
      {
        "form": -1,
        "far": false,
        "pool": [
          [
            "Diş hekimi aynası",
            "Hekim arka dişte iğne ucu kadar bir çürük arıyor. Aynayı dişe yaklaştıracak."
          ],
          [
            "Tıraş aynası",
            "Dedesi çenesinde kalan tek tük kılları seçemiyor. Aynaya iyice yaklaşıyor."
          ],
          [
            "Saatçi aynası",
            "Saatçi minik bir çarkın kırık dişini arıyor. Aynayı çarka yaklaştıracak."
          ]
        ]
      },
      {
        "form": 0,
        "far": false,
        "pool": [
          [
            "Boy aynası",
            "Dansçı ileri geri yürürken kolunun ve bacağının duruşunu denetliyor."
          ],
          [
            "Terzi aynası",
            "Terzi, eteğin dize inip inmediğine aynadan bakıp karar verecek."
          ],
          [
            "Kuaför aynası",
            "Müşteri, saçının omzuna değip değmediğine aynadan bakacak."
          ]
        ]
      }
    ],
    "explain": {
      "title": "Seçimini savun",
      "slots": [
        {
          "label": "Tümsek aynada küçük görüntü niçin işe yarar?",
          "options": [
            "ayrıntı büyür",
            "geniş alan sığar",
            "görüntü ters olur"
          ],
          "good": 1,
          "error": "E_VIEW"
        },
        {
          "label": "Diş hekimi çukur aynayı tutar:",
          "options": [
            "dişe yakın",
            "dişten uzak",
            "her yerde aynı"
          ],
          "good": 0,
          "error": "E_FLIP"
        },
        {
          "label": "Uzaklaşınca düz aynadaki boy",
          "options": [
            "küçülür",
            "büyür",
            "değişmez"
          ],
          "good": 2,
          "error": "E_SIZE"
        }
      ]
    }
  },
  {
    "id": "AS-09",
    "levelId": "G06-02-13-L09",
    "phase": "exam",
    "kind": "paper",
    "outcome": "G6-FEN-18",
    "name": "Sessiz çalışma",
    "goal": "Yardım yok, süre yok. Sonucu en sonda birlikte göreceğiz.",
    "hint": "",
    "items": [
      {
        "kind": "draw",
        "surface": true,
        "pool": [
          40,
          65,
          25,
          55,
          70,
          35
        ]
      },
      {
        "kind": "quiz",
        "outcome": "G6-FEN-17",
        "pool": [
          {
            "text": "Efe durgun suda yüzünü net görüyor. Rüzgâr çıkıp su dalgalanınca yüzünü seçemiyor.",
            "slots": [
              {
                "label": "Dalgalı suda ışığa ne oldu?",
                "options": [
                  "Farklı yönlere yansıdı",
                  "Yansıması tamamen bitti",
                  "Hepsi Efe’ye geri döndü"
                ],
                "good": 0,
                "error": "E_SCATTER"
              },
              {
                "label": "Durgun sudaki yansımanın adı",
                "options": [
                  "Dağınık yansıma",
                  "Düzgün yansıma",
                  "Ters yansıma"
                ],
                "good": 1,
                "error": "E_IMAGE"
              }
            ]
          },
          {
            "text": "Ela aynı feneri önce cilalı metal levhaya, sonra zımparalanmış metal levhaya tutuyor.",
            "slots": [
              {
                "label": "Zımparalı levhada ışınlar",
                "options": [
                  "paralel yansır",
                  "hiç yansımaz",
                  "dağılarak yansır"
                ],
                "good": 2,
                "error": "E_SCATTER"
              },
              {
                "label": "Net görüntü veren levha",
                "options": [
                  "Cilalı levha",
                  "Zımparalı levha",
                  "İkisi de verir"
                ],
                "good": 0,
                "error": "E_IMAGE"
              }
            ]
          },
          {
            "text": "Kâğıt beyazdır ve ışığı yansıtır. Yine de ona bakınca yüzümüzü göremeyiz.",
            "slots": [
              {
                "label": "Bunun nedeni kâğıdın",
                "options": [
                  "ışığı tutması",
                  "pürüzlü olması",
                  "çok ince olması"
                ],
                "good": 1,
                "error": "E_SCATTER"
              },
              {
                "label": "Kâğıttaki yansımanın adı",
                "options": [
                  "Düzgün yansıma",
                  "Geri yansıma",
                  "Dağınık yansıma"
                ],
                "good": 2,
                "error": "E_IMAGE"
              }
            ]
          }
        ]
      },
      {
        "kind": "draw",
        "surface": false,
        "pool": [
          50,
          20,
          60,
          30,
          45,
          15
        ]
      },
      {
        "kind": "quiz",
        "outcome": "G6-FEN-19",
        "pool": [
          {
            "text": "Servis aracının şoförü, dış aynada aracın çevresini olabildiğince geniş görmek istiyor.",
            "slots": [
              {
                "label": "Ayna türü",
                "options": [
                  "Düz",
                  "Çukur",
                  "Tümsek"
                ],
                "good": 2,
                "error": "E_BEND"
              },
              {
                "label": "Görüntünün boyu",
                "options": [
                  "Daha küçük",
                  "Aynı boyda",
                  "Daha büyük"
                ],
                "good": 0,
                "error": "E_SIZE"
              },
              {
                "label": "Görüntünün duruşu",
                "options": [
                  "Ters",
                  "Düz",
                  "Yan"
                ],
                "good": 1,
                "error": "E_FLIP"
              }
            ]
          },
          {
            "text": "Mert çukur aynaya çok yakından bakıyor. Sonra odanın öbür ucuna kadar uzaklaşıyor.",
            "slots": [
              {
                "label": "Yakındaki görüntünün boyu",
                "options": [
                  "Daha küçük",
                  "Daha büyük",
                  "Aynı boyda"
                ],
                "good": 1,
                "error": "E_SIZE"
              },
              {
                "label": "Uzaktaki görüntünün duruşu",
                "options": [
                  "Düz",
                  "Yan",
                  "Ters"
                ],
                "good": 2,
                "error": "E_FLIP"
              },
              {
                "label": "Böyle değişmeyen ayna",
                "options": [
                  "Düz ayna",
                  "Çukur ayna",
                  "Hiçbiri"
                ],
                "good": 0,
                "error": "E_BEND"
              }
            ]
          },
          {
            "text": "Bir market, tek aynada bütün reyonu görebilmek için köşeye bir ayna asıyor.",
            "slots": [
              {
                "label": "Aynanın yüzeyi",
                "options": [
                  "Dışa bombeli",
                  "İçe kavisli",
                  "Dümdüz"
                ],
                "good": 0,
                "error": "E_BEND"
              },
              {
                "label": "Reyonun görüntüsü",
                "options": [
                  "Büyük ve düz",
                  "Küçük ve düz",
                  "Küçük ve ters"
                ],
                "good": 1,
                "error": "E_SIZE"
              },
              {
                "label": "Düz aynaya göre görünen alan",
                "options": [
                  "Daha dar",
                  "Aynı kadar",
                  "Daha geniş"
                ],
                "good": 2,
                "error": "E_VIEW"
              }
            ]
          }
        ]
      }
    ]
  }
];
