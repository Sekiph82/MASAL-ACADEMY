"""Ortak denetim çekirdeği: 9 validate.py'de kopyalanmış denetimlerin oyundan bağımsız olanları.
Oyuna özgü sabitler oyunun kendi validate.py'sinden OKUNUR. Bu modül içerik dosyalarını değiştirmez."""
from __future__ import annotations

import importlib.util
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

from . import text as T
from .load import walk_interaction

NUMBER = re.compile(r"\b\d{3,}\b")
DEFAULT_FRESH = {"independent", "transfer", "case", "exam"}


def _as_list(x):
    return [] if not x else ([x] if isinstance(x, str) else list(x))


def game_constants(folder: Path) -> dict:
    """validate.py'yi yükleyip büyük harfli sabitleri döndürür (main çalışmaz)."""
    p = Path(folder) / "validate.py"
    if not p.exists():
        return {}
    spec = importlib.util.spec_from_file_location(f"_v_{Path(folder).name.replace('-', '_')}", p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return {k: getattr(mod, k) for k in dir(mod) if k.isupper()}


def common_checks(game: dict, consts: dict | None = None) -> dict:
    c = consts or {}
    errs, warns = [], []
    E = errs.append
    mats = game["materials"]
    for mid, n in Counter(m.get("id") for m in mats).items():
        if n > 1:
            E(f"{mid}: metin kimliği tekrar")
    for m in mats:
        mid = m.get("id")
        parts = m.get("sentences") or m.get("segments") or []
        if [p.get("n") for p in parts] != list(range(1, len(parts) + 1)):
            E(f"{mid}: cümle/bölüm numaraları 1..n değil")
        ps = [p.get("p") for p in parts if "p" in p]
        if ps and (ps[0] != 1 or any(b < a or b > a + 1 for a, b in zip(ps, ps[1:]))):
            E(f"{mid}: paragraf numaraları 1’den başlayıp birer artmalı")
        if any(not str(p.get("text", "")).strip() for p in parts):
            E(f"{mid}: boş cümle")
        if "fiction" in m:
            if m["fiction"] not in (True, False):
                E(f"{mid}: fiction true/false olmalı")
            facts = m.get("facts", [])
            if not isinstance(facts, list) or any(not isinstance(f, dict) or set(f) != {"claim", "basis"} or not all(f.values()) for f in facts):
                E(f"{mid}: facts [{{claim, basis}}] olmalı")
            elif m["fiction"] is False and not facts:
                E(f"{mid}: gerçek dünya bilgisi veren metinde facts boş olamaz")
            claims = " ".join(str(f.get("claim", "")) for f in facts if isinstance(f, dict)) if isinstance(facts, list) else ""
            for num in sorted(set(NUMBER.findall(T.material_text(m)))):
                if m["fiction"] is False and num not in claims:
                    E(f"{mid}: metindeki sayı/yıl {num} bir facts.claim içinde doğrulanmamış")
    for tid, n in Counter(t.get("id") for t in game["tasks"]).items():
        if n > 1:
            E(f"{tid}: görev kimliği tekrar")
    known = {m.get("id") for m in mats}
    fresh = set(c.get("FRESH", DEFAULT_FRESH))
    help_map = c.get("HELP", {})
    for t in game["tasks"]:
        tid, ph = t.get("id"), t.get("phase")
        for mid in [t.get("material")] + _as_list(t.get("material2")):
            if mid and mats and mid not in known:
                E(f"{tid}: bilinmeyen metin {mid}")
        if isinstance(help_map, dict) and ph in help_map and t.get("help") not in (None, help_map[ph]):
            E(f"{tid}: {ph} için help '{t.get('help')}' (beklenen '{help_map[ph]}')")
        for it in walk_interaction(t.get("interaction")):
            opts = [o for o in it.get("options", []) or [] if isinstance(o, dict)]
            oid = [o.get("id") for o in opts]
            if len(oid) != len(set(oid)):
                E(f"{tid}: seçenek kimliği tekrar")
            if it.get("type") == "secim" and opts and sum(bool(o.get("correct")) for o in opts) != 1:
                E(f"{tid}: tek seçimli adımda {sum(bool(o.get('correct')) for o in opts)} doğru")
    # FRESH görevin metni daha önceki (kimlik sırasıyla) bir görevde görülmemiş olmalı (oyunların used_before kuralı)
    seen = {}
    for t in sorted(game["tasks"], key=lambda t: str(t.get("id"))):
        for mid in [t.get("material")] + _as_list(t.get("material2")):
            if not mid:
                continue
            if t.get("phase") in fresh and mid in seen and seen[mid] != t.get("id"):
                E(f"{t.get('id')}: {t.get('phase')} görevi daha önce {seen[mid]} görevinde görülen {mid} metnini kullanıyor")
            seen.setdefault(mid, t.get("id"))
    if "MEB_LEVEL" in c and "MEB_IDS" in c:
        lo, hi = c["MEB_IDS"]
        slots = game["meb_slots"]
        if slots and (len(slots) != hi - lo + 1 or any(s.get("level") != c["MEB_LEVEL"] or s.get("source") != "meb_pending"
                                                         or s.get("question") or s.get("outcomes") for s in slots)):
            E(f"MEB yuvası boş olmalı (level {c['MEB_LEVEL']}, id {lo}–{hi}, source meb_pending, soru/kod yok)")
    return {"errors": errs, "warnings": warns}


def run_game_validator(folder: Path, args: list[str], timeout=120):
    r = subprocess.run([sys.executable, "-X", "utf8", "validate.py", *args], cwd=folder, capture_output=True,
                       text=True, encoding="utf-8", timeout=timeout)
    out = (r.stdout + r.stderr).strip()
    last = out.splitlines()[-1] if out else ""
    return r.returncode, last, out


def run_all(folders: list[Path]):
    """Her oyun için 3 çağrı: parçalar, tasks.json, --partial part-A. Sözleşme: üçü de 0 hata."""
    rows = []
    for f in folders:
        f = Path(f)
        if not (f / "validate.py").exists():
            continue
        parts = sorted(p.name for p in f.glob("part-*.json"))
        row = {"game": f.name}
        if parts:
            row["parts"] = run_game_validator(f, parts)[:2]
            row["partial"] = run_game_validator(f, ["--partial", parts[0]])[:2]
        if (f / "tasks.json").exists():
            row["tasks"] = run_game_validator(f, ["tasks.json"])[:2]
        rows.append(row)
    return rows
