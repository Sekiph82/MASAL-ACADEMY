---
name: masal-art-bible
description: MASAL Academy için ortak görsel dil ve Codex ImageGen üretim hattı. Bir oyunun görsellerini (3D doku, gökyüzü, 2.5D karakter kartı, ikon, kapak) tasarlarken, üretirken, keserken veya kaynak manifestine alırken kullan. Önce docs/art/ART_BIBLE.md'yi okur, oyuna özgü ART_BRIEF yazar, codex-imagegen manifesti hazırlar, kalite kontrolü ve ga assets import ile kaynak kaydı yapar. Oyun kuralı, seviye veya görev içeriği değiştirmez.
---

# masal-art-bible (TASLAK v0.2 — ScrubBots oturumu v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Amaç: 150 aday oyunun hepsi aynı ailenin parçası gibi görünsün; her oyun yine konusuna özgü dünyaya sahip olsun.
Bağlayıcı belgeler bu skill'den önce gelir: `CLAUDE.md`, `GAME_CONTRACT.md`, `docs/GAME_QUALITY.md`,
`docs/TABLET_FIRST.md`, `docs/DEVICE_PROFILE.md`, `docs/GAME_ANYTHING.md`. Çelişkide onlar geçerlidir.
Sahip kuralı: her değişen sahne ekran görüntüsü + yakınlaştırma ile tek tek denetlenir; koddan çizilen öğe görsele gömülü öğeyi ikilememeli (Kuvvet Arenası "çift ip" dersi).

## 0. Ön koşullar
- `codex-imagegen` yalnız sahibin Windows bilgisayarındaki yerel Claude Code oturumunda çalışır (ChatGPT oturumlu Codex CLI). Bulut oturumu yalnız brief, manifest ve QC hazırlar.
- `profiles.json` → `repositories` listesine MASAL-ACADEMY 2026-12-19'da eklendi (sahip kararı). Eklenti güncellemesi satırı silebilir: üretimden önce kontrol et, yoksa yeniden ekle ve `reports/status.md`'ye yaz.
- `python scripts/run.py doctor` (codex-imagegen) temiz geçmeli.
- Ücretli API, başka sağlayıcı, prosedürel yedek üretim yok. Upstream `ga assets gen` sağlayıcıları (ör. meshy, kendi anahtarı) ücretli olabilir: kullanılmaz.

## 1. Ortak sanat incili: `docs/art/ART_BIBLE.md`
Tek dosya, bütün oyunlar için. `docs/**` ortak dosyadır (GAME_CONTRACT §2): yalnız platform sahibi Claude değiştirir.
İlk kurulumda `references/ART_BIBLE_TEMPLATE.md` şablonundan doldurulur ve sahip onayına sunulur. İçerik:
1. **Yaş tonu:** 11–12 yaş; "aşırı çocuksu olmayan" (GAME_QUALITY). Sevimli ama abartısız.
2. **Ana stil:** stilize low-poly 3D dünya + boyalı dokular + 2.5D karakter kartları (upstream `look.dimension`: `2d | 2.5d | 3d`). Tek ana ışık yönü (sol üst, 45°), sıcak ışık / soğuk gölge.
3. **Palet:** 1 ortak çekirdek palet + ders başına 1 aksan paleti. Doğru/yanlış geri bildirimi yalnız renkle verilmez (şekil + ikon + ses).
4. **Ortak karakterler:** maskot(lar) ve öğrenci karakterleri; 4×3 poz sayfası (`games/grade-06/G06-02-04/art/sheet_guide_4x3.png` düzeni). Gerçek kişi, ünlü, marka benzerliği yok.
5. **Yazı yok:** üretilen görsellerde okunur metin, rakam, harf, bayrak, logo yok. Türkçe metin oyunda yerel UI'dır.
6. **Doğruluk görsele bırakılmaz:** ölçek, ok, cetvel, grafik, harita, formül, geometri kodla çizilir. Görsel yalnız dekor/dünya/karakterdir; görseldeki sabit değerler temizlenir.
7. **Tipografi:** Atkinson Hyperlegible Next (OFL-1.1).
8. **Erişilebilirlik:** renk körü güvenli palet, UI'da ≥4.5:1 kontrast, hareket azaltma uyumu.

