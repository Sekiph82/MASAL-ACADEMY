# Kuvvet Arenası — 200 görev oyun yapılandırması (KA-M2)

Üretim: `node games/grade-06/G06-02-04/tools/gen-task-config.mjs`. Görev metni/çözüm tasks.json'dan birebir; fizik `rules.js` `outcome()`.

## 001 · S1 İtme ve çekme · öğrenme

- **Soru:** Arena girişindeki sandığı ileri iterek işaretli alana götür.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 3 N sağa (kapalı); net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: İtme kuvveti cismin itilme yönünde hareket etmesini sağlayabilir.
- **Animasyonlar:** robot-blue.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Sandığı sağa doğru it" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_PUSHPULL→S1; tekrar seviyeleri: 1; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 002 · S1 İtme ve çekme · öğrenme

- **Soru:** Halat bağlı sandığı kendine çekerek güvenli bölgeye getir.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 3 N sola (kapalı); net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Çekme kuvvetinin etkisini keşfet.
- **Animasyonlar:** robot-blue.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Halatı kendine doğru çek" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_PUSHPULL→S1; tekrar seviyeleri: 1; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 003 · S1 İtme ve çekme · öğrenme

- **Soru:** Alışveriş arabası, kapı, çekmece ve halatı çalıştır; kuvvetleri itme ve çekme olarak sınıflandır.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Günlük hayatta itme ve çekmeyi ayırt et.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** 4 kart doğru gruba (İtme / Çekme)
- **Yanlışta öğretim/telafi:** E_PUSHPULL→S1; tekrar seviyeleri: 1; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 004 · S1 İtme ve çekme · öğrenme

- **Soru:** Kapıyı önce iterek sonra çekerek aç; yönleri karşılaştır.
- **Arka plan / sahne:** depot / door
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** daily/door
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Aynı cisme farklı yönlerde kuvvet uygulanabilir.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Senden uzağa" | seçim = "Sana doğru" | seçim = "Aynı kapıya farklı yönlerde kuvvet uygulanabilir"
- **Yanlışta öğretim/telafi:** E_PUSHPULL→S1; tekrar seviyeleri: 1; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 005 · S1 İtme ve çekme · öğrenme

- **Soru:** Robotun ulaşamadığı sandığı uygun araçlar arasından halat seçerek hareket ettir.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 3 N sola (kapalı); net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Amaca uygun çekme kuvveti oluştur.
- **Animasyonlar:** robot-blue.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Halat" | seçim = "Çekme" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_PUSHPULL→S1; tekrar seviyeleri: 1; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 006 · S1 İtme ve çekme · öğrenme

- **Soru:** İki robotun sandığı aynı hedefe ulaştırmak için farklı konumlardan itmesini veya çekmesini sağla.
- **Arka plan / sahne:** arena / mixed
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 3 N sağa (kapalı), F2 2 N sağa (kapalı); net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: İtme ve çekme aynı yönde hareket oluşturabilir.
- **Animasyonlar:** robot-blue.idle, robot-yellow.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Sağa doğru itmeli" | seçim = "Halatı sağa doğru çekmeli" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "İtme ve çekme aynı yönde hareket oluşturabilir"
- **Yanlışta öğretim/telafi:** E_PUSHPULL→S1; tekrar seviyeleri: 1; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 007 · S2 Kuvvetin etkileri · öğrenme

- **Soru:** Duran oyuncak arabayı kuvvet uygulayarak hareket ettir.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 3 N sağa (kapalı); net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Kuvvet duran cismi hareket ettirebilir.
- **Animasyonlar:** robot-blue.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Arabaya kuvvet uygula (it)" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Hareket ettirdi"
- **Yanlışta öğretim/telafi:** E_EFFECT→S2; tekrar seviyeleri: 2; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 008 · S2 Kuvvetin etkileri · öğrenme

- **Soru:** Hareket eden topu ters yönlü kuvvetle durdur.
- **Arka plan / sahne:** arena / ball
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** daily/ball, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 3 N sola (kapalı); net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Kuvvet hareket eden cismi durdurabilir.
- **Animasyonlar:** robot-blue.idle, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Hareketine ters yönde (sola)" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Kuvvet hareket eden topu durdurabilir"
- **Yanlışta öğretim/telafi:** E_EFFECT→S2; tekrar seviyeleri: 2; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 009 · S2 Kuvvetin etkileri · öğrenme

- **Soru:** İlerleyen yarış arabasına hareket yönünde net kuvvet uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 4 N sağa (kapalı); net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Araba hızlanabilir.
- **Animasyonlar:** robot-blue.idle, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Hareket yönünde (sağa)" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Hızlandı"
- **Yanlışta öğretim/telafi:** E_EFFECT→S2; tekrar seviyeleri: 2; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 010 · S2 Kuvvetin etkileri · öğrenme

- **Soru:** Hedefe hızlı yaklaşan arabayı ters yönlü net kuvvetle yavaşlat.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 4 N sola (kapalı); net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Araba başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.idle, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Harekete ters (sola)" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Araba yavaşladı"
- **Yanlışta öğretim/telafi:** E_EFFECT→S2; tekrar seviyeleri: 2; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 011 · S2 Kuvvetin etkileri · öğrenme

- **Soru:** İlerleyen topa uygun yönde kuvvet uygulayarak farklı hedefe yönlendir.
- **Arka plan / sahne:** arena / ball
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** daily/ball, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 3 N yukarı (kapalı); net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Kuvvet hareket yönünü değiştirebilir.
- **Animasyonlar:** robot-blue.idle, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Yukarı doğru" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Hareket yönünü değiştirdi"
- **Yanlışta öğretim/telafi:** E_EFFECT→S2; tekrar seviyeleri: 2; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 012 · S2 Kuvvetin etkileri · öğrenme

- **Soru:** Sünger, oyun hamuru ve yaya kuvvet uygula; kaldırınca değişimleri karşılaştır.
- **Arka plan / sahne:** lab / deform
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** elastic/spring, elastic/sponge, elastic/clay
- **Öğrenci işlemleri (araç sırası):** siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Şekil değişimi geçici veya kalıcı olabilir.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** 3 kart doğru gruba (Eski şekline döndü (geçici) / Yeni şeklinde kaldı (kalıcı))
- **Yanlışta öğretim/telafi:** E_EFFECT→S2; tekrar seviyeleri: 2; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 013 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** Cetvel, termometre, terazi ve dinamometreden kuvvet ölçme aracını seç.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Dinamometre.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Dinamometre"
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 014 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** Dinamometreye doğru ölçü birimini yerleştir.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-dial, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Newton (N).
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Newton (N)"
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 015 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** Her bölmesi 1 N olan dinamometrenin dördüncü bölmesini oku.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-dial, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 4 N.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 4 N
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 016 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** Her bölmesi 2 N olan dinamometrenin beşinci bölmesini oku.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-dial, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 10 N.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 10 N
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 017 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** 0–10 N aralığı on eşit bölmeli dinamometrenin yedinci bölmesini oku.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-dial, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 7 N.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 7 N
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 018 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** 18 N ölçmek için 5, 10 ve 30 N kapasiteli dinamometrelerden seç.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-dial, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 30 N kapasiteli araç.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "30 N kapasiteli"
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 019 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** Kuvvet yokken 2 N gösteren dinamometreyi ayarla.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-dial, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Sıfır ayarını kontrol et.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Sıfır ayarını yapıp göstergeyi 0'a getiririm"
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 020 · S3 Dinamometre ve Newton · öğrenme

- **Soru:** Aynı dinamometreye 3, 6 ve 9 N uygula; esneklik sınırı içinde uzamayı karşılaştır.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-dial, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** siralama-kartlari → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Kuvvet arttıkça uzama artar.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sıra = 3 N → 6 N → 9 N | seçim = "Kuvvet arttıkça uzama artar"
- **Yanlışta öğretim/telafi:** E_GAUGE→S3; tekrar seviyeleri: 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 021 · S4 Uygulama noktası · öğrenme

- **Soru:** Robotun sandığa temas ettiği noktayı işaretle.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** uygulama-noktasi
- **Başlangıç:** v0=0; F1 3 N sağa; net 3 N
- **Beklenen sonuç:** — Çözüm: Uygulama noktası.
- **Animasyonlar:** robot-blue.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** uygulama noktası = Sandığın sol yüzeyinin ortası
- **Yanlışta öğretim/telafi:** E_POINT→S4; tekrar seviyeleri: 4; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 022 · S4 Uygulama noktası · öğrenme

- **Soru:** Sandığın sol yüzeyinin ortasına sağa yönelen kuvvet oku yerleştir.
- **Arka plan / sahne:** arena / push
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** uygulama-noktasi → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Ok uygulama noktasından başlar.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** uygulama noktası = Sol yüzeyin ortası | seçim = "Sağa"
- **Yanlışta öğretim/telafi:** E_POINT→S4, E_DIRLINE→S6; tekrar seviyeleri: 4, 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 023 · S4 Uygulama noktası · öğrenme

- **Soru:** Halatın arabaya bağlandığı noktayı ve çekme yönünü ayrı göster.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** uygulama-noktasi → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 3 N sola; net -3 N
- **Beklenen sonuç:** — Çözüm: Nokta ve yön ayrı özelliklerdir.
- **Animasyonlar:** robot-blue.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** uygulama noktası = Arabanın sol ucundaki halka | seçim = "Sola (halat yönünde)" | seçim = "Uygulama noktası ve yön ayrı özelliklerdir"
- **Yanlışta öğretim/telafi:** E_POINT→S4, E_DIRLINE→S6; tekrar seviyeleri: 4, 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 024 · S4 Uygulama noktası · öğrenme

- **Soru:** Sandığa uygulanan kuvvetin yanlış çizilmiş başlangıç noktasını düzelt.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** uygulama-noktasi
- **Başlangıç:** v0=0; F1 4 N sağa; net 4 N
- **Beklenen sonuç:** — Çözüm: Ok uygulama noktasından başlamalı.
- **Animasyonlar:** robot-blue.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** uygulama noktası = Robotun temas ettiği sol yüzey
- **Yanlışta öğretim/telafi:** E_POINT→S4; tekrar seviyeleri: 4; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 025 · S4 Uygulama noktası · öğrenme

- **Soru:** İki robotun kuvvetlerini kendi temas noktalarından başlayan oklarla göster.
- **Arka plan / sahne:** arena / mixed
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** uygulama-noktasi → uygulama-noktasi
- **Başlangıç:** v0=0; F1 3 N sağa, F2 2 N sağa; net 5 N
- **Beklenen sonuç:** — Çözüm: Farklı noktalardan kuvvet uygulanabilir.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** uygulama noktası = Sol yüzey (iten robot) | uygulama noktası = Sağ yüzey (halat halkası)
- **Yanlışta öğretim/telafi:** E_POINT→S4; tekrar seviyeleri: 4; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 026 · S4 Uygulama noktası · öğrenme

- **Soru:** Üç şemadan gerçek uygulama noktalarıyla uyumlu olanı seç ve gerekçelendir.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Uygulama noktalarını doğru yorumla.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "A: Ok sandığın sol yüzeyinden sağa başlıyor" | seçim = "Ok, kuvvetin uygulandığı temas noktasından başlar"
- **Yanlışta öğretim/telafi:** E_POINT→S4; tekrar seviyeleri: 4; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 027 · S5 Kuvvet büyüklüğü · öğrenme

- **Soru:** Robot kuvvetini 3 N'dan 6 N'a yükselt; dinamometreyi gözlemle.
- **Arka plan / sahne:** lab / gauge
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** dynamometers/dyn-tube, dynamometers/dyn-dial
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → sayi-tuslari
- **Başlangıç:** v0=0; F1 3 N sağa [ayarlanır]; net 3 N
- **Beklenen sonuç:** — Çözüm: Kuvvet büyüklüğü ölçülebilir.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[0,6]} | sayı = 6 N
- **Yanlışta öğretim/telafi:** E_SIZE→S5, E_GAUGE→S3; tekrar seviyeleri: 5, 3; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 028 · S5 Kuvvet büyüklüğü · öğrenme

- **Soru:** 4 N ve 9 N uygulayan robotları karşılaştır.
- **Arka plan / sahne:** arena / push2
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 9 N sağa; net 13 N
- **Beklenen sonuç:** — Çözüm: 9 N > 4 N.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "9 N uygulayan"
- **Yanlışta öğretim/telafi:** E_SIZE→S5; tekrar seviyeleri: 5; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 029 · S5 Kuvvet büyüklüğü · öğrenme

- **Soru:** 2, 7 ve 5 N kuvvetlerini küçükten büyüğe sırala.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** siralama-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 2 < 5 < 7 N.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sıra = 2 N → 5 N → 7 N
- **Yanlışta öğretim/telafi:** E_SIZE→S5; tekrar seviyeleri: 5; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 030 · S5 Kuvvet büyüklüğü · öğrenme

- **Soru:** Her birimi 2 N olan çizimde 8 N oku oluştur.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Dört birim.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 4 kare sağa (ölçek 1 kare = 2 N → 8 N)
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 031 · S5 Kuvvet büyüklüğü · öğrenme

