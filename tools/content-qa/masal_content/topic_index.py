"""Oyunlar arası konu/metin/soru dizini ve tekrar bulucu. Anahtar her zaman (oyun, kimlik): EH ve WD ikisi de K### kullanır."""
from __future__ import annotations

from collections import Counter, defaultdict

from . import text as T
from .load import walk_interaction


def material_rows(games):
    for g in games:
        for m in g["materials"]:
            mid = m.get("id") or m.get("code")
            body = T.material_text(m)
            yield {
                "game": g["slug"], "id": mid, "title": m.get("title", ""), "topic": m.get("topic", ""),
                "theme": m.get("theme"), "kind": m.get("kind"), "fiction": m.get("fiction"),
                "words": len(T.tokens(body)), "grams": T.grams(body, 5),
                "stems": T.content_stems(" ".join([str(m.get("topic", "")), str(m.get("title", "")), body])),
                "first": T.first_sentence(m)[:90],
            }


def question_rows(games):
    for g in games:
        for t in g["tasks"]:
            q = str(t.get("question", ""))
            opts = []
            for it in walk_interaction(t.get("interaction")):
                opts += [str(o.get("text", "")) for o in it.get("options", []) or [] if isinstance(o, dict)]
            yield {"game": g["slug"], "id": t.get("id"), "phase": t.get("phase"), "material": t.get("material"),
                   "q": q, "qgrams": T.grams(q + " " + " ".join(opts), 4)}


def find_duplicates(games, text_jac=0.35, topic_jac=0.3, q_jac=0.6):
    """exact: aynı başlık / aynı ilk cümle; text: 5-gram Jaccard; topic: nadir içerik kökü Jaccard; question: 4-gram."""
    rows = list(material_rows(games))
    out = {"exact": [], "text": [], "topic": [], "question": []}
    df = Counter(s for r in rows for s in r["stems"])
    cap = max(3, int(len(rows) * 0.08))
    for r in rows:
        r["rare"] = {s for s in r["stems"] if df[s] <= cap}
    by_title, by_first = defaultdict(list), defaultdict(list)
    for r in rows:
        if r["title"]:
            by_title[T.low(r["title"])].append(r)
        if len(T.tokens(r["first"])) >= 6:  # "Sevgili komşularım," gibi kısa açılışlar tekrar sayılmaz
            by_first[T.low(r["first"])].append(r)
    for kind, d in (("title", by_title), ("first_sentence", by_first)):
        for key, grp in d.items():
            if len(grp) > 1:
                out["exact"].append({"kind": kind, "key": key, "items": [(x["game"], x["id"]) for x in grp],
                                     "cross_game": len({x["game"] for x in grp}) > 1})
    n = len(rows)
    for i in range(n):
        a = rows[i]
        for j in range(i + 1, n):
            b = rows[j]
            tj = T.jaccard(a["grams"], b["grams"])
            if tj >= text_jac:
                out["text"].append({"a": (a["game"], a["id"]), "b": (b["game"], b["id"]), "jaccard": round(tj, 2),
                                    "cross_game": a["game"] != b["game"]})
                continue
            kj = T.jaccard(a["rare"], b["rare"])
            if kj >= topic_jac and len(a["rare"] & b["rare"]) >= 6:
                out["topic"].append({"a": (a["game"], a["id"], a["title"]), "b": (b["game"], b["id"], b["title"]),
                                     "jaccard": round(kj, 2), "shared": sorted(a["rare"] & b["rare"])[:12],
                                     "cross_game": a["game"] != b["game"]})
    qs = [q for q in question_rows(games) if len(q["qgrams"]) >= 6]
    for i in range(len(qs)):
        for j in range(i + 1, len(qs)):
            a, b = qs[i], qs[j]
            if a["material"] == b["material"] and a["game"] == b["game"]:
                continue
            jj = T.jaccard(a["qgrams"], b["qgrams"])
            if jj >= q_jac:
                out["question"].append({"a": (a["game"], a["id"], a["phase"]), "b": (b["game"], b["id"], b["phase"]),
                                        "jaccard": round(jj, 2), "fresh_hit": bool({a["phase"], b["phase"]} &
                                                                                 {"exam", "independent", "transfer"})})
    for k in out:
        out[k].sort(key=lambda x: -x.get("jaccard", 1))
    return out


def used_topics_brief(games, limit_per_game=400) -> str:
    lines = ["# Kullanılmış konular (oyunlar arası) — bu konuları TEKRARLAMA", "",
             "Biçim: oyun · kimlik · başlık · konu. Yeni metin bu listeden belirgin biçimde ayrı olmalı.", ""]
    for g in games:
        if not g["materials"]:
            continue
        lines.append(f"## {g['slug']} ({len(g['materials'])})")
        for m in g["materials"][:limit_per_game]:
            lines.append(f"- {m.get('id')} · {m.get('title', '')} · {m.get('topic', '') or T.first_sentence(m)[:60]}")
        lines.append("")
    return "\n".join(lines)


def check_new(games, new_game: dict, **kw):
    """Yeni part dosyasını mevcut tüm oyunlara karşı denetle; yalnız yeni-eski çiftlerini döndür."""
    tag = "__new__:" + new_game["slug"]
    ng = dict(new_game, slug=tag)
    res = find_duplicates([g for g in games if g["folder"] != new_game["folder"]] + [ng], **kw)
    keep = {}
    for k, items in res.items():
        if k == "exact":
            keep[k] = [x for x in items if any(s == tag for s, _ in x["items"])]
        else:
            keep[k] = [x for x in items if (x["a"][0] == tag) != (x["b"][0] == tag)]
    return keep
