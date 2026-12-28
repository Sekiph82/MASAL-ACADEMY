# ERA Codex ajan yönlendirmesi — Luna First

Proje yapılandırması yeni oturumlar için `gpt-6-luna`, medium ve tek eşzamanlı alt ajanı hedefler. Mevcut açık oturumun modelini veya reasoning seviyesini geriye dönük değiştirmez. Standart hız kullan, ücretli API veya ek kredi açma.

Tüm dokuz rol varsayılan olarak Luna medium kullanır. Basit ve uygun görevlerde low tercih edilebilir. Kaynak, kod, level, entegrasyon, grafik, arayüz, araştırma, test, dokümantasyon ve Git işlerini önce Luna yapar. Bir sorunda farklı anlamlı Luna denemeleri başarısız olursa yalnız o sorun için Terra'ya geç. Terra ile çözülmeyen teknik sorunda Sol, diğerleriyle çözülemeyen kritik sorunda Astra kullan. Astra high son seçenektir. Her yükseltme sebebini ve sonucunu kaydet; model kullanımı telemetrisi yoksa yüzde uydurma.

Tek aktif alt ajan kullan, yalnız gerekli dosya ve kabul kriterlerini aktar. Aynı anda tek oyun geliştir. Üç skill, eğitim, lisans, 150–180 özgün görev, 20 hakları doğrulanmış MEB sorusu ve tüm kabul kapıları aynen geçerlidir. Roller ve kapsamları `.codex/agents/` içinde tanımlıdır.

Kaynak https://learn.chatgpt.com/docs/agent-configuration/subagents. `codex debug models` ile mevcut kataloğu, `codex debug prompt-input` ile yüklenen rol tanımlarını kontrol et. TOML okunması gerçek yürütme kanıtı değildir. Önceki CLI `game-developer` özel ajan denemesinde ajan başlatılamadı; neden ve fiilî model/efor telemetrisi doğrulanmadı. Açık parametreli iş görevlendirmeleri çalıştı, ancak bu özel TOML otomatik yönlendirmesinin başarı kanıtı değildir.