- **Soru:** Sağa ve sola 6 N kuvvet oluştur; büyüklüklerini karşılaştır.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → kuvvet-oku-cetveli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Büyüklükler eşit.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 6 kare sağa (ölçek 1 kare = 1 N → 6 N) | ok = 6 kare sola (ölçek 1 kare = 1 N → 6 N) | seçim = "Eşit"
- **Yanlışta öğretim/telafi:** E_SCALE→S7, E_SIZE→S5; tekrar seviyeleri: 7, 5; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 032 · S5 Kuvvet büyüklüğü · öğrenme

- **Soru:** 12 N kuvvet 4 N kuvvetin kaç katıdır?
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 3 kat.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 3 kat
- **Yanlışta öğretim/telafi:** E_SIZE→S5; tekrar seviyeleri: 5; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 033 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Sandığa sağa 5 N kuvvet uygula; yönünü belirt.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 5 N sağa (kapalı); net 0 N
- **Beklenen sonuç:** — Çözüm: Sağ.
- **Animasyonlar:** robot-blue.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Soldan sağa it" | seçim = "Sağ"
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 034 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Sandığa sola 5 N uygula; doğrultusunu belirt.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; F1 5 N sola; net -5 N
- **Beklenen sonuç:** — Çözüm: Yatay, sol.
- **Animasyonlar:** robot-blue.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Yatay doğrultu, sol yön"
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 035 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Yük kaldırma robotuna yukarı 8 N uygulat.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 8 N yukarı (kapalı); net 0 N
- **Beklenen sonuç:** — Çözüm: Düşey, yukarı.
- **Animasyonlar:** robot-blue.lift, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Yükü yukarı çek" | seçim = "Düşey, yukarı"
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 036 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Aşağı ve yukarı kuvvetleri aynı doğrultu grubuna koy.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Düşey.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** 2 kart doğru gruba (Düşey / Yatay)
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 037 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Sağ, sol, yukarı, aşağı kuvvetleri doğrultularına göre sınıflandır.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Yatay: sağ ve sol; düşey: yukarı ve aşağı.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** 4 kart doğru gruba (Yatay / Düşey)
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 038 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Doğu ve batı yönlü kuvvetlerin yön ve doğrultularını karşılaştır.
- **Arka plan / sahne:** lab / compass
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** measure/compass
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Zıt yön, aynı doğrultu.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Zıt" | seçim = "Aynı (doğu-batı doğrultusu)"
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 039 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Sağ ve sol kuvvetlerin farklı doğrultuda olduğunu söyleyen robotu düzelt.
- **Arka plan / sahne:** arena / push2
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 4 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: Yön ve doğrultu farklı kavramlardır.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Sağ ve sol aynı yatay doğrultuda, zıt yöndedir"
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 040 · S6 Yön ve doğrultu · öğrenme

- **Soru:** Verilen dört kuvvetin uygulama noktası, büyüklüğü, yönü ve doğrultusunu tanımla.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** uygulama-noktasi → sayi-tuslari → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 5 N sağa; net 5 N
- **Beklenen sonuç:** — Çözüm: Dört özelliği eksiksiz yorumla.
- **Animasyonlar:** robot-blue.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** uygulama noktası = Sandığın sol yüzeyinin ortası | sayı = 5 N | seçim = "Sağ" | seçim = "Yatay"
- **Yanlışta öğretim/telafi:** E_POINT→S4, E_SIZE→S5, E_DIRLINE→S6; tekrar seviyeleri: 4, 5, 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 041 · S7 Ölçekli kuvvet okları · öğrenme

- **Soru:** Her kare 1 N iken sağa 5 N ok çiz.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Beş kare sağa.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sağa (ölçek 1 kare = 1 N → 5 N)
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 042 · S7 Ölçekli kuvvet okları · öğrenme

- **Soru:** Her kare 2 N iken sola 10 N ok çiz.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Beş kare sola.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sola (ölçek 1 kare = 2 N → 10 N)
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 043 · S7 Ölçekli kuvvet okları · öğrenme

- **Soru:** Her kare 3 N iken yukarı 12 N ok çiz.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Dört kare yukarı.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 4 kare yukarı (ölçek 1 kare = 3 N → 12 N)
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 044 · S7 Ölçekli kuvvet okları · öğrenme

- **Soru:** Her kare 2 N iken 4 N ve 8 N okları göster.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: İki ve dört kare.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 2 kare sağa (ölçek 1 kare = 2 N → 4 N) | ok = 4 kare sağa (ölçek 1 kare = 2 N → 8 N)
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 045 · S7 Ölçekli kuvvet okları · öğrenme

- **Soru:** Eşit büyüklükte zıt yönlü iki ok oluştur.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Eşit uzunluk, zıt yön.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 3 kare sağa (ölçek 1 kare = 1 N → 3 N) | ok = 3 kare sola (ölçek 1 kare = 1 N → 3 N)
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 046 · S7 Ölçekli kuvvet okları · öğrenme

- **Soru:** Her kare 2 N iken altı karelik okun büyüklüğünü hesapla.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 12 N.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 12 N
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 047 · S8 Şema okuma ve düzeltme · öğrenme

- **Soru:** Her kare 2 N, ok üç kare sağa; büyüklük, yön ve doğrultuyu belirle.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 6 N, sağ, yatay.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 6 N | seçim = "Sağ" | seçim = "Yatay"
- **Yanlışta öğretim/telafi:** E_SCALE→S7, E_DIRLINE→S6; tekrar seviyeleri: 7, 6; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 048 · S8 Şema okuma ve düzeltme · öğrenme

- **Soru:** 4 N ve 8 N okları eşit çizilmiş; düzelt.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 8 N oku iki kat uzun olmalı.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 8 kare sağa (ölçek 1 kare = 1 N → 8 N) | seçim = "İki katı"
- **Yanlışta öğretim/telafi:** E_DIAGRAM→S8; tekrar seviyeleri: 8; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 049 · S8 Şema okuma ve düzeltme · öğrenme

- **Soru:** Sandık sola çekilirken sağa çizilmiş oku düzelt.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 3 N sola; net -3 N
- **Beklenen sonuç:** — Çözüm: Sola yönelt.
- **Animasyonlar:** robot-blue.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 3 kare sola (ölçek 1 kare = 1 N → 3 N)
- **Yanlışta öğretim/telafi:** E_DIAGRAM→S8; tekrar seviyeleri: 8; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 050 · S8 Şema okuma ve düzeltme · öğrenme

- **Soru:** Uygulama noktası, ölçek ve yönü eksik şemayı tamamla.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** uygulama-noktasi → soru-paneli → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 4 N sağa; net 4 N
- **Beklenen sonuç:** — Çözüm: Eksiksiz kuvvet gösterimi.
- **Animasyonlar:** robot-blue.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** uygulama noktası = Sandığın sol yüzeyinin ortası | seçim = "1 kare = 1 N" | ok = 4 kare sağa (ölçek 1 kare = 1 N → 4 N)
- **Yanlışta öğretim/telafi:** E_POINT→S4, E_DIAGRAM→S8; tekrar seviyeleri: 4, 8; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 051 · S8 Şema okuma ve düzeltme · öğrenme

- **Soru:** 8 N kuvveti 1 kare=1 N ve 1 kare=2 N ölçeklerinde karşılaştır.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → kuvvet-oku-cetveli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Sekiz ve dört kare; kuvvetler eşit.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 8 kare sağa (ölçek 1 kare = 1 N → 8 N) | ok = 4 kare sağa (ölçek 1 kare = 2 N → 8 N) | seçim = "Eşit"
- **Yanlışta öğretim/telafi:** E_SCALE→S7; tekrar seviyeleri: 7; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 052 · S8 Şema okuma ve düzeltme · öğrenme

- **Soru:** Uzun okun daha uzun yol anlamına geldiğini söyleyen robotu düzelt.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Ok uzunluğu kuvvet büyüklüğünü gösterir.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Kuvvetin büyüklüğünü"
- **Yanlışta öğretim/telafi:** E_DIAGRAM→S8; tekrar seviyeleri: 8; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 053 · S9 Aynı yönlü iki kuvvet · öğrenme

- **Soru:** Sandığı sağa 3 N ve 4 N ile it; toplam etkiyi tahmin et.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 3 N sağa, F2 4 N sağa; net 7 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: 7 N sağa.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "7 N sağa" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | ok = 7 kare sağa (ölçek 1 kare = 1 N → 7 N)
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9; tekrar seviyeleri: 9; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 054 · S9 Aynı yönlü iki kuvvet · öğrenme

- **Soru:** Arabayı sola 5 N ve 6 N ile çek; bileşkeyi oluştur.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); robot-yellow (F2, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 5 N sola, F2 6 N sola; net -11 N
- **Beklenen sonuç:** — Çözüm: 11 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 11 kare sola (ölçek 1 kare = 1 N → 11 N)
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9; tekrar seviyeleri: 9; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 055 · S9 Aynı yönlü iki kuvvet · öğrenme

- **Soru:** Yukarı 8 N ve 7 N kuvvetleri birleştir.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, lift, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 8 N yukarı, F2 7 N yukarı; net 15 N
- **Beklenen sonuç:** — Çözüm: 15 N yukarı.
- **Animasyonlar:** robot-blue.lift, robot-yellow.lift, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare yukarı (ölçek 1 kare = 3 N → 15 N)
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9; tekrar seviyeleri: 9; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 056 · S9 Aynı yönlü iki kuvvet · öğrenme

- **Soru:** Aynı yönlü 2 N ve 9 N oklarını uç uca yerleştir.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 11 N aynı yönde.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 11 kare sağa (ölçek 1 kare = 1 N → 11 N)
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9; tekrar seviyeleri: 9; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 057 · S9 Aynı yönlü iki kuvvet · öğrenme

- **Soru:** Sağa 6 N ve 6 N uygulayan iki robotu tek robotla eşdeğer yap.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); robot-green (F3, push, sol 3. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 6 N sağa, F2 6 N sağa, F3 0 N sağa [ayarlanır]; net 12 N
- **Beklenen sonuç:** — Çözüm: 12 N sağa.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[2,12]}
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9; tekrar seviyeleri: 9; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 058 · S9 Aynı yönlü iki kuvvet · öğrenme

- **Soru:** Aynı yönlü pozitif büyüklükte iki kuvvetin bileşkesi herhangi birinden küçük olabilir mi? Deney yap.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 2 N sağa [ayarlanır], F2 5 N sağa [ayarlanır]; net 7 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: Hayır; her birinden büyüktür.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Hayır; her birinden büyüktür"
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9; tekrar seviyeleri: 9; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 059 · S10 Aynı yönlü problem çözme · öğrenme

- **Soru:** Sağa toplam 15 N gerekiyor; ilk robot 9 N, ikinciyi ayarla.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 9 N sağa, F2 0 N sağa [ayarlanır]; net 9 N
- **Beklenen sonuç:** — Çözüm: 6 N sağa.
- **Animasyonlar:** robot-blue.push, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,6]}
- **Yanlışta öğretim/telafi:** E_SAME_SOLVE→S10; tekrar seviyeleri: 10; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 060 · S10 Aynı yönlü problem çözme · öğrenme

- **Soru:** Kaldırma robotları toplam 24 N; ilki 10 N, ikinciyi bul.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, lift, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 10 N yukarı, F2 0 N yukarı [ayarlanır]; net 10 N
- **Beklenen sonuç:** — Çözüm: 14 N yukarı.
- **Animasyonlar:** robot-blue.lift, robot-yellow.lift, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,14]}
- **Yanlışta öğretim/telafi:** E_SAME_SOLVE→S10; tekrar seviyeleri: 10; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 061 · S10 Aynı yönlü problem çözme · öğrenme

- **Soru:** 18 N sağ bileşke için iki farklı kombinasyon tasarla.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 0 N sağa [ayarlanır], F2 0 N sağa [ayarlanır]; net 0 N
- **Beklenen sonuç:** — Çözüm: Örnek 8+10 ve 6+12 N.
- **Animasyonlar:** robot-blue.idle, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":18} · 2 farklı çözüm
- **Yanlışta öğretim/telafi:** E_SAME_SOLVE→S10; tekrar seviyeleri: 10; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 062 · S10 Aynı yönlü problem çözme · öğrenme

