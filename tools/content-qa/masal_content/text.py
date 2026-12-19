"""Türkçe metin yardımcıları (oyun validate.py dosyalarındaki birebir kopyaların tek kaynağı)."""
from __future__ import annotations

import re

WORD = re.compile(r"[0-9a-zçğıöşüâîû]+")
STOP = set("""ve ile bir bu şu o da de mi mu mü mı için gibi kadar daha en çok az ne neden nasıl hangi her
olan olarak ya veya ama fakat ki ise sonra önce yeni eski iki üç kendi biz siz onlar ben sen""".split())


def low(s) -> str:
    """Türkçe küçük harf: I→ı, İ→i (EH/HM/WD/WC low() ile aynı)."""
    return str(s).replace("I", "ı").replace("İ", "i").lower().strip()


def tokens(s) -> list[str]:
    return WORD.findall(low(s))


def grams(s, n: int = 5) -> set[tuple[str, ...]]:
    t = tokens(s)
    return {tuple(t[i:i + n]) for i in range(len(t) - n + 1)}


def stem(tok: str, k: int = 5) -> str:
    """Kaba kök: ilk k harf."""
    return tok[:k]


def content_stems(s, k: int = 5) -> set[str]:
    return {stem(t, k) for t in tokens(s) if len(t) >= 4 and t not in STOP and not t.isdigit()}


def jaccard(a: set, b: set) -> float:
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


def material_text(m: dict) -> str:
    parts = m.get("sentences") or m.get("segments") or []
    return " ".join(str(p.get("text", "")) for p in parts)


def first_sentence(m: dict) -> str:
    parts = m.get("sentences") or m.get("segments") or []
    return str(parts[0].get("text", "")) if parts else ""


def fingerprint(m: dict) -> str:
    return " ".join(tokens(material_text(m)))
