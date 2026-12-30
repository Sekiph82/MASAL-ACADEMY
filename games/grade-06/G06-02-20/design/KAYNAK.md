# G06-02-20 Güneş Kasabası — dayanak ve kaynaklar

## Program dayanağı
Belge: `yerel/MEB-kaynak/20268149031570-Fen Bilimleri (3-8) DÖP.pdf` (TYMM Fen Bilimleri), tema "Işığın Yansıması ve Renkler".
Metin `pdftotext` ile okundu (26 Aralık 2026). Sayfa numaraları basılı numaradır.

| Sayfa | İçerik | Oyunda karşılığı |
|---|---|---|
| 127 | FB.6.4.7: güneş enerjisinin günlük hayat ve teknolojideki yenilikçi uygulamalarına ilişkin eleştirel düşünebilme; a) fikirleri sorgular, b) akıl yürütür, c) ulaştığı çıkarımları yansıtır | a: "Cem'in fikri" (denemeden önce karar); b: düzenek + yer + akü + yön seçimi; c: gerekçe damgası ve sınır cümlesi |
| 128 | Performans görevi: güneş enerjisinin gelecekte kullanımı için fikir | son bölüm planı (LEVEL_PLAN L09) |
| 130 | Tartışma, günlük hayattan örnek, yararların sorgulanması, özgün fikir | kasabalıların ihtiyacı; her kurulumun görünen yararı ve sınırı |
| 127, 129 | FB.6.4.2–6.4.3 aynalar (yansıma; düz, çukur, tümsek ayna) | çanak ocak (çukur ayna); ileride aynalı kule |
| 129 | FB.6.4.4 soğurma | koyu renkli tüp/yüzey (ileride) |
| 144 | FB.6.7.3 ısınma amaçlı yakıtlar | **kapsam dışı**: Ekolojik Ev (G06-02-19) oyununun konusu. Burada yalnız "yakıt pahalı" denir; yakıt türü ve etkisi öğretilmez |

Program dışına çıkılmaz: verim yüzdesi, elektrik birimi (kWh), devre kurma, enlem/sapma hesabı öğretilmez ve sorulmaz.
MEB sorusu: **0** (bu dilimde yok). Özgün işler MEB sorusu diye etiketlenmez.

## Fizik modeli (rules.js)
- Güneş yönü: 39° enlem, ekinoks (06.00 doğu, 12.00 güneyde 51°, 18.00 batı). Standart güneş konumu bağıntısı, kendi kodumuz.
- Gölge: güneşe giden ışın avludaki engellere (ağaç tacı küre, ev gövdesi ve üçgen çatı, kulübe, güneş gölgeliği) çarpıyorsa yer gölgededir. Yerdeki gölge resmi aynı işlevle (`rules.js` `shadeMap`) boyanır; ekran kartı gölgesi kapalıdır.
- Panel/kolektör: 35° eğik yüzeye gelen güneş (yüzey dikmesi · güneş yönü) + küçük dağınık gök ışığı. Aynı işlev resmi (parlama, akü ışıkları),
  sayıları (su sıcaklığı, lamba saati) ve yargıyı üretir.
- Onarım bölümü: tozlu yüzey güneşin %45’ini işe çevirir; eski akü lambayı en çok 2 saat yakar; kuzeye çevrilmiş yüzey aynı 35° eğimle hesaplanır.
- Gün planı bölümü: birimler oyun sayısıdır (üretim 4 / 2 / 1, iş 2–6, lamba 4–6, akü 4–6); gerçek güç ölçüsü değildir.
- Sadeleştirmeler (oyun sayıları, ölçüm değildir): su sıcaklığı 18–58 °C doğrusal; lamba saati payla doğru orantılı (9 × pay, en çok 6);
  depo ısı kaybı ve panel sıcaklığı yok; bulut tek çarpanla. Çanak ocak için yalnız 10.00–13.00 doğrudan güneş sayılır.

## İncelenen dış kaynaklar (yalnız fikir; kod, görsel, ses alınmadı)
| Kaynak | Commit | Lisans (GitHub'da okundu) | Alınan | Alınmayan |
|---|---|---|---|---|
| github.com/muhmdusman/solistice-game ("HELIOS – The Longest Day") | 7d06d2761d66ffa87b145e9ee75562a36214abda | MIT (LICENSE) | fikir: tek güneşin gün boyu dönmesi ve günün sonunda sonucun görülmesi | ışın yönlendirme, mantık kapıları, kod, süre baskısı |
| github.com/YosanAI/solar-power-tower-simulation | 95418cd77fdb222d56768fb5b5b60c9916dae7f7 | MIT metni (LICENSE; telif satırında ad yok, GitHub "NOASSERTION" gösteriyor) | fikir: aynalı kule bölümünde ayna dikmesi güneş ile alıcının tam ortası | kod, model, arayüz (bu dilimde ayna yok) |

## Sanat ve ses
- Portreler: Codex ImageGen (`art/imagegen-1.json`, `imagegen-2.json`; kesim `art/cut.py`). Kart görseli: `art/drafts/kart/`.
- Kişiler: Codex ImageGen ile üç pozlu ayakta resimler (bekliyor, sevinçli, üzgün).
- 3D: ev, ağaç, düzenek, eşya kodla (`game/world3d.js`). Çit, saksı, küçük ağaç: Kenney (CC0), `art/source/PROVENANCE.md`.
- Ses: WebAudio ile kodla üretilen kısa tonlar. Müzik yok.
