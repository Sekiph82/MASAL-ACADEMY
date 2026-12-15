# tasks-codex.md

Kaynak: `GAME_OWNERSHIP.json` (sahiplik), `reports/curriculum-conflicts.md` (kapsam: IN / PARTIAL / OUT / N/A — ajan sınıflandırması,
öğretmen onayı yok), `docs/GAME_CATALOG.json`, `docs/level-plans/GAME_LEVELS.json`. Ana liste `tasks.md` (yalnız Claude yazar).
Alanlar: owner · game_id · dependencies · acceptance · status · evidence. Durumlar: todo, in_progress, testing, done, blocked, owner approval.
Ortak kabul (her GM görevi): GAME_CONTRACT.md §8 kapı 1–5 (birim+özel testler, ga validate, 8 profil E2E, G7 pedagoji, G6 ≥90/100 her kategori ≥4/5); docs/level-plans seviye envanteri; 150–200 farklı görev (başlangıç 180). `done` yalnız kanıtla; gerçek cihaz/öğrenci testi ayrı kaydedilir.
OUT oyunlar `blocked`: RS görevi (Claude, müfredat) yeniden kapsamlama veya "zenginleştirme" kararı verene kadar zorunlu kapsamda geliştirilmez.

## Checkpoint (Codex günceller)

- Aktif görev: —
- Son doğrulanan test: —
- Son commit: —

## Başlarken

