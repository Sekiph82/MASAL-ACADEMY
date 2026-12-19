"""python -m masal_content <komut> --root content/v9/turkish [--out qa-reports]
komutlar: validate-all | dupes | brief | check-new PART.json... | ledger | ledger-render | exam-scan | blind-pack GAME | grade KEY ANSWERS | teacher [GAME]"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path

from . import core, exam, ledger, load, teacher, topic_index


def _games(root, parts=False):
    root = Path(root)
    folders = sorted(p.parent for p in root.glob("*/validate.py")) or load.discover(root)
    return [load.load_game(f, parts) for f in folders]


def _exact_block(res):
    return 1 if res["text"] or any(x["kind"] == "first_sentence" for x in res["exact"]) else 0


def main(argv=None):
    ap = argparse.ArgumentParser(prog="masal_content")
    ap.add_argument("cmd")
    ap.add_argument("args", nargs="*")
    ap.add_argument("--root", default="content/v9/turkish")
    ap.add_argument("--out", default="qa-reports")
    a = ap.parse_args(argv)
    out = Path(a.out)
    rc = 0
    if a.cmd == "validate-all":
        for row in core.run_all(sorted(p.parent for p in Path(a.root).glob("*/validate.py"))):
            bad = [k for k in ("parts", "tasks", "partial") if k in row and row[k][0] != 0]
            rc |= bool(bad)
            print(("HATA " if bad else "ok   ") + row["game"])
            for k in ("parts", "tasks", "partial"):
                if k in row:
                    print(f"     {k:8} exit={row[k][0]}  {row[k][1][:150]}")
        for g in _games(a.root):
            r = core.common_checks(g, core.game_constants(Path(g["folder"])))
            if r["errors"] or r["warnings"]:
                print(f"ortak denetim {g['slug']}: {len(r['errors'])} hata, {len(r['warnings'])} uyarı")
                for e in r["errors"][:15]:
                    print("  HATA ", e)
                for w in r["warnings"][:8]:
                    print("  UYARI", w)
            rc |= bool(r["errors"])
    elif a.cmd == "dupes":
        res = topic_index.find_duplicates(_games(a.root))
        out.mkdir(exist_ok=True)
        (out / "duplicates.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
        for k, v in res.items():
            print(f"{k:9} {len(v):4} (oyunlar arası {sum(1 for x in v if x.get('cross_game'))})")
            for x in v[:6]:
                print("   ", json.dumps(x, ensure_ascii=False)[:220])
        rc = _exact_block(res)
    elif a.cmd == "brief":
        out.mkdir(exist_ok=True)
        p = out / "USED_TOPICS.md"
        p.write_text(topic_index.used_topics_brief(_games(a.root)), encoding="utf-8")
        print(p)
    elif a.cmd == "check-new":
        folder = Path(a.args[0]).parent
        new = {"slug": folder.name, "folder": str(folder) + "#new", "materials": [], "tasks": []}
        for p in a.args:
            d = json.loads(Path(p).read_text(encoding="utf-8"))
            new["materials"] += d.get("materials") or d.get("broadcasts") or []
            new["tasks"] += [t for t in d.get("tasks", []) if t.get("phase") != "meb_slot"]
        games = [g for g in _games(a.root) if Path(g["folder"]).resolve() != folder.resolve()]
        res = topic_index.check_new(games, new)
        for k, v in res.items():
            print(f"{k:9} {len(v)}")
            for x in v[:10]:
                print("   ", json.dumps(x, ensure_ascii=False)[:220])
        rc = _exact_block(res)
    elif a.cmd == "ledger":
        L = ledger.load_ledger(Path(a.root) / "OUTCOME_LEDGER.json")
        r = ledger.check(L, _games(a.root))
        md = (Path(a.root) / "OUTCOME_LEDGER.md").read_text(encoding="utf-8")
        drift = ledger.md_drift(L, md) + ledger.table_diff(L, md)
        for tag, items in (("HATA ", r["errors"]), ("UYARI", r["warnings"]), ("MD   ", drift), ("bilgi", r["info"])):
            for x in items:
                print(tag, x)
        print(f"{len(r['errors'])} hata, {len(r['warnings'])} uyarı, {len(drift)} MD kayması")
        rc = 1 if r["errors"] or drift else 0
    elif a.cmd == "ledger-render":
        L = ledger.load_ledger(Path(a.root) / "OUTCOME_LEDGER.json")
        out.mkdir(exist_ok=True)
        p = out / "OUTCOME_LEDGER.section5.generated.md"
        p.write_text("## 5. Çıktı → sahip tablosu\n" + ledger.render_outcome_table(L) + "\n", encoding="utf-8")
        print(p, "(elle düzenlenen MD ile diff al; MD'yi doğrudan EZME)")
    elif a.cmd == "exam-scan":
        games = _games(a.root)
        res = exam.scan(games)
        print("Uzunluk ipucu (doğru = tek başına en uzun şık), eşik %45:")
        for r in exam.length_bias(games):
            print(f"  {'HATA ' if r['fail'] else 'ok   '}{r['game']:18} {r['rate']:.0%} (şans {r['chance']:.0%}, n={r['n']})")
            rc |= r["fail"]
        print(f"{len(res)} şüpheli görev; bayraklar: {dict(Counter(f[0] for r in res for f in r['flags']))}")
        for r in res[:40]:
            print(f"  {r['game']} {r['id']} ({r['phase']}): " + " | ".join(f"{k}: {m}" for k, m in r["flags"])[:260])
        out.mkdir(exist_ok=True)
        (out / "exam_scan.json").write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    elif a.cmd == "blind-pack":
        g = load.load_game(Path(a.root) / a.args[0])
        packet, key, leak = exam.blind_packet(g)
        out.mkdir(exist_ok=True)
        (out / f"blind_{g['slug']}.json").write_text(json.dumps(packet, ensure_ascii=False, indent=1), encoding="utf-8")
        (out / f"blind_{g['slug']}.KEY.json").write_text(json.dumps(key, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"{len(packet['items'])} sınav görevi; sızıntı: {leak or 'yok'}")
        rc = 1 if leak else 0
    elif a.cmd == "grade":
        r = exam.grade(json.loads(Path(a.args[0]).read_text(encoding="utf-8")),
                       json.loads(Path(a.args[1]).read_text(encoding="utf-8")))
        print(json.dumps({k: (len(v), v[:20]) for k, v in r.items()}, ensure_ascii=False, indent=1))
        rc = 1 if r["mismatch"] or r["ambiguous"] else 0
    elif a.cmd == "teacher":
        out.mkdir(exist_ok=True)
        for g in _games(a.root):
            if a.args and g["slug"] not in a.args:
                continue
            p = out / f"TEACHER_REVIEW_{g['slug']}.md"
            p.write_text(teacher.build(g), encoding="utf-8")
            print(p)
    else:
        ap.error("bilinmeyen komut")
    return int(bool(rc))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
