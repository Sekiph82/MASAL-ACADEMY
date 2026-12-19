"""Sınav/bağımsız görevlerde belirsizlik taraması + kör çözüm paketi. Statik sezgiler yalnız ŞÜPHE üretir."""
from __future__ import annotations

import copy
import json
import re

from . import text as T
from .load import walk_interaction

FRESH = {"exam", "independent", "transfer", "case", "assessment"}
HEDGE = re.compile(r"\b(de|da) doğru|kısmen doğru|savunulabilir|tartışmalı|bir ölçüde|yanlış sayılmaz|o da olur")
ALLNONE = re.compile(r"\b(hepsi|hiçbiri|tümü|yukarıdakilerin)\b")
STRIP_KEYS = {"correct", "error", "why", "solution", "feedback", "repair", "hints", "evidence", "answer", "answers",
              "key", "rubric_answer", "model_answer", "accept"}
STRIP_SUFFIX = ("Cue", "cue")


def _as_list(x):
    return [] if not x else ([x] if isinstance(x, str) else list(x))


def _opt_flags(task, it):
    flags = []
    opts = [o for o in it.get("options", []) or [] if isinstance(o, dict)]
    if len(opts) < 2:
        return flags
    correct = [o for o in opts if o.get("correct")]
    wrong = [o for o in opts if not o.get("correct")]
    typ = it.get("type")
    for i in range(len(opts)):
        for j in range(i + 1, len(opts)):
            a, b = T.tokens(opts[i].get("text", "")), T.tokens(opts[j].get("text", ""))
            if len(a) >= 3 and len(b) >= 3:
                jj = T.jaccard(set(a), set(b))
                # sıra/sayı farkı bilinçli çeldiricidir ("2. mecaz, 4. gerçek" ↔ "2. gerçek, 4. mecaz")
                bi = T.jaccard({tuple(a[k:k + 2]) for k in range(len(a) - 1)}, {tuple(b[k:k + 2]) for k in range(len(b) - 1)})
                same_digits = [x for x in a if x.isdigit()] == [x for x in b if x.isdigit()]
                if jj >= 0.8 and bi >= 0.8 and same_digits and bool(opts[i].get("correct")) != bool(opts[j].get("correct")):
                    flags.append(("NEAR_TWIN", f"'{opts[i].get('id')}' ile '{opts[j].get('id')}' neredeyse aynı (J={jj:.2f}) ama biri doğru biri yanlış"))
    if typ == "secim" and len(correct) == 1 and len(wrong) >= 2:
        lc = len(T.tokens(correct[0].get("text", "")))
        lw = [len(T.tokens(o.get("text", ""))) for o in wrong]
        if lc >= 6 and lc >= 1.6 * max(lw):
            flags.append(("LENGTH_CUE", f"doğru seçenek en uzunun {lc / max(1, max(lw)):.1f} katı ({lc} vs ≤{max(lw)} sözcük)"))
    for o in opts:
        if HEDGE.search(T.low(o.get("why", ""))):
            flags.append(("HEDGED_WHY", f"'{o.get('id')}' gerekçesi kaçamak: “{o.get('why')}”"))
        if ALLNONE.search(T.low(o.get("text", ""))):
            flags.append(("ALL_NONE", f"'{o.get('id')}' hepsi/hiçbiri türü seçenek"))
    if typ == "secim" and len(correct) != 1:
        flags.append(("KEY_COUNT", f"tek seçimli adımda {len(correct)} doğru seçenek"))
    return flags


def _evidence_texts(task, materials):
    m = materials.get(task.get("material"))
    if not m:
        return []
    parts = m.get("sentences") or m.get("segments") or []
    by_n = {p.get("n"): p.get("text", "") for p in parts}
    ev = task.get("evidence")
    ns = []
    if isinstance(ev, dict):
        ns = [n for n in (ev.get("sentences") or ev.get("segments") or []) if isinstance(n, int)]
    elif isinstance(ev, list):
        ns = [e if isinstance(e, int) else e.get("n") for e in ev if isinstance(e, (int, dict))]
    return [by_n[n] for n in ns if n in by_n]