- **Soru:** Üç robot arasından 4 N ve 7 N olanları seçip 11 N sağ oluştur.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); robot-green (F3, push, sol 3. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 4 N sağa (kapalı) [ayarlanır], F2 7 N sağa (kapalı) [ayarlanır], F3 5 N sağa (kapalı) [ayarlanır]; net 0 N
- **Beklenen sonuç:** — Çözüm: 4+7=11 N sağa.
- **Animasyonlar:** robot-blue.idle, robot-yellow.idle, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":11,"on":[0,1]}
- **Yanlışta öğretim/telafi:** E_SAME_SOLVE→S10; tekrar seviyeleri: 10; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 063 · S10 Aynı yönlü problem çözme · öğrenme

- **Soru:** Aynı yönlü 8 N ve 3 N bileşkesini 5 N bulan robotu düzelt.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** soru-paneli → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 8 N sağa, F2 3 N sağa; net 11 N
- **Beklenen sonuç:** — Çözüm: 11 N.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "11 N; aynı yönlü kuvvetler toplanır" | ok = 11 kare sağa (ölçek 1 kare = 1 N → 11 N)
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9; tekrar seviyeleri: 9; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 064 · S10 Aynı yönlü problem çözme · öğrenme

- **Soru:** Sağa 12 N ve 5 N uygulayanlardan ikinciyi kaldır.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → kuvveti-ayarla → soru-paneli
- **Başlangıç:** v0=0; F1 12 N sağa, F2 5 N sağa [ayarlanır]; net 17 N
- **Beklenen sonuç:** — Çözüm: 17 N'dan 12 N'a düşer; yön değişmez.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 17 N | kuvvetler hedefi sağlar: {"on":[0],"net":12} | seçim = "17 N'dan 12 N'a düştü, yön değişmedi"
- **Yanlışta öğretim/telafi:** E_SAME_SUB→S9, E_SAME_SOLVE→S10; tekrar seviyeleri: 9, 10; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 065 · S11 Zıt yönlü kuvvet farkı · öğrenme

- **Soru:** Sağa 8 N, sola 3 N; bileşkeyi hesapla.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 8 N sağa, F2 3 N sola; net 5 N
- **Beklenen sonuç:** — Çözüm: 5 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 5 N | seçim = "Sağa"
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11, E_OPP_INFER→S12; tekrar seviyeleri: 11, 12; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 066 · S11 Zıt yönlü kuvvet farkı · öğrenme

- **Soru:** Sağa 4 N, sola 9 N; bileşkeyi çiz.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 9 N sola; net -5 N
- **Beklenen sonuç:** — Çözüm: 5 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sola (ölçek 1 kare = 1 N → 5 N)
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11; tekrar seviyeleri: 11; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 067 · S11 Zıt yönlü kuvvet farkı · öğrenme

- **Soru:** Yukarı 15 N, aşağı 10 N; karşılaştır.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, pull-down, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 15 N yukarı, F2 10 N aşağı; net 5 N
- **Beklenen sonuç:** — Çözüm: 5 N yukarı.
- **Animasyonlar:** robot-blue.lift, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare yukarı (ölçek 1 kare = 1 N → 5 N)
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11; tekrar seviyeleri: 11; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 068 · S11 Zıt yönlü kuvvet farkı · öğrenme

- **Soru:** Yukarı 6 N, aşağı 14 N; bileşkeyi bul.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, pull-down, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 6 N yukarı, F2 14 N aşağı; net -8 N
- **Beklenen sonuç:** — Çözüm: 8 N aşağı.
- **Animasyonlar:** robot-blue.lift, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 8 N | seçim = "Aşağı"
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11, E_OPP_INFER→S12; tekrar seviyeleri: 11, 12; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 069 · S11 Zıt yönlü kuvvet farkı · öğrenme

- **Soru:** Halat takımları 12 N ve 7 N zıt yönlü; bileşkeyi göster.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); robot-yellow (F2, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 12 N sola, F2 7 N sağa; net -5 N
- **Beklenen sonuç:** — Çözüm: 5 N büyük kuvvet yönünde.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sola (ölçek 1 kare = 1 N → 5 N)
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11; tekrar seviyeleri: 11; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 070 · S11 Zıt yönlü kuvvet farkı · öğrenme

- **Soru:** Zıt 10 N ve 4 N oklarını eşleştirip kalanı göster.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** data/panel-graph, measure/ruler
- **Öğrenci işlemleri (araç sırası):** soru-paneli → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 6 N büyük kuvvet yönünde.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "4 N" | ok = 6 kare sağa (ölçek 1 kare = 1 N → 6 N)
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11; tekrar seviyeleri: 11; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 071 · S12 Zıt yönlü çıkarımlar · öğrenme

- **Soru:** Sağa 12 N, sola 5 N; sol kuvveti 3 N artır.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 12 N sağa, F2 5 N sola [ayarlanır]; net 7 N
- **Beklenen sonuç:** — Çözüm: 4 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,8]} | ok = 4 kare sağa (ölçek 1 kare = 1 N → 4 N)
- **Yanlışta öğretim/telafi:** E_OPP_INFER→S12; tekrar seviyeleri: 12; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 072 · S12 Zıt yönlü çıkarımlar · öğrenme

- **Soru:** Sağa 6 N, sola 10 N; sağı 13 N'a çıkar.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → kuvveti-ayarla → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 6 N sağa [ayarlanır], F2 10 N sola; net -4 N
- **Beklenen sonuç:** — Çözüm: Önce 4 N sola, sonra 3 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 4 kare sola (ölçek 1 kare = 1 N → 4 N) | kuvvetler hedefi sağlar: {"force":[0,13]} | ok = 3 kare sağa (ölçek 1 kare = 1 N → 3 N)
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11, E_OPP_INFER→S12; tekrar seviyeleri: 11, 12; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 073 · S12 Zıt yönlü çıkarımlar · öğrenme

- **Soru:** Sağa 9 N, sola 9 N; bileşkeyi bul.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 9 N sağa, F2 9 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N)
- **Yanlışta öğretim/telafi:** E_OPP_INFER→S12; tekrar seviyeleri: 12; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 074 · S12 Zıt yönlü çıkarımlar · öğrenme

- **Soru:** Zıt 14 N ve 6 N kuvveti 20 N bulan robotu düzelt.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** soru-paneli → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 14 N sağa, F2 6 N sola; net 8 N
- **Beklenen sonuç:** — Çözüm: 8 N büyük kuvvet yönünde.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "8 N, büyük kuvvet yönünde" | ok = 8 kare sağa (ölçek 1 kare = 1 N → 8 N)
- **Yanlışta öğretim/telafi:** E_OPP_ADD→S11; tekrar seviyeleri: 11; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 075 · S12 Zıt yönlü çıkarımlar · öğrenme

- **Soru:** Zıt kuvvetler her zaman birbirini yok eder iddiasını iki deneyle sına.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → kuvveti-ayarla → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 6 N sağa, F2 6 N sola [ayarlanır]; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: 6 ve 6 dengeler; 6 ve 4 dengelemez.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | kuvvetler hedefi sağlar: {"force":[1,4]} | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "İddia yanlış: 6–6 dengeler, 6–4 dengelemez"
- **Yanlışta öğretim/telafi:** E_OPP_INFER→S12; tekrar seviyeleri: 12; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 076 · S12 Zıt yönlü çıkarımlar · öğrenme

- **Soru:** Bileşke 4 N sola, sağ kuvvet 7 N; solu bul.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 7 N sağa, F2 ? N sola [ayarlanır]; net 7 N
- **Beklenen sonuç:** — Çözüm: 11 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,11]}
- **Yanlışta öğretim/telafi:** E_OPP_INFER→S12; tekrar seviyeleri: 12; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 077 · S13 Çoklu kuvvetler · öğrenme

- **Soru:** Sağa 2, 4, 6 N kuvvet uygula.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); robot-green (F3, push, sol 3. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 2 N sağa, F2 4 N sağa, F3 6 N sağa; net 12 N
- **Beklenen sonuç:** — Çözüm: 12 N sağa.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, robot-green.push, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 12 kare sağa (ölçek 1 kare = 1 N → 12 N)
- **Yanlışta öğretim/telafi:** E_GROUP→S13; tekrar seviyeleri: 13; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 078 · S13 Çoklu kuvvetler · öğrenme

- **Soru:** Sağa 5 ve 7 N, sola 4 N.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 5 N sağa, F2 7 N sağa, F3 4 N sola; net 8 N
- **Beklenen sonuç:** — Çözüm: 8 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 8 kare sağa (ölçek 1 kare = 1 N → 8 N)
- **Yanlışta öğretim/telafi:** E_GROUP→S13; tekrar seviyeleri: 13; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 079 · S13 Çoklu kuvvetler · öğrenme

- **Soru:** Sağa 10 N, sola 3 ve 9 N.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 10 N sağa, F2 3 N sola, F3 9 N sola; net -2 N
- **Beklenen sonuç:** — Çözüm: 2 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 2 kare sola (ölçek 1 kare = 1 N → 2 N)
- **Yanlışta öğretim/telafi:** E_GROUP→S13; tekrar seviyeleri: 13; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 080 · S13 Çoklu kuvvetler · öğrenme

- **Soru:** Sağa 4 ve 6 N, sola 2 ve 5 N.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); robot-orange (F4, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → sayi-tuslari → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 6 N sağa, F3 2 N sola, F4 5 N sola; net 3 N
- **Beklenen sonuç:** — Çözüm: 3 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, robot-orange.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 10 N | sayı = 7 N | ok = 3 kare sağa (ölçek 1 kare = 1 N → 3 N)
- **Yanlışta öğretim/telafi:** E_GROUP→S13; tekrar seviyeleri: 13; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 081 · S13 Çoklu kuvvetler · öğrenme

- **Soru:** Yukarı 8 ve 6 N, aşağı 5 ve 4 N.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, lift, yükün yanında); robot-green (F3, pull-down, yükün yanında); robot-orange (F4, pull-down, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 8 N yukarı, F2 6 N yukarı, F3 5 N aşağı, F4 4 N aşağı; net 5 N
- **Beklenen sonuç:** — Çözüm: 5 N yukarı.
- **Animasyonlar:** robot-blue.lift, robot-yellow.lift, robot-green.pull, robot-orange.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare yukarı (ölçek 1 kare = 1 N → 5 N)
- **Yanlışta öğretim/telafi:** E_GROUP→S13; tekrar seviyeleri: 13; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 082 · S13 Çoklu kuvvetler · öğrenme

- **Soru:** Sağa 3 ve 7 N, sola 4 ve 6 N.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); robot-orange (F4, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 3 N sağa, F2 7 N sağa, F3 4 N sola, F4 6 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, robot-orange.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N)
- **Yanlışta öğretim/telafi:** E_GROUP→S13; tekrar seviyeleri: 13; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 083 · S14 Bileşke modelleme · öğrenme

- **Soru:** Üç robotun 15 N sağ bileşkesini tek robotla oluştur.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); robot-green (F3, push, sol 3. sıra); robot-orange (F4, push, sol 4. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 5 N sağa, F3 6 N sağa, F4 0 N sağa [ayarlanır]; net 15 N
- **Beklenen sonuç:** — Çözüm: 15 N sağa; bileşke toplam etkiyi temsil eder.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, robot-green.push, robot-orange.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[3,15]} | seçim = "Bileşke kuvvet"
- **Yanlışta öğretim/telafi:** E_NET_MODEL→S14; tekrar seviyeleri: 14; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 084 · S14 Bileşke modelleme · öğrenme

- **Soru:** Sağa 8 ve 3 N, sola 5 N; ölçekli bileşke çiz.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 8 N sağa, F2 3 N sağa, F3 5 N sola; net 6 N
- **Beklenen sonuç:** — Çözüm: 6 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 6 kare sağa (ölçek 1 kare = 1 N → 6 N)
- **Yanlışta öğretim/telafi:** E_NET_MODEL→S14; tekrar seviyeleri: 14; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 085 · S14 Bileşke modelleme · öğrenme

- **Soru:** Sağa 4 N, sola 5 ve 7 N; bileşkeyi göster.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 5 N sola, F3 7 N sola; net -8 N
- **Beklenen sonuç:** — Çözüm: 8 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 8 kare sola (ölçek 1 kare = 1 N → 8 N)
- **Yanlışta öğretim/telafi:** E_NET_MODEL→S14; tekrar seviyeleri: 14; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 086 · S14 Bileşke modelleme · öğrenme

- **Soru:** Sıfır bileşkeye yanlış çizilen 5 N sağ oku düzelt.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli
- **Başlangıç:** v0=0; F1 5 N sağa, F2 5 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N; belirli yön yok.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N) | seçim = "Belirli bir yönü yoktur"
- **Yanlışta öğretim/telafi:** E_NET_MODEL→S14; tekrar seviyeleri: 14; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 087 · S14 Bileşke modelleme · öğrenme

- **Soru:** İki kombinasyonla 8 N sağ bileşke üret.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 0 N sağa [ayarlanır], F2 0 N sağa [ayarlanır], F3 0 N sola [ayarlanır]; net 0 N
- **Beklenen sonuç:** — Çözüm: 5+3 veya 12−4 N.
- **Animasyonlar:** robot-blue.idle, robot-yellow.idle, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":8} · 2 farklı çözüm
- **Yanlışta öğretim/telafi:** E_NET_MODEL→S14; tekrar seviyeleri: 14; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 088 · S14 Bileşke modelleme · öğrenme

- **Soru:** Eşit büyüklükte fakat zıt yönlü bileşkelerin etkilerini karşılaştır.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 5 N sağa; net 5 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: Yönleri farklıdır.
- **Animasyonlar:** robot-green.idle, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Büyüklükler eşit, yönleri farklı; sandıklar zıt yönlere gider"
- **Yanlışta öğretim/telafi:** E_NET_MODEL→S14; tekrar seviyeleri: 14; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 089 · S15 Stratejik bileşke görevleri · öğrenme

