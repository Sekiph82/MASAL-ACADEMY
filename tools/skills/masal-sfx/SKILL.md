---
name: masal-sfx
description: MASAL Academy oyunları için ses efekti tasarlar ve üretir - JSON tariflerinden katmanlı, normalize edilmiş, varyantlı, oyuna hazır sesler (Opus .ogg + WAV master), kaynak manifesti, dinleme önizlemesi ve oyun içi oynatıcı (masal-audio.js). Bir oyunun ses listesini çıkarırken, yeni ses tarifi yazarken, sesleri üretip oyuna eklerken veya ses düzeyi/altyazı/sessize alma davranışını düzenlerken kullan. Yalnız numpy + ffmpeg; ağ, ücretli servis, yapay zekâ ses sağlayıcısı yok.
---

# masal-sfx (TASLAK v0.2 — ScrubBots v0.1'den, MASAL oturumunda gözden geçirildi 2026-12-19)

Bağlayıcı: `docs/GAME_QUALITY.md` (müzik ve ses efektleri, ayrı ses kontrolleri, altyazı; placeholder yayınlanmaz), `docs/TABLET_FIRST.md` (ses kullanıcı etkileşimiyle açılır), `GAME_CONTRACT.md` §5 (dış ağ isteği yok, `set_muted`, `#mute`), §1 (`game/assets/manifest.json`: kaynak, lisans, sha256). Oyunun `design/GDD.md` ses ihtiyacı listesi (masal-fun-design).

Neden: mevcut oyunlar sesi çalışma anında basit osilatör "bip"leriyle üretiyor (ör. G06-02-04 `main.js` `tone()/noise()`). Bu skill tasarlanmış, katmanlı, düzeyi eşitlenmiş ve varyantlı sesler üretir; G6 "ses/UI" puanı için.

## Gereksinim
Python 3.10+, `numpy` (`tools/skills/masal-sfx/requirements.txt`), `ffmpeg` (libopus). Kurulum yoksa yalnız yetkili yerel ortamda kurulur. Ağ gerekmez.

## Dosyalar (kanonik: `tools/skills/masal-sfx/`)
- `scripts/sfxgen.py` — `build` (tarif → ses), `list`, `preview` (spektrogram + dinleme sayfası).
- `presets/core.json` — ortak set (22 ses): ui-tap, ui-back, select, drop, correct, correct-big, try-again, hint, star, level-complete, unlock, whoosh, pop, collect, dig, reveal, page, stamp, key-type, machine-run, robot-chirp, ambience-workshop. Her oyun bunu temel alır.
- `runtime/masal-audio.js` — oyun içi oynatıcı: veriyolları (sfx/music/ambience), sessize alma, tekrar etmeyen varyant seçimi, sıralı varyant (`step`), döngü, aynı anda en çok 12 ses, art arda tetikleme sınırı, arka planda durma, `[data-masal-caption]` altyazısı (ses kapalıyken de yazılır). Yalnız paket içi göreli yollar (aynı köken). **Yer kararı:** ortak şablona (`templates/`) alınması platform işidir (`reports/requests/` ile); o zamana kadar her oyun `game/masal-audio.js` olarak kopyalar ve sürüm satırını korur.

## Ses ilkeleri (11–12 yaş, öğretici)
1. **Yanlış cevap cezalandırmaz:** sert buzzer yok; `try-again` yumuşak, merak uyandıran iki nota. Hata sesi doğru sesinden yüksek olamaz.
2. **Düzey hiyerarşisi:** ui −26 dBFS RMS < world −22 < feedback −21 < reward −19; ortam −30, müzik −24; tepe −1 dBFS. `sfxgen.py` otomatik uygular.
3. **Tekrar yorgunluğu yok:** sık çalan seslerde ≥3 varyant (`variations` + `vary`); ödül zincirlerinde yükselen notalar (`steps`).
4. **Anlam sesle tek başına taşınmaz:** önemli sesin `caption` altyazısı var; görsel geri bildirim her zaman var.
5. **Kısa:** ui ≤ 0.15 sn, feedback ≤ 1.2 sn, büyük ödül ≤ 2.6 sn. Ses öğretimi bölmez.
6. **Süre baskısı yok:** tik-tak, geri sayım, "acele et" sesi kullanılmaz.
7. **Konuşma/seslendirme kapsam dışı** (ayrı karar; çocuk sesi kaydı yok).

