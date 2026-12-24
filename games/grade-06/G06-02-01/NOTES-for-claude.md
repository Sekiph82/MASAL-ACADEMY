# Claude için devir • G06-02-01 • 24 Aralık 2026

Bu çalışma doğrudan sahip talimatıyla kuvvet-arenasi üzerinde yalnız aşama 1 için yapıldı. GAME_OWNERSHIP.json içindeki Claude sahipliği ve uzay-kaptani dal adı korunuyor. AGENTS ve CLAUDE genel kapanış adımları ile bu işin sınırları farklı. Ortak görev, katalog, durum, program, şablon, e2e ve kanıt dizinlerine yazılmadı. Commit, push, dal değişikliği ve dağıtım yapılmadı. reports/status.md ve tasks.md güncellemesini orkestratöre bırakıyorum.

- **İnceleme girişi** game/index.html. İki profilin kanıtı qa/shots ve qa/evidence altında. Komutlar RUN.md içinde. Bağımsız erken inceleme puanı bekliyor. Oyun geliştirme durumunda kalmalı.
- **İçerik defteri** L01–07 bu dikey dilimin faz girişleridir. Eski 23 seviyenin her birinin onayı anlamına gelmez. Paylaşılan kayıt güncellenirse FB.6.1.1 → G6-FEN-1, FB.6.1.2 → G6-FEN-2. Tutulmalar ve uydu sayıları kapsam dışı. Birden fazla çıktı taşıyan fazlarda SDK olaylarının çıktı çözünürlüğü seviye düzeyinde. Daha dar soru eşlemesi için tasks.json içindeki outcomeIds kullanılabilir.
- **PWA** apps/academy/vite.config.ts önbellek listesinde GLB yok. Denetleyici varsa assets/models.js aynı GLB baytlarını sunar. OGGlere de yerel erişim gerekir. Testte bağımsız yerel service worker ile aynı uzantılar taklit edildi. Platformun gerçek paket kurulumu ve kabukta geri yükleme ayrıca sınanmalı.
- **Şablon** templates/masal-3d-game ve docs/art/ART_BIBLE.md bu çalışma ağacında yoktu. Kurulumda ortak dosya ve e2e üreten new-game betiği kullanılmadı. Yerel upstream kilidi, r187, referans oyunların köprü/çekirdek, kanca ve düzen kalıbı kullanıldı. Çalışma zamanında başka oyun importu yok.
- **Sıradaki kapılar** Bağımsız erken inceleme, bilimsel veri ve öğretmen kontrolü, izinli MEB soruları, gecikmeli yeni ölçüm, cihaz performansı ve öğrenci gözlemi. Seviye sayısı, öğrenme ve yayın kabulü verilmedi.

- **24 Aralık turu** Eylem kimlikleri değişti: dial-left/right yerine tool-surface, tool-moon, tool-ring, tool-distance, tool-size. Kayıt durumuna log ve find eklendi, eski kayıtlar güvenle yok sayılır (solar-captain-v2). Gezegen GLB dosyaları kaldırıldı, yüzeyler tools/textures.py ile üretilir.