- **Soru:** 6 N sağ ve 2 N sol kuvvetli sandığa robot ekleyerek 10 N sağ net kuvvet oluştur.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sağ 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 6 N sağa, F2 2 N sola, F3 0 N sağa [ayarlanır]; net 4 N
- **Beklenen sonuç:** — Çözüm: 6 N sağa ekle.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[2,6]}
- **Yanlışta öğretim/telafi:** E_STRATEGY→S15; tekrar seviyeleri: 15; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 090 · S15 Stratejik bileşke görevleri · öğrenme

- **Soru:** 18 N sağ ve 12 N sol sistemde yalnız bir kuvveti değiştirip 9 N sağ bileşke yap.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 18 N sağa [ayarlanır], F2 12 N sola [ayarlanır]; net 6 N
- **Beklenen sonuç:** — Çözüm: Sağı 3 N artır veya solu 3 N azalt.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":9,"oneChange":true} · 2 farklı çözüm
- **Yanlışta öğretim/telafi:** E_STRATEGY→S15; tekrar seviyeleri: 15; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 091 · S15 Stratejik bileşke görevleri · öğrenme

- **Soru:** Sağa 3, 5, 7 N; sola 4, 6 N uygulayan beş robotun bileşkesini bul.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sağ 3. sıra); robot-orange (F4, pull, sol 1. sıra); robot-pink (F5, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → sayi-tuslari → kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 3 N sağa, F2 5 N sağa, F3 7 N sağa, F4 4 N sola, F5 6 N sola; net 5 N
- **Beklenen sonuç:** — Çözüm: 5 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, robot-orange.pull, robot-pink.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 15 N | sayı = 10 N | ok = 5 kare sağa (ölçek 1 kare = 1 N → 5 N)
- **Yanlışta öğretim/telafi:** E_GROUP→S13, E_STRATEGY→S15; tekrar seviyeleri: 13, 15; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 092 · S15 Stratejik bileşke görevleri · öğrenme

- **Soru:** Bileşkeyi değiştirmeden iki robot ekle.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sağ 2. sıra); robot-orange (F4, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 5 N sağa, F2 2 N sola, F3 0 N sağa [ayarlanır], F4 0 N sola [ayarlanır]; net 3 N
- **Beklenen sonuç:** — Çözüm: Örnek 4 N sağ ve 4 N sol.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.idle, robot-orange.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":3,"nonzero":[2,3]} · 1 farklı çözüm
- **Yanlışta öğretim/telafi:** E_STRATEGY→S15; tekrar seviyeleri: 15; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 093 · S15 Stratejik bileşke görevleri · öğrenme

- **Soru:** 12 N sağ bileşke için üç kombinasyon oluştur.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 0 N sağa [ayarlanır], F2 0 N sağa [ayarlanır], F3 0 N sola [ayarlanır]; net 0 N
- **Beklenen sonuç:** — Çözüm: 7+5; 15−3; 8+6−2.
- **Animasyonlar:** robot-blue.idle, robot-yellow.idle, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":12} · 3 farklı çözüm
- **Yanlışta öğretim/telafi:** E_STRATEGY→S15; tekrar seviyeleri: 15; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 094 · S15 Stratejik bileşke görevleri · öğrenme

- **Soru:** 4, 6 ve 10 N robotlarının yönlerini seçerek bileşkeyi sıfır yap.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sağ 3. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** yonu-sec
- **Başlangıç:** v0=0; F1 4 N sağa [ayarlanır], F2 6 N sağa [ayarlanır], F3 10 N sağa [ayarlanır]; net 20 N
- **Beklenen sonuç:** — Çözüm: 4 ve 6 aynı yönde, 10 zıt.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":0}
- **Yanlışta öğretim/telafi:** E_STRATEGY→S15; tekrar seviyeleri: 15; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 095 · S16 Dengeleyici kuvvet · öğrenme

- **Soru:** 8 N sağ bileşkeyi dengele.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 8 N sağa; net 8 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: 8 N sola.
- **Animasyonlar:** robot-blue.push, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 8 kare sola (ölçek 1 kare = 1 N → 8 N) | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BALANCER→S16; tekrar seviyeleri: 16; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 096 · S16 Dengeleyici kuvvet · öğrenme

- **Soru:** 13 N sol bileşkeyi dengele.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 13 N sola; net -13 N
- **Beklenen sonuç:** Cisim sola doğru harekete başlar ve hızlanır. Çözüm: 13 N sağa.
- **Animasyonlar:** robot-blue.push, obj.startL, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 13 N | seçim = "Sağa" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BALANCER→S16; tekrar seviyeleri: 16; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 097 · S16 Dengeleyici kuvvet · öğrenme

- **Soru:** 9 N yukarı bileşkeyi dengele.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 9 N yukarı; net 9 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: 9 N aşağı.
- **Animasyonlar:** robot-blue.lift, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 3 kare aşağı (ölçek 1 kare = 3 N → 9 N) | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BALANCER→S16; tekrar seviyeleri: 16; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 098 · S16 Dengeleyici kuvvet · öğrenme

- **Soru:** 12 N sağ, 5 N sol sisteme üçüncü robotla denge kur.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 12 N sağa, F2 5 N sola, F3 0 N sola [ayarlanır]; net 7 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: 7 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.idle, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[2,7]} | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BALANCER→S16; tekrar seviyeleri: 16; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 099 · S16 Dengeleyici kuvvet · öğrenme

- **Soru:** Dengeleyiciyi bileşkeyle aynı yönde uygulayan robotu düzelt.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** soru-paneli → kuvvet-oku-cetveli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 6 N sağa; net 6 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: Eşit büyüklük, zıt yön.
- **Animasyonlar:** robot-blue.push, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Eşit büyüklükte, zıt yönde (6 N sola)" | ok = 6 kare sola (ölçek 1 kare = 1 N → 6 N) | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BALANCER→S16; tekrar seviyeleri: 16; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 100 · S16 Dengeleyici kuvvet · öğrenme

- **Soru:** 5 N sağ bileşkeyi iki robotla dengele.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 5 N sağa, F2 0 N sola [ayarlanır], F3 0 N sola [ayarlanır]; net 5 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Örnek 2 N ve 3 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, robot-green.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"net":0,"nonzero":[1,2]} · 1 farklı çözüm | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BALANCER→S16; tekrar seviyeleri: 16; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 101 · S17 Bilinmeyen kuvvet · öğrenme

- **Soru:** İki sağ kuvvetin bileşkesi 20 N; biri 8 N, diğerini bul.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 8 N sağa, F2 ? N sağa [ayarlanır]; net 8 N
- **Beklenen sonuç:** — Çözüm: 12 N sağa.
- **Animasyonlar:** robot-blue.push, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,12]}
- **Yanlışta öğretim/telafi:** E_UNKNOWN→S17; tekrar seviyeleri: 17; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 102 · S17 Bilinmeyen kuvvet · öğrenme

- **Soru:** 15 N sağ ve bilinmeyen sol kuvvetin bileşkesi 6 N sağ.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 15 N sağa, F2 ? N sola [ayarlanır]; net 15 N
- **Beklenen sonuç:** — Çözüm: 9 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,9]}
- **Yanlışta öğretim/telafi:** E_UNKNOWN→S17; tekrar seviyeleri: 17; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 103 · S17 Bilinmeyen kuvvet · öğrenme

- **Soru:** 14 N sol ve bilinmeyen sağ kuvvetin bileşkesi 4 N sol.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); robot-yellow (F2, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 14 N sola, F2 ? N sağa [ayarlanır]; net -14 N
- **Beklenen sonuç:** — Çözüm: 10 N sağa.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,10]}
- **Yanlışta öğretim/telafi:** E_UNKNOWN→S17; tekrar seviyeleri: 17; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 104 · S17 Bilinmeyen kuvvet · öğrenme

- **Soru:** 7 ve 5 N sağ, bilinmeyen sol; sistem dengede.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 7 N sağa, F2 5 N sağa, F3 ? N sola [ayarlanır]; net 12 N
- **Beklenen sonuç:** — Çözüm: 12 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[2,12]}
- **Yanlışta öğretim/telafi:** E_UNKNOWN→S17; tekrar seviyeleri: 17; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 105 · S17 Bilinmeyen kuvvet · öğrenme

- **Soru:** 10 N sağ, 3 N sol ve üçüncü kuvvetin bileşkesi 2 N sol.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 10 N sağa, F2 3 N sola, F3 ? N sola [ayarlanır]; net 7 N
- **Beklenen sonuç:** — Çözüm: 9 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[2,9]}
- **Yanlışta öğretim/telafi:** E_UNKNOWN→S17; tekrar seviyeleri: 17; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 106 · S17 Bilinmeyen kuvvet · öğrenme

- **Soru:** 6 N sağ bileşkeyi 4 N sola dönüştürmek için ek kuvveti bul.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 6 N sağa, F2 ? N sola [ayarlanır]; net 6 N
- **Beklenen sonuç:** — Çözüm: 10 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[1,10]}
- **Yanlışta öğretim/telafi:** E_UNKNOWN→S17; tekrar seviyeleri: 17; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 107 · S18 Duran cisimlerin dengesi · öğrenme

- **Soru:** Duran sandığa sağa ve sola 5 N uygula.
- **Arka plan / sahne:** arena / push2
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 5 N sağa, F2 5 N sola; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: 0 N; durur.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N) | seçim = "Durmaya devam eder" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BAL_STILL→S18; tekrar seviyeleri: 18; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 108 · S18 Duran cisimlerin dengesi · öğrenme

- **Soru:** Halat çekmede iki takımı 12 N ve 12 N ayarla.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 10 N sağa [ayarlanır], F2 12 N sola; net -2 N
- **Beklenen sonuç:** Cisim sola doğru harekete başlar ve hızlanır. Çözüm: Denge oluşur.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.startL, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"force":[0,12]} | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Denge oluştu; halat kıpırdamadı"
- **Yanlışta öğretim/telafi:** E_BAL_STILL→S18; tekrar seviyeleri: 18; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 109 · S18 Duran cisimlerin dengesi · öğrenme

- **Soru:** Duran sandığa sağa 4 ve 6 N, sola 10 N uygula.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 6 N sağa, F3 10 N sola; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: 0 N; çoklu kuvvetler dengelenebilir.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N) | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Çoklu kuvvetler de dengelenebilir; sandık durur"
- **Yanlışta öğretim/telafi:** E_BAL_STILL→S18; tekrar seviyeleri: 18; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 110 · S18 Duran cisimlerin dengesi · öğrenme

- **Soru:** Yükte yukarı 20 N destek ve aşağı 20 N ağırlığı göster.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, pull-down, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 20 N yukarı, F2 20 N aşağı; net 0 N
- **Beklenen sonuç:** — Çözüm: Düşey bileşke 0 N.
- **Animasyonlar:** robot-blue.lift, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 4 N → 0 N)
- **Yanlışta öğretim/telafi:** E_BAL_STILL→S18; tekrar seviyeleri: 18; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 111 · S18 Duran cisimlerin dengesi · öğrenme

- **Soru:** Duran sandıkta yatay kuvvet olmayan ve eşit zıt kuvvet bulunan durumu karşılaştır.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Her ikisinde yatay bileşke 0 N.
- **Animasyonlar:** robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 0 N | sayı = 0 N | seçim = "Her ikisinde yatay bileşke 0 N; ikisi de durur"
- **Yanlışta öğretim/telafi:** E_BAL_STILL→S18; tekrar seviyeleri: 18; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 112 · S18 Duran cisimlerin dengesi · öğrenme

- **Soru:** Duran cisme kuvvet uygulanmaz iddiasını deneyle düzelt.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, pull-down, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 30 N yukarı, F2 30 N aşağı; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Dengelenmiş kuvvetler uygulanabilir.
- **Animasyonlar:** robot-blue.lift, robot-yellow.pull, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Duran cisme dengelenmiş kuvvetler uygulanabilir"
- **Yanlışta öğretim/telafi:** E_BAL_STILL→S18; tekrar seviyeleri: 18; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 113 · S19 Hareketli cisimlerin dengesi · öğrenme

- **Soru:** Sürtünmesiz pistte sağa ilerleyen arabaya 4 N sağ ve 4 N sol uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 4 N sağa, F2 4 N sola; net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: 0 N; sabit hızla ilerler.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N) | seçim = "Aynı süratle devam eder" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BAL_MOVING→S19; tekrar seviyeleri: 19; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 114 · S19 Hareketli cisimlerin dengesi · öğrenme

- **Soru:** Sürtünmesiz pistte hareketli arabanın yatay kuvvetlerini kaldır.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 3 N sağa [ayarlanır], F2 3 N sola [ayarlanır]; net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Hareket devam eder.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"on":[]} | seçim = "Aynı süratle devam eder" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BAL_MOVING→S19; tekrar seviyeleri: 19; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 115 · S19 Hareketli cisimlerin dengesi · öğrenme

