# CODEX — ERA Academy otonom seri üretim

Sahip 28 Aralık 2026 tarihinde tasks-codex.md'deki 10 oyunu onayladı. Yerel repo C:\Users\sekip\Desktop\MASAL-ACADEMY, GitHub Sekiph82/MASAL-ACADEMY. Önce git status, worktree ve güncel origin/main'i kontrol et. Kullanıcının yerel değişikliklerini koru; gerekirse ayrı worktree. Eski codex/games dalını kullanma. AGENTS.md, MULTI_AGENT_RULES.md, GAME_OWNERSHIP.json, GAME_CONTRACT.md, tasks-codex.md, docs/CODEX_GAME_PRODUCTION.md, docs/ERA_GAME_GRAPHICS.md, docs/GAME_QUALITY.md, docs/ACADEMIC_TRANSFER.md, docs/DEEP_LEARNING.md, docs/GAME_CURRICULUM_MAP_2026.md, docs/MEB_ESLEME.md, docs/TABLET_FIRST.md ve docs/DEVICE_PROFILE.md bağlayıcı.

Sahip kararı 2026-12-28: Codex'e atanan 10 oyunun HER BİRİ 150–180 gerçekten farklı oynanabilir özgün level/görev + ayrı 20 gerçek MEB sorusu (170–200 öğe/oyun) hedefler. Bölüm başlıkları, tekrarlar ve yalnız sayıları değişen görevler özgün level değildir. 20 MEB sorusu level sayısına dahil değildir. Resmî kaynak, kazanım ve kullanım hakkı doğrulanır; eksikse BLOCKED, uydurma MEB yok. Eski 165+15/180 planı bu on oyun için geçersizdir.

Sırayla 1→10, aynı anda yalnız tek oyun. Her kaynak oyunu önce çalıştır ve mümkün olan en fazla lisanslı kod, mekanik ve varlığı koru. Starter + üç Revision + After First Build talimatlarını docs/CODEX_GAME_PRODUCTION.md'den uygula. $game-design, $game-art-direction, $game-playtest üçü ve ERA Game Graphics Kit zorunlu. ERA Academy eğitim/teknik kalite, G0–G7 ve gerçek testler korunur. Kullanıcı onayı her oyun/revizyonda beklenmez; 1. oyun bitince 2.ye, böylece 10'a kadar ilerle. Gerçek engel (izinli MEB, gerçek cihaz, öğretmen vb.) varsa yapılabilen tüm işleri tamamla, açık BLOCKED kaydı bırak, diğer oyuna geç, son turda tekrar denetle. Kota/oturum kesintisinde checkpoint bırak, devamda ilk açık adımdan sürdür. Claude'un 140 oyununu/ortak platformu değiştirme; ortak ihtiyacı kanıtlı isteğe dönüştür. Kendi oyun dallarına normal push, Claude'a entegrasyon teslimi. Yetkisiz dağıtım, Actions ve ücretli API yok.

Nihai rapor: 10 oyun ayrı durum, branch/commit, çalışan build, özgün level sayısı, MEB sayısı, üç skill ve grafik kit kanıtı, G6/G7, otomatik/gerçek tablet testleri, eksikler. 10/10 gerçek kabul olmadan genel done yok.

## Proje içi ajan yönlendirmesi

`.codex/README.md` içindeki rol ve model eşlemesini uygula. Yalnız bir oyuna odaklan. Özel ajan tanımının varlığı fiilî model yönlendirmesi kanıtı değildir; oturum kanıtını ve sorunları raporla. Model ya da özel ajan başlatılamazsa desteklenen modelle devam et, gerçek dış bağımlılığı ayrı kaydet.

## Luna First model yönlendirmesi

Güncel sahip tercihi önceki model atamalarının yerini alır. Yeni oturumda ana model ve varsayılan ajan `gpt-6-luna` medium, standart hızdır. Normal işler önce Luna ile yürütülür. Anlamlı farklı denemeler başarısızsa yalnız ilgili iş Luna → Terra → Sol → Astra sırasıyla yükseltilir. Aynı anda en fazla bir alt ajan kullanılır. Ayrıntı ve doğrulama durumu `.codex/README.md` içindedir. Mevcut aktif oturumun modelini yapılandırma dosyası değiştirmez. Kullanım yüzdelerini ölçmeden gerçekleşmiş gibi sunma.

## Her oyun için MEB kazanım matrisi ön koşulu

150–180 özgün level üretiminden önce ilgili 2026–2027 resmî MEB programındaki bütün ilgili öğrenme çıktıları, süreç bileşenleri ve konu kapsamı kaynaklarıyla belirlenir. `docs/GAME_CURRICULUM_MAP_2026.md` ve mevcut ERA müfredat dosyalarıyla karşılaştırılır. Her çıktı için oynanabilir level planlanır ve kapsanmayan ilgili çıktı açık bırakılır. Her levelin matrisinde level ID, bölüm, MEB çıktı kodu, süreç bileşeni, bilgi, beceri, mekanik, öğrenci işlemi, doğru cevap veya rubrik, hata kodu, telafi leveli, bağımsız uygulama, zorluk ve resmî kaynak bağlantısı bulunur. Yalnız kelime/sayı değişimi farklı level sayılmaz. Kapsam ve matriste kanıt eksikse tamamlanmış olarak gösterme. 20 hakları ayrıca doğrulanmış gerçek MEB sorusu bu levellere ektir. Önce Luna, gereksiz pahalı model veya eşzamanlı ajan yok. Her oyun için uygula ve onay beklemeden ilerle.
