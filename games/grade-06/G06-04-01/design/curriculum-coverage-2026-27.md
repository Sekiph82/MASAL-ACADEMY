# G06-04-01 curriculum coverage matrix (2026–27)

Status: curriculum crosswalk and unimplemented level-plan audit. Nothing in this file upgrades a draft into a built level, an MEB question, or a passed learning gate.

## Sources and evidence boundary

- Official 6th-grade theme pages: [ENG.6.1 School Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752) and [ENG.6.2 Classroom Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753). Page outcome/process sections and content frames were checked against the local registry.
- Local registry: `curriculum/grade-06/outcomes/ING.json`, source PDF `https://tymm.meb.gov.tr/assets/pdf/ingilizce-dersi-2-8.pdf`, recorded SHA-256 `38cc26d455c178e4366fdc0abf522c7ad6eb7883ebc8a8971fea390def2c2034`. The registry has 23 outcome codes for each theme (46 total), but every `game_level_ids` and `question_ids` array is empty and `text_rights` is `unverified`. Its `verified: true` flag therefore supports source/outcome presence only; it does not prove task alignment, rights, or assessment coverage.
- Game mapping: `docs/GAME_CURRICULUM_MAP_2026.md` maps G06-04-01 to ENG.6.1–2 as an owner-approved target, and explicitly says this does not certify implemented tasks.
- Drafts: `design/first-routines.json` has four `plan_unimplemented` items R01–R04. They are not implemented levels and contain no difficulty rating or remediation-level link.
- MEB history: the latest game RUN note records 0 rights-verified MEB questions and cites a 2026–27 6th-grade workbook notice limiting reproduction. `docs/MEB_ESLEME.md` has no G06-04-01 row. The workbook PDF and exact notice were not independently re-verified in this pass; no MEB item or text is included here.

## Official theme scope

| Official theme | Content frame | Skills named by MEB | Current game-plan relationship |
|---|---|---|---|
| ENG.6.1 School Life | School roles/responsibilities; school routines; national days and celebrations. Vocabulary spans roles, school routines and celebrations. Grammar in use includes articles, imperatives, pronouns, there is/are, wh-questions, Present Simple, frequency adverbs and object pronouns. | Listening/watching, reading, speaking, writing, grammar selection/use, vocabulary selection/use, pronunciation selection/use. | R01–R03 cite Classroom Life. R04 cites School Life but asks about studying, which is explicitly in ENG.6.2's study-routine frame. Resolve theme before assigning a final outcome. |
| ENG.6.2 Classroom Life | Daily and study routines; classroom learning activities; cardinal numbers 100–500; ordinal numbers 1–50. Vocabulary includes routine/study actions, classroom learning actions, numbers and order words. Grammar includes Present Progressive, contrast with Simple Present, question tags, possessive adjectives, adverb order and “How often?”. | Same seven skill families as ENG.6.1. | R01–R03 are plausible routine candidates; no task has been checked against complete outcome process components. R04 also fits “study routines” here, creating a source/theme conflict. |

The official pages state that the theme learning process integrates receptive work (listening/reading) with productive work (speaking/writing), supported by vocabulary, grammar and pronunciation. A single object-name choice cannot stand in for these seven skill families. The official pages also list shared dispositions, social-emotional skills, values, literacy and interdisciplinary/bridging links; these are curriculum context, not evidence that the current prototype assesses those competencies.

## Process-component key

The register below lists every official output code and its complete process-component letter range. These concise Turkish descriptions paraphrase the official process statements; the source page remains authoritative.