- **Soru:** Sola ilerleyen arabaya sağa ve sola 7 N uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=-1; F1 7 N sağa, F2 7 N sola; net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Aynı hız ve yönde ilerler.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Aynı hız ve yönde (sola) ilerler" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BAL_MOVING→S19; tekrar seviyeleri: 19; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 116 · S19 Hareketli cisimlerin dengesi · öğrenme

- **Soru:** Sabit hızlı araçta ileri çekiş 8 N, geri direnç 8 N; bileşkeyi bul.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=1; F1 8 N sağa, F2 8 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N)
- **Yanlışta öğretim/telafi:** E_BAL_MOVING→S19; tekrar seviyeleri: 19; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 117 · S19 Hareketli cisimlerin dengesi · öğrenme

- **Soru:** Net kuvveti sıfır olan duran ve hareketli arabaları karşılaştır.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 5 N sağa, F2 5 N sola; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Biri durur, diğeri sabit hızla gider.
- **Animasyonlar:** robot-green.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Duran durur, hareketli sabit hızla gider"
- **Yanlışta öğretim/telafi:** E_BAL_MOVING→S19; tekrar seviyeleri: 19; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 118 · S19 Hareketli cisimlerin dengesi · öğrenme

- **Soru:** Sıfır net kuvvette tüm cisimler durur iddiasını deneyle çürüt.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 6 N sağa, F2 6 N sola; net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Mevcut hareket durumu korunur.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Mevcut hareket durumu korunur: araba sabit hızla gider"
- **Yanlışta öğretim/telafi:** E_BAL_MOVING→S19; tekrar seviyeleri: 19; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 119 · S20 Duran cisimde dengesizlik · öğrenme

- **Soru:** Sürtünmesiz pistte duran sandığa 5 N sağ, 2 N sol uygula.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 5 N sağa, F2 2 N sola; net 3 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: 3 N sağ; hareket sağa başlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 3 kare sağa (ölçek 1 kare = 1 N → 3 N) | seçim = "Sağa doğru harekete başlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_UNBAL_START→S20; tekrar seviyeleri: 20; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 120 · S20 Duran cisimde dengesizlik · öğrenme

- **Soru:** Duran arabaya 4 N sağ, 9 N sol uygula.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 4 N sağa, F2 9 N sola; net -5 N
- **Beklenen sonuç:** Cisim sola doğru harekete başlar ve hızlanır. Çözüm: 5 N sol; hareket sola başlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.startL, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sola (ölçek 1 kare = 1 N → 5 N) | seçim = "Sola doğru harekete başlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_UNBAL_START→S20; tekrar seviyeleri: 20; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 121 · S20 Duran cisimde dengesizlik · öğrenme

- **Soru:** Dengede duran sandığa ek 3 N sağ uygula.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sağ 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 4 N sağa, F2 4 N sola, F3 3 N sağa (kapalı) [ayarlanır]; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Denge bozulur; sağa hareket başlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"on":[0,1,2]} | seçim = "Denge bozulur; sağa hareket başlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_UNBAL_START→S20; tekrar seviyeleri: 20; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 122 · S20 Duran cisimde dengesizlik · öğrenme

- **Soru:** 10 N sağ ve 10 N sol sistemden sol robotu kaldır.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → kuvvet-oku-cetveli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 10 N sağa, F2 10 N sola [ayarlanır]; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: 10 N sağ.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"on":[0]} | ok = 10 kare sağa (ölçek 1 kare = 1 N → 10 N) | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_UNBAL_START→S20; tekrar seviyeleri: 20; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 123 · S20 Duran cisimde dengesizlik · öğrenme

- **Soru:** Duran arabayı sola başlatacak üç kombinasyon oluştur.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); robot-green (F3, pull, sol 2. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla
- **Başlangıç:** v0=0; F1 0 N sağa [ayarlanır], F2 0 N sola [ayarlanır], F3 0 N sola [ayarlanır]; net 0 N
- **Beklenen sonuç:** — Çözüm: Her kombinasyonun net kuvveti sola olmalı.
- **Animasyonlar:** robot-blue.idle, robot-yellow.idle, robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"netSign":-1} · 3 farklı çözüm
- **Yanlışta öğretim/telafi:** E_UNBAL_START→S20; tekrar seviyeleri: 20; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 124 · S20 Duran cisimde dengesizlik · öğrenme

- **Soru:** Hareket başlatmak için mutlaka tek kuvvet gerekir iddiasını düzelt.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 3 N sağa, F2 2 N sağa, F3 1 N sola; net 4 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: Birden çok kuvvetin sıfırdan farklı bileşkesi de hareket başlatabilir.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Birden çok kuvvetin sıfırdan farklı bileşkesi de hareket başlatır"
- **Yanlışta öğretim/telafi:** E_UNBAL_START→S20; tekrar seviyeleri: 20; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 125 · S21 Hızlanma ve yavaşlama · öğrenme

- **Soru:** Sağa ilerleyen arabaya 5 N sağ net kuvvet uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 5 N sağa; net 5 N
- **Beklenen sonuç:** Cisim hareket yönündeki net kuvvetle hızlanır. Çözüm: Hızlanır.
- **Animasyonlar:** robot-blue.pull, obj.faster, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Hızlanır" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_ACCEL→S21; tekrar seviyeleri: 21; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 126 · S21 Hızlanma ve yavaşlama · öğrenme

- **Soru:** Sağa ilerleyen arabaya 5 N sol net kuvvet uygula; ilk değişimi gözle.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 5 N sola; net -5 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Başlangıçta yavaşlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_ACCEL→S21; tekrar seviyeleri: 21; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 127 · S21 Hızlanma ve yavaşlama · öğrenme

- **Soru:** Sola ilerleyen arabaya 6 N sol net kuvvet uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=-1; F1 6 N sola; net -6 N
- **Beklenen sonuç:** Cisim hareket yönündeki net kuvvetle hızlanır. Çözüm: Sola hızlanır.
- **Animasyonlar:** robot-blue.pull, obj.faster, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Hızlanır" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_ACCEL→S21; tekrar seviyeleri: 21; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 128 · S21 Hızlanma ve yavaşlama · öğrenme

- **Soru:** Sola ilerleyen arabaya 6 N sağ net kuvvet uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=-1; F1 6 N sağa; net 6 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Başlangıçta yavaşlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_ACCEL→S21; tekrar seviyeleri: 21; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 129 · S21 Hızlanma ve yavaşlama · öğrenme

- **Soru:** Eşit kütleli, aynı başlangıç hareketli arabalara 2 N ve 6 N ileri net kuvveti eşit süre uygula.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 2 N sağa; net 2 N
- **Beklenen sonuç:** Cisim hareket yönündeki net kuvvetle hızlanır. Çözüm: Diğer koşullar eşitse 6 N daha fazla hareket değişimi oluşturur.
- **Animasyonlar:** robot-green.idle, obj.faster, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "6 N uygulanan" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_ACCEL→S21; tekrar seviyeleri: 21; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 130 · S21 Hızlanma ve yavaşlama · öğrenme

- **Soru:** Yavaşlamak için mutlaka önden itilmesi gerekir iddiasını düzelt.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 4 N sola; net -4 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Net kuvvetin hareket yönüne zıt olması önemlidir.
- **Animasyonlar:** robot-blue.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Önemli olan net kuvvetin hareket yönüne zıt olması"
- **Yanlışta öğretim/telafi:** E_ACCEL→S21; tekrar seviyeleri: 21; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 131 · S22 Frenleme ve yön değiştirme · öğrenme

- **Soru:** Sağa ilerleyen arabayı sola net kuvvetle durdur.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 4 N sola; net -4 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Yavaşlar ve yeterli süre sonunda durur.
- **Animasyonlar:** robot-blue.pull, obj.slower, obj.stop, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Yavaşladı ve yeterli süre sonra durdu"
- **Yanlışta öğretim/telafi:** E_BRAKE→S22; tekrar seviyeleri: 22; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 132 · S22 Frenleme ve yön değiştirme · öğrenme

- **Soru:** Sağa ilerleyen arabaya sola net kuvvet uygulamayı sürdür; aşamaları sırala.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → siralama-kartlari
- **Başlangıç:** v0=1; F1 4 N sola; net -4 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Yavaşlama, durma, sola hareket.
- **Animasyonlar:** robot-blue.pull, obj.slower, obj.stop, obj.startL, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | sıra = Yavaşlama → Durma → Sola hareket
- **Yanlışta öğretim/telafi:** E_BRAKE→S22; tekrar seviyeleri: 22; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 133 · S22 Frenleme ve yön değiştirme · öğrenme

- **Soru:** Sola ilerleyen arabayı sağ net kuvvetle durdur; durduğu anda dengele.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → kuvveti-ayarla → soru-paneli
- **Başlangıç:** v0=-1; F1 4 N sağa [ayarlanır], F2 4 N sola (kapalı) [ayarlanır]; net 4 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Durmaya devam eder.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, obj.slower, obj.stop, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | kuvvetler hedefi sağlar: {"on":[0,1]} | seçim = "Durmaya devam eder"
- **Yanlışta öğretim/telafi:** E_BRAKE→S22, E_BAL_STILL→S18; tekrar seviyeleri: 22, 18; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 134 · S22 Frenleme ve yön değiştirme · öğrenme

- **Soru:** Sağa giden arabayı geri dönmeden yavaşlat.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 4 N sola; net -4 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Ters net kuvveti durmadan önce kaldır.
- **Animasyonlar:** robot-blue.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Araba durmadan önce" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_BRAKE→S22; tekrar seviyeleri: 22; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 135 · S22 Frenleme ve yön değiştirme · öğrenme

- **Soru:** Arabayı önce hızlandır, sonra yavaşlat, hedefte durdur.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa; net 4 N
- **Beklenen sonuç:** — Çözüm: Net kuvveti zamanında değiştir.
- **Animasyonlar:** robot-blue.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Sağa" | seçim = "Sola" | seçim = "Net kuvveti sıfırla"
- **Yanlışta öğretim/telafi:** E_BRAKE→S22; tekrar seviyeleri: 22; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 136 · S22 Frenleme ve yön değiştirme · öğrenme

- **Soru:** Ters net kuvvet arabayı anında geri döndürür iddiasını deneyle sına.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 5 N sola; net -5 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Önce yavaşlar; sürdürülürse yön değiştirebilir.
- **Animasyonlar:** robot-blue.pull, obj.slower, obj.stop, obj.startL, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Önce yavaşlar; sürdürülürse yön değiştirebilir"
- **Yanlışta öğretim/telafi:** E_BRAKE→S22; tekrar seviyeleri: 22; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 137 · S23 Hareket tahminleri · öğrenme

- **Soru:** Sağa hareketli arabaya 9 N sağ, 4 N sol uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 9 N sağa, F2 4 N sola; net 5 N
- **Beklenen sonuç:** Cisim hareket yönündeki net kuvvetle hızlanır. Çözüm: 5 N sağ; hızlanır.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.faster, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sağa (ölçek 1 kare = 1 N → 5 N) | seçim = "Hızlanır" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_PREDICT→S23; tekrar seviyeleri: 23; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 138 · S23 Hareket tahminleri · öğrenme

- **Soru:** Sağa hareketli arabaya 4 N sağ, 9 N sol uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 4 N sağa, F2 9 N sola; net -5 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: 5 N sol; başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sola (ölçek 1 kare = 1 N → 5 N) | seçim = "Başlangıçta yavaşlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_PREDICT→S23; tekrar seviyeleri: 23; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 139 · S23 Hareket tahminleri · öğrenme

- **Soru:** Sola hareketli arabaya 8 N sağ, 3 N sol uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=-1; F1 8 N sağa, F2 3 N sola; net 5 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: 5 N sağ; başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sağa (ölçek 1 kare = 1 N → 5 N) | seçim = "Başlangıçta yavaşlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_PREDICT→S23; tekrar seviyeleri: 23; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 140 · S23 Hareket tahminleri · öğrenme

- **Soru:** Sağa hareketli arabaya 6 N sağ, 6 N sol uygula.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=1; F1 6 N sağa, F2 6 N sola; net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: 0 N; sabit hız.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 0 kare (ölçek 1 kare = 1 N → 0 N) | seçim = "Aynı süratle devam eder" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_PREDICT→S23; tekrar seviyeleri: 23; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 141 · S23 Hareket tahminleri · öğrenme

- **Soru:** Net kuvveti sola olan araba hangi yönlerde hareket ediyor olabilir?
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Sağa, sola veya o anda duruyor olabilir.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçimler = "O anda duruyor olabilir" + "Sola gidiyor olabilir" + "Sağa gidiyor olabilir"
- **Yanlışta öğretim/telafi:** E_PREDICT→S23; tekrar seviyeleri: 23; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 142 · S23 Hareket tahminleri · öğrenme

