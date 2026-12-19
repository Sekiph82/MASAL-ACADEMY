# Şehir Mimarı — FUN_CHECKLIST (dilim, ajan ön kontrolü; insan incelemesi değil)

| Soru | Durum | Gerekçe |
|---|---|---|
| İlk 60 sn oynanabilir, metin duvarı yok mu? | evet | İlk ekran: parsel + "ilk sırayı döşe" düğmesi; tek satır yönlendirme. |
| Her 30 sn'de anlamlı karar? | evet | Döşeme sırası / kesim çizgisi / sipariş sayısı. |
| Doğru eylemin görünür sonucu? | evet | Bölge çimle dolar; görev sonunda gerçek 3D ev sokağa eklenir. |
| Yanlış merak uyandırıyor mu? | kısmen | Çit dizilmesi, çimin yola taşması görünür; ses/animasyon cilası sınırlı. |
| Tekrar oynamada yeni durum? | evet | Tohumla dikdörtgen/L/havuz havuzlarından farklı parseller. |
| 12 yaş "çocukça" bulur mu? | belirsiz | Kenney low-poly üslup sade; insan incelemesi gerekli. |
| Rastgele dokunarak ilerlenebilir mi? | hayır | Sayı siparişi tuş takımıyla; birim testi rastgele oyunun bağımsız ustalık vermediğini denetler. |
| 3D öğrenmeye katkı? | kısmen | Kareler/kesim/havuz 3D parselde; ölçü etiketleri bakıştan bağımsız 2D bindirme. Evler ve vatandaş dekor/ödül. |
| Eksik | — | Müzik, ayrı ses kanalları, transfer + sınav ekranı, 150–200 görev envanteri (dilim kapsamı dışında). |

## Tam plan ön kontrolü (2026-12-19, ajan; insan incelemesi değil)

| Soru | Durum | Gerekçe |
|---|---|---|
| Her görevin cevabı dünyada eylem mi? | evet (plan) | `validate.py`: sınav dışı her düğümde `act`, her görevde `world` zorunlu; düz seçim yalnız dünya nesnesine bağlıysa. |
| Mekanik çeşitliliği | evet (plan) | 16 mekanik / 18 dünya eylemi; aynı mekanik tek seviyede yoğun, her seviyede ≥3 etkileşim bileşimi. |
| Rastgele dokunarak ilerlenebilir mi? | hayır (plan) | Sayılar tuş takımıyla; seçimlerde uzunluk ipucu ≤%45 (doğru=tek en uzun %31, tek en kısa %19); gerekçe adımı. |
| Mahalle açılışı / ilerleme hissi | evet (plan) | 3 mahalle, 3 vaka günü; ödül yalnız doğru çözümle, seri/süre/puan yok. |
| Eksik | — | Yeni etkileşimlerin (karo, merdiven, kızak, ikiz, kule, depo) 3D kodu yok; ses/müzik; öğrenci ve öğretmen denemesi. |
