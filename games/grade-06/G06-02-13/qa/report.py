from pathlib import Path
import json
p=Path(__file__).resolve().parent
def read(name):
 b=(p/name).read_bytes()
 return b.decode('utf-16' if b.startswith(bytes([255,254])) else 'utf-8-sig').strip()
pre=json.loads(read('precheck-G06-02-13.json'))
smoke=json.loads(read('smoke.json'))
assert pre['summary']['FAIL']==0 and len(smoke)==3 and read('verify.txt').startswith('PASS')
assert 'passed' in read('vitest.txt') and 'FAIL 0' in read('precheck.txt')
text="""# Aynalar Sarayı · G06-02-13 · Aşama 1

20 Aralık 2026 • kuvvet-arenasi • in_development • bağımsız incelemeye sunulacak dilim

## Kapsam ve deney

Fen Bilimleri 2026–2027 TYMM, s. 127, FB.6.4.1–3 a/b/c, uygulama sınırları s. 128–129. G6-FEN-17, 18 ve 19. Yerel FEN.pdf SHA-256 a56aab9c648f8293341be3f70c0b49e644ecb1d56be9fcaa200d6419bf1eeb97. Belge kopyalanmadı. Süreçler, kapsam dışı alanlar, çakışma, hata kodları ve örnekler [SPEC](../../../content/v9/science/mirror-palace/SPEC.md) içinde.

[Oyun tasarımı](design/GDD.md) ve [eğlence kontrolü](design/FUN_CHECKLIST.md). Altı özgün sahne görevi ve ayrı bir sınav şablonu aynı salonda yedi fazla yürür. Öğrenci tahminini ışık yanmadan önce çizer. İkinci çizim gerekçe olarak değerlendirilen normaldir. Pano, açı pergeli, kıvrımlı folyo, üç kilit ve uzaktan değişen ayna görüntüsü gözlem araçlarıdır. Yanlış denemede hayalet iz gerçek sonuçla birlikte kalır. Kapı ile ustalık ayrıdır. Ustalık için L05'te iki, L06'da üç, L07'de iki temiz ve yardımsız uygulama gerekir. Gerçek MEB sorusu sunulmadı.

## Yerel upstream doğrulaması

`git -C vendor/game-anything remote -v` ile https://github.com/HKUDS/Game-Anything, `git -C vendor/game-anything rev-parse HEAD` ile 6f511d44e692e95e66f89361a54db726387dbc5b doğrulandı. vendor/game-anything.lock.json ile eşleşti. Yerel paket 0.1.3, MIT. README kurulumu npm install. Mevcut kurulum kullanıldı, ağdan kurulum yapılmadı. Plain çekirdek, flat-vector yazı paketi, 3d/renderer-min r187, GLTFLoader, SkeletonUtils, BufferGeometryUtils, MASAL köprüsü ve ga validate kullanıldı. Godot/Unity web dışa aktarımına ihtiyaç yok. balance-3d tork, traffic-3d araç akışı sunduğundan yansıma için özel geometrik kural ve dokunma katmanı uygulandı. Ortak 3D şablon yoktu. Önceki oyunların kalıpları incelendi. Oyunlar arası çalışma zamanı bağımlılığı yok.

## Varlıklar ve ölçüm

[Kaynaklar](art/source/PROVENANCE.md) • [SHA-256 ve lisans manifesti](game/assets/manifest.json). Kenney Mini Characters 2.0 yerel CC0 kopyası ve on özgün CC0 GLB. Saray kemeri, döşeme, giriş ve kanat, fener, prizma, ayna gövdesi, düz ve kıvrımlı yüzey, pano çerçevesi. Toplam 335.852 bayt. Three.js ve eklentileri MIT, Atkinson Hyperlegible Next OFL-1.1. Ses altı olay için 18 yerel Opus varyantı, ses dizini 172.743 bayt. masal-sfx 0.2, tohum 613. Tepe ve RMS kayıtları [ses manifestinde](game/assets/audio/audio-manifest.json). İnsan dinlemesi yapılmadı.

| Playwright Chromium | CSS ve DPR | 3D veya 2D görünüm hazır (ms) | Örneklenen en yüksek çizim çağrısı | Üçgen | Sayfa hatası |
|---|---|---:|---:|---:|---:|
"""
for s in smoke:
 text+=f"| {s['name']} | {s['width']}×{s['height']} @{s['dpr']} | {s['first']} | {s['maxCalls']} | {s['maxTriangles']} | {len(s['errors'])} |\n"