- **Soru:** Aynı kuvvetler ama farklı başlangıç hareketleri olan arabaların farklı değişimlerini açıkla.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 3 N sağa; net 3 N
- **Beklenen sonuç:** Cisim hareket yönündeki net kuvvetle hızlanır. Çözüm: Net kuvvet ile başlangıç hareketinin ilişkisi belirleyicidir.
- **Animasyonlar:** robot-green.idle, obj.faster, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Net kuvvet ile başlangıç hareketinin ilişkisi belirleyicidir"
- **Yanlışta öğretim/telafi:** E_PREDICT→S23; tekrar seviyeleri: 23; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 143 · S24 Araştırma sorusu ve hipotez · öğrenme

- **Soru:** Dengelenmiş kuvvetlerin hareketli arabaya etkisini araştıran soru oluştur.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-hypothesis
- **Öğrenci işlemleri (araç sırası):** cumle-kurucu
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Örnek: Net kuvvet sıfırken hareket durumu değişir mi?
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** cümle = Net kuvvet sıfırken hareketli arabanın hareket durumu değişir mi?
- **Yanlışta öğretim/telafi:** E_HYPO→S24; tekrar seviyeleri: 24; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 144 · S24 Araştırma sorusu ve hipotez · öğrenme

- **Soru:** Sağa hareketli arabaya sola net kuvvet uygulanması için sınanabilir hipotez yaz.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-hypothesis
- **Öğrenci işlemleri (araç sırası):** cumle-kurucu
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Örnek: Başlangıçta yavaşlar.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** cümle = Sağa hareketli arabaya sola net kuvvet uygulanırsa araba başlangıçta yavaşlar.
- **Yanlışta öğretim/telafi:** E_HYPO→S24; tekrar seviyeleri: 24; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 145 · S24 Araştırma sorusu ve hipotez · öğrenme

- **Soru:** Bu araba daha güzel hareket eder hipotezini sınanabilir yap.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-hypothesis
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Ölçülebilir ve gözlenebilir değişim belirt.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Bu arabaya 6 N net kuvvet uygulanırsa 2 N uygulanandan daha fazla hızlanır"
- **Yanlışta öğretim/telafi:** E_HYPO→S24; tekrar seviyeleri: 24; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 146 · S24 Araştırma sorusu ve hipotez · öğrenme

- **Soru:** Eşit kütleli arabalarda net kuvvet büyüklüğünün etkisi için hipotez oluştur.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-hypothesis
- **Öğrenci işlemleri (araç sırası):** cumle-kurucu
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Diğer koşullar eşitse daha büyük net kuvvet daha fazla hareket değişimi oluşturur.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** cümle = Diğer koşullar eşitse daha büyük net kuvvet daha fazla hareket değişimi oluşturur.
- **Yanlışta öğretim/telafi:** E_HYPO→S24; tekrar seviyeleri: 24; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 147 · S24 Araştırma sorusu ve hipotez · öğrenme

- **Soru:** Bileşkenin sıfır olup olmaması ile hareket durumunu ilişkilendiren iki hipotez oluştur.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-hypothesis
- **Öğrenci işlemleri (araç sırası):** cumle-kurucu → cumle-kurucu
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Her ikisi deneyle sınanabilir olmalı.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** cümle = Bileşke sıfırsa cismin hareket durumu değişmez. | cümle = Bileşke sıfırdan farklıysa cismin hareket durumu değişir.
- **Yanlışta öğretim/telafi:** E_HYPO→S24; tekrar seviyeleri: 24; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 148 · S24 Araştırma sorusu ve hipotez · öğrenme

- **Soru:** Araştırma sorusu, hipotez, gözlem ve sonuç ifadelerini sınıflandır.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-hypothesis
- **Öğrenci işlemleri (araç sırası):** siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Bilimsel aşamaları ayırt et.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** 4 kart doğru gruba (Araştırma sorusu / Hipotez / Gözlem / Sonuç)
- **Yanlışta öğretim/telafi:** E_HYPO→S24; tekrar seviyeleri: 24; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 149 · S25 Deney değişkenleri ve düzenek · öğrenme

- **Soru:** Net kuvvet büyüklüğünün hareket değişimine etkisi deneyinde bağımsız değişkeni belirle.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-method
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Net kuvvet büyüklüğü.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Net kuvvetin büyüklüğü"
- **Yanlışta öğretim/telafi:** E_VARS→S25; tekrar seviyeleri: 25; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 150 · S25 Deney değişkenleri ve düzenek · öğrenme

- **Soru:** Aynı deneyde bağımlı değişkeni belirle.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-method
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Arabanın hareketindeki değişim.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Arabanın hareketindeki değişim"
- **Yanlışta öğretim/telafi:** E_VARS→S25; tekrar seviyeleri: 25; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 151 · S25 Deney değişkenleri ve düzenek · öğrenme

- **Soru:** Aynı deneyde sabit koşulları seç.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-method
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Kütle, başlangıç hareketi, yüzey, uygulama süresi ve yön.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçimler = "Uygulama süresi" + "Kuvvetin yönü" + "Başlangıç hareketi" + "Yüzey" + "Kütle"
- **Yanlışta öğretim/telafi:** E_VARS→S25; tekrar seviyeleri: 25; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 152 · S25 Deney değişkenleri ve düzenek · öğrenme

- **Soru:** Farklı kütleli arabalara farklı kuvvetler uygulanan deneyi düzelt.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa; net 4 N
- **Beklenen sonuç:** — Çözüm: Eşit kütleli arabalar kullan.
- **Animasyonlar:** robot-green.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Eşit kütleli arabalar kullan"
- **Yanlışta öğretim/telafi:** E_VARS→S25; tekrar seviyeleri: 25; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 153 · S25 Deney değişkenleri ve düzenek · öğrenme

- **Soru:** Kuvvet yönünün etkisi için araba, dinamometre, ip ve pist ile düzenek kur.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-method
- **Öğrenci işlemleri (araç sırası):** siralama-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Aynı başlangıç koşullarında eşit büyüklükte farklı yönlü net kuvvetler.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sıra = Özdeş arabaları aynı başlangıç durumuna getir → İpleri dinamometreye bağla → Eşit büyüklükte, farklı yönlü net kuvvet uygula → Hareket değişimlerini gözle ve kaydet
- **Yanlışta öğretim/telafi:** E_VARS→S25; tekrar seviyeleri: 25; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 154 · S25 Deney değişkenleri ve düzenek · öğrenme

- **Soru:** Dengelenmiş ve dengelenmemiş kuvvetleri karşılaştıran kontrollü deney tasarla.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-method
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Yalnız araştırılan net kuvvet durumu değişsin.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Yalnız net kuvvet durumu (0 N / 0 N değil)"
- **Yanlışta öğretim/telafi:** E_VARS→S25; tekrar seviyeleri: 25; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 155 · S26 Deney ve veri kaydı · öğrenme

- **Soru:** Duran arabaya 5 N sağ, 5 N sol uygula; kuvvetleri ve gözlemi tabloya yaz.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 5 N sağa, F2 5 N sola; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: 0 N; durur.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | sayı = 0 N | seçim = "Durmaya devam eder"
- **Yanlışta öğretim/telafi:** E_DATA→S26; tekrar seviyeleri: 26; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 156 · S26 Deney ve veri kaydı · öğrenme

- **Soru:** Duran arabaya 8 N sağ, 3 N sol uygula; tahmin ve gözlemi kaydet.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 8 N sağa, F2 3 N sola; net 5 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: 5 N sağ; sağa hareket başlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Sağa doğru harekete başlar" | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | sayı = 5 N | seçim = "Sağa doğru harekete başlar"
- **Yanlışta öğretim/telafi:** E_PREDICT→S23, E_DATA→S26; tekrar seviyeleri: 23, 26; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 157 · S26 Deney ve veri kaydı · öğrenme

- **Soru:** Sağa hareketli arabaya 4 N sağ, 4 N sol uygula; kaydet.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → sayi-tuslari → soru-paneli
- **Başlangıç:** v0=1; F1 4 N sağa, F2 4 N sola; net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: 0 N; hareket değişmez.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.steady, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | sayı = 0 N | seçim = "Aynı süratle devam eder"
- **Yanlışta öğretim/telafi:** E_DATA→S26; tekrar seviyeleri: 26; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 158 · S26 Deney ve veri kaydı · öğrenme

- **Soru:** Sağa hareketli arabaya 3 N sağ, 7 N sol uygula; kaydet.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → sayi-tuslari → soru-paneli → soru-paneli
- **Başlangıç:** v0=1; F1 3 N sağa, F2 7 N sola; net -4 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: 4 N sol; başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | sayı = 4 N | seçim = "Sola" | seçim = "Başlangıçta yavaşlar"
- **Yanlışta öğretim/telafi:** E_DATA→S26; tekrar seviyeleri: 26; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 159 · S26 Deney ve veri kaydı · öğrenme

- **Soru:** Aynı düzeneği üç kez çalıştır; tutarlılığı değerlendir.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → deneyi-baslat → hiz-olcumu → sonucu-kaydet → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 5 N sağa, F2 2 N sola; net 3 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: Tekrarlı gözlemler güvenilirliği destekler.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Tekrarlı gözlemler güvenilirliği destekler"
- **Yanlışta öğretim/telafi:** E_DATA→S26; tekrar seviyeleri: 26; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 160 · S26 Deney ve veri kaydı · öğrenme

- **Soru:** Tabloda 9 N sağ, 4 N sol, 13 N bileşke yazıyor; düzelt.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli
- **Başlangıç:** v0=0; F1 9 N sağa, F2 4 N sola; net 5 N
- **Beklenen sonuç:** — Çözüm: 5 N sağ.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 5 kare sağa (ölçek 1 kare = 1 N → 5 N)
- **Yanlışta öğretim/telafi:** E_DATA→S26; tekrar seviyeleri: 26; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 161 · S27 Bilimsel çıkarım ve rapor · öğrenme

- **Soru:** Net kuvveti sıfır olan duran ve hareketli arabaların sonuçlarını karşılaştır.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa, F2 4 N sola; net 0 N
- **Beklenen sonuç:** Cisim durmaya devam eder (net kuvvet 0). Çözüm: Başlangıç hareket durumu korunur.
- **Animasyonlar:** robot-green.idle, obj.still, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Başlangıç hareket durumu korunur"
- **Yanlışta öğretim/telafi:** E_INFER→S27; tekrar seviyeleri: 27; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 162 · S27 Bilimsel çıkarım ve rapor · öğrenme

- **Soru:** Aynı başlangıç hareketindeki arabalara eşit büyüklükte zıt net kuvvetlerin etkisini yorumla.
- **Arka plan / sahne:** arena / twin
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, crates/crate-cart
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 5 N sağa; net 5 N
- **Beklenen sonuç:** Cisim hareket yönündeki net kuvvetle hızlanır. Çözüm: Hareket yönündeki hızlandırır; ters yönlü başlangıçta yavaşlatır.
- **Animasyonlar:** robot-green.idle, obj.faster, fx-speed, dyn-dial.needle, graph.v-t, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Hareket yönündeki hızlandırır; ters yönlü başlangıçta yavaşlatır"
- **Yanlışta öğretim/telafi:** E_INFER→S27; tekrar seviyeleri: 27; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 163 · S27 Bilimsel çıkarım ve rapor · öğrenme

- **Soru:** Sonuç hipotezle uyuşmazsa ne yapılmalı?
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-observe
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Verileri değiştirme; hipotezi ve koşulları yeniden değerlendir.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Verileri değiştirmeden hipotezi ve koşulları yeniden değerlendir"
- **Yanlışta öğretim/telafi:** E_INFER→S27; tekrar seviyeleri: 27; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 164 · S27 Bilimsel çıkarım ve rapor · öğrenme

- **Soru:** Araştırma sorusu, hipotez, malzemeler, değişkenler, işlem, gözlem ve sonuç içeren rapor oluştur.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-observe
- **Öğrenci işlemleri (araç sırası):** siralama-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Bütün bilimsel aşamalar bulunmalı.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sıra = Araştırma sorusu → Hipotez → Malzemeler → Değişkenler → İşlem → Gözlem → Sonuç
- **Yanlışta öğretim/telafi:** E_INFER→S27; tekrar seviyeleri: 27; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 165 · S27 Bilimsel çıkarım ve rapor · öğrenme

- **Soru:** Kuvvet deneyinin V diyagramını kavram, soru, gözlem ve sonuçla tamamla.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-observe
- **Öğrenci işlemleri (araç sırası):** siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Kavramları kanıtlarla ilişkilendir.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** 4 kart doğru gruba (Kavram / Soru / Gözlem / Sonuç)
- **Yanlışta öğretim/telafi:** E_INFER→S27; tekrar seviyeleri: 27; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 166 · S27 Bilimsel çıkarım ve rapor · öğrenme

