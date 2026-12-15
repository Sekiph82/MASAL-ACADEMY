# tasks-codex.md

Kaynak: `GAME_OWNERSHIP.json` (sahiplik), `reports/curriculum-conflicts.md` (kapsam: IN / PARTIAL / OUT / N/A — ajan sınıflandırması,
öğretmen onayı yok), `docs/GAME_CATALOG.json`, `docs/level-plans/GAME_LEVELS.json`. Ana liste `tasks.md` (yalnız Claude yazar).
Alanlar: owner · game_id · dependencies · acceptance · status · evidence. Durumlar: todo, in_progress, testing, done, blocked, owner approval.
Ortak kabul (her GM görevi): GAME_CONTRACT.md §8 kapı 1–5 (birim+özel testler, ga validate, 8 profil E2E, G7 pedagoji, G6 ≥90/100 her kategori ≥4/5); docs/level-plans seviye envanteri; 150–200 farklı görev (başlangıç 180). `done` yalnız kanıtla; gerçek cihaz/öğrenci testi ayrı kaydedilir.
OUT oyunlar `blocked`: RS görevi (Claude, müfredat) yeniden kapsamlama veya "zenginleştirme" kararı verene kadar zorunlu kapsamda geliştirilmez.

## Checkpoint (Codex günceller)

- Aktif görev: GM-G06-01-07 • V9, L01–17 uygulandı, 103 sırada
- Son doğrulanan test: 30/30 birim, 001–066 sekiz profil (32/32), 067–102 yatay (1/1), ayrıntılar reports/evidence/G06-01-07.md
- Son oyun kodu: af363c5

## Başlarken

