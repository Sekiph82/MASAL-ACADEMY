"""Öğretmen/uzman kontrol listesi. Doğrulama YAPMAZ; neyin insan tarafından doğrulanacağını listeler."""
from __future__ import annotations

import re
from pathlib import Path

from . import text as T
from .load import walk_interaction

FAMOUS = re.compile(r"\b(Atatürk|Mustafa Kemal|Yunus Emre|Mevlana|Nasreddin|Piri Reis|Evliya Çelebi|Mimar Sinan|"
                    r"Aziz Sancar|Cahit Arf|Ömer Seyfettin|Sait Faik|Orhan Veli|Nazım Hikmet|Einstein|Newton|Curie|Edison|"
                    r"Kaşgarlı|Farabi|İbn-i Sina|Hezarfen|Fatih|Kanuni)\b")
HEDGE = re.compile(r"kısmen|savunulabilir|tartışmalı")


def _spec_open_questions(folder: Path) -> list[str]:
    p = Path(folder) / "SPEC.md"
    if not p.exists():
        return []
    m = re.search(r"^## 8\. Açık sorular.*?$(.*?)(?=^## |\Z)", p.read_text(encoding="utf-8"), re.S | re.M)
    if not m:
        return []
    return [ln.strip() for ln in m.group(1).splitlines() if ln.strip().startswith(("-", "*", "1", "2", "3", "4", "5", "6", "7", "8", "9"))]


def build(game: dict) -> str:
    L = [f"# Öğretmen kontrol listesi — {game['title']} ({game['gameId']})", "",
         "> Otomatik üretildi (masal-content-qa). Her kutu bir İNSAN tarafından işaretlenir. "
         "İşaretlenmemiş kutu = doğrulanmadı. Yapay zekâ denetimi öğretmen onayı sayılmaz.", ""]
    mats = game["materials"]
    facts = [(m, f) for m in mats if m.get("fiction") is False for f in m.get("facts", []) or []]
    L += [f"## 1. Gerçek dünya bilgisi ({len(facts)} iddia)", "Kaynağı aç, iddiayı doğrula. `yazar denetimi` tabanlı iddialar önceliklidir.", ""]
    for m, f in sorted(facts, key=lambda x: "yazar denetimi" not in T.low(x[1].get("basis", ""))):
        flag = " ⚠️ yazar denetimi" if "yazar denetimi" in T.low(f.get("basis", "")) else ""
        L.append(f"- [ ] **{m.get('id')}** {f.get('claim')}  \n  _dayanak:_ {f.get('basis')}{flag}")
    nofacts = [m.get("id") for m in mats if m.get("fiction") is None]
    if nofacts:
        L += ["", f"- [ ] fiction alanı olmayan {len(nofacts)} metin (kurmaca mı gerçek mi belirsiz): {', '.join(map(str, nofacts[:30]))}"]
    famous = []
    for m in mats:
        hits = sorted(set(FAMOUS.findall(T.material_text(m) + " " + str(m.get("author", "")))))
        if hits:
            famous.append(f"- [ ] **{m.get('id')}** gerçek kişi: {', '.join(hits)} — söylenen her şey doğru ve saygılı mı?")
    L += ["", f"## 2. Gerçek kişiler ({len(famous)})", ""] + (famous or ["- yok"])
    hedged = []
    for t in game["tasks"]:
        for it in walk_interaction(t.get("interaction")):
            for o in it.get("options", []) or []:
                if isinstance(o, dict) and HEDGE.search(T.low(str(o.get("why", "")) + " " + str(o.get("text", "")))):
                    hedged.append(f"- [ ] görev {t.get('id')} ({t.get('phase')}) seçenek {o.get('id')}: “{o.get('why') or o.get('text')}”")
    L += ["", f"## 3. 'Kısmen doğru' / tartışmalı yanıtlar ({len(hedged)})", "Tek doğru cevap gerçekten savunulabilir mi?", ""] + (hedged or ["- yok"])
    exams = [t for t in game["tasks"] if t.get("phase") == "exam"]
    L += ["", f"## 4. Sınav görevleri ({len(exams)})", "Her biri için: cevap tek mi, metinde kanıtı var mı, 6. sınıf diline uygun mu, "
          "MEB sorusu gibi etiketlenmemiş mi?", ""]
    for t in exams:
        L.append(f"- [ ] {t.get('id')} L{t.get('level')} {', '.join(t.get('outcomes', []) or [])} — {str(t.get('question', ''))[:110]}")
    oq = _spec_open_questions(Path(game["folder"]))
    L += ["", f"## 5. SPEC açık soruları (sahip kararı bekliyor: {len(oq)})", ""] + ([f"- [ ] {q.lstrip('-* ')}" for q in oq] or ["- yok"])
    L += ["", "## 6. Genel", "- [ ] Metinlerde şiddet, korku, ayrımcılık, marka/reklam, kişisel veri yok",
          "- [ ] Özgün sorular 'MEB sorusu' olarak etiketlenmemiş (meb_slot boş)",
          "- [ ] Dil 6. sınıf okuruna uygun; terimler programla aynı", "",
          "İmza: ____________________  Tarih: __________  (ad, rol — ör. Türkçe öğretmeni)"]
    return "\n".join(L) + "\n"