- **Soru:** İki deney raporundan hangisi daha güçlü kanıt sunuyor? Gerekçelendir.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-observe
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: İddia gözlem ve güvenilir veriyle desteklenmeli.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "A: Üç tekrarlı ölçüm ve tablo ile iddiasını destekliyor" | seçim = "İddia gözlem ve güvenilir veriyle desteklenmeli"
- **Yanlışta öğretim/telafi:** E_INFER→S27; tekrar seviyeleri: 27; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 167 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** Halat çekmede sola 35 N, sağa 28 N; bileşke?
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); robot-yellow (F2, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 35 N sola, F2 28 N sağa; net -7 N
- **Beklenen sonuç:** — Çözüm: 7 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 7 N | seçim = "Sola"
- **Yanlışta öğretim/telafi:** E_APPLY→S28; tekrar seviyeleri: 28; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 168 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** Alışveriş arabasında ileri 18 N itme, geri 6 N direnç; bileşke?
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=1; F1 18 N sağa, F2 6 N sola; net 12 N
- **Beklenen sonuç:** — Çözüm: 12 N ileri.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 12 N | seçim = "İleri"
- **Yanlışta öğretim/telafi:** E_APPLY→S28; tekrar seviyeleri: 28; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 169 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** Sabit hızlı bisiklette ileri 15 N, geri direnç bilinmiyor.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari
- **Başlangıç:** v0=1; F1 15 N sağa, F2 ? N sola; net 15 N
- **Beklenen sonuç:** — Çözüm: 15 N geri.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 15 N
- **Yanlışta öğretim/telafi:** E_APPLY→S28; tekrar seviyeleri: 28; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 170 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** Sabit hızla yukarı çıkan asansörde yukarı 6000 N, aşağı 6000 N.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, lift, yükün yanında); robot-yellow (F2, pull-down, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** lifting/scissor-lift
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=1; F1 6000 N yukarı, F2 6000 N aşağı; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N; hareket sürer.
- **Animasyonlar:** robot-blue.lift, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 0 N | seçim = "Sabit hızla sürer"
- **Yanlışta öğretim/telafi:** E_APPLY→S28, E_BAL_MOVING→S19; tekrar seviyeleri: 28, 19; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 171 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** Duran 100 N ağırlıklı yükü yukarı hareket ettirmek için 80,100,120 N seçeneklerinden seç.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, pull-down, yükün yanında); robot-yellow (F2, lift, yükün yanında); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/toolbox
- **Öğrenci işlemleri (araç sırası):** soru-paneli → sayi-tuslari
- **Başlangıç:** v0=0; F1 100 N aşağı, F2 ? N yukarı; net -100 N
- **Beklenen sonuç:** — Çözüm: 120 N; 20 N yukarı net.
- **Animasyonlar:** robot-blue.pull, robot-yellow.lift, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "120 N" | sayı = 20 N
- **Yanlışta öğretim/telafi:** E_APPLY→S28; tekrar seviyeleri: 28; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 172 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** İleri hareketli araçta ileri 40 N, geri direnç 55 N.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** vehicles/car-blue, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=1; F1 40 N sağa, F2 55 N sola; net -15 N
- **Beklenen sonuç:** — Çözüm: 15 N geri; başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 15 N | seçim = "Geri; araç başlangıçta yavaşlar"
- **Yanlışta öğretim/telafi:** E_APPLY→S28; tekrar seviyeleri: 28; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 173 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** Depodaki sandığı başlatan, yavaşlatan ve hedefte durduran robot sistemi tasarla.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-girl (point)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 4 N sağa; net 4 N
- **Beklenen sonuç:** — Çözüm: Aşamaya uygun net kuvvet ve yön.
- **Animasyonlar:** robot-blue.pull, student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Sağa" | seçim = "Sola net kuvvet" | seçim = "Net kuvveti sıfırla"
- **Yanlışta öğretim/telafi:** E_APPLY→S28; tekrar seviyeleri: 28; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 174 · S28 Günlük hayat ve mühendislik · öğrenme

- **Soru:** Günlük hayattan dengelenmiş ve dengelenmemiş kuvvetlere üçer örnekli poster hazırla.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-girl (point)
- **Nesneler / ölçüm araçları:** research/card-flow
- **Öğrenci işlemleri (araç sırası):** siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Doğru sınıflandırma ve açıklama.
- **Animasyonlar:** student-girl.point, student.happy|think (geri bildirim)
- **Doğrulama:** 6 kart doğru gruba (Dengelenmiş / Dengelenmemiş)
- **Yanlışta öğretim/telafi:** E_APPLY→S28; tekrar seviyeleri: 28; ipucu: aşamalı: kural → yöntem → hayalet çözüm

## 175 · S29 Kavram yanılgısı onarımı · bağımsız ölçme

- **Soru:** Bileşke sıfırsa cisim kesinlikle durur iddiasını deneyle çürüt.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 5 N sağa, F2 5 N sola; net 0 N
- **Beklenen sonuç:** Cisim aynı süratle hareketine devam eder (net kuvvet 0, durmaz). Çözüm: Hareketli arabaya dengelenmiş kuvvetler uygula; sabit hareket.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.steady, dyn-dial.needle, graph.v-t, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Araba sabit hızla gitti; mevcut hareket korunur"
- **Yanlışta öğretim/telafi:** E_BAL_MOVING→S19; tekrar seviyeleri: 19; ipucu: yok (bağımsız ölçme)

## 176 · S29 Kavram yanılgısı onarımı · bağımsız ölçme

- **Soru:** Kuvvet yönü her zaman hareket yönüdür iddiasını frenlemeyle düzelt.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=1; F1 4 N sola; net -4 N
- **Beklenen sonuç:** Net kuvvet harekete zıt: cisim önce yavaşlar (yön hemen değişmez). Çözüm: Sağa hareketli cisim sola net kuvvetle yavaşlayabilir.
- **Animasyonlar:** robot-blue.pull, obj.slower, robot.brake, fx-dust, dyn-dial.needle, graph.v-t, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Sağa hareketli cisim sola net kuvvetle yavaşlayabilir"
- **Yanlışta öğretim/telafi:** E_PREDICT→S23; tekrar seviyeleri: 23; ipucu: yok (bağımsız ölçme)

## 177 · S29 Kavram yanılgısı onarımı · bağımsız ölçme

- **Soru:** Zıt kuvvetler her zaman birbirini yok eder iddiasına karşı örnek oluştur.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** kuvveti-ayarla → deneyi-baslat → hiz-olcumu → sonucu-kaydet
- **Başlangıç:** v0=0; F1 9 N sağa [ayarlanır], F2 4 N sola [ayarlanır]; net 5 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: 9 N sağ ve 4 N sol =5 N sağ.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** kuvvetler hedefi sağlar: {"netNot":0} · 1 farklı çözüm | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | next
- **Yanlışta öğretim/telafi:** E_OPP_INFER→S12; tekrar seviyeleri: 12; ipucu: yok (bağımsız ölçme)

## 178 · S29 Kavram yanılgısı onarımı · bağımsız ölçme

- **Soru:** Sağ ve sol farklı doğrultudur iddiasını oklarla düzelt.
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** data/panel-graph
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Aynı yatay doğrultu.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Aynı yatay doğrultu, zıt yön"
- **Yanlışta öğretim/telafi:** E_DIRLINE→S6; tekrar seviyeleri: 6; ipucu: yok (bağımsız ölçme)

## 179 · S29 Kavram yanılgısı onarımı · bağımsız ölçme

- **Soru:** Dengeleyici bileşkeyle aynı yöndedir iddiasını deneyle düzelt.
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish, measure/ruler
- **Öğrenci işlemleri (araç sırası):** kuvvet-oku-cetveli → deneyi-baslat → hiz-olcumu → sonucu-kaydet → soru-paneli
- **Başlangıç:** v0=0; F1 7 N sağa; net 7 N
- **Beklenen sonuç:** Cisim sağa doğru harekete başlar ve hızlanır. Çözüm: Eşit büyüklük ve zıt yön.
- **Animasyonlar:** robot-blue.push, obj.startR, fx-speed, dyn-dial.needle, graph.v-t, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** ok = 7 kare sola (ölçek 1 kare = 1 N → 7 N) | deney çalıştırılır; gözlenen hareket beklenen sonuçla karşılaştırılır | seçim = "Dengeleyici eşit büyüklükte ve zıt yöndedir"
- **Yanlışta öğretim/telafi:** E_BALANCER→S16; tekrar seviyeleri: 16; ipucu: yok (bağımsız ölçme)

## 180 · S29 Kavram yanılgısı onarımı · bağımsız ölçme

- **Soru:** Farklı kütle, kuvvet ve pistlerle yalnız kuvvet büyüklüğünü araştıran deneyi yeniden tasarla.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Diğer koşullar sabit tutulmalı.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Kütleyi ve pisti sabit tut, yalnız kuvveti değiştir"
- **Yanlışta öğretim/telafi:** E_VARS→S25; tekrar seviyeleri: 25; ipucu: yok (bağımsız ölçme)

## 181 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Bir cisme doğu yönünde 12 N kuvvet uygulanıyor. Büyüklük, yön ve doğrultuyu yaz.
- **Arka plan / sahne:** lab / compass
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** measure/compass
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 12 N sağa; net 12 N
- **Beklenen sonuç:** — Çözüm: 12 N, doğu, doğu-batı doğrultusu.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 12 N | seçim = "Doğu" | seçim = "Doğu-batı doğrultusu"
- **Yanlışta öğretim/telafi:** —; yanılgı: Yön, doğrultu ve büyüklük karışıklığı; onarım: Döndürülebilir kuvvet okları ve pusula; tekrar seviyeleri: 5, 6; ipucu: yok (bağımsız ölçme)

## 182 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Her kare 2 N, sola yedi kare uzunlukta ok var. Büyüklük ve yön?
- **Arka plan / sahne:** lab / grid
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** data/panel-graph
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 14 N sola.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 14 N | seçim = "Sola"
- **Yanlışta öğretim/telafi:** —; yanılgı: Ölçek ile ok uzunluğunu karıştırma; onarım: Ölçeği değiştirilebilir kareli çizim; tekrar seviyeleri: 7, 8; ipucu: yok (bağımsız ölçme)