1. `MULTI_AGENT_RULES.md` ve `GAME_CONTRACT.md` oku; çalışma klasörü `C:\Users\sekip\Desktop\MASAL-ACADEMY-CODEX`, branch `codex/games`.
2. Referans uygulama: `games/grade-06/G06-01-07/` + `tests/unit/games/G06-01-07.test.ts` + `tests/e2e/games/G06-01-07.spec.ts`.
3. Öncelik sırası: IN → PARTIAL (RS notu Claude'dan gelince kapsamı daralt) → N/A; OUT oyunlar karar gelene kadar bekler.
4. GM-G06-01-07 için GOAL-CODEX.md ve V9 envanteri geçerlidir.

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

## GM-G06-01-07 • V9

[Görev ve kabul koşulları](GOAL-CODEX.md) · [Özgün kaynak](games/grade-06/G06-01-07/design/tasks.json) · [Kanıt](reports/evidence/G06-01-07.md)

001–168 öğretim ve transfer, 169–200 yardımsız değerlendirme. Her satır için işlem ve gerekçe, doğru ve yanlış yol, tablet ve onarım kanıtı aranır. Cihaz ve insan kabulü bekliyor.

| Görev | Seviye | Beceri | Geliştirme | Test |
|---|---|---|---|---|
| 001 | 1 | Eşit parçalar | in_progress | testing |
| 002 | 1 | Eşit parçalar | in_progress | testing |
| 003 | 1 | Eşit parçalar | in_progress | testing |
| 004 | 1 | Eşit parçalar | in_progress | testing |
| 005 | 1 | Eşit parçalar | in_progress | testing |
| 006 | 1 | Eşit parçalar | in_progress | testing |
| 007 | 2 | Pay ve payda | in_progress | testing |
| 008 | 2 | Pay ve payda | in_progress | testing |
| 009 | 2 | Pay ve payda | in_progress | testing |
| 010 | 2 | Pay ve payda | in_progress | testing |
| 011 | 2 | Pay ve payda | in_progress | testing |
| 012 | 2 | Pay ve payda | in_progress | testing |
| 013 | 3 | Kesir türleri | in_progress | testing |
| 014 | 3 | Kesir türleri | in_progress | testing |
| 015 | 3 | Kesir türleri | in_progress | testing |
| 016 | 3 | Kesir türleri | in_progress | testing |
| 017 | 3 | Kesir türleri | in_progress | testing |
| 018 | 3 | Kesir türleri | in_progress | testing |
| 019 | 4 | Denk kesirler | in_progress | testing |
| 020 | 4 | Denk kesirler | in_progress | testing |
| 021 | 4 | Denk kesirler | in_progress | testing |
| 022 | 4 | Denk kesirler | in_progress | testing |
| 023 | 4 | Denk kesirler | in_progress | testing |
| 024 | 4 | Denk kesirler | in_progress | testing |
| 025 | 5 | Genişletme | in_progress | testing |
| 026 | 5 | Genişletme | in_progress | testing |
| 027 | 5 | Genişletme | in_progress | testing |
| 028 | 5 | Genişletme | in_progress | testing |
| 029 | 5 | Genişletme | in_progress | testing |
| 030 | 5 | Genişletme | in_progress | testing |
| 031 | 6 | Sadeleştirme | in_progress | testing |
| 032 | 6 | Sadeleştirme | in_progress | testing |
| 033 | 6 | Sadeleştirme | in_progress | testing |
| 034 | 6 | Sadeleştirme | in_progress | testing |
| 035 | 6 | Sadeleştirme | in_progress | testing |
| 036 | 6 | Sadeleştirme | in_progress | testing |
| 037 | 7 | Eşit pay/payda karşılaştırma | in_progress | testing |
| 038 | 7 | Eşit pay/payda karşılaştırma | in_progress | testing |
| 039 | 7 | Eşit pay/payda karşılaştırma | in_progress | testing |
| 040 | 7 | Eşit pay/payda karşılaştırma | in_progress | testing |
| 041 | 7 | Eşit pay/payda karşılaştırma | in_progress | testing |
| 042 | 7 | Eşit pay/payda karşılaştırma | in_progress | testing |
| 043 | 8 | Farklı payda karşılaştırma | in_progress | testing |
| 044 | 8 | Farklı payda karşılaştırma | in_progress | testing |
| 045 | 8 | Farklı payda karşılaştırma | in_progress | testing |
| 046 | 8 | Farklı payda karşılaştırma | in_progress | testing |
| 047 | 8 | Farklı payda karşılaştırma | in_progress | testing |
| 048 | 8 | Farklı payda karşılaştırma | in_progress | testing |
| 049 | 9 | Sayı doğrusu | in_progress | testing |
| 050 | 9 | Sayı doğrusu | in_progress | testing |
| 051 | 9 | Sayı doğrusu | in_progress | testing |
| 052 | 9 | Sayı doğrusu | in_progress | testing |
| 053 | 9 | Sayı doğrusu | in_progress | testing |
| 054 | 9 | Sayı doğrusu | in_progress | testing |
| 055 | 10 | Eşit paydalı toplama | in_progress | testing |
| 056 | 10 | Eşit paydalı toplama | in_progress | testing |
| 057 | 10 | Eşit paydalı toplama | in_progress | testing |
| 058 | 10 | Eşit paydalı toplama | in_progress | testing |
| 059 | 10 | Eşit paydalı toplama | in_progress | testing |
| 060 | 10 | Eşit paydalı toplama | in_progress | testing |
| 061 | 11 | Eşit paydalı çıkarma | in_progress | testing |
| 062 | 11 | Eşit paydalı çıkarma | in_progress | testing |
| 063 | 11 | Eşit paydalı çıkarma | in_progress | testing |
| 064 | 11 | Eşit paydalı çıkarma | in_progress | testing |
| 065 | 11 | Eşit paydalı çıkarma | in_progress | testing |
| 066 | 11 | Eşit paydalı çıkarma | in_progress | testing |
| 067 | 12 | Ortak payda | in_progress | testing |
| 068 | 12 | Ortak payda | in_progress | testing |
| 069 | 12 | Ortak payda | in_progress | testing |
| 070 | 12 | Ortak payda | in_progress | testing |
| 071 | 12 | Ortak payda | in_progress | testing |
| 072 | 12 | Ortak payda | in_progress | testing |
| 073 | 13 | Farklı paydalı toplama | in_progress | testing |
| 074 | 13 | Farklı paydalı toplama | in_progress | testing |
| 075 | 13 | Farklı paydalı toplama | in_progress | testing |
| 076 | 13 | Farklı paydalı toplama | in_progress | testing |
| 077 | 13 | Farklı paydalı toplama | in_progress | testing |
| 078 | 13 | Farklı paydalı toplama | in_progress | testing |
| 079 | 14 | Farklı paydalı çıkarma | in_progress | testing |
| 080 | 14 | Farklı paydalı çıkarma | in_progress | testing |
| 081 | 14 | Farklı paydalı çıkarma | in_progress | testing |
| 082 | 14 | Farklı paydalı çıkarma | in_progress | testing |
| 083 | 14 | Farklı paydalı çıkarma | in_progress | testing |
| 084 | 14 | Farklı paydalı çıkarma | in_progress | testing |
| 085 | 15 | Bir bütünü aşan toplam | in_progress | testing |
| 086 | 15 | Bir bütünü aşan toplam | in_progress | testing |
| 087 | 15 | Bir bütünü aşan toplam | in_progress | testing |
| 088 | 15 | Bir bütünü aşan toplam | in_progress | testing |
| 089 | 15 | Bir bütünü aşan toplam | in_progress | testing |
| 090 | 15 | Bir bütünü aşan toplam | in_progress | testing |
| 091 | 16 | Tam sayılı toplama | in_progress | testing |
| 092 | 16 | Tam sayılı toplama | in_progress | testing |
| 093 | 16 | Tam sayılı toplama | in_progress | testing |
| 094 | 16 | Tam sayılı toplama | in_progress | testing |
| 095 | 16 | Tam sayılı toplama | in_progress | testing |
| 096 | 16 | Tam sayılı toplama | in_progress | testing |
| 097 | 17 | Tam sayılı çıkarma | in_progress | testing |
| 098 | 17 | Tam sayılı çıkarma | in_progress | testing |
| 099 | 17 | Tam sayılı çıkarma | in_progress | testing |
| 100 | 17 | Tam sayılı çıkarma | in_progress | testing |
| 101 | 17 | Tam sayılı çıkarma | in_progress | testing |
| 102 | 17 | Tam sayılı çıkarma | in_progress | testing |
| 103 | 18 | Doğal sayı ile çarpma | todo | todo |
| 104 | 18 | Doğal sayı ile çarpma | todo | todo |
| 105 | 18 | Doğal sayı ile çarpma | todo | todo |
| 106 | 18 | Doğal sayı ile çarpma | todo | todo |
| 107 | 18 | Doğal sayı ile çarpma | todo | todo |
| 108 | 18 | Doğal sayı ile çarpma | todo | todo |
| 109 | 19 | Kesrin kesri | todo | todo |
| 110 | 19 | Kesrin kesri | todo | todo |
| 111 | 19 | Kesrin kesri | todo | todo |
| 112 | 19 | Kesrin kesri | todo | todo |
| 113 | 19 | Kesrin kesri | todo | todo |
| 114 | 19 | Kesrin kesri | todo | todo |
| 115 | 20 | İleri çarpma | todo | todo |
| 116 | 20 | İleri çarpma | todo | todo |
| 117 | 20 | İleri çarpma | todo | todo |
| 118 | 20 | İleri çarpma | todo | todo |
| 119 | 20 | İleri çarpma | todo | todo |
| 120 | 20 | İleri çarpma | todo | todo |
| 121 | 21 | Kesri doğal sayıya bölme | todo | todo |
| 122 | 21 | Kesri doğal sayıya bölme | todo | todo |
| 123 | 21 | Kesri doğal sayıya bölme | todo | todo |
| 124 | 21 | Kesri doğal sayıya bölme | todo | todo |
| 125 | 21 | Kesri doğal sayıya bölme | todo | todo |
| 126 | 21 | Kesri doğal sayıya bölme | todo | todo |
| 127 | 22 | Doğal sayıyı kesre bölme | todo | todo |
| 128 | 22 | Doğal sayıyı kesre bölme | todo | todo |
| 129 | 22 | Doğal sayıyı kesre bölme | todo | todo |
| 130 | 22 | Doğal sayıyı kesre bölme | todo | todo |
| 131 | 22 | Doğal sayıyı kesre bölme | todo | todo |
| 132 | 22 | Doğal sayıyı kesre bölme | todo | todo |
| 133 | 23 | Kesri kesre bölme | todo | todo |
| 134 | 23 | Kesri kesre bölme | todo | todo |
| 135 | 23 | Kesri kesre bölme | todo | todo |
| 136 | 23 | Kesri kesre bölme | todo | todo |
| 137 | 23 | Kesri kesre bölme | todo | todo |
| 138 | 23 | Kesri kesre bölme | todo | todo |
| 139 | 24 | Bölmenin anlamı | todo | todo |
| 140 | 24 | Bölmenin anlamı | todo | todo |
| 141 | 24 | Bölmenin anlamı | todo | todo |
| 142 | 24 | Bölmenin anlamı | todo | todo |
| 143 | 24 | Bölmenin anlamı | todo | todo |
| 144 | 24 | Bölmenin anlamı | todo | todo |
| 145 | 25 | Çok aşamalı işlem | todo | todo |
| 146 | 25 | Çok aşamalı işlem | todo | todo |
| 147 | 25 | Çok aşamalı işlem | todo | todo |
| 148 | 25 | Çok aşamalı işlem | todo | todo |
| 149 | 25 | Çok aşamalı işlem | todo | todo |
| 150 | 25 | Çok aşamalı işlem | todo | todo |
| 151 | 26 | Tahmin ve kontrol | todo | todo |
| 152 | 26 | Tahmin ve kontrol | todo | todo |
| 153 | 26 | Tahmin ve kontrol | todo | todo |
| 154 | 26 | Tahmin ve kontrol | todo | todo |
| 155 | 26 | Tahmin ve kontrol | todo | todo |
| 156 | 26 | Tahmin ve kontrol | todo | todo |
| 157 | 27 | Kaynak yönetimi | todo | todo |
| 158 | 27 | Kaynak yönetimi | todo | todo |
| 159 | 27 | Kaynak yönetimi | todo | todo |
| 160 | 27 | Kaynak yönetimi | todo | todo |
| 161 | 27 | Kaynak yönetimi | todo | todo |
| 162 | 27 | Kaynak yönetimi | todo | todo |
| 163 | 28 | Sipariş optimizasyonu | todo | todo |
| 164 | 28 | Sipariş optimizasyonu | todo | todo |
| 165 | 28 | Sipariş optimizasyonu | todo | todo |
| 166 | 28 | Sipariş optimizasyonu | todo | todo |
| 167 | 28 | Sipariş optimizasyonu | todo | todo |
| 168 | 28 | Sipariş optimizasyonu | todo | todo |
| 169 | 29 | Açık uçlu sınav | todo | todo |
| 170 | 29 | Açık uçlu sınav | todo | todo |
| 171 | 29 | Açık uçlu sınav | todo | todo |
| 172 | 29 | Açık uçlu sınav | todo | todo |
| 173 | 29 | Açık uçlu sınav | todo | todo |
| 174 | 29 | Açık uçlu sınav | todo | todo |
| 175 | 30 | Özgün final | todo | todo |
| 176 | 30 | Özgün final | todo | todo |
| 177 | 30 | Özgün final | todo | todo |
| 178 | 30 | Özgün final | todo | todo |
| 179 | 30 | Özgün final | todo | todo |
| 180 | 30 | Özgün final | todo | todo |
| 181 | 31 | Sayı doğrusu, bileşik kesir | todo | todo |
| 182 | 31 | Farklı paydalı sıralama | todo | todo |
| 183 | 31 | Günlük yaşamda karşılaştırma | todo | todo |
| 184 | 31 | Üç farklı paydalı toplama | todo | todo |
| 185 | 31 | Tam sayılı çıkarma | todo | todo |
| 186 | 31 | Doğal sayının kesri | todo | todo |
| 187 | 31 | Tam sayılı çarpma ve alan | todo | todo |
| 188 | 31 | Bölme hatası tespiti | todo | todo |
| 189 | 31 | Ters işlem | todo | todo |
| 190 | 31 | İşlem önceliği | todo | todo |
| 191 | 31 | Para yönetimi | todo | todo |
| 192 | 31 | Parçadan bütüne | todo | todo |
| 193 | 32 | Görsel model ve sadeleştirme | todo | todo |
| 194 | 32 | Değişen bütün | todo | todo |
| 195 | 32 | Kesrin kesri ve alan | todo | todo |
| 196 | 32 | Sistematik optimizasyon | todo | todo |
| 197 | 32 | Tekrarlı toplama ve disiplinler arası transfer | todo | todo |
| 198 | 32 | İç içe kesirler ve iki istenen | todo | todo |
| 199 | 32 | Maliyet ve karma işlemler | todo | todo |
| 200 | 32 | Farklı büyüklükte bütünler | todo | todo |
