"""OUTCOME_LEDGER.json ↔ tasks.json ↔ OUTCOME_LEDGER.md tutarlılığı. JSON tek kaynak; MD tabloları JSON'dan üretilir."""
from __future__ import annotations

import json
import re
from collections import defaultdict
from pathlib import Path


def load_ledger(path: Path) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def index(L: dict):
    outc = {o["code"]: o for o in L["outcomes"]}
    dys = {d["code"]: d for d in L.get("languageStructures", [])}
    games = {g["id"]: g for g in L["games"]}
    comp = {}
    for o in L["outcomes"]:
        for c in o.get("components", []):
            comp[f'{o["code"]}.{c["id"]}'] = c.get("primary") or o.get("primary")
    return outc, dys, games, comp


def _owners(p):
    return set(p) if isinstance(p, list) else {p} if p else set()


def _split_restricted(codes):
    """'T.Y.6.18[Y18-yazım]' → 'T.Y.6.18'."""
    return {re.sub(r"\[.*?\]$", "", c) for c in codes}


def check(L: dict, games_loaded: list[dict]) -> dict:
    errs, warns, info = [], [], []
    outc, dys, gmap, comp = index(L)
    if L.get("counts", {}).get("outcomes") not in (None, len(outc)):
        errs.append(f"counts.outcomes {L['counts']['outcomes']} ≠ gerçek {len(outc)}")
    if L.get("counts", {}).get("components") not in (None, len(comp)):
        errs.append(f"counts.components {L['counts']['components']} ≠ gerçek {len(comp)}")
    for k, owner in comp.items():
        if not owner:
            errs.append(f"{k}: birincil sahip yok (öksüz bileşen)")
        else:
            for o in _owners(owner):
                if o not in gmap:
                    errs.append(f"{k}: birincil sahip {o} oyun listesinde yok")
    for gid, g in gmap.items():
        for code in _split_restricted(g.get("primary", [])):
            o = outc.get(code)
            if o is None and code not in dys:
                errs.append(f"{gid}: birincil {code} defterde yok")
            elif o is not None and gid not in _owners(o.get("primary")):
                warns.append(f"{gid}: {code} oyunun birincil listesinde ama çıktının birincil sahibi {o.get('primary')}")
    for g in games_loaded:
        gid = g["gameId"]
        if not g["tasks"]:
            continue
        if gid not in gmap:
            errs.append(f"{g['slug']}: gameId {gid} defterde yok")
            continue
        own = _split_restricted(gmap[gid].get("primary", [])) | _split_restricted(gmap[gid].get("secondary", []))
        own |= set(gmap[gid].get("primaryLanguageStructures", []) or [])
        used_comp, foreign = set(), defaultdict(list)
        for t in g["tasks"]:
            for code in t.get("outcomes", []) or []:
                if code not in outc and code not in dys:
                    errs.append(f"{g['slug']} {t.get('id')}: bilinmeyen çıktı kodu {code}")
                elif code not in own:
                    foreign[code].append(t.get("id"))
            for c in t.get("components", []) or []:
                if c not in comp:
                    errs.append(f"{g['slug']} {t.get('id')}: bilinmeyen bileşen {c}")
                used_comp.add(c)
                if c.rsplit(".", 1)[0] not in (t.get("outcomes") or []):
                    warns.append(f"{g['slug']} {t.get('id')}: bileşen {c} görevin outcomes listesinde olmayan çıktıya ait")
            for d in t.get("dys", []) or []:
                code = d if isinstance(d, str) else d.get("code")
                if code and code not in dys:
                    errs.append(f"{g['slug']} {t.get('id')}: bilinmeyen DYS {code}")
        for code, ids in sorted(foreign.items()):
            errs.append(f"{g['slug']}: {code} bu oyunun sahiplik listesinde değil ({len(ids)} görev, ör. {ids[:3]})")
        mine = sorted(k for k, owner in comp.items() if gid in _owners(owner))
        missing = [k for k in mine if k not in used_comp]
        if missing:
            warns.append(f"{g['slug']}: birincil sahibi olduğu {len(missing)}/{len(mine)} bileşene hiç görev yok: {missing[:10]}")
        info.append(f"{g['slug']}: {len(mine)} birincil bileşen, {len(mine) - len(missing)} kapsanmış")
    return {"errors": errs, "warnings": warns, "info": info}


def _gname(gmap, gid):
    if not gid:
        return "—"
    if isinstance(gid, list):
        return " / ".join(_gname(gmap, x) for x in gid)
    g = gmap.get(gid)
    return f"{gid[-2:]} {g['name']}" if g else gid


def render_outcome_table(L: dict) -> str:
    _, _, gmap, _ = index(L)
    rows = ["| Kod | Resmî kısa ad | Bileşenler | 6. sınıf notu | Birincil | İkincil | s. |", "|---|---|---|---|---|---|---:|"]
    for o in L["outcomes"]:
        note = o.get("grade6Note") or "—"
        if len(note) > 140:
            note = note[:140].rsplit(" ", 1)[0] + " …"
        comps = ", ".join(c["id"] for c in o.get("components", [])) or "*"
        sec = ", ".join(s[-2:] for s in o.get("secondary", []) or []) or "—"
        rows.append(f"| {o['code']} | {o['wording']} | {comps} | {note} | {_gname(gmap, o.get('primary'))} | {sec} | {o.get('page', '')} |")
    return "\n".join(rows)


def parse_md_primary(md: str) -> dict:
    out = {}
    for line in md.splitlines():
        m = re.match(r"\|\s*((?:T\.[DOKY]|DYS\.(?:DO|KY))\.6\.\d+)\s*\|(.*)", line)
        if not m:
            continue
        for c in [c.strip() for c in m.group(2).split("|")]:
            nums = re.findall(r"(?:^|[,/;+]\s*)(\d\d)\s+\S", c)
            if nums:
                out[m.group(1)] = set(nums)
                break
    return out


def md_drift(L: dict, md: str) -> list[str]:
    outc, dys, _, _ = index(L)
    mdp = parse_md_primary(md)
    drift = []
    for code, o in list(outc.items()) + list(dys.items()):
        want = {g[-2:] for g in _owners(o.get("primary"))}
        got = mdp.get(code)
        if got is None:
            drift.append(f"{code}: MD tablosunda yok")
        elif want and got != want:
            drift.append(f"{code}: JSON birincil {sorted(want)}, MD {sorted(got)}")
    return drift


def table_diff(L: dict, md: str) -> list[str]:
    m = re.search(r"^## 5\..*?\n(.*?)(?=^## |\Z)", md, re.S | re.M)
    if not m:
        return ["MD'de §5 tablosu bulunamadı"]
    have = {r.split("|")[1].strip(): r for r in m.group(1).splitlines() if r.startswith("| T.")}
    heads = ["Kod", "Ad", "Bileşenler", "6. sınıf notu", "Birincil", "İkincil", "s."]
    diffs = []
    for row in render_outcome_table(L).splitlines()[2:]:
        code = row.split("|")[1].strip()
        if code not in have:
            diffs.append(f"{code}: MD §5'te satır yok")
            continue
        a = [c.strip() for c in have[code].strip().strip("|").split("|")]
        b = [c.strip() for c in row.strip().strip("|").split("|")]
        for h, x, y in zip(heads, a, b):
            if x != y:
                diffs.append(f"{code} {h}: MD “{x[:60]}” ≠ JSON “{y[:60]}”")
    return diffs
