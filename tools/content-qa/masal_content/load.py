"""İçerik yükleme: content/v9/<ders>/<oyun>/ klasörlerinden tasks.json ya da part-*.json."""
from __future__ import annotations

import json
import re
from pathlib import Path


def load_game(folder: Path, use_parts: bool = False) -> dict:
    folder = Path(folder)
    tj = folder / "tasks.json"
    if tj.exists() and not use_parts:
        d = json.loads(tj.read_text(encoding="utf-8"))
        mats = d.get("materials") or d.get("broadcasts") or []
        tasks = d.get("tasks", [])
        game_id, title, levels = d.get("gameId"), d.get("title"), d.get("levels", [])
    else:
        mats, tasks = [], []
        for p in sorted(folder.glob("part-*.json")):
            d = json.loads(p.read_text(encoding="utf-8"))
            mats += d.get("materials") or d.get("broadcasts") or []
            tasks += d.get("tasks", [])
        game_id, title, levels = None, None, []
        bp = folder / "build.py"  # tasks.json yoksa (parçalar yazılırken) oyun kimliği build.py'den okunur
        if bp.exists():
            m = re.search(r"['\"]gameId['\"]\s*:\s*['\"](G06-[\d-]+)['\"]", bp.read_text(encoding="utf-8"))
            game_id = m.group(1) if m else None
    return {
        "gameId": game_id or folder.name, "title": title or folder.name, "folder": str(folder), "slug": folder.name,
        "materials": mats, "tasks": [t for t in tasks if t.get("phase") != "meb_slot"],
        "meb_slots": [t for t in tasks if t.get("phase") == "meb_slot"], "levels": levels,
    }


def discover(content_root: Path) -> list[Path]:
    root = Path(content_root)
    out = set()
    for p in list(root.glob("*/*/tasks.json")) + list(root.glob("*/*/part-*.json")):
        out.add(p.parent)
    return sorted(out)


def load_all(content_root: Path, use_parts: bool = False) -> list[dict]:
    return [load_game(f, use_parts) for f in discover(content_root)]


def walk_interaction(it):
    """interaction ve adimli adımlarını (iç içe) gezer."""
    if not isinstance(it, dict):
        return
    yield it
    for st in it.get("steps", []) or []:
        if isinstance(st, dict):
            yield from walk_interaction(st)