| Code family | Process components |
|---|---|
| L1 (a–d) | a) Ön bilgiyi hatırla. b) Deneyim ile içerik ipuçlarını çevirisiz ilişkilendir. c) Görsel/nesne/bağlamdan tahmin et. d) Ses-görüntü ipuçlarından tahmin et. |
| L2 (a–b) | a) İçeriği bütün olarak dinle/izle ve ana konuyu kavra. b) Yeniden dikkatle dinleyip/izleyip önemli ayrıntıları seç. |
| L3 (a–g) | a) İlk tahmini ipuçlarıyla denetle. b) Sınıflandır. c) Karşılaştır. d) İlişkileri fark et. e) Çıkarım yap. f) Ayrıntılı anlamı kur. g) Yaşa ve dil düzeyine uygun biçimde içselleştir. |
| L4 (a–b) | a) Kendi bilgi/deneyim/düşünce/duygusunu aktar. b) Başkalarıyla paylaş. |
| P1 (a–e) | a) Hedef sesletim ve tonlamayı dinle. b) Modeli tekrar et. c) Farklı bağlamlarda sesi tanı. d) Yeni bağlamda uygun seçip kullan. e) İletişimde doğal ve etkili kullan. |
| R1 (a–d) | a) Ön bilgi/deneyimi etkinleştir. b) Deneyim ve metin ipuçlarını ilişkilendir. c) İlk tahmin kur. d) Ses-görsel ipuçlarıyla ayrıntılı tahmin kur. |
| R2 (a–c) | a) Görsel-işitsel unsurları tarayıp genel konuyu bul. b) Ana bileşenleri sessiz ve hızlı tara. c) Önemli ayrıntıları dikkatle oku. |
| R3 (a–f) | a) İlk tahminlerin doğruluğunu kontrol et. b) Sınıflandır. c) Karşılaştır. d) Metin içi ilişkileri bul. e) Çıkarım yap. f) Bilgiyi uygun biçimde içselleştir. |
| R4 (a–c) | a) İncelenen bilgi/düşünce/duyguyu bireysel aktar. b) Paylaş. c) Yansıtma sonrası çalışmayı gözden geçirip yeni ürün oluştur. |
| V1 (a–g) | a) Ses/görsel/yazı ipucundan ana konuyu tahmin et. b) Alt tema ve sözcük kümelerini tanı. c) Bağlam ipuçlarıyla hedef sözcüğü tanı. d) Modelle sesli tekrar et. e) Destekleyici ipuçlarından kullanım tahmini yap. f) Kavramla bağ kurup bağlama uygun sözcüğü seç. g) Farklı iletişim bağlamlarında kendiliğinden kullan. |
| G1 (a–j) | a) İçeriğe tekrar tekrar aşina ol. b) Bağlam içindeki hedef dil öbeklerine dikkat et. c) Öbekleri kural anlatımı olmadan tekrar et. d) Öbekleri fiziksel olarak canlandır. e) Örnek cümleleri incele. f) Dil örüntüsüne ilişkin farkındalık geliştir. g) Örüntüyü yeni bağlamda tanı. h) Yeni bağlamda doğal kullan. i) Öbekle yeni anlamlı sözlü/yazılı içerik üret. j) İletişimde doğal ve otomatik kullan. |
| W1 (a–b) | a) Ön bilgi/deneyimi yazma göreviyle ilişkilendir. b) Görev ve içeriği doğru anla. |
| W2 (a) | a) Model/örneğin bileşen ve ayrıntılarını dikkatle anla. |
| W3 (a–c) | a) Göreve uygun ön araştırma yap. b) Basit taslak çıkar. c) Uygun materyali düzenle/üret. |
| W4 (a–d) | a) Uygun ve doğru materyali sun. b) Yazı türüne uygun biçim/stil kullan. c) Hedef sözcük ve dil öbeklerini uygun kullan. d) Önemli mesajı doğru ve açık ver. |
| W5 (a–b) | a) Bilgiyi yeni bağlam için seçip yeniden düzenle. b) Yazılı iletişimde bilgi/fikir paylaş. |
| W6 (a–c) | a) Yazma sürecini bireysel yansıt. b) Yansıtmayı paylaş. c) Yansıtma sonrası ürünü gözden geçirip yeni yazı üret. |
| S1 (a) | a) Önceki dinleme/izleme/okuma bilgisini konuşma içeriğiyle ilişkilendir. |
| S2 (a) | a) Ses/görsel/yazı desteğiyle konuşma modelini incele. |
| S3 (a–e) | a) Beklenen sözlü türü tanı. b) İçeriği modele göre düzenle. c) Taslak geliştir. d) Destekleyici materyali düzenle. e) Sunulacak bilgiyi uygun sıraya koy. |
| S4 (a–d) | a) Sesletim, sözcük, dil öbeği ve söylem biçimini seç. b) Hazırlıklı sun. c) Hazırlıksız sun. d) Mesajı desteklerle/beden diliyle açık aktar. |
| S5 (a–b) | a) Bilgiyi yeni bağlam için sözlü yeniden düzenle. b) Anlamlı bilgiyi sözlü paylaş. |
| S6 (a–b) | a) Kendi bilgi/deneyim/düşünce/duygusunu aktar. b) Başkalarıyla paylaş. |