## 2. Oyuna özgü brief: `games/grade-06/<ID>/art/ART_BRIEF.md`
`references/ART_BRIEF_TEMPLATE.md` ile. Girdi: `masal.json`, `design/levels.json`, `ga.json` `look`, `content/v9/<ders>/<oyun>/SPEC.md` (seviye planı ve çekirdek döngü). Çıktı: dünya (2–4 bölge), oyuncu rolü, sahne listesi, varlık listesi, aksan paleti, konuya özgü görsel riskler.

## 3. Varlık türleri
| Tür | Boyut | Alfa | Kullanım |
|---|---|---|---|
| `tex-tile` | 1024×1024 | yok | zemin/duvar/malzeme |
| `sky` | 2048×1024 (2:1) | yok | arka plan, ortam ışığı |
| `card-sheet` | 4×3, hücre ≥256 px | var | 2.5D kartlar |
| `prop-icon` | 512×512 | var | nesne, envanter, rozet |
| `decal` | 512×512 | var | 3D yüzey çıkartması |
| `cover` | 1600×1000 | yok | katalog, kabuk |
Boyut garantisi yok: içe almadan önce boyut/saydamlık doğrulanır. Oyun içi WebP; toplam doku `masal-3d-kit` bütçesine uyar.

## 4. Üretim akışı
1. ART_BIBLE + ART_BRIEF oku; mevcut `art/` ve `game/assets/manifest.json` incele. Onaylı varlık üzerine yazılmaz.
2. Prompt: `references/PROMPT_TEMPLATES.md` (ORTAK + ders aksanı + tür + özne + negatif). Referans: maskot sayfası + oyunun onaylı 1–2 görseli. Prompt'ta çocuk/öğrenci verisi asla yok.
3. Tek manifest (`art/drafts/imagegen-<tarih>.json`, codex-imagegen `example.json` biçimi). `scripts/run.py MANIFEST` bir kez.
4. QC: `scripts/reference.py`; temas sayfası `reports/evidence/shots/<ID>/`; boyut/alfa/dikiş kontrolü betikle. Çok görseli Claude'a yükleme.
5. Kesme: `scripts/offline.py` veya oyunun kesme betiği → `art/cut/cut-manifest.json` + `art/cut/QC.md`.
6. İçe alma: `ga assets import` → `game/assets/` (kaynak, lisans, sha256, pivot).
7. `art/source/PROVENANCE.md`: araç, tarih, manifest, sahip izni. Üretici aracın kullanım şartları kaydı açık konu.
8. Oyunda ekran görüntüsü + yakınlaştırma ile her sahneyi denetle (bindirme/ikileme yok). Rapor: üretilen/geçen/reddedilen, engeller. Canlı üretim olmadan "üretildi" denmez.

## 5. Kabul
- ART_BIBLE uyumu temas sayfasında işaretli; placeholder yok.
- Görselde metin/logo/gerçek kişi yok; doğruluk öğeleri kodla.
- Manifest sha256 + lisans + PROVENANCE; `ga validate` ve oyunun E2E testleri geçiyor.
- G6 sanat kanıtı `reports/evidence/<ID>.md`.

## 6. Yapmaz
Oyun kuralı, seviye, görev, hitbox, zamanlama değiştirmez. Onaylı görselin üzerine yazmaz. Ücretli servis çağırmaz. Çocuk verisini prompt'a, loga, harici servise koymaz.

## 7. 3D model sınırı (2026-12-19)
codex-imagegen yalnız düz görsel üretir; 3D nesne modeli üretmez. 3D karakter/bina/makine için masal-3d-kit §8 (CC0 glTF). Bu skill: arka plan, doku, kapak, 2.5D karakter kartı, ikon.