def scan(games, phases=FRESH):
    out = []
    for g in games:
        mats = {m.get("id"): m for m in g["materials"]}
        for t in g["tasks"]:
            if t.get("phase") not in phases:
                continue
            flags = []
            for it in walk_interaction(t.get("interaction")):
                flags += _opt_flags(t, it)
            ev = " ".join(_evidence_texts(t, mats))
            if ev:
                evs = T.grams(ev, 4)
                for it in walk_interaction(t.get("interaction")):
                    for o in it.get("options", []) or []:
                        if isinstance(o, dict) and not o.get("correct"):
                            if len(T.grams(o.get("text", ""), 4) & evs) >= 2:
                                flags.append(("WRONG_QUOTES_EVIDENCE", f"yanlış '{o.get('id')}' kanıt cümlesinden alıntı içeriyor"))
            if flags:
                out.append({"game": g["slug"], "id": t.get("id"), "phase": t.get("phase"), "flags": flags})
    return out


def _strip(obj):
    if isinstance(obj, dict):
        return {k: _strip(v) for k, v in obj.items() if k not in STRIP_KEYS and not k.endswith(STRIP_SUFFIX)}
    if isinstance(obj, list):
        return [_strip(v) for v in obj]
    return obj


def blind_packet(game: dict, phases=("exam",)):
    mats = {m.get("id"): m for m in game["materials"]}
    items, key = [], {}
    for t in game["tasks"]:
        if t.get("phase") not in phases:
            continue
        mids = [t.get("material")] + _as_list(t.get("material2"))
        items.append({"id": t.get("id"), "question": t.get("question"), "steps": t.get("steps"),
                      "interaction": _strip(copy.deepcopy(t.get("interaction"))),
                      "materials": [{"id": mid, "title": mats[mid].get("title"),
                                     "sentences": [{"n": p.get("n"), "text": p.get("text")}
                                                   for p in (mats[mid].get("sentences") or mats[mid].get("segments") or [])]}
                                    for mid in mids if mid in mats]})
        k = []
        for it in walk_interaction(t.get("interaction")):
            if it.get("options"):
                k.append(sorted(o.get("id") for o in it["options"] if isinstance(o, dict) and o.get("correct")))
        key[t.get("id")] = k
    packet = {"game": game["slug"], "instructions": "Her adım için doğru seçenek kimliklerini ver. Birden fazla seçenek "
              "savunulabiliyorsa AMBIGUOUS yaz ve hangilerini neden.", "items": items}
    leak = [k for k in STRIP_KEYS if f'"{k}"' in json.dumps(items, ensure_ascii=False)]
    return packet, key, leak


def grade(key: dict, answers: dict):
    res = {"match": [], "mismatch": [], "ambiguous": [], "missing": []}
    for tid, k in key.items():
        a = answers.get(tid)
        if a is None:
            res["missing"].append(tid)
        elif isinstance(a, str) and a.upper().startswith("AMBIG"):
            res["ambiguous"].append((tid, a))
        elif [sorted(x) for x in a] == k:
            res["match"].append(tid)
        else:
            res["mismatch"].append((tid, a, k))
    return res


def length_bias(games, max_rate=0.45):
    """Tek doğrulu seçimde 'doğru = tek başına en uzun seçenek' oranı (şans ≈ 1/seçenek sayısı)."""
    rows = []
    for g in games:
        n = hit = 0
        chance = 0.0
        for t in g["tasks"]:
            for it in walk_interaction(t.get("interaction")):
                o = [x for x in it.get("options", []) or [] if isinstance(x, dict)]
                c = [x for x in o if x.get("correct")]
                if it.get("type") == "secim" and len(c) == 1 and len(o) >= 3:
                    L = [len(T.tokens(x.get("text", ""))) for x in o]
                    lc = len(T.tokens(c[0].get("text", "")))
                    n += 1
                    chance += 1 / len(o)
                    hit += lc == max(L) and L.count(lc) == 1
        if n:
            rows.append({"game": g["slug"], "n": n, "rate": round(hit / n, 3), "chance": round(chance / n, 3),
                         "fail": hit / n > max_rate})
    return rows
