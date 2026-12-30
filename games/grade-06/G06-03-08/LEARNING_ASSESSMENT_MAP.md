# Görev Planlayıcısı — 180 Hivebound isteği için Türkçe değerlendirme

**Ders/konu:** 6. sınıf Türkçe · amaç-sonuç ilişkileri ve planlama  
**İçerik durumu:** 180 oyun isteğinin hepsine görev ID'siyle bağlı özgün değerlendirme taslağı üretildi; yazılı yanıt öz değerlendirme aşamasında.  
**Resmî eşleme kapısı:** 2026–2027 TYMM kod/açıklama ve içerik uygunluğu için ortak müfredat sahibi onayı bekliyor.  
**MEB soru adedi:** 0/20 kullanım hakkı, cevap anahtarı ve güncel eşlemesi doğrulanmış; bu taslak MEB sorusu içermez.

## Resmî kapsam

- 4. Tema “İletişim ve Sosyal İlişkiler” amaç bildiren yapıların tanınması/kullanımı için içerik sağlar: `-mak için`, `amacıyla`, `için`, `-ması için`, `niye/niçin`, `diye`, `üzere`. Bu içerik için tek başına ayrı bir çıktı kodu belirtilmemiştir.
- 6. Tema “Lider Ruhlar” anahtar kavramlarında planlama ve zaman yönetimi bulunur. Bu da kendi başına ayrı kodlu öğrenme çıktısı değildir.
- `T.O.6.26`: metindeki probleme çözüm üretebilme.
- `T.D.6.24`: dinleme metnindeki probleme çözüm üretebilme.
- `T.Y.6.16`: çözümü yazılı ifade etme. Kısa yazılı yanıt ve kazanıma uygun rubrik gerekir.
- `T.K.6.19` bu oyunun hedef çıktısı değildir; hiçbir görev bu kodla eşlenmemiştir.

Kaynaklar: [TYMM 6. sınıf Türkçe 4. Tema](https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/270), [TYMM 6. sınıf Türkçe 6. Tema](https://tymm.meb.gov.tr/ortaokul-turkce-dersi/unite/282). Tema içeriği ve resmî çıktı kodu ayrı alanlarda tutulur.

## 180 görevin tasarım dağılımı

| Resmî çıktı | Görev sayısı | Öğrenci yanıtı | Oyunda doğrulama |
|---|---:|---|---|
| `T.O.6.26` | 60 | Görev metnini okuyup üç plan arasından tüm koşulları karşılayanı seçer. | Tek cevap anahtarı, koşul gerekçesi, hedef/eylem hatasına özel geri bildirim. |
| `T.D.6.24` | 60 | Metni cihazdaki Türkçe seslendirmeden dinleyip üç plan arasından tüm koşulları karşılayanı seçer. | Dinleme düğmesi olmadan seçenek açılmaz; ses motoru yoksa görev “ölçülmedi” kalır. |
| `T.Y.6.16` | 60 | 1–2 cümlelik kısa çözüm planı yazar ve üç ölçütlü kontrol listesini kullanır. | Yanıt metni sadece bu cihazın yerel oyun kaydında tutulur. Öz değerlendirme kaydedilir; otomatik/öğretmen puanı ya da ustalık sayılmaz. |
| `T.K.6.19` | 0 | — | Kullanıcının açık kapsam kararına göre bu oyunda yok. |

Her madde mevcut Hivebound `request.id`, başlık ve hedef koşullarıyla eşlenmiştir. Doğru şık tüm hedef koşullarını içerir; yanlış seçenekler eksik hedef, miktar veya eylem yanılgısını ayrı açıklar. `T.O` ve `T.D` yanıtları doğru/yanlış deneme ve düzeltme bilgisiyle kaydedilir. Yazma görevi görev teslim kapısında kısa yanıt ve üç öz değerlendirme ölçütü ister; yazılı yanıt dış servise/analitiğe gönderilmez.

## Kanonik dosyalar

- Oyunun kullandığı içerik: [`hivebound/app/data/learning-tasks.json`](hivebound/app/data/learning-tasks.json)
- İnsan tarafından incelenebilir tam envanter: [`design/LEVEL_DESIGN_180_TURKISH.md`](design/LEVEL_DESIGN_180_TURKISH.md)
- 180 satırlık eşleme tablosu: [`design/CURRICULUM_MAPPING_180.md`](design/CURRICULUM_MAPPING_180.md)
- Tekrarlanabilir içerik üretim aracı: [`design/author-learning-tasks.mjs`](design/author-learning-tasks.mjs)

## Tamamlanma kapıları

İçerik, oyunun Journal raporunda tamamlanmış Hivebound istekleriyle satır satır açılır; bir isteği teslim etmeye çalışmak kendi Türkçe adımını gerektirir. Bu yerel oyun kaydı Academy değerlendirme sayfasına henüz aktarılmıyor. Claude oyunlarının repodaki yerel paketleme biçimi incelendi: game-local `masal.json` + `ga.json` + static `game/index.html`; canonical `MasalBridge` v1; `scripts/sync-games.mjs` ile `public/games/<ID>` ve katalog üretimi. Hivebound hâlâ bu dosyaları/protokolü uygulamadı; sıradaki yerel mühendislik işi budur. `T.Y.6.16` yanıtları v1'in ikili `correct` alanına dürüstçe çevrilemez; çocuk metnini göndermeden rubrik/pending status desteği için platform-owner kararı gerekir. Resmî çıktı kimlikleri ayrıca müfredat sahibiyle uzlaştırılmalı. Supermarket `G06-01-09` verisi, manifesti veya denemeleri bu oyunda kullanılmayacak. Hiçbir canlı dağıtım yapılmayacak.

Görev metinleri özgün Hivebound bağlamında yazılmıştır. Resmî Tema 6'nın içerik çerçevesiyle uyum ve paylaşılan müfredat kayıtlarındaki kod/açıklama uyuşmazlığı çözülmeden bunlar “resmen onaylandı” diye gösterilmez. MEB soru kullanım hakkı ayrı engeldir ve bu içeriklerle karıştırılmaz.