## Complete official outcome inventory and current coverage

`MEB content / skill` is the local registry's short description plus its topic family. `Plan candidate` is only a possible crosswalk from the four unimplemented drafts; `—` means no current R01–R04 draft addresses that output. No row is marked covered.

| Official outcome | Theme | Topic / knowledge target | Complete process components | Plan candidate | Evidence status |
|---|---|---|---|---|---|
| ENG.6.1.L1. | School Life | Dinleme: Dinleme/izleme öncesi hazırlanır (okul rolleri, rutinleri, millî gün ve kutlamalar). | L1 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.L2. | School Life | Dinleme: Dinlediği içerikten bilgi edinir (okul rolleri, rutinleri, millî gün ve kutlamalar). | L2 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.L3. | School Life | Dinleme: Dinlediği içerikten anlam çıkarır (okul rolleri, rutinleri, millî gün ve kutlamalar). | L3 (a–g) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.L4. | School Life | Dinleme: Dinlediklerine ilişkin bilgi, düşünce ve duygularını aktarır. | L4 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.P1. | School Life | Sesletim: Hedef sesletim ögelerini seçip doğru kullanır. | P1 (a–e) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.R1. | School Life | Okuma: Okuma öncesi hazırlanır. | R1 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.R2. | School Life | Okuma: Okuduğu içerikten bilgi edinir. | R2 (a–c) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.R3. | School Life | Okuma: Okuduğu içerikten anlam çıkarır. | R3 (a–f) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.R4. | School Life | Okuma: Okuduklarına ilişkin bilgi, düşünce ve duygularını aktarır. | R4 (a–c) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.V1. | School Life | Kelime: Okul yaşamı hedef kelimelerini iletişimde uygun kullanır. | V1 (a–g) | R04 (theme conflict) | R04 only; theme/content conflict unresolved; not covered. |
| ENG.6.1.G1. | School Life | Dil bilgisi: Okul yaşamı hedef dil yapılarını iletişimde uygun kullanır. | G1 (a–j) | R04 (theme conflict) | R04 only; theme/content conflict unresolved; not covered. |
| ENG.6.1.W1. | School Life | Yazma: Yazma görevine hazırlanır. | W1 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.W2. | School Life | Yazma: Verilen örnek yazı modelini anlar. | W2 (a) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.W3. | School Life | Yazma: Yazma görevi için içerik düzenler. | W3 (a–c) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.W4. | School Life | Yazma: İçeriği bireysel oluşturur. | W4 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.W5. | School Life | Yazma: Bilgiyi yeni yazma görevlerinde yeniden düzenleyip kullanır. | W5 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.W6. | School Life | Yazma: Yazdıkları üzerine düşünce ve duygularını yansıtır. | W6 (a–c) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.S1. | School Life | Konuşma: Konuşma öncesi hazırlanır. | S1 (a) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.S2. | School Life | Konuşma: Model/örneği kullanarak sözlü içerik üretir. | S2 (a) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.S3. | School Life | Konuşma: Yeni sözlü içeriği düzenler. | S3 (a–e) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.S4. | School Life | Konuşma: Yeni sözlü içerik oluşturur. | S4 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.S5. | School Life | Konuşma: Bilgiyi yeniden düzenleyip sözlü iletişimde kullanır. | S5 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.1.S6. | School Life | Konuşma: Bilgi, deneyim, düşünce ve duygularını aktarır. | S6 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.L1. | Classroom Life | Dinleme: Dinleme/izleme öncesi hazırlanır (günlük/çalışma rutinleri, sınıf etkinlikleri, 100–500, sıra sayıları 1–50). | L1 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.L2. | Classroom Life | Dinleme: Dinlediği içerikten bilgi edinir. | L2 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.L3. | Classroom Life | Dinleme: Dinlediği içerikten anlam çıkarır. | L3 (a–g) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.L4. | Classroom Life | Dinleme: Dinlediklerine ilişkin bilgi, düşünce ve duygularını aktarır. | L4 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.P1. | Classroom Life | Sesletim: Hedef sesletim ögelerini seçip doğru kullanır. | P1 (a–e) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.R1. | Classroom Life | Okuma: Okuma öncesi hazırlanır. | R1 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.R2. | Classroom Life | Okuma: Okuduğu içerikten bilgi edinir. | R2 (a–c) | R03 (candidate only) | Plan draft only; no demonstrated component sequence; not covered. |
| ENG.6.2.R3. | Classroom Life | Okuma: Okuduğu içerikten anlam çıkarır. | R3 (a–f) | R03 (candidate only) | Plan draft only; no demonstrated component sequence; not covered. |
| ENG.6.2.R4. | Classroom Life | Okuma: Okuduklarına ilişkin bilgi, düşünce ve duygularını aktarır. | R4 (a–c) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.V1. | Classroom Life | Kelime: Günlük/çalışma rutini, sınıf etkinliği ve sayı kelimelerini iletişimde uygun kullanır. | V1 (a–g) | R01, R02, R03 (candidate only) | Plan drafts only; no demonstrated components; not covered. |
| ENG.6.2.G1. | Classroom Life | Dil bilgisi: Günlük/çalışma rutini, sınıf etkinliği ve sayı yapıları hedef dil öbeklerini iletişimde uygun kullanır. | G1 (a–j) | R01, R02, R03 (candidate only) | Plan drafts only; no demonstrated components; not covered. |
| ENG.6.2.W1. | Classroom Life | Yazma: Yazma görevine hazırlanır. | W1 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.W2. | Classroom Life | Yazma: Verilen örnek yazı modelini anlar. | W2 (a) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.W3. | Classroom Life | Yazma: Yazma görevi için içerik düzenler. | W3 (a–c) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.W4. | Classroom Life | Yazma: İçeriği bireysel oluşturur. | W4 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.W5. | Classroom Life | Yazma: Bilgiyi yeni yazma görevlerinde yeniden düzenleyip kullanır. | W5 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.W6. | Classroom Life | Yazma: Yazdıkları üzerine düşünce ve duygularını yansıtır. | W6 (a–c) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.S1. | Classroom Life | Konuşma: Konuşma öncesi hazırlanır. | S1 (a) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.S2. | Classroom Life | Konuşma: Model/örneği kullanarak sözlü içerik üretir. | S2 (a) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.S3. | Classroom Life | Konuşma: Yeni sözlü içeriği düzenler. | S3 (a–e) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.S4. | Classroom Life | Konuşma: Yeni sözlü içerik oluşturur. | S4 (a–d) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.S5. | Classroom Life | Konuşma: Bilgiyi yeniden düzenleyip sözlü iletişimde kullanır. | S5 (a–b) | — | Unmapped; no current task evidence; not covered. |
| ENG.6.2.S6. | Classroom Life | Konuşma: Bilgi, deneyim, düşünce ve duygularını aktarır. | S6 (a–b) | — | Unmapped; no current task evidence; not covered. |