text+="""
Ana kamera perspektif ve 39°. İlk profil 2800×1752 fiziksel piksel. Sayaçlar belirli sahnelerden alınmıştır. Fiziksel cihaz FPS, sıcaklık, bellek ve pil kanıtı yok. Tam tur koşusundaki iki 3D açılışta 3 saniye hedefi aşıldı. Son açılış kontrolünde 737 ve 451 ms ölçüldü. Sistem yükü kaydedilmediğinden ölçümler arasındaki fark için neden çıkarılamaz. Bu ölçüm, ilk gezinmeden görünüm hazır işaretine kadar geçen süredir. Önbellekten etkileşim süresi ayrıca ölçülmedi.

## Kanıt ve sınırlar

- `node games/grade-06/G06-02-13/qa/smoke.mjs` seri Playwright Chromium, 127.0.0.1:9133. Dokunma ile fener, kasıtlı E_RETURN, normal, onarım, pergel, ayna sürükleme, yörünge, ortalama, sessiz ve kayıt geri yükleme denendi. İlerleyen adımlarda çözücünün önerdiği görünür DOM düğmeleri tıklandı. Uzaklık kontrolü dokunmayla kullanıldı. 18 ses dosyası iki profilde de çözüldü. Ses açıkken 20 kaynak, sessize aldıktan sonra 0 ek kaynak görüldü. Bu sayaç duyulabilirlik deneyi sayılmaz.
- Yerel kayıt yüklemesinin ardından bağlantı kesilip tur sonuna varıldı. 2D görünüm `?view=2d` ve azaltılmış hareketle bitirildi. Kabukta kurulum, soğuk çevrimdışı açılış, gerçek WebGL çökmesi, gerçek tablette iki parmak ve çevrimdışı Türkçe TTS kabulü açık.
- Görsel inceleme iki profilde açılış, yanlış tahmin, ölçüm, rehberli açı, folyo, bağımsız gerekçe, tümsek ve uzak çukur ayna, sınav ve finali kapsadı. Kısa görünümde fener konumları ve finalde İngilizce geçmiş paneli düzeltildi. İlk iki doğru ölçüm artık 50° ve 45°. Tam turdan sonra model yüklemesi sırasında düğmenin yer değiştirmesi giderildi. İlk oynanabilir kare 3D hazır olunca gösteriliyor. Açılış ve ilk hareket yeniden ga validate ile sınandı.
- Son başlatma deneyi her iki profilde 3D açılış ve fener eylemi, iki parmakla 1,24× yakınlaştırma ve 1× ortalama, ardından WEBGL_lose_context ile yapay bağlam kaybı ve aynı adımda 2D iz değişimini doğruladı. Donanım arızası denenmedi.
- 3 ve 4 numaralı WARN için çoklu sayısal giriş ve pay/payda çifti bulunmuyor. 5 için üç şıklı tek doğru adımı yok. 9 için denetim ses açıldığında bir başlangıç göremedi. Ek dokunma testi yukarıdaki ses sayaçlarını verdi. Nihai sonuçlar aşağıda.
- Optik model niteldir. Eğimler ve örnek ışınlar discretize edilmiştir. Küresel aynalar ikinci bir sahneyi eğri yüzeyde gösterir. Günlük kullanımlar görev metniyle bağlanır, her bağlam için ayrı araç veya muayene odası modeli yoktur. Özgür sözlü anlatımın niteliği, gerçek öğrenci öğrenmesi ve eğlence puanı otomatik testle belirlenemez. G6, G7, öğretmen incelemesi, izinli MEB değerlendirmesi, bağımsız erken inceleme ve gerçek SM-X810 kabulü açıktır. Commit, push ve dağıtım yapılmadı.

## Ekran görüntüleri
"""
for f in sorted((p/'shots').glob('sm-*.png')):text+='- ['+f.name+'](qa/shots/'+f.name+')\n'
text+="""
## Test çıktıları

Komut sırası ve yazma yönlendirmesi [RUN.md](RUN.md) içinde. Ortak rapor dizinine giden iki çıktı qa dizinine yönlendirildi. Terminalde görünen varsayılan rapor yolu değişmez. [Tam GA günlüğü](qa/ga-validate-G06-02-13.log) ve [ön kontrol JSON](qa/precheck-G06-02-13.json) yerel kanıttır. Vitest filtre dışındaki ortak oyun testlerini atlar. GA determinism kendi denetiminde kapsam dışı, belirlenimcilik birim testinde ayrıca sınandı.
"""
for cmd,name in [('node node_modules/vitest/vitest.mjs run --no-cache --maxWorkers=1 tests/unit/games/G06-02-13.test.ts tests/unit/games.test.ts -t G06-02-13','vitest.txt'),('node scripts/verify-games.mjs G06-02-13','verify.txt'),('npm run precheck -- G06-02-13','precheck.txt'),('node games/grade-06/G06-02-13/qa/smoke.mjs • yapılandırılmış sonuç','smoke.json'),('node games/grade-06/G06-02-13/qa/smoke.mjs --startup • yapılandırılmış sonuç','startup.json')]:
 text+='\n### `'+cmd+'`\n\n```text\n'+read(name)+'\n```\n'
(p.parent/'REPORT.md').write_text(text.replace('discretize edilmiştir','ayrık adımlarla temsil edilir'),'utf8')