## Tarif biçimi
```json
{"name": "correct", "category": "feedback", "dur": 0.45, "variations": 2, "vary": {"pitch": 0.02, "gain": 1.0, "timing": 0.0},
 "steps": [0, 4, 7], "loop": false, "caption": "Doğru!", "note": "ne zaman çalar",
 "layers": [
   {"type": "tone", "wave": "sine|square|saw|triangle", "freq": 659, "freq_end": 700, "start": 0, "dur": 0.2, "gain": 0.4,
    "vib_rate": 5, "vib_depth": 0.004, "harmonics": [[2, 0.2]], "filter": {"type": "lowpass|highpass|bandpass", "f0": 2000, "f1": 800, "q": 0.7},
    "env": {"a": 0.003, "d": 0.18, "s": 0.0, "r": 0.02, "hold": 0}, "drive": 0.0},
   {"type": "fm", "freq": 988, "ratio": 2.0, "index": 1.2, "index_decay": 10},
   {"type": "noise", "color": "white|pink|brown"},
   {"type": "sample", "path": "kenney-ui/click1.ogg", "pitch": 1.0, "offset": 0.0}
 ],
 "fx": {"highpass": 80, "lowpass": 9000, "drive": 0.2, "echo": {"time": 0.1, "fb": 0.35, "mix": 0.3}, "reverb": {"mix": 0.2, "size": 0.6, "damp": 0.4}}}
```
`category`: ui, feedback, world, reward, ambience, music. `loop: true` → dikişsiz döngü (`loop_xfade`). Ad: küçük harf, rakam, `-`, `_`. Aynı tohum (`--seed`) aynı dosyayı üretir.

## İş akışı
1. **Ses listesi:** GDD'den olay → ses adı → kategori → altyazı. Önce `presets/core.json`; yalnız eksikler için `games/grade-06/<ID>/audio/recipes.json`.
2. **Üret:** `python tools/skills/masal-sfx/scripts/sfxgen.py build tools/skills/masal-sfx/presets/core.json games/grade-06/<ID>/audio/build` ve oyun tarifleri için aynı çıktı klasörü (manifest birleşir). İsteğe bağlı CC0 kayıt katmanları için `--library <yerel klasör>`.
3. **Önizle:** `python tools/skills/masal-sfx/scripts/sfxgen.py preview games/grade-06/<ID>/audio/build` → `preview/index.html`. **Dinleme incelemesi insan işidir:** ajan "dinledim" demez; spektrogram ve ölçüm raporlar. Önizleme sahibe gönderilir (SendUserFile).
4. **Oyuna al:** `.ogg` → `game/assets/audio/`; her dosya `game/assets/manifest.json`'a kaynak (`generated`, araç sürümü, tohum, tarif sha), lisans, sha256 ile. `audio-manifest.json` oyunda `MasalAudio.create({ manifest })` için. WAV master'lar ve `build/` oyun paketine ve repoya girmez (yalnız `recipes.json` commit edilir; `.ogg` çıktıları oyun paketinde commit edilir).
5. **Bağla:** `main.js` `tone()/sfx` → `audio.play('<ad>')`; `#mute` ve kabuk `set_muted` → `audio.setMuted()`; ayarlar ekranında efekt/müzik/ortam düzeyleri; `[data-masal-caption]` aria-live öğesi. Kural/içerik değişmez.
6. **Test (masal-playtest):** tüm .ogg Chromium'da çözülür; sessizde ses başlamaz ama altyazı yazılır; arka planda ses durur; ilk dokunuştan önce ses yok; paket ses boyutu ≤ 1.5 MB. Her değişen ekran görüntü + zoom ile kontrol (altyazı paneli örtmüyor).

## CC0 kayıt kütüphanesi (isteğe bağlı)
Skill internetten indirme yapmaz. Sahip, CC0 paketleri elle indirip yerel klasöre koyar; `--library` ile gösterilir. Her `sample` manifestte listelenir; paketin lisans dosyası klasörde durur. CC-BY yalnız atıf kaydıyla; NC/ND ve lisansı belirsiz kayıt kullanılmaz. Varsayılan: yalnız sentez.

## Kabul
- `build` hatasız; her ses için ölçüm (süre, tepe, RMS) manifestte; kategori düzey hedefleri tutuyor.
- Tüm `.ogg` tarayıcıda çözülüyor; sessize alma, altyazı, arka plan davranışı test edildi.
- Placeholder ses yok; her ses manifestte lisans + sha256 ile.
- İnsan dinleme incelemesi ayrı kaydedildi (yoksa "dinlenmedi" yazılır).

## Yapmaz
Ağdan ses indirmez, ücretli/yapay zekâ ses servisi çağırmaz, çocuk sesi kaydetmez, oyun kuralını değiştirmez, onaylı bir sesin üzerine yazmaz (yeni ad veya yeni sürüm klasörü).