## Per-draft level matrix (all rows remain unimplemented)

| Level ID | Bölüm | MEB öğrenme çıktısı kodu | İlgili süreç bileşeni | Bilgi | Beceri | Mekanik | Öğrenci işlemi | Cevap / rubrik | Hata kodu | Telafi leveli | Bağımsız uygulama | Zorluk | Resmî kaynak |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| G06-04-01-R01 | Plan: Sabah rutini | Candidate ENG.6.2.V1 / G1; not accepted | None demonstrated. Draft asks for selecting an action and building a sentence; it does not evidence any official V1/G1 component sequence. | Draft vocabulary/action `get up`, `morning`; example “I get up in the morning.” Official theme frame includes daily/study routines, but this item-level lexical/grammar match remains unverified. | Candidate: select routine vocabulary and use a meaningful language chunk. No learner product is implemented. | Proposed bed-linked action cards; bed exists, but the draft itself says the interaction is unverified. | Draft: choose getting up and build a sentence; transfer: describe evening reading without hints. | Draft transfer exemplar: “I read a book in the evening.” Rubric requires `I` + suitable action `read` + evening time; accept valid equivalents. Not tested. | ROUTINE_ACTION_TIME_MISMATCH | UNASSIGNED; no remediation level ID in plan | Planned evening-reading transfer; unimplemented and not measured | Not specified | [ENG.6.2 Classroom Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753) — candidate only |
| G06-04-01-R02 | Plan: Study sequence | Candidate ENG.6.2.V1 / G1; not accepted | None demonstrated. The intended “First… Then…” sequence has not been linked to specific official process letters or validated for grade-level scope. | Draft words `first`, `then`, lamp/study actions; exemplar “First, I turn on the lamp. Then, I study.” Exact target status is unverified. | Candidate: express ordered daily/study actions with routine vocabulary and language chunks. | Existing desk-lamp toggle plus proposed order-sequencing interaction; learning task is not implemented. | Draft: turn on lamp, order actions; transfer: pack bag then go to school and sequence without hints. | Draft exemplar “First, I pack my bag. Then, I go to school.” Rubric requires bag preparation before going to school; accept valid equivalents. Not tested. | ROUTINE_SEQUENCE_REVERSED | UNASSIGNED; no remediation level ID in plan | Planned new school-preparation context; unimplemented and not measured | Not specified | [ENG.6.2 Classroom Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753) — candidate only |
| G06-04-01-R03 | Plan: Frequency from a schedule | Candidate ENG.6.2.R2 / R3 / V1 / G1; not accepted | None demonstrated. A weekly schedule is proposed, but no concrete artifact, scanning/classification/comparison prompt, or response evidence exists. | Draft `every day`, `on Mondays`, study action; exemplar “I read on Mondays.” MEB ENG.6.2 includes study routines and “How often?” grammar; detailed item match is not verified. | Candidate: read a routine schedule and infer/express frequency. | Proposed schedule interpretation at the desk; no schedule or interaction is implemented. | Draft: infer reading frequency from sample week; transfer: say a student studies English every day. | Draft transfer exemplar “I study English every day.” Rubric requires study-English action and daily frequency; accept valid equivalents. Not tested. | ROUTINE_FREQUENCY_MISMATCH | UNASSIGNED; no remediation level ID in plan | Planned new daily-study context; unimplemented and not measured | Not specified | [ENG.6.2 Classroom Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753) — candidate only |
| G06-04-01-R04 | Plan: Study-time question/answer | Unresolved candidate: ENG.6.1.G1 vs ENG.6.2.G1; ENG.6.2 study-routine context appears closer. Do not assign finally. | None demonstrated. Pairing a question and answer does not evidence S2/S4 oral production; the output mode must be specified and observed. | Draft “When do you study? I study after school.” ENG.6.1 includes school routines/wh-questions; ENG.6.2 explicitly includes daily and study routines. Theme URL in the draft points to ENG.6.1, while content points to ENG.6.2. | Candidate: ask/answer a routine-time question; no spoken or written production is presently specified. | Proposed table-and-chair dialogue/matching; no interaction implemented. | Draft: match a question to an answer; transfer: ask when a friend goes to school and answer with the morning. | Draft exemplar “When do you go to school? I go to school in the morning.” Rubric requires a `When` question and an answer that names the same school action and morning time; accept valid equivalents. Not tested. | ROUTINE_QUESTION_ANSWER_MISMATCH | UNASSIGNED; no remediation level ID in plan | Planned new school-going context; unimplemented and not measured | Not specified | [ENG.6.1 School Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/752) and [ENG.6.2 Classroom Life](https://tymm.meb.gov.tr/ingilizce-dersi-temel-egitim/unite/753) — theme decision blocked |

## Coverage and release gates

- Official registry scope represented here: ENG.6.1 = 23 outputs; ENG.6.2 = 23 outputs; total 46. A full output code is not a statement that every process component is covered by a candidate level.
- Current implemented guided light-switch prototype: no accepted curriculum outcome mapping in the registry; it teaches one vocabulary item with a worked sentence. It does not establish independent production or transfer and does not complete the whole game.
- Plan coverage: 4 drafts, 0 implemented levels, 0 approved outcome-to-level links, 0 remediation-level links, 0 difficulty labels, 0 rights-verified MEB questions for this game. R01–R04 each need a concrete output/process link, implemented mechanics, response evidence, correctness review, and separately verified transfer.
- Theme-level outcomes still unmapped to plans include all listening and pronunciation outcomes and most reading, writing and speaking processes. No “complete” / publication status follows from this crosswalk.
- Build and QA results are unrelated to curriculum correctness. Real student/teacher and SM-X810 gates remain separate.