## 183 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Aynı yönde 8,12,5 N kuvvet uygulanıyor. Bileşke büyüklüğü?
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sol 2. sıra); robot-green (F3, push, sol 3. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari
- **Başlangıç:** v0=0; F1 8 N sağa, F2 12 N sağa, F3 5 N sağa; net 25 N
- **Beklenen sonuç:** — Çözüm: 25 N.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, robot-green.push, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 25 N
- **Yanlışta öğretim/telafi:** —; yanılgı: Aynı yönlü kuvvetleri çıkarma; onarım: Okları uç uca ekleme; tekrar seviyeleri: 9, 13; ipucu: yok (bağımsız ölçme)

## 184 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Sandığa doğu 18 N ve batı 11 N kuvvet uygulanıyor. Bileşke büyüklüğü ve yönü?
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 18 N sağa, F2 11 N sola; net 7 N
- **Beklenen sonuç:** — Çözüm: 7 N doğu.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 7 N | seçim = "Doğu"
- **Yanlışta öğretim/telafi:** —; yanılgı: Zıt kuvvetleri toplama; onarım: Zıt okların eşit bölümlerini eşleştirme; tekrar seviyeleri: 11, 12; ipucu: yok (bağımsız ölçme)

## 185 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Sağa 7 ve 9 N, sola 4 ve 6 N uygulanıyor. Bileşke?
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sağ 2. sıra); robot-green (F3, pull, sol 1. sıra); robot-orange (F4, pull, sol 2. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 7 N sağa, F2 9 N sağa, F3 4 N sola, F4 6 N sola; net 6 N
- **Beklenen sonuç:** — Çözüm: 16−10=6 N sağ.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, robot-orange.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 6 N | seçim = "Sağ"
- **Yanlışta öğretim/telafi:** —; yanılgı: Yönlerine göre gruplandırmama; onarım: Robotları yönlerine ayırma ve kuvvet panosu; tekrar seviyeleri: 13, 14, 15; ipucu: yok (bağımsız ölçme)

## 186 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Bileşke 15 N sola. Dengeleyicinin büyüklüğü, yönü ve doğrultusu?
- **Arka plan / sahne:** arena / push
- **Karakterler:** robot-blue (F1, push, sağ 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 15 N sola; net -15 N
- **Beklenen sonuç:** — Çözüm: 15 N sağ, yatay.
- **Animasyonlar:** robot-blue.push, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 15 N | seçim = "Sağ" | seçim = "Yatay"
- **Yanlışta öğretim/telafi:** —; yanılgı: Dengeleyiciyi aynı yönde seçme; onarım: Bileşkeyi sıfırlayan karşı kuvvet; tekrar seviyeleri: 16; ipucu: yok (bağımsız ölçme)

## 187 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** 14 N sağ ve bilinmeyen sol kuvvetin bileşkesi 5 N sola. Bilinmeyen kaç N?
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 14 N sağa, F2 ? N sola; net 14 N
- **Beklenen sonuç:** — Çözüm: 19 N sola.
- **Animasyonlar:** robot-blue.pull, robot-yellow.idle, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 19 N | seçim = "Sola"
- **Yanlışta öğretim/telafi:** —; yanılgı: Eksik kuvvetin yön veya büyüklüğünü yanlış bulma; onarım: Eksik robotu sürgüyle ayarlama; tekrar seviyeleri: 17; ipucu: yok (bağımsız ölçme)

## 188 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Duran cisme 10 N sağ ve 10 N sol uygulanıyor. Hareketi gerekçelendir.
- **Arka plan / sahne:** arena / push2
- **Karakterler:** robot-blue (F1, push, sol 1. sıra); robot-yellow (F2, push, sağ 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-wood, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → soru-paneli
- **Başlangıç:** v0=0; F1 10 N sağa, F2 10 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N; durmaya devam eder.
- **Animasyonlar:** robot-blue.push, robot-yellow.push, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 0 N | seçim = "Durmaya devam eder" | seçim = "Kuvvetler dengelenmiş; duran cisim durmaya devam eder"
- **Yanlışta öğretim/telafi:** —; yanılgı: Dengeli kuvvetlerin duran cismi hareket ettireceği düşüncesi; onarım: Duran sandık simülasyonu; tekrar seviyeleri: 18; ipucu: yok (bağımsız ölçme)

## 189 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Sürtünmesiz pistte sağa hareketli arabaya 8 N sağ ve 8 N sol uygulanıyor. Hareketi açıkla.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli
- **Başlangıç:** v0=1; F1 8 N sağa, F2 8 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N; aynı hız ve yönde devam.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 0 N | seçim = "Aynı süratle devam eder"
- **Yanlışta öğretim/telafi:** —; yanılgı: Sıfır net kuvvette hareketli cismin duracağı düşüncesi; onarım: Sürtünmesiz pist deneyi; tekrar seviyeleri: 19; ipucu: yok (bağımsız ölçme)

## 190 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Sağa hareketli arabaya 6 N sağ,14 N sol uygulanıyor. Bileşke ve ilk hareket değişimi?
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → soru-paneli
- **Başlangıç:** v0=1; F1 6 N sağa, F2 14 N sola; net -8 N
- **Beklenen sonuç:** — Çözüm: 8 N sol; başlangıçta yavaşlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 8 N | seçim = "Sol" | seçim = "Başlangıçta yavaşlar"
- **Yanlışta öğretim/telafi:** —; yanılgı: Net kuvvet ile hareket yönünü aynı kabul etme; onarım: Ayrı hareket ve kuvvet oklarıyla frenleme; tekrar seviyeleri: 21, 22, 23; ipucu: yok (bağımsız ölçme)

## 191 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Sola hareketli arabaya sağ net kuvvet uygulanıp sürdürülüyor. Değişimleri sırala.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** siralama-kartlari
- **Başlangıç:** v0=-1; F1 4 N sağa; net 4 N
- **Beklenen sonuç:** — Çözüm: Yavaşlar, durur, sağa hareket eder.
- **Animasyonlar:** robot-blue.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sıra = Yavaşlar → Durur → Sağa hareket eder
- **Yanlışta öğretim/telafi:** —; yanılgı: Anında geri döneceği düşüncesi; onarım: Üç aşamayı ayrı canlandırma; tekrar seviyeleri: 22; ipucu: yok (bağımsız ölçme)

## 192 · S30 Bağımsız akademik sınav · bağımsız ölçme

- **Soru:** Duran cisme kuvvet uygulanmaz iddiasına günlük yaşamdan karşı örnek ver.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Masadaki kitap: ağırlık ve destek dengelenmiştir.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Masadaki kitap: ağırlık ve masanın desteği dengelenmiştir"
- **Yanlışta öğretim/telafi:** —; yanılgı: Duran cisme hiçbir kuvvet uygulanmadığı düşüncesi; onarım: Kitap ve masa destek modeli; tekrar seviyeleri: 18, 29; ipucu: yok (bağımsız ölçme)

## 193 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** Özdeş üç araba başlangıçta sağa hareket ediyor. A:10 N sağ,10 N sol; B:14 N sağ,6 N sol; C:5 N sağ,12 N sol. Bileşkeleri ve başlangıç hareket değişimlerini açıkla.
- **Arka plan / sahne:** arena / trio
- **Karakterler:** robot-green (-, observe, pist kenarı); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** vehicles/kart, vehicles/car-blue, vehicles/car-race
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → sayi-tuslari → soru-paneli → sayi-tuslari → soru-paneli
- **Başlangıç:** v0=1; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: A 0 N sabit; B 8 N sağ hızlanır; C 7 N sol yavaşlar.
- **Animasyonlar:** robot-green.idle, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 0 N | seçim = "Aynı süratle devam eder" | sayı = 8 N | seçim = "Hızlanır" | sayı = 7 N | seçim = "Başlangıçta yavaşlar"
- **Yanlışta öğretim/telafi:** —; yanılgı: Başlangıç hareketini ihmal etme; onarım: Üç arabalı karşılaştırmalı pist; tekrar seviyeleri: 19, 21, 23; ipucu: yok (bağımsız ölçme)

## 194 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** Halat yarışında A takımı sola 12,8,10 N; B takımı sağa 14,9 N uygular. Bileşke ve B'nin denge için ek kuvveti?
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sol 1. sıra); robot-yellow (F2, pull, sol 2. sıra); robot-green (F3, pull, sol 3. sıra); robot-orange (F4, pull, sağ 1. sıra); robot-pink (F5, pull, sağ 2. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → sayi-tuslari → sayi-tuslari → soru-paneli → sayi-tuslari
- **Başlangıç:** v0=0; F1 12 N sola, F2 8 N sola, F3 10 N sola, F4 14 N sağa, F5 9 N sağa; net -7 N
- **Beklenen sonuç:** — Çözüm: 30 N sol,23 N sağ; 7 N sol bileşke; 7 N sağ ek.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, robot-green.pull, robot-orange.pull, robot-pink.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 30 N | sayı = 23 N | sayı = 7 N | seçim = "Sol" | sayı = 7 N
- **Yanlışta öğretim/telafi:** —; yanılgı: Bileşke ile dengeleyiciyi karıştırma; onarım: Halat turnuvası ve kuvvet ayarları; tekrar seviyeleri: 13, 15, 16; ipucu: yok (bağımsız ölçme)

## 195 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** Özdeş duran arabalara eşit süre aynı yönde 2,5,8 N net kuvvet uygulanıyor. Hangisinin hareketi daha fazla değişir? Bağımsız, bağımlı ve kontrol değişkenlerini yaz.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** soru-paneli → siniflandirma-kartlari
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: 8 N; bağımsız net kuvvet büyüklüğü; bağımlı hareket değişimi; kontrol kütle,yüzey,başlangıç,süre,yön.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "8 N" | 3 kart doğru gruba (Bağımsız / Bağımlı / Kontrol)
- **Yanlışta öğretim/telafi:** —; yanılgı: Bağımsız ve bağımlı değişken karışıklığı; onarım: Değişkenleri kategorilere sürükleme; tekrar seviyeleri: 21, 25; ipucu: yok (bağımsız ölçme)

## 196 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** A deneyinde hafif arabaya pürüzsüz pistte 4 N, B deneyinde ağır arabaya pürüzlü pistte 8 N uygulanıyor. B'nin daha fazla hareket değişimini yalnız kuvvetle açıklamak doğru mu? Deneyi düzelt.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** soru-paneli → soru-paneli
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Hayır; kütle ve yüzey de değişmiş. Eşit kütle,yüzey,başlangıç,süre; yalnız kuvvet büyüklüğünü değiştir.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** seçim = "Hayır; kütle ve yüzey de değişmiş" | seçim = "Kütle, yüzey, başlangıç ve süre eşit; yalnız kuvvet büyüklüğü değişsin"
- **Yanlışta öğretim/telafi:** —; yanılgı: Birden fazla değişkeni aynı anda değiştirme; onarım: Hatalı düzeneği yeniden kurma; tekrar seviyeleri: 24, 25, 29; ipucu: yok (bağımsız ölçme)

## 197 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** Sağa sabit hızlı araçta sağ ve sol 30 N. Sonra sağ 45 N, sonra sağ 20 N oluyor. Her aşamanın net kuvvetini ve hareket değişimini açıkla.
- **Arka plan / sahne:** arena / cart
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-cart, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → sayi-tuslari → soru-paneli → sayi-tuslari → soru-paneli
- **Başlangıç:** v0=1; F1 30 N sağa, F2 30 N sola; net 0 N
- **Beklenen sonuç:** — Çözüm: 0 N sabit;15 N sağ hızlanma;10 N sol, araç hâlâ sağa gidiyorsa başlangıçta yavaşlama.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 0 N | seçim = "Aynı süratle devam eder" | sayı = 15 N | seçim = "Hızlanır" | sayı = 10 N | seçim = "Başlangıçta yavaşlar"
- **Yanlışta öğretim/telafi:** —; yanılgı: Aşamaları ayrı değerlendirmeme; onarım: Üç aşamalı dinamik kontrol paneli; tekrar seviyeleri: 19, 20, 21, 22, 23; ipucu: yok (bağımsız ölçme)

## 198 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** Duran yükte ağırlık 120 N aşağı; çekmeler 80 ve 40 N yukarı. İlk çekme 100 N olursa ne olur? Önceki ve yeni bileşkeleri bul.
- **Arka plan / sahne:** depot / lift
- **Karakterler:** robot-blue (F1, pull-down, yükün yanında); robot-yellow (F2, lift, yükün yanında); robot-green (F3, lift, yükün yanında); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/toolbox
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → sayi-tuslari → soru-paneli
- **Başlangıç:** v0=0; F1 120 N aşağı, F2 80 N yukarı, F3 40 N yukarı; net 0 N
- **Beklenen sonuç:** — Çözüm: 80+40−120=0 N durur;100+40−120=20 N yukarı, hareket başlar.
- **Animasyonlar:** robot-blue.pull, robot-yellow.lift, robot-green.lift, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 0 N | seçim = "Durur" | sayı = 20 N | seçim = "Yukarı hareket başlar"
- **Yanlışta öğretim/telafi:** —; yanılgı: Ağırlığı ihmal etme; onarım: Yük kaldırma ve dengeleme; tekrar seviyeleri: 13, 18, 20; ipucu: yok (bağımsız ölçme)

## 199 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** Deney 1: duran araba, net 0 N, duruyor. Deney 2: sağa hareketli araba, net 0 N, ilerliyor. Deney 3: sağa hareketli araba, net 6 N sol, yavaşlıyor. Bilimsel sonuç yaz.
- **Arka plan / sahne:** lab / lab
- **Karakterler:** —; rehber student-boy (think)
- **Nesneler / ölçüm araçları:** research/card-notes
- **Öğrenci işlemleri (araç sırası):** cumle-kurucu
- **Başlangıç:** v0=0; kuvvet yok; net 0 N
- **Beklenen sonuç:** — Çözüm: Dengelenmiş kuvvetler mevcut hareketi korur; dengelenmemiş kuvvetler hareketi değiştirir; ters net kuvvet başlangıçta yavaşlatır.
- **Animasyonlar:** student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** cümle = Dengelenmiş kuvvetler mevcut hareketi korur; dengelenmemiş kuvvetler hareketi değiştirir.
- **Yanlışta öğretim/telafi:** —; yanılgı: Verilerden sonuç çıkaramama; onarım: Soru, kanıt ve sonuç eşleştirme; tekrar seviyeleri: 19, 23, 26, 27; ipucu: yok (bağımsız ölçme)

## 200 · S31 Beceri temelli final · bağımsız ölçme

- **Soru:** Duran sandığa ilk aşamada 18 N sağ,6 N sol; ikinci aşamada 12 N sağ,12 N sol; üçüncüde 5 N sağ,15 N sol uygulanıyor. Üçüncü aşama sonunda duruyor. Bileşkeleri, hareket değişimlerini ve durmaya devam etmek için ek kuvveti bul.
- **Arka plan / sahne:** arena / tug
- **Karakterler:** robot-blue (F1, pull, sağ 1. sıra); robot-yellow (F2, pull, sol 1. sıra); rehber student-boy (think)
- **Nesneler / ölçüm araçları:** crates/crate-hazard, ropes/rope-straight, arena-props/cone, arena-props/flag-finish
- **Öğrenci işlemleri (araç sırası):** sayi-tuslari → soru-paneli → sayi-tuslari → soru-paneli → sayi-tuslari → soru-paneli → sayi-tuslari
- **Başlangıç:** v0=0; F1 18 N sağa, F2 6 N sola; net 12 N
- **Beklenen sonuç:** — Çözüm: 12 N sağ hareket başlar;0 N sabit;10 N sol yavaşlar ve durur;10 N sağ eklenirse net 0 N olur.
- **Animasyonlar:** robot-blue.pull, robot-yellow.pull, student-boy.think, student.happy|think (geri bildirim)
- **Doğrulama:** sayı = 12 N | seçim = "Sağa doğru harekete başlar" | sayı = 0 N | seçim = "Sabit hızla devam eder" | sayı = 10 N | seçim = "Yavaşlar ve durur" | sayı = 10 N
- **Yanlışta öğretim/telafi:** —; yanılgı: Kuvvet ve hareket kavramlarını birlikte uygulayamama; onarım: Robotik depo taşıma ve hareket kontrolü; tekrar seviyeleri: 13, 16, 19, 20, 21, 22, 23, 28; ipucu: yok (bağımsız ölçme)