1. `MULTI_AGENT_RULES.md` ve `GAME_CONTRACT.md` oku; çalışma klasörü `C:\Users\sekip\Desktop\MASAL-ACADEMY-CODEX`, branch `codex/games`.
2. Referans uygulama: `games/grade-06/G06-01-07/` + `tests/unit/games/G06-01-07.test.ts` + `tests/e2e/games/G06-01-07.spec.ts`.
3. Öncelik sırası: IN → PARTIAL (RS notu Claude'dan gelince kapsamı daralt) → N/A; OUT oyunlar karar gelene kadar bekler.
4. GM-G06-01-07 (Pizza) devam eden işi: birim 5–13, transfer/sınav seviyeleri, G6/G7 (docs/PIZZA_GDD.md).

## Codex oyunları (75)

- [ ] **GM-G06-01-08** | owner: codex | game_id: G06-01-08 | Pastane Ustası (Kesir işlemleri) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-09** | owner: codex | game_id: G06-01-09 | Süpermarket (Ondalık sayılar) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-10** | owner: codex | game_id: G06-01-10 | İndirim Avcısı (Yüzde) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-15** | owner: codex | game_id: G06-01-15 | Lazer Labirenti (Açılar) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-16** | owner: codex | game_id: G06-01-16 | Şekil Atölyesi (Geometrik şekiller) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-17** | owner: codex | game_id: G06-01-17 | Şehir Mimarı (Alan) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-19** | owner: codex | game_id: G06-01-19 | Köprü Mühendisi (Uzunluk) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-22** | owner: codex | game_id: G06-01-22 | Takım Menajeri (Aritmetik ortalama) | parent: M05-T01 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-01** | owner: codex | game_id: G06-02-01 | Uzay Kaptanı (Güneş sistemi) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-02** | owner: codex | game_id: G06-02-02 | Gölge Avcısı (Güneş tutulması) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-03** | owner: codex | game_id: G06-02-03 | Ay Görevi (Ay tutulması) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-12** | owner: codex | game_id: G06-02-12 | Işık Dedektifi (Işık) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-13** | owner: codex | game_id: G06-02-13 | Aynalar Sarayı (Yansıma) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-14** | owner: codex | game_id: G06-02-14 | Renk Laboratuvarı (Renkler) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-20** | owner: codex | game_id: G06-02-20 | Karanlık Şehir (Elektrik devreleri) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-21** | owner: codex | game_id: G06-02-21 | Devre Mühendisi (Elektriksel direnç) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-22** | owner: codex | game_id: G06-02-22 | Elektrik Dedektifi (İletken ve yalıtkan) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-23** | owner: codex | game_id: G06-02-23 | Yeşil Dünya (Çevre) | parent: M05-T02 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-17** | owner: codex | game_id: G06-03-17 | Editör Masal (Yazım) | parent: M05-T03 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-19** | owner: codex | game_id: G06-03-19 | Radyo Dedektifi (Dinleme) | parent: M05-T03 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-20** | owner: codex | game_id: G06-03-20 | Hikâye Stüdyosu (Yazma) | parent: M05-T03 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-05** | owner: codex | game_id: G06-04-05 | City Explorer (Şehir) | parent: M05-T04 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-11** | owner: codex | game_id: G06-04-11 | Time Machine (Geçmiş zaman) | parent: M05-T04 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-12** | owner: codex | game_id: G06-04-12 | Monster Challenge (Karşılaştırmalar) | parent: M05-T04 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-14** | owner: codex | game_id: G06-04-14 | Save the Planet (Çevre) | parent: M05-T04 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-18** | owner: codex | game_id: G06-04-18 | Secret Agent (Dinleme) | parent: M05-T04 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-19** | owner: codex | game_id: G06-04-19 | English Traveller (Konuşma) | parent: M05-T04 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-04** | owner: codex | game_id: G06-05-04 | Zaman Makinesi (Türk tarihi) | parent: M05-T05 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-05** | owner: codex | game_id: G06-05-05 | Bozkır Macerası (Orta Asya) | parent: M05-T05 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-07** | owner: codex | game_id: G06-05-07 | Medeniyet Kurucusu (Medeniyetler) | parent: M05-T05 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-08** | owner: codex | game_id: G06-05-08 | Harita Kaptanı (Coğrafi konum) | parent: M05-T05 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-15** | owner: codex | game_id: G06-05-15 | Gelecek Laboratuvarı (Bilim ve teknoloji) | parent: M05-T05 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-06-08** | owner: codex | game_id: G06-06-08 | Karar Yolculuğu (Ahlaki değerler) | parent: M05-T06 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-06-09** | owner: codex | game_id: G06-06-09 | Kültür Müzesi (Kültürel miras) | parent: M05-T06 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-07-09** | owner: codex | game_id: G06-07-09 | Robot Fabrikası (Döngüler) | parent: M05-T07 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-07-10** | owner: codex | game_id: G06-07-10 | Karar Robotu (Koşullar) | parent: M05-T07 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-07-11** | owner: codex | game_id: G06-07-11 | Bug Hunter (Hata ayıklama) | parent: M05-T07 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-07-12** | owner: codex | game_id: G06-07-12 | Mini Oyun Stüdyosu (Blok kodlama) | parent: M05-T07 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-08-04** | owner: codex | game_id: G06-08-04 | Sanat Yönetmeni (Kompozisyon) | parent: M05-T08 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-10-04** | owner: codex | game_id: G06-10-04 | Takım Menajeri (Futbol) | parent: M05-T10 | scope: IN | dependencies: GAME_CONTRACT v1, M01-T04 | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-07** | owner: codex | game_id: G06-01-07 | Pizza İmparatorluğu (Kesir kavramı) | parent: M05-T01 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-01-07 (kapsam daraltma notu) | status: in_progress | acceptance: kapı 1–5 | evidence: reports/evidence/M04-T01-pizza-slice.md (birim 1–4, Claude pilotu)
- [ ] **GM-G06-01-18** | owner: codex | game_id: G06-01-18 | Bahçe Tasarımcısı (Çevre) | parent: M05-T01 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-01-18 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-21** | owner: codex | game_id: G06-01-21 | Haber Merkezi (Grafikler) | parent: M05-T01 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-01-21 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-18** | owner: codex | game_id: G06-02-18 | Termal Mühendis (Isı) | parent: M05-T02 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-02-18 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-06** | owner: codex | game_id: G06-03-06 | Mesaj Dedektifi (Cümlede anlam) | parent: M05-T03 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-03-06 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-07** | owner: codex | game_id: G06-03-07 | Olay Zinciri (Neden-sonuç) | parent: M05-T03 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-03-07 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-08** | owner: codex | game_id: G06-03-08 | Görev Planlayıcısı (Amaç-sonuç) | parent: M05-T03 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-03-08 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-09** | owner: codex | game_id: G06-03-09 | Gizli Mesaj (Paragraf) | parent: M05-T03 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-03-09 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-10** | owner: codex | game_id: G06-03-10 | Hikâye Dedektifi (Ana fikir) | parent: M05-T03 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-03-10 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-11** | owner: codex | game_id: G06-03-11 | Kanıt Avcısı (Yardımcı fikir) | parent: M05-T03 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-03-11 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-03-12** | owner: codex | game_id: G06-03-12 | Yazarlar Kulübü (Metin türleri) | parent: M05-T03 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-03-12 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-06** | owner: codex | game_id: G06-04-06 | Find Your Way (Yol tarifi) | parent: M05-T04 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-04-06 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-16** | owner: codex | game_id: G06-04-16 | Wildlife Explorer (Hayvanlar) | parent: M05-T04 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-04-16 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-09** | owner: codex | game_id: G06-05-09 | İklim Dedektifi (İklim) | parent: M05-T05 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-05-09 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-10** | owner: codex | game_id: G06-05-10 | Coğrafya Kâşifi (Yeryüzü şekilleri) | parent: M05-T05 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-05-10 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-06-07** | owner: codex | game_id: G06-06-07 | İyilik Şehri (Yardımlaşma) | parent: M05-T06 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-06-07 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-07-07** | owner: codex | game_id: G06-07-07 | Şifre Kalesi (Şifre güvenliği) | parent: M05-T07 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-07-07 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-07-08** | owner: codex | game_id: G06-07-08 | Robot Labirenti (Algoritmalar) | parent: M05-T07 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-07-08 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-08-08** | owner: codex | game_id: G06-08-08 | Genç Tasarımcı (Görsel tasarım) | parent: M05-T08 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-08-08 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-09-03** | owner: codex | game_id: G06-09-03 | Orkestra Şefi (Tempo) | parent: M05-T09 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-09-03 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-09-05** | owner: codex | game_id: G06-09-05 | Ses Laboratuvarı (Ses özellikleri) | parent: M05-T09 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-09-05 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-10-07** | owner: codex | game_id: G06-10-07 | Takım Kaptanı (Takım çalışması) | parent: M05-T10 | scope: PARTIAL | dependencies: GAME_CONTRACT v1, M01-T04, RS-G06-10-07 (kapsam daraltma notu) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-01-24** | owner: codex | game_id: G06-01-24 | Matematik Adası (Karma problemler) | parent: M05-T01 | scope: N/A | dependencies: GAME_CONTRACT v1, RS-G06-01-24 (karma/süreç oyunu kapsam kararı) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-06-10** | owner: codex | game_id: G06-06-10 | Bilgi Hazinesi (Genel tekrar) | parent: M05-T06 | scope: N/A | dependencies: GAME_CONTRACT v1, RS-G06-06-10 (karma/süreç oyunu kapsam kararı) | status: todo | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-02-19** | owner: codex | game_id: G06-02-19 | Ekolojik Ev (Yalıtım) | parent: M05-T02 | scope: OUT | dependencies: RS-G06-02-19 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-10** | owner: codex | game_id: G06-04-10 | Holiday Adventure (Tatil) | parent: M05-T04 | scope: OUT | dependencies: RS-G06-04-10 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-04-15** | owner: codex | game_id: G06-04-15 | Shopping Challenge (Alışveriş) | parent: M05-T04 | scope: OUT | dependencies: RS-G06-04-15 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-05-06** | owner: codex | game_id: G06-05-06 | İpek Yolu (Ticaret yolları) | parent: M05-T05 | scope: OUT | dependencies: RS-G06-05-06 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-06-06** | owner: codex | game_id: G06-06-06 | Sağlıklı Seçimler (Zararlı alışkanlıklardan korunma) | parent: M05-T06 | scope: OUT | dependencies: RS-G06-06-06 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-08-03** | owner: codex | game_id: G06-08-03 | 3D Sokak (Perspektif) | parent: M05-T08 | scope: OUT | dependencies: RS-G06-08-03 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-08-05** | owner: codex | game_id: G06-08-05 | Gölge Atölyesi (Işık ve gölge) | parent: M05-T08 | scope: OUT | dependencies: RS-G06-08-05 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-09-06** | owner: codex | game_id: G06-09-06 | Melodi Fabrikası (Melodi) | parent: M05-T09 | scope: OUT | dependencies: RS-G06-09-06 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-09-08** | owner: codex | game_id: G06-09-08 | Müzik Stüdyosu (Beste) | parent: M05-T09 | scope: OUT | dependencies: RS-G06-09-08 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-10-03** | owner: codex | game_id: G06-10-03 | Voleybol Takımı (Voleybol) | parent: M05-T10 | scope: OUT | dependencies: RS-G06-10-03 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
- [ ] **GM-G06-10-05** | owner: codex | game_id: G06-10-05 | Olimpiyat Adası (Atletizm) | parent: M05-T10 | scope: OUT | dependencies: RS-G06-10-05 (yeniden kapsamlama veya zenginleştirme kararı — owner approval) | status: blocked | acceptance: kapı 1–5 | evidence: —
